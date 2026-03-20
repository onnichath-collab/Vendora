const ProductModel = require('../models/products')
 
const validateProduct = (data) => {
  const errors = []
  if (!data.name)        errors.push('กรุณากรอกชื่อสินค้า')
  if (!data.price)       errors.push('กรุณากรอกราคา')
  if (!data.stock)       errors.push('กรุณากรอกจำนวนสต็อก')
  if (!data.category_id) errors.push('กรุณาเลือกหมวดหมู่')
  return errors
}
 
// GET /api/products — ดึงสินค้าทั้งหมด (กรองด้วย ?category_id=1 ได้)
const getAll = async (req, res, next) => {
  try {
    const { category_id } = req.query
    const products = category_id
      ? await ProductModel.findByCategory(category_id)
      : await ProductModel.findAll()
    res.json(products)
  } catch (error) {
    next(error)
  }
}
 
// GET /api/products/:id — ดึงสินค้าตาม id
const getById = async (req, res, next) => {
  try {
    const product = await ProductModel.findById(req.params.id)
    if (!product) return res.status(404).json({ message: 'ไม่พบสินค้า' })
    res.json(product)
  } catch (error) {
    next(error)
  }
}
 
// POST /api/products — เพิ่มสินค้าใหม่ (admin)
const create = async (req, res, next) => {
  try {
    const errors = validateProduct(req.body)
    if (errors.length > 0) return res.status(400).json({ message: 'กรอกข้อมูลไม่ครบ', errors })
 
    const result = await ProductModel.create(req.body)
    res.json({ message: 'insert ok', data: result })
  } catch (error) {
    next(error)
  }
}
 
// PUT /api/products/:id — แก้ไขสินค้า (admin)
const update = async (req, res, next) => {
  try {
    const result = await ProductModel.update(req.params.id, req.body)
    res.json({ message: 'update ok', data: result })
  } catch (error) {
    next(error)
  }
}
 
// DELETE /api/products/:id — ลบสินค้า (admin)
const remove = async (req, res, next) => {
  try {
    const result = await ProductModel.remove(req.params.id)
    res.json({ message: 'delete ok', data: result })
  } catch (error) {
    next(error)
  }
}
 
module.exports = { getAll, getById, create, update, remove }