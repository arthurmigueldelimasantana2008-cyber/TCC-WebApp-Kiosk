import db from '../config/database.js'
import { sanitizeText } from '../utils/validate.js'

// ----------------------------------------------------------
// GET /api/categories
// ----------------------------------------------------------
const list = async (req, res) => {
  try {
    const categories = await db('categories').orderBy('order_index', 'asc')
    return res.json(categories)
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Erro ao buscar categorias.' })
  }
}

// ----------------------------------------------------------
// POST /api/categories
// ----------------------------------------------------------
const create = async (req, res) => {
  const nameResult = sanitizeText(req.body.name, { max: 50 })
  const iconResult = sanitizeText(req.body.icon, { max: 8 })

  if (nameResult.error) return res.status(400).json({ error: `Nome: ${nameResult.error}` })
  if (iconResult.error) return res.status(400).json({ error: `Ícone: ${iconResult.error}` })

  const name = nameResult.value || ''
  const icon = iconResult.value || null

  if (!name) {
    return res.status(400).json({ error: 'Nome da categoria é obrigatório.' })
  }

  try {
    const [{ maxOrder }] = await db('categories').max('order_index as maxOrder')
    const nextOrder = (maxOrder ?? -1) + 1

    const [category] = await db('categories')
      .insert({ name, icon, order_index: nextOrder })
      .returning(['id', 'name', 'icon', 'order_index'])

    return res.status(201).json(category)
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Já existe uma categoria com esse nome.' })
    }

    console.error(err)
    return res.status(500).json({ error: 'Erro ao criar categoria.' })
  }
}

// ----------------------------------------------------------
// PUT /api/categories/:id
// ----------------------------------------------------------
const update = async (req, res) => {
  const { id } = req.params
  const nameResult = sanitizeText(req.body.name, { max: 50 })
  const iconResult = sanitizeText(req.body.icon, { max: 8 })

  if (nameResult.error) return res.status(400).json({ error: `Nome: ${nameResult.error}` })
  if (iconResult.error) return res.status(400).json({ error: `Ícone: ${iconResult.error}` })

  const name = nameResult.value
  const icon = iconResult.value

  if (name !== undefined && !name) {
    return res.status(400).json({ error: 'Nome da categoria não pode ser vazio.' })
  }

  try {
    const category = await db('categories').where({ id }).first()

    if (!category) {
      return res.status(404).json({ error: 'Categoria não encontrada.' })
    }

    const [updated] = await db('categories')
      .where({ id })
      .update({
        name: name !== undefined ? name : category.name,
        icon: icon !== undefined ? icon : category.icon,
      })
      .returning(['id', 'name', 'icon', 'order_index'])

    return res.json(updated)
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Já existe uma categoria com esse nome.' })
    }

    console.error(err)
    return res.status(500).json({ error: 'Erro ao atualizar categoria.' })
  }
}

// ----------------------------------------------------------
// PUT /api/categories/reorder
// ----------------------------------------------------------
const reorder = async (req, res) => {
  const { order } = req.body

  if (!order || !Array.isArray(order) || order.length === 0) {
    return res.status(400).json({ error: 'Informe a lista de IDs na nova ordem.' })
  }

  const trx = await db.transaction()

  try {
    for (let i = 0; i < order.length; i++) {
      await trx('categories').where({ id: order[i] }).update({ order_index: i })
    }

    await trx.commit()
    return res.json({ message: 'Ordem atualizada.' })
  } catch (err) {
    await trx.rollback()
    console.error(err)
    return res.status(500).json({ error: 'Erro ao reordenar categorias.' })
  }
}

// ----------------------------------------------------------
// DELETE /api/categories/:id
// ----------------------------------------------------------
const remove = async (req, res) => {
  try {
    const category = await db('categories').where({ id: req.params.id }).first()

    if (!category) {
      return res.status(404).json({ error: 'Categoria não encontrada.' })
    }

    // Produtos dessa categoria ficam sem categoria (ON DELETE SET NULL),
    // não são removidos.
    await db('categories').where({ id: req.params.id }).del()

    return res.json({ message: 'Categoria removida.' })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Erro ao remover categoria.' })
  }
}

export { list, create, update, reorder, remove }
