import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

import db from '../config/database.js'
import { sanitizeText } from '../utils/validate.js'

// ----------------------------------------------------------
// ACCESS TOKEN
// ----------------------------------------------------------
const generateAccessToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
    },

    process.env.JWT_SECRET,

    {
      expiresIn:
        process.env.ACCESS_TOKEN_EXPIRES || '15m',
    }
  )
}

// ----------------------------------------------------------
// REFRESH TOKEN
// ----------------------------------------------------------
const generateRefreshToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
    },

    process.env.JWT_REFRESH_SECRET,

    {
      expiresIn:
        process.env.REFRESH_TOKEN_EXPIRES || '30d',
    }
  )
}

// ----------------------------------------------------------
// POST /api/auth/login
// ----------------------------------------------------------
const login = async (req, res) => {
  const { password } = req.body
  const email = req.body.email
    ? String(req.body.email).trim().toLowerCase()
    : ''

  if (!email || !password) {
    return res.status(400).json({
      error: 'Email e senha são obrigatórios.',
    })
  }

  try {
    const user = await db('users')
      .where({ email })
      .first()

    if (!user) {
      return res.status(401).json({
        error: 'Credenciais inválidas.',
      })
    }

    const senhaCorreta =
      await bcrypt.compare(
        password,
        user.password
      )

    if (!senhaCorreta) {
      return res.status(401).json({
        error: 'Credenciais inválidas.',
      })
    }

    const accessToken =
      generateAccessToken(user)

    const refreshToken =
      generateRefreshToken(user)

    await db('users')
      .where({ id: user.id })
      .update({
        refresh_token: refreshToken,
      })

    return res.json({
      accessToken,
      refreshToken,

      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        serie: user.serie,
        turma: user.turma,
        role: user.role,
      },
    })
  } catch (err) {
    console.error(err)

    return res.status(500).json({
      error: 'Erro interno do servidor.',
    })
  }
}

// ----------------------------------------------------------
// POST /api/auth/register
// ----------------------------------------------------------
const register = async (req, res) => {
  const { password } = req.body

  const email = req.body.email
    ? String(req.body.email).trim().toLowerCase()
    : ''

  const nameResult = sanitizeText(req.body.name, { max: 100 })
  const serieResult = sanitizeText(req.body.serie, { max: 20 })
  const turmaResult = sanitizeText(req.body.turma, { max: 20 })

  if (nameResult.error) return res.status(400).json({ error: `Nome: ${nameResult.error}` })
  if (serieResult.error) return res.status(400).json({ error: `Série: ${serieResult.error}` })
  if (turmaResult.error) return res.status(400).json({ error: `Turma: ${turmaResult.error}` })

  const name = nameResult.value
  const serie = serieResult.value
  const turma = turmaResult.value

  if (
    !name ||
    !email ||
    !password ||
    !serie ||
    !turma
  ) {
    return res.status(400).json({
      error: 'Todos os campos são obrigatórios.',
    })
  }

  if (
    !email.endsWith(
      '@aluno.etec.sp.gov.br'
    )
  ) {
    return res.status(400).json({
      error:
        'Use apenas email institucional.',
    })
  }

  if (password.length < 6) {
    return res.status(400).json({
      error:
        'Senha deve ter ao menos 6 caracteres.',
    })
  }

  try {
    const autorizado = await db(
      'authorized_emails'
    )
      .where({ email })
      .first()

    if (!autorizado) {
      return res.status(403).json({
        error:
          'Email não autorizado.',
      })
    }

    const jaExiste = await db('users')
      .where({ email })
      .first()

    if (jaExiste) {
      return res.status(409).json({
        error:
          'Email já cadastrado.',
      })
    }

    const hashSenha =
      await bcrypt.hash(password, 10)

    const [{ id }] = await db('users')
      .insert({
        name,
        email,
        password: hashSenha,
        serie,
        turma,
        role: 'student',
      })
      .returning('id')

    return res.status(201).json({
      message:
        'Cadastro realizado com sucesso.',
      id,
    })
  } catch (err) {
    console.error(err)

    return res.status(500).json({
      error: 'Erro interno do servidor.',
    })
  }
}

// ----------------------------------------------------------
// POST /api/auth/refresh
// ----------------------------------------------------------
const refresh = async (req, res) => {
  const { refreshToken } = req.body

  if (!refreshToken) {
    return res.status(400).json({
      error:
        'Refresh token não fornecido.',
    })
  }

  try {
    const decoded = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET
    )

    const user = await db('users')
      .where({
        id: decoded.id,
        refresh_token: refreshToken,
      })
      .first()

    if (!user) {
      return res.status(401).json({
        error:
          'Refresh token inválido.',
      })
    }

    const novoAccessToken =
      generateAccessToken(user)

    return res.json({
      accessToken: novoAccessToken,
    })
  } catch (err) {
    return res.status(401).json({
      error:
        'Refresh token expirado ou inválido.',
    })
  }
}

// ----------------------------------------------------------
// POST /api/auth/logout
// ----------------------------------------------------------
const logout = async (req, res) => {
  const { refreshToken } = req.body

  if (refreshToken) {
    try {
      const decoded =
        jwt.decode(refreshToken)

      if (decoded?.id) {
        await db('users')
          .where({ id: decoded.id })
          .update({
            refresh_token: null,
          })
      }
    } catch (_) {}
  }

  return res.json({
    message:
      'Logout realizado com sucesso.',
  })
}

export {
  login,
  register,
  refresh,
  logout,
}