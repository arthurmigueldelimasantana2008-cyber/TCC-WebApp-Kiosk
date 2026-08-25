import dotenv from 'dotenv'
dotenv.config()

const requiredEnvVars = ['JWT_SECRET', 'JWT_REFRESH_SECRET', 'DATABASE_URL']

const missingEnvVars = requiredEnvVars.filter((key) => !process.env[key])

if (missingEnvVars.length > 0) {
  console.error(
    `❌ Variáveis de ambiente obrigatórias ausentes: ${missingEnvVars.join(', ')}`
  )
  process.exit(1)
}

if (!process.env.FRONTEND_URL) {
  console.warn(
    '⚠️  FRONTEND_URL não definida — CORS vai aceitar requisições de qualquer origem (*). Defina em produção.'
  )
}

import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'

import db from './config/database.js'

import authRoutes from './routes/auth.js'
import productRoutes from './routes/products.js'
import categoryRoutes from './routes/categories.js'
import orderRoutes from './routes/orders.js'
import userRoutes from './routes/users.js'
import setupRoutes from './routes/setup.js'

const app = express()

app.use(helmet())

app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  credentials: true,
}))

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { error: 'Muitas tentativas. Tente novamente em alguns minutos.' },
  standardHeaders: true,
  legacyHeaders: false,
})

app.use('/api/auth', authLimiter)

app.use(express.json())

app.use(express.urlencoded({
  extended: true,
}))

app.use('/api/auth', authRoutes)
app.use('/api/products', productRoutes)
app.use('/api/categories', categoryRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/users', userRoutes)
app.use('/api', setupRoutes)

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    app: 'TotemFood API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  })
})

app.use((req, res) => {
  res.status(404).json({
    error: `Rota ${req.method} ${req.path} não encontrada.`,
  })
})

app.use((err, req, res, next) => {
  console.error(err)

  res.status(500).json({
    error: 'Erro interno do servidor.',
  })
})

const PORT = process.env.PORT || 3001

db.migrate.latest()
  .then(() => {
    console.log('✅ Banco pronto')

    app.listen(PORT, () => {
      console.log(`🚀 API rodando em http://localhost:${PORT}`)
    })
  })
  .catch((err) => {
    console.error('❌ Erro banco:', err)
  })

export default app