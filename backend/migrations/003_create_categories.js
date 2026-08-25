export async function up(knex) {
  await knex.schema.createTable('categories', (table) => {
    table.increments('id').primary()
    table.string('name').notNullable().unique()
    table.string('icon').nullable()
    table.integer('order_index').notNullable().defaultTo(0)
    table.timestamps(true, true)
  })

  // Migra as categorias já usadas em products (texto livre) para linhas reais,
  // preservando os nomes existentes e garantindo que "Geral" sempre exista.
  const existentes = await knex('products')
    .distinct('category')
    .whereNotNull('category')

  const nomes = [...new Set([
    'Lanches', 'Bebidas', 'Doces', 'Saudável', 'Geral',
    ...existentes.map((r) => r.category),
  ])]

  await knex('categories').insert(
    nomes.map((name, index) => ({ name, order_index: index }))
  )

  await knex.schema.alterTable('products', (table) => {
    table
      .integer('category_id')
      .references('id')
      .inTable('categories')
      .onDelete('SET NULL')
      .nullable()
  })

  const categorias = await knex('categories').select('id', 'name')
  const mapaIdPorNome = Object.fromEntries(categorias.map((c) => [c.name, c.id]))
  const idGeral = mapaIdPorNome['Geral']

  const produtos = await knex('products').select('id', 'category')

  for (const p of produtos) {
    await knex('products')
      .where({ id: p.id })
      .update({ category_id: mapaIdPorNome[p.category] || idGeral })
  }

  await knex.schema.alterTable('products', (table) => {
    table.dropColumn('category')
  })
}

export async function down(knex) {
  await knex.schema.alterTable('products', (table) => {
    table.string('category').nullable()
  })

  const categorias = await knex('categories').select('id', 'name')
  const mapaNomePorId = Object.fromEntries(categorias.map((c) => [c.id, c.name]))

  const produtos = await knex('products').select('id', 'category_id')

  for (const p of produtos) {
    await knex('products')
      .where({ id: p.id })
      .update({ category: mapaNomePorId[p.category_id] || 'Geral' })
  }

  await knex.schema.alterTable('products', (table) => {
    table.dropColumn('category_id')
  })

  await knex.schema.dropTableIfExists('categories')
}
