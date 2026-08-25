import express from 'express'

const router = express.Router()

import auth from '../middlewares/auth.js'
import adminOnly from '../middlewares/adminOnly.js'

import {
  create,
  mine,
  listAll,
  updateStatus,
  cancel,
} from '../controllers/orderController.js'

router.post('/', auth, create)

router.get('/mine', auth, mine)

router.get('/', auth, adminOnly, listAll)

router.patch('/:id/status', auth, adminOnly, updateStatus)

router.patch('/:id/cancel', auth, cancel)

export default router