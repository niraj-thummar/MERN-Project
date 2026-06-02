const express = require('express')
const router = express.Router()
const { getHodReport, downloadHodReport } = require('../controllers/reportController')
const authenticateToken = require('../middlewares/auth')
const { isHOD } = require('../middlewares/roles')

// Debug endpoint to check authentication
router.get('/debug', authenticateToken, (req, res) => {
  res.json({
    success: true,
    user: {
      id: req.user.id,
      role: req.user.role
    },
    message: `Authenticated as HOD with ID: ${req.user.id}`
  })
})

// Download HOD report as CSV - MORE SPECIFIC ROUTE FIRST
router.get('/hod/download', authenticateToken, isHOD, downloadHodReport)

// HOD report route - only HODs can access - LESS SPECIFIC ROUTE AFTER
router.get('/hod', authenticateToken, isHOD, getHodReport)

module.exports = router