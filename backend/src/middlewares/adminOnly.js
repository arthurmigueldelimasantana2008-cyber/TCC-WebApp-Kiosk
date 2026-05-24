const adminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      error: 'Acesso restrito. Apenas administradores.',
    })
  }

  next()
}

export default adminOnly