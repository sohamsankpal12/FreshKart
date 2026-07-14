const router  = require('express').Router()
const bcrypt  = require('bcryptjs')
const User    = require('../models/User')

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { fullName, email, password } = req.body
    if (!fullName || !email || !password)
      return res.status(400).json({ message: 'All fields are required.' })

    const existing = await User.findOne({ email: email.toLowerCase().trim() })
    if (existing)
      return res.status(409).json({ message: 'Email already registered.' })

    const hashed = await bcrypt.hash(password, 10)
    const user   = await User.create({ fullName, email, password: hashed, role: 'customer' })

    const { password: _pw, ...safeUser } = user.toObject()
    res.status(201).json(safeUser)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password)
      return res.status(400).json({ message: 'Email and password required.' })

    const user = await User.findOne({ email: email.toLowerCase().trim() })
    if (!user)
      return res.status(401).json({ message: 'Invalid email or password.' })

    const match = await bcrypt.compare(password, user.password)
    if (!match)
      return res.status(401).json({ message: 'Invalid email or password.' })

    const { password: _pw, ...safeUser } = user.toObject()
    res.json(safeUser)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = router
