import express from 'express'

const router = express.Router()

import auth from '../middlewares/auth.js'
import adminOnly from '../middlewares/adminOnly.js'

import {
  list,
  getById,
  create,
  update,
  remove,
  restock,
} from '../controllers/productController.js'

router.get('/', list)

router.get('/:id', getById)

router.post('/', auth, adminOnly, create)

router.put('/:id', auth, adminOnly, update)

router.delete('/:id', auth, adminOnly, remove)

router.patch('/:id/stock', auth, adminOnly, restock)

export default router