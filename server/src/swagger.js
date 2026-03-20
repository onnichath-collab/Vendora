const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'Vendora API',
    version: '1.0.0',
    description: 'API สำหรับระบบร้านค้าออนไลน์ Vendora',
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Development server',
    },
  ],
  tags: [
    { name: 'users', description: 'สมัครสมาชิก / เข้าสู่ระบบ' },
    { name: 'products', description: 'จัดการสินค้า' },
    { name: 'orders', description: 'จัดการออเดอร์' },
    { name: 'cart', description: 'ตะกร้าสินค้า' },
  ],
  paths: {

    // ─── USERS ───────────────────────────────────────────
    '/api/users': {
  get: {
    tags: ['users'],
    summary: 'ดึง user ทั้งหมด',
    responses: {
      200: { description: 'สำเร็จ' },
    },
  },
},
'/api/users/{id}': {
  get: {
    tags: ['users'],
    summary: 'ดึง user ตาม id',
    parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
    responses: {
      200: { description: 'สำเร็จ' },
      404: { description: 'ไม่พบผู้ใช้' },
    },
  },
  put: {                                          // ต้องอยู่ข้างใน '/api/users/{id}'
    tags: ['users'],
    summary: 'แก้ไขข้อมูล user',
    parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
    requestBody: {
      required: true,
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              firstname: { type: 'string', example: 'สมชาย' },
              lastname:  { type: 'string', example: 'ใจดี' },
              email:     { type: 'string', example: 'user@example.com' },
              role:      { type: 'string', example: 'customer' },
            },
          },
        },
      },
    },
    responses: {
      200: { description: 'แก้ไขสำเร็จ' },
      404: { description: 'ไม่พบผู้ใช้' },
    },
  },
  delete: {                                       // ต้องอยู่ข้างใน '/api/users/{id}'
    tags: ['users'],
    summary: 'ลบ user',
    parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
    responses: {
      200: { description: 'ลบสำเร็จ' },
      404: { description: 'ไม่พบผู้ใช้' },
    },
  },
},                                               // ปิด '/api/users/{id}'
'/api/users/register': {
  post: {
    tags: ['users'],
    summary: 'สมัครสมาชิก',
    requestBody: {
      required: true,
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['firstname', 'lastname', 'email', 'password'],
            properties: {
              firstname: { type: 'string', example: 'สมชาย' },
              lastname:  { type: 'string', example: 'ใจดี' },
              email:     { type: 'string', example: 'user@example.com' },
              password:  { type: 'string', example: '123456' },
            },
          },
        },
      },
    },
    responses: {
      201: { description: 'สมัครสำเร็จ' },
      400: { description: 'อีเมลซ้ำ' },
    },
  },
},
'/api/users/login': {
  post: {
    tags: ['users'],
    summary: 'เข้าสู่ระบบ',
    requestBody: {
      required: true,
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['email', 'password'],
            properties: {
              email:    { type: 'string', example: 'user@example.com' },
              password: { type: 'string', example: '123456' },
            },
          },
        },
      },
    },
    responses: {
      200: { description: 'เข้าสู่ระบบสำเร็จ' },
      401: { description: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' },
    },
  },
},


  // ─── PRODUCTS ────────────────────────────────────────
  '/api/products': {
    get: {
      tags: ['products'],
      summary: 'ดึงสินค้าทั้งหมด (กรองด้วย category_id ได้)',
      parameters: [
        { name: 'category_id', in: 'query', required: false, schema: { type: 'integer' }, description: 'กรองตามหมวดหมู่' },
      ],
      responses: { 200: { description: 'สำเร็จ' } },
    },
    post: {
      tags: ['products'],
      summary: 'เพิ่มสินค้าใหม่ (admin)',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['name', 'price', 'stock', 'category_id'],
              properties: {
                name: { type: 'string', example: 'เสื้อยืดสีขาว' },
                description: { type: 'string', example: 'Cotton 100%' },
                price: { type: 'number', example: 199 },
                stock: { type: 'integer', example: 50 },
                image_url: { type: 'string', example: 'https://...' },
                category_id: { type: 'integer', example: 1 },
              },
            },
          },
        },
      },
      responses: { 201: { description: 'เพิ่มสำเร็จ' } },
    },
  },
  '/api/products/{id}': {
    get: {
      tags: ['products'],
      summary: 'ดึงสินค้าตาม id',
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
      responses: { 200: { description: 'สำเร็จ' }, 404: { description: 'ไม่พบสินค้า' } },
    },
    put: {
      tags: ['products'],
      summary: 'แก้ไขสินค้า (admin)',
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                description: { type: 'string' },
                price: { type: 'number' },
                stock: { type: 'integer' },
                image_url: { type: 'string' },
                category_id: { type: 'integer' },
              },
            },
          },
        },
      },
      responses: { 200: { description: 'แก้ไขสำเร็จ' }, 404: { description: 'ไม่พบสินค้า' } },
    },
    delete: {
      tags: ['products'],
      summary: 'ลบสินค้า (admin)',
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
      responses: { 200: { description: 'ลบสำเร็จ' }, 404: { description: 'ไม่พบสินค้า' } },
    },
  },

  // ─── ORDERS ──────────────────────────────────────────
  '/api/orders': {
    get: {
      tags: ['orders'],
      summary: 'ดึงออเดอร์ทั้งหมด (admin)',
      responses: { 200: { description: 'สำเร็จ' } },
    },
    post: {
      tags: ['orders'],
      summary: 'สร้างออเดอร์ใหม่',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['user_id', 'shipping_address', 'items'],
              properties: {
                user_id: { type: 'integer', example: 2 },
                shipping_address: { type: 'string', example: '123 ถนนสุขุมวิท กรุงเทพฯ' },
                items: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      product_id: { type: 'integer', example: 1 },
                      quantity: { type: 'integer', example: 2 },
                      unit_price: { type: 'number', example: 199 },
                    },
                  },
                },
              },
            },
          },
        },
      },
      responses: { 201: { description: 'สั่งซื้อสำเร็จ' } },
    },
  },
  '/api/orders/user/{user_id}': {
    get: {
      tags: ['orders'],
      summary: 'ดึงออเดอร์ของ user',
      parameters: [{ name: 'user_id', in: 'path', required: true, schema: { type: 'integer' } }],
      responses: { 200: { description: 'สำเร็จ' } },
    },
  },
  '/api/orders/{id}': {
    get: {
      tags: ['orders'],
      summary: 'ดึงออเดอร์ตาม id พร้อมรายการสินค้า',
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
      responses: { 200: { description: 'สำเร็จ' }, 404: { description: 'ไม่พบออเดอร์' } },
    },
  },
  '/api/orders/{id}/status': {
    patch: {
      tags: ['orders'],
      summary: 'อัปเดตสถานะออเดอร์ (admin)',
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['status'],
              properties: {
                status: {
                  type: 'string',
                  enum: ['pending', 'paid', 'shipped', 'delivered', 'cancelled'],
                  example: 'shipped',
                },
              },
            },
          },
        },
      },
      responses: { 200: { description: 'อัปเดตสำเร็จ' }, 404: { description: 'ไม่พบออเดอร์' } },
    },
  },

  // ─── CART ────────────────────────────────────────────
  '/api/cart/{user_id}': {
    get: {
      tags: ['cart'],
      summary: 'ดูสินค้าในตะกร้า',
      parameters: [{ name: 'user_id', in: 'path', required: true, schema: { type: 'integer' } }],
      responses: { 200: { description: 'สำเร็จ' } },
    },
  },
  '/api/cart': {
    post: {
      tags: ['cart'],
      summary: 'เพิ่มสินค้าลงตะกร้า',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['user_id', 'product_id'],
              properties: {
                user_id: { type: 'integer', example: 2 },
                product_id: { type: 'integer', example: 3 },
                quantity: { type: 'integer', example: 1 },
              },
            },
          },
        },
      },
      responses: { 201: { description: 'เพิ่มสำเร็จ' } },
    },
    put: {
      tags: ['cart'],
      summary: 'แก้ไขจำนวนสินค้าในตะกร้า',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['user_id', 'product_id', 'quantity'],
              properties: {
                user_id: { type: 'integer', example: 2 },
                product_id: { type: 'integer', example: 3 },
                quantity: { type: 'integer', example: 2 },
              },
            },
          },
        },
      },
      responses: { 200: { description: 'อัปเดตสำเร็จ' } },
    },
    delete: {
      tags: ['cart'],
      summary: 'ลบสินค้าออกจากตะกร้า',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['user_id', 'product_id'],
              properties: {
                user_id: { type: 'integer', example: 2 },
                product_id: { type: 'integer', example: 3 },
              },
            },
          },
        },
      },
      responses: { 200: { description: 'ลบสำเร็จ' } },
    },
  },
},
}

module.exports = swaggerDefinition