import db from '../config/database.js'
import { pontoEstaNoPoligono } from '../utils/geo.js'

// ----------------------------------------------------------
// Verifica horário
// ----------------------------------------------------------
const isCantinhaAberta = () => {
  const agora = new Date(
    new Date().toLocaleString('en-US', {
      timeZone: 'America/Sao_Paulo',
    })
  )

  const horas = agora.getHours()
  const minutos = agora.getMinutes()

  const totalMinutos = horas * 60 + minutos

  const abertura = 9 * 60
  const fechamento = 15 * 60 + 30

  return (
    totalMinutos >= abertura &&
    totalMinutos <= fechamento
  )
}

// ----------------------------------------------------------
// Número do pedido
// ----------------------------------------------------------
const gerarNumeroPedido = async (trx) => {
  const ultimoPedido = await trx('orders')
    .orderBy('id', 'desc')
    .forUpdate()
    .first()

  const proximoNumero = ultimoPedido
    ? parseInt(ultimoPedido.order_number) + 1
    : 1

  return String(proximoNumero).padStart(3, '0')
}

// ----------------------------------------------------------
// POST /api/orders
// ----------------------------------------------------------
const create = async (req, res) => {
  const { items, payment_method, latitude, longitude } = req.body

  if (!isCantinhaAberta()) {
    return res.status(400).json({
      error:
        'A cantina está fechada. Pedidos aceitos das 09:00 às 15:30.',
    })
  }

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({
      error: 'O pedido deve ter ao menos um item.',
    })
  }

  const metodosValidos = [
    'pix',
    'credito',
    'debito',
    'dinheiro',
  ]

  if (
    payment_method &&
    !metodosValidos.includes(payment_method)
  ) {
    return res.status(400).json({
      error: 'Método de pagamento inválido.',
    })
  }

  // Validação de geolocalização no backend: se a escola já configurou um
  // polígono (>= 3 pontos), a coordenada passa a ser obrigatória e o pedido
  // só é aceito se o ponto estiver dentro da área. Sem polígono configurado,
  // não há checagem (comportamento permissivo para escolas que ainda não
  // configuraram a área).
  const polygon = await db('geo_polygon').orderBy('order_index', 'asc')

  if (polygon.length >= 3) {
    if (latitude === undefined || longitude === undefined) {
      return res.status(400).json({
        error: 'Verifique sua localização antes de finalizar o pedido.',
      })
    }

    const dentro = pontoEstaNoPoligono(
      parseFloat(latitude),
      parseFloat(longitude),
      polygon
    )

    if (!dentro) {
      return res.status(400).json({
        error: 'Você precisa estar dentro da área da escola para finalizar o pedido.',
      })
    }
  }

  const trx = await db.transaction()

  try {
    let totalPedido = 0

    const itensProcessados = []

    for (const item of items) {
      if (
        !item.product_id ||
        !item.quantity ||
        item.quantity <= 0
      ) {
        throw new Error(
          'Item inválido: product_id e quantity são obrigatórios.'
        )
      }

      const produto = await trx('products')
        .where({ id: item.product_id })
        .first()

      if (!produto) {
        throw new Error(
          `Produto #${item.product_id} não encontrado.`
        )
      }

      if (!produto.available) {
        throw new Error(
          `O produto "${produto.name}" está indisponível.`
        )
      }

      if (produto.stock < item.quantity) {
        throw new Error(
          `Estoque insuficiente para "${produto.name}".`
        )
      }

      const subtotal =
        produto.price * item.quantity

      totalPedido += subtotal

      itensProcessados.push({
        produto,
        quantidade: item.quantity,
        subtotal,
      })

      const novoEstoque =
        produto.stock - item.quantity

      await trx('products')
        .where({ id: produto.id })
        .update({
          stock: novoEstoque,
          available: novoEstoque > 0,
        })
    }

    const orderNumber =
      await gerarNumeroPedido(trx)

    const [{ id: orderId }] = await trx('orders')
      .insert({
        user_id: req.user.id,
        order_number: orderNumber,
        total: totalPedido,
        status: 'recebido',
        payment_method:
          payment_method || 'dinheiro',
      })
      .returning('id')

    for (const {
      produto,
      quantidade,
    } of itensProcessados) {
      await trx('order_items').insert({
        order_id: orderId,
        product_id: produto.id,
        product_name: produto.name,
        quantity: quantidade,
        unit_price: produto.price,
      })
    }

    await trx.commit()

    const pedidoCriado = await db('orders')
      .where({ id: orderId })
      .first()

    const itensDoPedido = await db('order_items')
      .where({ order_id: orderId })

    return res.status(201).json({
      ...pedidoCriado,
      items: itensDoPedido,
    })
  } catch (err) {
    await trx.rollback()

    return res.status(400).json({
      error: err.message,
    })
  }
}

// ----------------------------------------------------------
// GET /api/orders/mine
// ----------------------------------------------------------
const mine = async (req, res) => {
  try {
    const pedidos = await db('orders')
      .where({ user_id: req.user.id })
      .orderBy('created_at', 'desc')

    const orderIds = pedidos.map((p) => p.id)
    const allItems = await db('order_items').whereIn('order_id', orderIds)

    pedidos.forEach((pedido) => {
      pedido.items = allItems.filter((item) => item.order_id === pedido.id)
    })

    return res.json(pedidos)
  } catch (err) {
    console.error(err)

    return res.status(500).json({
      error: 'Erro ao buscar pedidos.',
    })
  }
}

// ----------------------------------------------------------
// GET /api/orders
// ----------------------------------------------------------
const listAll = async (req, res) => {
  try {
    const { status } = req.query
    const page = Math.max(parseInt(req.query.page) || 1, 1)
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 20, 1), 100)

    let query = db('orders').join('users', 'orders.user_id', '=', 'users.id')

    if (status) {
      query = query.where('orders.status', status)
    }

    const [{ count }] = await query.clone().count('orders.id as count')

    const pedidos = await query
      .clone()
      .select(
        'orders.*',
        'users.name as user_name',
        'users.serie as user_serie',
        'users.turma as user_turma'
      )
      .orderBy('orders.created_at', 'desc')
      .limit(limit)
      .offset((page - 1) * limit)

    const orderIds = pedidos.map((p) => p.id)
    const allItems = await db('order_items').whereIn('order_id', orderIds)

    pedidos.forEach((pedido) => {
      pedido.items = allItems.filter((item) => item.order_id === pedido.id)
    })

    return res.json({
      data: pedidos,
      page,
      limit,
      total: Number(count),
      totalPages: Math.max(Math.ceil(Number(count) / limit), 1),
    })
  } catch (err) {
    console.error(err)

    return res.status(500).json({
      error: 'Erro ao buscar pedidos.',
    })
  }
}

// ----------------------------------------------------------
// PATCH /api/orders/:id/status
// ----------------------------------------------------------
const updateStatus = async (req, res) => {
  const { status } = req.body

  const statusValidos = [
    'recebido',
    'preparando',
    'pronto',
    'entregue',
  ]

  if (
    !status ||
    !statusValidos.includes(status)
  ) {
    return res.status(400).json({
      error: `Status inválido.`,
    })
  }

  try {
    const pedido = await db('orders')
      .where({ id: req.params.id })
      .first()

    if (!pedido) {
      return res.status(404).json({
        error: 'Pedido não encontrado.',
      })
    }

    await db('orders')
      .where({ id: req.params.id })
      .update({ status })

    return res.json({
      message: 'Status atualizado.',
      status,
    })
  } catch (err) {
    console.error(err)

    return res.status(500).json({
      error: 'Erro ao atualizar status.',
    })
  }
}

// ----------------------------------------------------------
// PATCH /api/orders/:id/cancel
// ----------------------------------------------------------
const cancel = async (req, res) => {
  const { id } = req.params

  const trx = await db.transaction()

  try {
    const pedido = await trx('orders').where({ id }).forUpdate().first()

    if (!pedido) {
      await trx.rollback()
      return res.status(404).json({ error: 'Pedido não encontrado.' })
    }

    const isAdmin = req.user.role === 'admin'
    const isDono = pedido.user_id === req.user.id

    if (!isAdmin && !isDono) {
      await trx.rollback()
      return res.status(403).json({ error: 'Você não pode cancelar este pedido.' })
    }

    if (['entregue', 'cancelado'].includes(pedido.status)) {
      await trx.rollback()
      return res.status(400).json({
        error: `Pedido "${pedido.status}" não pode ser cancelado.`,
      })
    }

    // Aluno só pode cancelar enquanto o pedido não entrou em preparo.
    if (!isAdmin && pedido.status !== 'recebido') {
      await trx.rollback()
      return res.status(400).json({
        error: 'Este pedido já está em preparo. Peça para um administrador cancelar.',
      })
    }

    const itens = await trx('order_items').where({ order_id: id })

    for (const item of itens) {
      if (!item.product_id) continue

      await trx('products')
        .where({ id: item.product_id })
        .update({
          stock: trx.raw('stock + ?', [item.quantity]),
          available: true,
        })
    }

    await trx('orders').where({ id }).update({ status: 'cancelado' })

    await trx.commit()

    return res.json({ message: 'Pedido cancelado.', status: 'cancelado' })
  } catch (err) {
    await trx.rollback()
    console.error(err)

    return res.status(500).json({ error: 'Erro ao cancelar pedido.' })
  }
}

export {
  create,
  mine,
  listAll,
  updateStatus,
  cancel,
}