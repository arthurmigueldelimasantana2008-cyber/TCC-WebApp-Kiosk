// migrations/001_create_tables.js

export async function up(knex) {

  await knex.schema.createTable('authorized_emails', (table) => {
    table.increments('id').primary()
    table.string('email').notNullable().unique()
    table.timestamps(true, true)
  })

  await knex.schema.createTable('users', (table) => {
    table.increments('id').primary()
    table.string('name').notNullable()
    table.string('email').notNullable().unique()
    table.string('password').notNullable()
    table.string('serie').nullable()
    table.string('turma').nullable()

    table
      .enu('role', ['student', 'admin'])
      .defaultTo('student')

    table.string('refresh_token').nullable()

    table.timestamps(true, true)
  })

  await knex.schema.createTable('geo_polygon', (table) => {
    table.increments('id').primary()

    table.integer('order_index').notNullable()

    table.decimal('latitude', 10, 8).notNullable()

    table.decimal('longitude', 11, 8).notNullable()

    table.timestamps(true, true)
  })

  await knex.schema.createTable('products', (table) => {
    table.increments('id').primary()

    table.string('name').notNullable()

    table.string('description').nullable()

    table.decimal('price', 8, 2).notNullable()

    table.integer('stock').defaultTo(0)

    table.integer('min_stock').defaultTo(5)

    table.string('category').nullable()

    table.string('image').nullable()

    table.boolean('available').defaultTo(true)

    table.timestamps(true, true)
  })

  await knex.schema.createTable('orders', (table) => {
    table.increments('id').primary()

    table
      .integer('user_id')
      .references('id')
      .inTable('users')
      .onDelete('SET NULL')
      .nullable()

    table.string('order_number').notNullable().unique()

    table.decimal('total', 8, 2).notNullable()

    table
      .enu('status', [
        'recebido',
        'preparando',
        'pronto',
        'entregue',
      ])
      .defaultTo('recebido')

    table
      .enu('payment_method', [
        'pix',
        'credito',
        'debito',
        'dinheiro',
      ])
      .defaultTo('dinheiro')

    table.timestamps(true, true)
  })

  await knex.schema.createTable('order_items', (table) => {
    table.increments('id').primary()

    table
      .integer('order_id')
      .references('id')
      .inTable('orders')
      .onDelete('CASCADE')
      .notNullable()

    table
      .integer('product_id')
      .references('id')
      .inTable('products')
      .onDelete('SET NULL')
      .nullable()

    table.string('product_name').notNullable()

    table.integer('quantity').notNullable()

    table.decimal('unit_price', 8, 2).notNullable()
  })
}

export async function down(knex) {
  await knex.schema.dropTableIfExists('order_items')
  await knex.schema.dropTableIfExists('orders')
  await knex.schema.dropTableIfExists('products')
  await knex.schema.dropTableIfExists('geo_polygon')
  await knex.schema.dropTableIfExists('users')
  await knex.schema.dropTableIfExists('authorized_emails')
}