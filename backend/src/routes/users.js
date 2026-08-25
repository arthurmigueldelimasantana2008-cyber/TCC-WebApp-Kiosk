import express from 'express'
import multer from 'multer'

const router = express.Router()

import auth from '../middlewares/auth.js'
import adminOnly from '../middlewares/adminOnly.js'

import {
  list,
  listEmails,
  addEmail,
  removeEmail,
  importEmails,
  summary,
  periodReport,
  getPolygon,
  savePolygon,
  checkLocation,
} from '../controllers/userController.js'

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 5 * 1024 * 1024,
  },

  fileFilter: (req, file, cb) => {
    if (
      file.mimetype.includes('spreadsheet') ||
      file.mimetype.includes('excel')
    ) {
      cb(null, true)
    } else {
      cb(new Error('Apenas arquivos Excel (.xlsx) são aceitos.'))
    }
  },
})

router.get('/', auth, adminOnly, list)

router.get('/emails', auth, adminOnly, listEmails)

router.post('/emails', auth, adminOnly, addEmail)

router.delete('/emails/:id', auth, adminOnly, removeEmail)

router.post(
  '/emails/import',
  auth,
  adminOnly,
  upload.single('file'),
  importEmails
)

router.get('/reports/summary', auth, adminOnly, summary)

router.get('/reports/period', auth, adminOnly, periodReport)

router.get('/geo/polygon', auth, getPolygon)

router.put('/geo/polygon', auth, adminOnly, savePolygon)

router.post('/geo/check', auth, checkLocation)

export default router