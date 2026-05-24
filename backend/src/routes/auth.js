import express from 'express'

const router = express.Router()

import {
  login,
  register,
  refresh,
  logout,
} from '../controllers/authController.js'

router.post('/login', login)

router.post('/register', register)

router.post('/refresh', refresh)

router.post('/logout', logout)

export default router