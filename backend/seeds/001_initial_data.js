import bcrypt from 'bcryptjs'

export async function seed(knex) {

  await knex('order_items').del()
  await knex('orders').del()
  await knex('products').del()
  await knex('categories').del()
  await knex('geo_polygon').del()
  await knex('users').del()
  await knex('authorized_emails').del()

  const [lanches, bebidas] = await knex('categories')
    .insert([
      { name: 'Lanches', order_index: 0 },
      { name: 'Bebidas', order_index: 1 },
    ])
    .returning(['id', 'name'])

  await knex('authorized_emails').insert([
    { email: 'ana@aluno.etec.sp.gov.br' },
    { email: 'carlos@aluno.etec.sp.gov.br' },
    { email: 'maria@aluno.etec.sp.gov.br' },
  ])

  const senhaAluno = await bcrypt.hash('aluno123', 10)

  const senhaAdmin = await bcrypt.hash('admin123', 10)

  await knex('users').insert([
    {
      name: 'Administrador',
      email: 'admin@totemfood.com.br',
      password: senhaAdmin,
      role: 'admin',
    },

    {
      name: 'Ana Silva',
      email: 'ana@aluno.etec.sp.gov.br',
      password: senhaAluno,
      serie: '2º EM',
      turma: 'A',
      role: 'student',
    },
  ])

  await knex('products').insert([
    {
      name: 'Pão de Queijo',
      description: 'Tradicional',
      price: 4.5,
      stock: 30,
      min_stock: 5,
      category_id: lanches.id,
      image: '🧀',
      available: true,
    },

    {
      name: 'Coxinha',
      description: 'Frango com catupiry',
      price: 6,
      stock: 20,
      min_stock: 5,
      category_id: lanches.id,
      image: '🍗',
      available: true,
    },

    {
      name: 'Água',
      description: '500ml',
      price: 2.5,
      stock: 50,
      min_stock: 10,
      category_id: bebidas.id,
      image: '💧',
      available: true,
    },
  ])
}