const { pool } = require('../config/db')

const findAll = async () => {
  const [rows] = await pool.query(`
    SELECT orders.*, users.firstname, users.lastname, users.email
    FROM orders
    JOIN users ON orders.user_id = users.id
    ORDER BY orders.created_at DESC
  `)
  return rows
}

const findByUser = async (user_id) => {
  const [rows] = await pool.query(`
    SELECT * FROM orders
    WHERE user_id = ?
    ORDER BY created_at DESC
  `, [user_id])
  return rows
}

const findById = async (id) => {
  const [order] = await pool.query('SELECT * FROM orders WHERE id = ?', [id])
  if (!order[0]) return null

  const [items] = await pool.query(`
    SELECT order_items.*, products.name AS product_name, products.image_url
    FROM order_items
    JOIN products ON order_items.product_id = products.id
    WHERE order_items.order_id = ?
  `, [id])

  return { ...order[0], items }
}

const create = async (data) => {
  const { user_id, shipping_address, items } = data
  const conn = await pool.getConnection()
  try {
    await conn.beginTransaction()

    const total_price = items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0)

    const [orderResult] = await conn.query(
      'INSERT INTO orders (user_id, total_price, shipping_address) VALUES (?, ?, ?)',
      [user_id, total_price, shipping_address]
    )
    const order_id = orderResult.insertId

    for (const item of items) {
      await conn.query(
        'INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)',
        [order_id, item.product_id, item.quantity, item.unit_price]
      )
      // ลด stock ตามจำนวนที่สั่ง
      await conn.query(
        'UPDATE products SET stock = stock - ? WHERE id = ?',
        [item.quantity, item.product_id]
      )
    }

    await conn.commit()
    return orderResult
  } catch (err) {
    await conn.rollback()
    throw err
  } finally {
    conn.release()
  }
}

const updateStatus = async (id, status) => {
  const [result] = await pool.query(
    'UPDATE orders SET status = ? WHERE id = ?',
    [status, parseInt(id)]
  )
  return result
}
const remove = async (id) => {
  const conn = await pool.getConnection()
  try {
    await conn.beginTransaction()

    // ลบ order_items ก่อน เพราะมี foreign key อ้างอิง orders
    await conn.query('DELETE FROM order_items WHERE order_id = ?', [id])
    await conn.query('DELETE FROM orders WHERE id = ?', [id])

    await conn.commit()
  } catch (err) {
    await conn.rollback()
    throw err
  } finally {
    conn.release()
  }
}
const update = async (id, data) => {
  const { shipping_address, total_price } = data
  const [result] = await pool.query(
    'UPDATE orders SET shipping_address = ?, total_price = ? WHERE id = ?',
    [shipping_address, total_price, id]
  )
  return result
}

module.exports = { findAll, findByUser, findById, create, update, updateStatus, remove }  // เพิ่ม update

