const router   = require('express').Router()
const Category = require('../models/Category')

router.get('/',      async (req, res) => { try { res.json(await Category.find().sort('name')) } catch (e) { res.status(500).json({ message: e.message }) } })
router.post('/',     async (req, res) => { try { res.status(201).json(await Category.create(req.body)) } catch (e) { res.status(400).json({ message: e.message }) } })
router.delete('/:id',async (req, res) => { try { await Category.findByIdAndDelete(req.params.id); res.json({ success: true }) } catch (e) { res.status(500).json({ message: e.message }) } })

module.exports = router
