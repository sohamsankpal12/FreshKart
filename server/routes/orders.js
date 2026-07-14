const router = require('express').Router()
const Order  = require('../models/Order')

// GET /api/orders  — admin: all orders, ?userId=<id> for customer
router.get('/', async (req, res) => {
  try {
    const filter = req.query.userId ? { userId: req.query.userId } : {}
    const orders = await Order.find(filter)
      .populate('userId', 'fullName email')
      .sort({ createdAt: -1 })
    res.json(orders)
  } catch (e) { res.status(500).json({ message: e.message }) }
})

// GET /api/orders/:id
router.get('/:id', async (req, res) => {
  try {
    const o = await Order.findById(req.params.id).populate('userId', 'fullName email')
    if (!o) return res.status(404).json({ message: 'Order not found' })
    res.json(o)
  } catch (e) { res.status(500).json({ message: e.message }) }
})

// POST /api/orders  — place order
router.post('/', async (req, res) => {
  try {
    const { userId, cart, address } = req.body
    const items = cart.map((i) => ({ productId: i._id || i.id, name: i.name, price: i.price, qty: i.qty }))
    const total = items.reduce((s, i) => s + i.price * i.qty, 0)
    const order = await Order.create({ userId, items, address, total, status: 'pending' })
    res.status(201).json(order)
  } catch (e) { res.status(400).json({ message: e.message }) }
})

// PATCH /api/orders/:id  — update status
router.patch('/:id', async (req, res) => {
  try {
    const o = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true })
    if (!o) return res.status(404).json({ message: 'Order not found' })
    res.json(o)
  } catch (e) { res.status(400).json({ message: e.message }) }
})

// DELETE /api/orders/:id
router.delete('/:id', async (req, res) => {
  try { await Order.findByIdAndDelete(req.params.id); res.json({ success: true }) }
  catch (e) { res.status(500).json({ message: e.message }) }
})

module.exports = router
