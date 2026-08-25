import db from '../config/database.js'

// ----------------------------------------------------------
// GET /api/products
// ----------------------------------------------------------
const list = async (req, res) => {
  try {
    const products = await db('products')
      .leftJoin('categories', 'products.category_id', '=', 'categories.id')
      .select(
        'products.*',
        'categories.name as category_name',
        'categories.icon as category_icon'
      )
      .orderBy('categories.order_index', 'asc')
      .orderBy('products.name', 'asc')

    return res.json(products)
  } catch (err) {
    console.error('Erro ao listar produtos:', err)

    return res.status(500).json({
      error: 'Erro ao buscar produtos.',
    })
  }
}

// ----------------------------------------------------------
// GET /api/products/:id
// ----------------------------------------------------------
const getById = async (req, res) => {
  try {
    const product = await db('products')
      .leftJoin('categories', 'products.category_id', '=', 'categories.id')
      .select(
        'products.*',
        'categories.name as category_name',
        'categories.icon as category_icon'
      )
      .where({ 'products.id': req.params.id })
      .first()

    if (!product) {
      return res.status(404).json({
        error: 'Produto não encontrado.',
      })
    }

    return res.json(product)
  } catch (err) {
    return res.status(500).json({
      error: 'Erro ao buscar produto.',
    })
  }
}

// ----------------------------------------------------------
// POST /api/products
// ----------------------------------------------------------
const create = async (req, res) => {
  const {
    name,
    description,
    price,
    stock,
    min_stock,
    category_id,
    image,
  } = req.body

  if (!name || price === undefined) {
    return res.status(400).json({
      error: 'Nome e preço são obrigatórios.',
    })
  }

  if (isNaN(price) || price <= 0) {
    return res.status(400).json({
      error: 'Preço inválido.',
    })
  }

  try {
    let categoryId = category_id || null

    if (!categoryId) {
      const geral = await db('categories').where({ name: 'Geral' }).first()
      categoryId = geral?.id || null
    }

    const stockValue = parseInt(stock) || 0

    const [{ id }] = await db('products')
      .insert({
        name,
        description: description || '',
        price: parseFloat(price),
        stock: stockValue,
        min_stock: parseInt(min_stock) || 5,
        category_id: categoryId,
        image: image || '🍽️',
        available: stockValue > 0,
      })
      .returning('id')

    const product = await db('products')
      .leftJoin('categories', 'products.category_id', '=', 'categories.id')
      .select('products.*', 'categories.name as category_name', 'categories.icon as category_icon')
      .where({ 'products.id': id })
      .first()

    return res.status(201).json(product)
  } catch (err) {
    console.error('Erro ao criar produto:', err)

    return res.status(500).json({
      error: 'Erro ao criar produto.',
    })
  }
}

// ----------------------------------------------------------
// PUT /api/products/:id
// ----------------------------------------------------------
const update = async (req, res) => {
  const {
    name,
    description,
    price,
    stock,
    min_stock,
    category_id,
    image,
    available,
  } = req.body

  const { id } = req.params

  if (
    price !== undefined &&
    (isNaN(price) || price <= 0)
  ) {
    return res.status(400).json({
      error: 'Preço inválido.',
    })
  }

  try {
    const product = await db('products')
      .where({ id })
      .first()

    if (!product) {
      return res.status(404).json({
        error: 'Produto não encontrado.',
      })
    }

    const stockValue =
      stock !== undefined
        ? parseInt(stock)
        : product.stock

    await db('products')
      .where({ id })
      .update({
        name: name || product.name,

        description:
          description !== undefined
            ? description
            : product.description,

        price:
          price !== undefined
            ? parseFloat(price)
            : product.price,

        stock: stockValue,

        min_stock:
          min_stock !== undefined
            ? parseInt(min_stock)
            : product.min_stock,

        category_id:
          category_id !== undefined
            ? category_id
            : product.category_id,

        image: image || product.image,

        available:
          available !== undefined
            ? available
            : stockValue > 0,
      })

    const updated = await db('products')
      .leftJoin('categories', 'products.category_id', '=', 'categories.id')
      .select('products.*', 'categories.name as category_name', 'categories.icon as category_icon')
      .where({ 'products.id': id })
      .first()

    return res.json(updated)
  } catch (err) {
    console.error('Erro ao atualizar produto:', err)

    return res.status(500).json({
      error: 'Erro ao atualizar produto.',
    })
  }
}

// ----------------------------------------------------------
// DELETE /api/products/:id
// ----------------------------------------------------------
const remove = async (req, res) => {
  try {
    const product = await db('products')
      .where({ id: req.params.id })
      .first()

    if (!product) {
      return res.status(404).json({
        error: 'Produto não encontrado.',
      })
    }

    await db('products')
      .where({ id: req.params.id })
      .del()

    return res.json({
      message: 'Produto removido com sucesso.',
    })
  } catch (err) {
    console.error('Erro ao remover produto:', err)

    return res.status(500).json({
      error: 'Erro ao remover produto.',
    })
  }
}

// ----------------------------------------------------------
// PATCH /api/products/:id/stock
// ----------------------------------------------------------
const restock = async (req, res) => {
  const { quantity } = req.body

  if (
    !quantity ||
    isNaN(quantity) ||
    parseInt(quantity) <= 0
  ) {
    return res.status(400).json({
      error: 'Informe uma quantidade válida maior que zero.',
    })
  }

  try {
    const product = await db('products')
      .where({ id: req.params.id })
      .first()

    if (!product) {
      return res.status(404).json({
        error: 'Produto não encontrado.',
      })
    }

    // Incremento atômico no banco (evita lost update em reposições concorrentes)
    const [updated] = await db('products')
      .where({ id: req.params.id })
      .update({
        stock: db.raw('stock + ?', [parseInt(quantity)]),
        available: true,
      })
      .returning(['stock'])

    return res.json({
      message: 'Estoque atualizado.',
      stock_anterior: product.stock,
      stock_atual: updated.stock,
    })
  } catch (err) {
    console.error('Erro ao repor estoque:', err)

    return res.status(500).json({
      error: 'Erro ao atualizar estoque.',
    })
  }
}

export {
  list,
  getById,
  create,
  update,
  remove,
  restock,
}