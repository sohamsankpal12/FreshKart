const mongoose = require('mongoose')

const productSchema = new mongoose.Schema({
  name:          { type: String,  required: true, trim: true },
  categoryId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  price:         { type: Number,  required: true },
  originalPrice: { type: Number,  default: null },
  stock:         { type: Number,  default: 0 },
  rating:        { type: Number,  default: 4.5 },
  reviews:       { type: Number,  default: 0 },
  image:         { type: String,  default: '' },
  description:   { type: String,  default: '' },
  badge:         { type: String,  default: null },
  unit:          { type: String,  default: '' },
}, { timestamps: true })

module.exports = mongoose.model('Product', productSchema)
