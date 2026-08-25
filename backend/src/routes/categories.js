import express from 'express'

const router = express.Router()

import auth from '../middlewares/auth.js'
import adminOnly from '../middlewares/adminOnly.js'

import {
  list,
  create,
  update,
  reorder,
  remove,
} from '../controllers/categoryController.js'

router.get('/', list)

router.post('/', auth, adminOnly, create)

// Precisa vir antes de "/:id" para o Express não capturar "reorder" como :id
router.put('/reorder', auth, adminOnly, reorder)

router.put('/:id', auth, adminOnly, update)

router.delete('/:id', auth, adminOnly, remove)

export default router
