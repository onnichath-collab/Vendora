const UserModel = require('../models/users')
 
const validateUser = (data) => {
  const errors = []
  if (!data.firstname) errors.push('กรุณากรอกชื่อ')
  if (!data.lastname)  errors.push('กรุณากรอกนามสกุล')
  if (!data.email)     errors.push('กรุณากรอกอีเมล')
  if (!data.password)  errors.push('กรุณากรอกรหัสผ่าน')
  return errors
}
 
const getAll = async (req, res, next) => {
  try {
    const users = await UserModel.findAll()
    res.json(users)
  } catch (error) {
    next(error)
  }
}
 
const getById = async (req, res, next) => {
  try {
    const user = await UserModel.findById(req.params.id)
    if (!user) return res.status(404).json({ message: 'ไม่พบผู้ใช้' })
    res.json(user)
  } catch (error) {
    next(error)
  }
}
 
const register = async (req, res, next) => {
  try {
    const errors = validateUser(req.body)
    if (errors.length > 0) return res.status(400).json({ message: 'กรอกข้อมูลไม่ครบ', errors })
 
    const existing = await UserModel.findByEmail(req.body.email)
    if (existing) return res.status(400).json({ message: 'อีเมลนี้มีอยู่แล้ว' })
 
    const result = await UserModel.create({
      firstname:     req.body.firstname,
      lastname:      req.body.lastname,
      email:         req.body.email,
      password_hash: req.body.password, // TODO: bcrypt hash ก่อนเก็บ
      role:          req.body.role || 'customer',
    })
    res.status(201).json({ message: 'สมัครสมาชิกสำเร็จ', data: result })
  } catch (error) {
    next(error)
  }
}
 
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body
    const user = await UserModel.findByEmail(email)
    // TODO: เปรียบเทียบด้วย bcrypt.compare เมื่อใช้ hash จริง
    if (!user || user.password_hash !== password) {
      return res.status(401).json({ message: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' })
    }
    const { password_hash, ...safeUser } = user
    res.json({ message: 'เข้าสู่ระบบสำเร็จ', data: safeUser })
  } catch (error) {
    next(error)
  }
}
const remove = async (req, res, next) => {
  try {
    const user = await UserModel.findById(req.params.id)
    if (!user) return res.status(404).json({ message: 'ไม่พบผู้ใช้' })

    await UserModel.remove(req.params.id)
    res.json({ message: 'ลบผู้ใช้สำเร็จ' })
  } catch (error) {
    next(error)
  }
}
const update = async (req, res, next) => {
  try {
    const user = await UserModel.findById(req.params.id)
    if (!user) return res.status(404).json({ message: 'ไม่พบผู้ใช้' })

    const result = await UserModel.update(req.params.id, req.body)
    res.json({ message: 'อัปเดตข้อมูลสำเร็จ', data: result })
  } catch (error) {
    next(error)
  }
}

module.exports = { getAll, getById, register, login, update, remove }  // เพิ่ม update
 