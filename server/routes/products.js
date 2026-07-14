const router  = require('express').Router()
const Product = require('../models/Product')

// GET /api/products  — optional ?category=<id>&search=<query>
router.get('/', async (req, res) => {
  try {
    const filter = {}
    if (req.query.category) filter.categoryId = req.query.category
    if (req.query.search) {
      const q = req.query.search
      filter.$or = [
        { name:        { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
      ]
    }
    const products = await Product.find(filter).populate('categoryId', 'name slug')
    res.json(products)
  } catch (e) { res.status(500).json({ message: e.message }) }
})

// GET /api/products/:id
router.get('/:id', async (req, res) => {
  try {
    const p = await Product.findById(req.params.id).populate('categoryId', 'name slug')
    if (!p) return res.status(404).json({ message: 'Product not found' })
    res.json(p)
  } catch (e) { res.status(500).json({ message: e.message }) }
})

// POST /api/products
router.post('/', async (req, res) => {
  try { res.status(201).json(await Product.create(req.body)) }
  catch (e) { res.status(400).json({ message: e.message }) }
})

// PUT /api/products/:id
router.put('/:id', async (req, res) => {
  try {
    const p = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
    if (!p) return res.status(404).json({ message: 'Product not found' })
    res.json(p)
  } catch (e) { res.status(400).json({ message: e.message }) }
})

// DELETE /api/products/:id
router.delete('/:id', async (req, res) => {
  try { await Product.findByIdAndDelete(req.params.id); res.json({ success: true }) }
  catch (e) { res.status(500).json({ message: e.message }) }
})

module.exports = router
