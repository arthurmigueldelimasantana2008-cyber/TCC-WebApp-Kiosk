import dotenv from 'dotenv'
dotenv.config()

import knex from 'knex'

const db = knex({
  client: 'pg',

  connection: {
    connectionString: process.env.DATABASE_URL,
    ssl: {
      rejectUnauthorized: false,
    },
  },

  pool: {
    min: 2,
    max: 10,
  },

  migrations: {
    directory: './migrations',
  },

  seeds: {
    directory: './seeds',
  },
})

export default db