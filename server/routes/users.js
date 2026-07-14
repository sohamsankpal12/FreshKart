const router = require('express').Router()
const bcrypt = require('bcryptjs')
const User   = require('../models/User')

// GET /api/users — admin only
router.get('/', async (req, res) => {
  try {
    const users = await User.find({}, '-password').sort({ createdAt: -1 })
    res.json(users)
  } catch (e) { res.status(500).json({ message: e.message }) }
})

// PATCH /api/users/:id — update profile (name/email)
router.patch('/:id', async (req, res) => {
  try {
    const { fullName, email } = req.body
    const update = {}
    if (fullName) update.fullName = fullName.trim()
    if (email)    update.email    = email.toLowerCase().trim()

    // email duplicate check (skip self)
    if (email) {
      const existing = await User.findOne({ email: email.toLowerCase().trim(), _id: { $ne: req.params.id } })
      if (existing) return res.status(409).json({ message: 'Email already in use by another account.' })
    }

    const user = await User.findByIdAndUpdate(req.params.id, update, { new: true, select: '-password' })
    if (!user) return res.status(404).json({ message: 'User not found.' })
    res.json(user)
  } catch (e) { res.status(500).json({ message: e.message }) }
})

// PATCH /api/users/:id/password — change password
router.patch('/:id/password', async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body
    const user = await User.findById(req.params.id)
    if (!user) return res.status(404).json({ message: 'User not found.' })

    const match = await bcrypt.compare(currentPassword, user.password)
    if (!match) return res.status(401).json({ message: 'Current password is incorrect.' })

    user.password = await bcrypt.hash(newPassword, 10)
    await user.save()
    res.json({ message: 'Password updated successfully.' })
  } catch (e) { res.status(500).json({ message: e.message }) }
})

// DELETE /api/users/:id
router.delete('/:id', async (req, res) => {
  try { await User.findByIdAndDelete(req.params.id); res.json({ success: true }) }
  catch (e) { res.status(500).json({ message: e.message }) }
})

module.exports = router
