const CartModel = require('../models/cart')
 
// GET /api/cart/:user_id — ดูสินค้าในตะกร้า
const getCart = async (req, res, next) => {
  try {
    const items = await CartModel.findByUser(req.params.user_id)
    res.json(items)
  } catch (error) {
    next(error)
  }
}
 
// POST /api/cart — เพิ่มสินค้าลงตะกร้า
const addItem = async (req, res, next) => {
  try {
    const { user_id, product_id, quantity } = req.body
    const errors = []
    if (!user_id)    errors.push('กรุณาระบุ user_id')
    if (!product_id) errors.push('กรุณาระบุ product_id')
    if (errors.length > 0) return res.status(400).json({ message: 'กรอกข้อมูลไม่ครบ', errors })
 
    const result = await CartModel.addItem({ user_id, product_id, quantity: quantity || 1 })
    res.json({ message: 'insert ok', data: result })
  } catch (error) {
    next(error)
  }
}
 
// PUT /api/cart — แก้ไขจำนวนสินค้าในตะกร้า
const updateQuantity = async (req, res, next) => {
  try {
    const { user_id, product_id, quantity } = req.body
    if (!user_id || !product_id || !quantity) {
      return res.status(400).json({ message: 'กรุณาระบุ user_id, product_id และ quantity' })
    }
 
    // ถ้า quantity <= 0 ให้ลบออกจากตะกร้าเลย
    if (quantity <= 0) {
      await CartModel.removeItem({ user_id, product_id })
      return res.json({ message: 'delete ok' })
    }
 
    const result = await CartModel.updateQuantity({ user_id, product_id, quantity })
    res.json({ message: 'update ok', data: result })
  } catch (error) {
    next(error)
  }
}
 
// DELETE /api/cart — ลบสินค้าออกจากตะกร้า
const removeItem = async (req, res, next) => {
  try {
    const { user_id, product_id } = req.body
    if (!user_id || !product_id) {
      return res.status(400).json({ message: 'กรุณาระบุ user_id และ product_id' })
    }
    const result = await CartModel.removeItem({ user_id, product_id })
    res.json({ message: 'delete ok', data: result })
  } catch (error) {
    next(error)
  }
}
 
module.exports = { getCart, addItem, updateQuantity, removeItem }