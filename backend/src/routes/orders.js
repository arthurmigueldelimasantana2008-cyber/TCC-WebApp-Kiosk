import express from 'express'

const router = express.Router()

import auth from '../middlewares/auth.js'
import adminOnly from '../middlewares/adminOnly.js'

import {
  create,
  mine,
  listAll,
  updateStatus,
} from '../controllers/orderController.js'

router.post('/', auth, create)

router.get('/mine', auth, mine)

router.get('/', auth, adminOnly, listAll)

router.patch('/:id/status', auth, adminOnly, updateStatus)

export default router