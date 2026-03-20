const { pool } = require('../config/db')

const findAll = async () => {
  const [rows] = await pool.query(
    'SELECT id, firstname, lastname, email, role, created_at FROM users'
  )
  return rows
}

const findById = async (id) => {
  const [rows] = await pool.query(
    'SELECT id, firstname, lastname, email, role, created_at FROM users WHERE id = ?',
    [id]
  )
  return rows[0]
}

const findByEmail = async (email) => {
  const [rows] = await pool.query(
    'SELECT * FROM users WHERE email = ?',
    [email]
  )
  return rows[0]
}

const create = async (data) => {
  const { firstname, lastname, email, password_hash, role } = data
  const [result] = await pool.query(
    'INSERT INTO users (firstname, lastname, email, password_hash, role) VALUES (?, ?, ?, ?, ?)',
    [firstname, lastname, email, password_hash, role || 'customer']
  )
  return result
}

const remove = async (id) => {
  const conn = await pool.getConnection()
  try {
    await conn.beginTransaction()

    // ลบ order_items ของ user ก่อน
    await conn.query(`
      DELETE order_items FROM order_items
      JOIN orders ON order_items.order_id = orders.id
      WHERE orders.user_id = ?
    `, [id])

    // ลบ orders ของ user
    await conn.query('DELETE FROM orders WHERE user_id = ?', [id])

    // ลบ cart_items ของ user
    await conn.query('DELETE FROM cart_items WHERE user_id = ?', [id])  // แก้ตรงนี้

    // ลบ user
    await conn.query('DELETE FROM users WHERE id = ?', [id])

    await conn.commit()
  } catch (err) {
    await conn.rollback()
    throw err
  } finally {
    conn.release()
  }
}

const update = async (id, data) => {
  const { firstname, lastname, email, role } = data
  const [result] = await pool.query(
    'UPDATE users SET firstname = ?, lastname = ?, email = ?, role = ? WHERE id = ?',
    [firstname, lastname, email, role, id]
  )
  return result
}

module.exports = { findAll, findById, findByEmail, create, update, remove }