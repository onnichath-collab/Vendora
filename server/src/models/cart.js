const { pool } = require('../config/db')

const findByUser = async (user_id) => {
  const [rows] = await pool.query(`
    SELECT cart_items.*, products.name, products.price, products.image_url, products.stock
    FROM cart_items
    JOIN products ON cart_items.product_id = products.id
    WHERE cart_items.user_id = ?
  `, [user_id])
  return rows
}

const addItem = async (data) => {
  const { user_id, product_id, quantity } = data
  const [result] = await pool.query(`
    INSERT INTO cart_items (user_id, product_id, quantity)
    VALUES (?, ?, ?)
    ON DUPLICATE KEY UPDATE quantity = quantity + ?
  `, [user_id, product_id, quantity || 1, quantity || 1])
  return result
}

const updateQuantity = async (data) => {
  const { user_id, product_id, quantity } = data
  const [result] = await pool.query(
    'UPDATE cart_items SET quantity = ? WHERE user_id = ? AND product_id = ?',
    [quantity, user_id, product_id]
  )
  return result
}

const removeItem = async (data) => {
  const { user_id, product_id } = data
  const [result] = await pool.query(
    'DELETE FROM cart_items WHERE user_id = ? AND product_id = ?',
    [user_id, product_id]
  )
  return result
}

const clearCart = async (user_id) => {
  const [result] = await pool.query('DELETE FROM cart_items WHERE user_id = ?', [user_id])
  return result
}

module.exports = { findByUser, addItem, updateQuantity, removeItem, clearCart }