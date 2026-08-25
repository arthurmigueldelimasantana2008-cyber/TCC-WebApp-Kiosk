import db from '../config/database.js'
import xlsx from 'xlsx'
import { pontoEstaNoPoligono } from '../utils/geo.js'

// ----------------------------------------------------------
// GET /api/users
// ----------------------------------------------------------
const list = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1)
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 20, 1), 100)
    const search = req.query.search ? String(req.query.search).trim() : ''

    let query = db('users').where({ role: 'student' })

    if (search) {
      query = query.where((qb) => {
        qb.whereILike('name', `%${search}%`).orWhereILike('email', `%${search}%`)
      })
    }

    const [{ count }] = await query.clone().count('* as count')

    const users = await query
      .clone()
      .select('id', 'name', 'email', 'serie', 'turma', 'role', 'created_at')
      .orderBy('name', 'asc')
      .limit(limit)
      .offset((page - 1) * limit)

    return res.json({
      data: users,
      page,
      limit,
      total: Number(count),
      totalPages: Math.max(Math.ceil(Number(count) / limit), 1),
    })
  } catch (err) {
    console.error(err)

    return res.status(500).json({
      error:
        'Erro ao buscar usuários.',
    })
  }
}

// ----------------------------------------------------------
// GET /api/users/emails
// ----------------------------------------------------------
const listEmails = async (req, res) => {
  try {
    const emails = await db(
      'authorized_emails'
    ).orderBy('email', 'asc')

    return res.json(emails)
  } catch (err) {
    return res.status(500).json({
      error: 'Erro ao buscar emails.',
    })
  }
}

// ----------------------------------------------------------
// POST /api/users/emails
// ----------------------------------------------------------
const addEmail = async (req, res) => {
  const email = req.body.email
    ? String(req.body.email).trim().toLowerCase()
    : ''

  if (!email) {
    return res.status(400).json({
      error: 'Email é obrigatório.',
    })
  }

  if (
    !email.endsWith(
      '@aluno.etec.sp.gov.br'
    )
  ) {
    return res.status(400).json({
      error:
        'Email deve ser institucional.',
    })
  }

  try {
    await db('authorized_emails')
      .insert({ email })

    return res.status(201).json({
      message: 'Email adicionado.',
    })
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({
        error:
          'Email já está na lista.',
      })
    }

    return res.status(500).json({
      error: 'Erro ao adicionar email.',
    })
  }
}

// ----------------------------------------------------------
// DELETE EMAIL
// ----------------------------------------------------------
const removeEmail = async (req, res) => {
  try {
    const email = await db(
      'authorized_emails'
    )
      .where({
        id: req.params.id,
      })
      .first()

    if (!email) {
      return res.status(404).json({
        error:
          'Email não encontrado.',
      })
    }

    await db('authorized_emails')
      .where({
        id: req.params.id,
      })
      .del()

    return res.json({
      message: 'Email removido.',
    })
  } catch (err) {
    return res.status(500).json({
      error: 'Erro ao remover email.',
    })
  }
}

// ----------------------------------------------------------
// IMPORT EMAILS
// ----------------------------------------------------------
const importEmails = async (
  req,
  res
) => {
  if (!req.file) {
    return res.status(400).json({
      error:
        'Envie um arquivo .xlsx.',
    })
  }

  try {
    const workbook = xlsx.read(
      req.file.buffer,
      {
        type: 'buffer',
      }
    )

    const nomePlanilha =
      workbook.SheetNames[0]

    const planilha =
      workbook.Sheets[nomePlanilha]

    const linhas =
      xlsx.utils.sheet_to_json(planilha)

    let adicionados = 0
    let ignorados = 0

    for (const linha of linhas) {
      const email =
        linha.email ||
        linha.Email ||
        linha.EMAIL

      if (!email) continue

      if (
        !String(email).endsWith(
          '@aluno.etec.sp.gov.br'
        )
      ) {
        ignorados++
        continue
      }

      try {
        await db(
          'authorized_emails'
        ).insert({
          email: String(email)
            .toLowerCase(),
        })

        adicionados++
      } catch {
        ignorados++
      }
    }

    return res.json({
      message:
        'Importação concluída.',
      adicionados,
      ignorados,
    })
  } catch (err) {
    console.error(err)

    return res.status(500).json({
      error:
        'Erro ao processar planilha.',
    })
  }
}

// ----------------------------------------------------------
// SUMMARY
// ----------------------------------------------------------
const summary = async (req, res) => {
  try {
    const hoje = new Date()
      .toISOString()
      .slice(0, 10)

    const [receitaTotal] =
      await db('orders')
        .whereNot({ status: 'cancelado' })
        .sum('total as valor')

    const [receitaHoje] =
      await db('orders')
        .whereNot({ status: 'cancelado' })
        .whereRaw(
          'DATE(created_at) = ?',
          [hoje]
        )
        .sum('total as valor')

    const [pedidosHoje] =
      await db('orders')
        .whereNot({ status: 'cancelado' })
        .whereRaw(
          'DATE(created_at) = ?',
          [hoje]
        )
        .count('* as total')

    const [totalAlunos] =
      await db('users')
        .where({ role: 'student' })
        .count('* as total')

    const statusCountsRows =
      await db('orders')
        .select('status')
        .count('* as total')
        .groupBy('status')

    const status_counts = statusCountsRows.map((row) => ({
      status: row.status,
      total: Number(row.total),
    }))

    const top_produtos =
      await db('order_items')
        .join('orders', 'order_items.order_id', '=', 'orders.id')
        .whereNot('orders.status', 'cancelado')
        .select('order_items.product_name')
        .sum('order_items.quantity as total_vendido')
        .groupBy('order_items.product_name')
        .orderBy('total_vendido', 'desc')
        .limit(5)

    const esgotados =
      await db('products')
        .where({ stock: 0 })
        .select('id', 'name', 'stock', 'min_stock')

    const baixoEstoque =
      await db('products')
        .whereRaw('stock > 0 AND stock <= min_stock')
        .select('id', 'name', 'stock', 'min_stock')

    return res.json({
      receita_total:
        receitaTotal?.valor || 0,

      receita_hoje:
        receitaHoje?.valor || 0,

      pedidos_hoje:
        pedidosHoje?.total || 0,

      total_alunos:
        Number(totalAlunos?.total) || 0,

      status_counts,

      top_produtos: top_produtos.map((p) => ({
        product_name: p.product_name,
        total_vendido: Number(p.total_vendido),
      })),

      alerta_estoque: {
        esgotado: esgotados,
        baixo: baixoEstoque,
      },
    })
  } catch (err) {
    console.error(err)

    return res.status(500).json({
      error:
        'Erro ao gerar relatório.',
    })
  }
}

// ----------------------------------------------------------
// GET /api/users/reports/period
// ----------------------------------------------------------
const periodReport = async (req, res) => {
  const { from, to } = req.query

  if (!from || !to) {
    return res.status(400).json({ error: 'Informe o período (from e to).' })
  }

  try {
    const pedidosQuery = db('orders')
      .whereNot({ status: 'cancelado' })
      .whereRaw('DATE(created_at) BETWEEN ? AND ?', [from, to])

    const [receita] = await pedidosQuery.clone().sum('total as valor')
    const [pedidos] = await pedidosQuery.clone().count('* as total')

    const porDia = await pedidosQuery
      .clone()
      .select(db.raw('DATE(created_at) as dia'))
      .sum('total as receita')
      .count('* as pedidos')
      .groupByRaw('DATE(created_at)')
      .orderBy('dia', 'asc')

    const topProdutosPeriodo = await db('order_items')
      .join('orders', 'order_items.order_id', '=', 'orders.id')
      .whereNot('orders.status', 'cancelado')
      .whereRaw('DATE(orders.created_at) BETWEEN ? AND ?', [from, to])
      .select('order_items.product_name')
      .sum('order_items.quantity as total_vendido')
      .groupBy('order_items.product_name')
      .orderBy('total_vendido', 'desc')
      .limit(5)

    return res.json({
      receita: receita?.valor || 0,
      pedidos: Number(pedidos?.total) || 0,

      por_dia: porDia.map((d) => ({
        dia: d.dia,
        receita: d.receita || 0,
        pedidos: Number(d.pedidos),
      })),

      top_produtos: topProdutosPeriodo.map((p) => ({
        product_name: p.product_name,
        total_vendido: Number(p.total_vendido),
      })),
    })
  } catch (err) {
    console.error(err)

    return res.status(500).json({
      error: 'Erro ao gerar relatório do período.',
    })
  }
}

// ----------------------------------------------------------
// GET POLYGON
// ----------------------------------------------------------
const getPolygon = async (
  req,
  res
) => {
  try {
    const pontos = await db(
      'geo_polygon'
    ).orderBy('order_index', 'asc')

    return res.json(pontos)
  } catch (err) {
    return res.status(500).json({
      error:
        'Erro ao buscar polígono.',
    })
  }
}

// ----------------------------------------------------------
// SAVE POLYGON
// ----------------------------------------------------------
const savePolygon = async (
  req,
  res
) => {
  const { points } = req.body

  if (
    !points ||
    !Array.isArray(points) ||
    points.length < 3
  ) {
    return res.status(400).json({
      error:
        'O polígono precisa ter ao menos 3 pontos.',
    })
  }

  try {
    await db('geo_polygon').del()

    const inserir = points.map(
      (p, index) => ({
        order_index: index,
        latitude: parseFloat(
          p.latitude
        ),
        longitude: parseFloat(
          p.longitude
        ),
      })
    )

    await db('geo_polygon').insert(
      inserir
    )

    return res.json({
      message:
        'Polígono salvo.',
    })
  } catch (err) {
    console.error(err)

    return res.status(500).json({
      error:
        'Erro ao salvar polígono.',
    })
  }
}

// ----------------------------------------------------------
// CHECK LOCATION
// ----------------------------------------------------------
const checkLocation = async (
  req,
  res
) => {
  const {
    latitude,
    longitude,
  } = req.body

  if (
    latitude === undefined ||
    longitude === undefined
  ) {
    return res.status(400).json({
      error:
        'Informe latitude e longitude.',
    })
  }

  try {
    const polygon = await db(
      'geo_polygon'
    ).orderBy('order_index', 'asc')

    if (polygon.length < 3) {
      return res.json({
        dentro: true,
      })
    }

    const dentro =
      pontoEstaNoPoligono(
        parseFloat(latitude),
        parseFloat(longitude),
        polygon
      )

    return res.json({
      dentro,

      message: dentro
        ? 'Dentro da área.'
        : 'Fora da área.',
    })
  } catch (err) {
    console.error(err)

    return res.status(500).json({
      error:
        'Erro ao verificar localização.',
    })
  }
}

export {
  list,
  listEmails,
  addEmail,
  removeEmail,
  importEmails,
  summary,
  periodReport,
  getPolygon,
  savePolygon,
  checkLocation,
}