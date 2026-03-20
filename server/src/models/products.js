const { pool } = require('../config/db')

const findAll = async () => {
  const [rows] = await pool.query(`
    SELECT products.*, categories.name AS category_name
    FROM products
    JOIN categories ON products.category_id = categories.id
    ORDER BY products.created_at DESC
  `)
  return rows
}

const findById = async (id) => {
  const [rows] = await pool.query(`
    SELECT products.*, categories.name AS category_name
    FROM products
    JOIN categories ON products.category_id = categories.id
    WHERE products.id = ?
  `, [id])
  return rows[0]
}

const findByCategory = async (category_id) => {
  const [rows] = await pool.query(`
    SELECT products.*, categories.name AS category_name
    FROM products
    JOIN categories ON products.category_id = categories.id
    WHERE products.category_id = ?
    ORDER BY products.created_at DESC
  `, [category_id])
  return rows
}

const create = async (data) => {
  const { name, description, price, stock, image_url, category_id } = data
  const [result] = await pool.query(
    'INSERT INTO products (name, description, price, stock, image_url, category_id) VALUES (?, ?, ?, ?, ?, ?)',
    [name, description || '', price, stock || 0, image_url || null, category_id]
  )
  return result
}

const update = async (id, data) => {
  // ดึงข้อมูลเดิมก่อน แล้ว merge กับที่ส่งมา เพื่อรองรับ partial update
  const [existing] = await pool.query('SELECT * FROM products WHERE id = ?', [id])
  if (!existing[0]) return null
  const p = existing[0]

  const name        = data.name        ?? p.name
  const description = data.description ?? p.description
  const price       = data.price       ?? p.price
  const stock       = data.stock       ?? p.stock
  const image_url   = data.image_url   !== undefined ? data.image_url : p.image_url
  const category_id = data.category_id ?? p.category_id

  const [result] = await pool.query(
    'UPDATE products SET name=?, description=?, price=?, stock=?, image_url=?, category_id=? WHERE id=?',
    [name, description, price, stock, image_url, category_id, id]
  )
  return result
}

const remove = async (id) => {
  const [result] = await pool.query('DELETE FROM products WHERE id = ?', [parseInt(id)])
  return result
}

const removeWithItems = async (id) => {
  const conn = await pool.getConnection()
  try {
    await conn.beginTransaction()
    // ลบ order_items ที่อ้างถึงสินค้านี้ก่อน
    await conn.query('DELETE FROM order_items WHERE product_id = ?', [parseInt(id)])
    // ลบ cart_items ที่อ้างถึงสินค้านี้ด้วย
    await conn.query('DELETE FROM cart_items WHERE product_id = ?', [parseInt(id)])
    // แล้วค่อยลบสินค้า
    await conn.query('DELETE FROM products WHERE id = ?', [parseInt(id)])
    await conn.commit()
  } catch (e) {
    await conn.rollback()
    throw e
  } finally {
    conn.release()
  }
}

module.exports = { findAll, findById, findByCategory, create, update, remove, removeWithItems }