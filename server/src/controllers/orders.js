const OrderModel = require('../models/orders')
const CartModel = require('../models/cart')
 
// GET /api/orders — ดึงออเดอร์ทั้งหมด (admin)
const getAll = async (req, res, next) => {
  try {
    const orders = await OrderModel.findAll()
    res.json(orders)
  } catch (error) {
    next(error)
  }
}
 
// GET /api/orders/user/:user_id — ดึงออเดอร์ของ user คนนั้น
const getByUser = async (req, res, next) => {
  try {
    const orders = await OrderModel.findByUser(req.params.user_id)
    res.json(orders)
  } catch (error) {
    next(error)
  }
}
 
// GET /api/orders/:id — ดึงออเดอร์ตาม id พร้อมรายการสินค้าในออเดอร์
const getById = async (req, res, next) => {
  try {
    const order = await OrderModel.findById(req.params.id)
    if (!order) return res.status(404).json({ message: 'ไม่พบออเดอร์' })
    res.json(order)
  } catch (error) {
    next(error)
  }
}
 
// POST /api/orders — สร้างออเดอร์ใหม่
const create = async (req, res, next) => {
  try {
    const { user_id, shipping_address, items } = req.body
    const errors = []
    if (!user_id)          errors.push('กรุณาระบุ user_id')
    if (!shipping_address) errors.push('กรุณากรอกที่อยู่จัดส่ง')
    if (!items || items.length === 0) errors.push('กรุณาเลือกสินค้าอย่างน้อย 1 รายการ')
    if (errors.length > 0) return res.status(400).json({ message: 'กรอกข้อมูลไม่ครบ', errors })
 
    const result = await OrderModel.create(req.body)
 
    // ล้างตะกร้าหลัง checkout สำเร็จ
    await CartModel.clearCart(user_id)
    res.json({ message: 'insert ok', data: result })
  } catch (error) {
    next(error)
  }
}
 
// PATCH /api/orders/:id/status — อัปเดตสถานะออเดอร์ (admin)
const updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body
    if (!status) return res.status(400).json({ message: 'กรุณาระบุ status' })
 
    const result = await OrderModel.updateStatus(req.params.id, status)
    res.json({ message: 'update ok', data: result })
  } catch (error) {
    next(error)
  }
}
// DELETE /api/orders/:id — ลบออเดอร์
const remove = async (req, res, next) => {
  try {
    const order = await OrderModel.findById(req.params.id)
    if (!order) return res.status(404).json({ message: 'ไม่พบออเดอร์' })

    await OrderModel.remove(req.params.id)
    res.json({ message: 'ลบออเดอร์สำเร็จ' })
  } catch (error) {
    next(error)
  }
}
// PUT /api/orders/:id — อัปเดตออเดอร์
const update = async (req, res, next) => {
  try {
    const order = await OrderModel.findById(req.params.id)
    if (!order) return res.status(404).json({ message: 'ไม่พบออเดอร์' })

    const result = await OrderModel.update(req.params.id, req.body)
    res.json({ message: 'อัปเดตออเดอร์สำเร็จ', data: result })
  } catch (error) {
    next(error)
  }
}

module.exports = { getAll, getByUser, getById, create, update, updateStatus, remove }  // เพิ่ม update

 
