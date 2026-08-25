export async function up(knex) {
  await knex.raw(`ALTER TABLE orders DROP CONSTRAINT orders_status_check`)

  await knex.raw(`
    ALTER TABLE orders
    ADD CONSTRAINT orders_status_check
    CHECK (status IN ('recebido', 'preparando', 'pronto', 'entregue', 'cancelado'))
  `)
}

export async function down(knex) {
  await knex.raw(`ALTER TABLE orders DROP CONSTRAINT orders_status_check`)

  await knex.raw(`
    ALTER TABLE orders
    ADD CONSTRAINT orders_status_check
    CHECK (status IN ('recebido', 'preparando', 'pronto', 'entregue'))
  `)
}
