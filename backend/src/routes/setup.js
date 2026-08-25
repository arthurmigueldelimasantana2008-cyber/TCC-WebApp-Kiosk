import express from 'express'
import bcrypt from 'bcryptjs'
import db from '../config/database.js'

const router = express.Router()

router.get('/setup-seed', async (req, res) => {
  const { key } = req.query

  if (!process.env.SETUP_SEED_KEY || key !== process.env.SETUP_SEED_KEY) {
    return res.status(403).json({ error: 'Chave inválida.' })
  }

  try {
    await db('order_items').del()
    await db('orders').del()
    await db('products').del()
    await db('geo_polygon').del()
    await db('users').del()
    await db('authorized_emails').del()

    const nomesCategorias = ['Lanches', 'Bebidas', 'Doces', 'Saudável']
    const categoriasExistentes = await db('categories').whereIn('name', nomesCategorias)
    const faltando = nomesCategorias.filter(
      (n) => !categoriasExistentes.some((c) => c.name === n)
    )

    if (faltando.length > 0) {
      const [{ maxOrder }] = await db('categories').max('order_index as maxOrder')
      await db('categories').insert(
        faltando.map((name, i) => ({ name, order_index: (maxOrder ?? -1) + 1 + i }))
      )
    }

    const categorias = await db('categories').whereIn('name', nomesCategorias)
    const catId = Object.fromEntries(categorias.map((c) => [c.name, c.id]))

    await db('authorized_emails').insert([
      { email: 'ana@aluno.etec.sp.gov.br' },
      { email: 'carlos@aluno.etec.sp.gov.br' },
      { email: 'maria@aluno.etec.sp.gov.br' },
      { email: 'joao@aluno.etec.sp.gov.br' },
      { email: 'lucia@aluno.etec.sp.gov.br' },
    ])

    const hashAluno = await bcrypt.hash('aluno123', 10)
    const hashAdmin = await bcrypt.hash('admin123', 10)

    await db('users').insert([
      { name: 'Administrador', email: 'admin@totemfood.com.br', password: hashAdmin, role: 'admin' },
      { name: 'Ana Silva', email: 'ana@aluno.etec.sp.gov.br', password: hashAluno, serie: '2º EM', turma: 'A', role: 'student' },
      { name: 'Carlos Souza', email: 'carlos@aluno.etec.sp.gov.br', password: hashAluno, serie: '1º EM', turma: 'B', role: 'student' },
      { name: 'Maria Oliveira', email: 'maria@aluno.etec.sp.gov.br', password: hashAluno, serie: '3º EM', turma: 'C', role: 'student' },
    ])

    await db('geo_polygon').insert([
      { order_index: 0, latitude: -23.5630, longitude: -46.6543 },
      { order_index: 1, latitude: -23.5625, longitude: -46.6510 },
      { order_index: 2, latitude: -23.5615, longitude: -46.6490 },
      { order_index: 3, latitude: -23.5605, longitude: -46.6495 },
      { order_index: 4, latitude: -23.5608, longitude: -46.6530 },
      { order_index: 5, latitude: -23.5620, longitude: -46.6550 },
    ])

    await db('products').insert([
      { name: 'Pão de Queijo', description: 'Crocante por fora, macio por dentro', price: 4.50, stock: 30, min_stock: 5, category_id: catId['Lanches'], image: '🧀', available: true },
      { name: 'Coxinha de Frango', description: 'Artesanal com catupiry', price: 6.00, stock: 20, min_stock: 5, category_id: catId['Lanches'], image: '🍗', available: true },
      { name: 'Suco de Laranja', description: 'Natural espremido na hora, 300ml', price: 5.00, stock: 15, min_stock: 3, category_id: catId['Bebidas'], image: '🍊', available: true },
      { name: 'Água Mineral', description: 'Sem gás, 500ml', price: 2.50, stock: 50, min_stock: 10, category_id: catId['Bebidas'], image: '💧', available: true },
      { name: 'Sanduíche Natural', description: 'Pão integral, peito de peru, queijo e alface', price: 9.00, stock: 10, min_stock: 3, category_id: catId['Lanches'], image: '🥪', available: true },
      { name: 'Brigadeiro', description: 'Chocolate belga artesanal', price: 3.50, stock: 25, min_stock: 5, category_id: catId['Doces'], image: '🍫', available: true },
      { name: 'Café', description: 'Coado tradicional, 150ml', price: 3.00, stock: 0, min_stock: 5, category_id: catId['Bebidas'], image: '☕', available: false },
      { name: 'Iogurte com Granola', description: 'Iogurte grego com granola e mel', price: 7.50, stock: 8, min_stock: 3, category_id: catId['Saudável'], image: '🥛', available: true },
    ])

    res.json({
      success: true,
      message: '✅ Banco populado com sucesso! Agora REMOVA esta rota por segurança.',
      usuarios: [
        { email: 'admin@totemfood.com.br', senha: 'admin123', role: 'admin' },
        { email: 'ana@aluno.etec.sp.gov.br', senha: 'aluno123', role: 'student' },
        { email: 'carlos@aluno.etec.sp.gov.br', senha: 'aluno123', role: 'student' },
      ],
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: err.message })
  }
})

export default router