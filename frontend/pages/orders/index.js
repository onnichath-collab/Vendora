function showToast(msg, isError = false) {
  const t = document.getElementById('toast')
  t.textContent = msg
  t.className = 'toast show' + (isError ? ' error' : '')
  setTimeout(() => t.classList.remove('show'), 2500)
}

function renderNav() {
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  const icons = document.getElementById('navIcons')
  if (user) {
    icons.innerHTML = `
      <a href="../cart/index.html" class="nav-icon cart-badge" data-count="0" title="ตะกร้า">🛒</a>
      <button onclick="logout()" style="cursor:pointer;background:transparent;border:1px solid var(--border);padding:0 14px;height:36px;border-radius:20px;font-size:12px;color:var(--text2);font-family:'DM Sans',sans-serif;letter-spacing:.3px;transition:all .2s;" onmouseover="this.style.borderColor='var(--danger)';this.style.color='var(--danger)'" onmouseout="this.style.borderColor='var(--border)';this.style.color='var(--text2)'">ออกจากระบบ</button>
    `
  } else {
    icons.innerHTML = `
      <a href="../auth/index.html" class="nav-icon" title="เข้าสู่ระบบ">👤</a>
      <a href="../cart/index.html" class="nav-icon cart-badge" data-count="0">🛒</a>
    `
  }
  const cart = JSON.parse(localStorage.getItem('cart') || '[]')
  const count = cart.reduce((s, i) => s + i.quantity, 0)
  document.querySelector('.cart-badge')?.setAttribute('data-count', count)
}

function logout() {
  if (!confirm('ออกจากระบบใช่ไหมครับ?')) return
  localStorage.removeItem('user')
  location.href = '../auth/index.html'
}

const STATUS_LABEL = {
  pending: 'รอชำระ', paid: 'ชำระแล้ว',
  shipped: 'จัดส่งแล้ว', delivered: 'ได้รับแล้ว', cancelled: 'ยกเลิก'
}

async function init() {
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  if (!user) return location.href = '../auth/index.html'

  try {
    const res = await fetch(`http://localhost:3000/api/orders/user/${user.id}`)
    const orders = await res.json()

    // ดึงรายการสินค้าของทุกออเดอร์
    const ordersWithItems = await Promise.all(orders.map(async (o) => {
      const r = await fetch(`http://localhost:3000/api/orders/${o.id}`)
      const detail = await r.json()
      return { ...o, items: detail.items || [] }
    }))

    renderOrders(ordersWithItems)
  } catch(e) {
    document.getElementById('orderList').innerHTML = `<div style="text-align:center;padding:60px;color:var(--text3)">⚠️ โหลดออเดอร์ไม่ได้</div>`
  }
}

function renderOrders(orders) {
  const container = document.getElementById('orderList')
  if (!orders.length) {
    container.innerHTML = `<div style="text-align:center;padding:80px;color:var(--text3)">
      <p style="font-size:32px">📦</p>
      <p style="margin-top:12px">ยังไม่มีออเดอร์</p>
      <a href="../../index.html" style="display:inline-block;margin-top:20px;padding:11px 24px;background:var(--accent2);color:#fff;text-decoration:none;border-radius:3px;font-size:13px;">เลือกสินค้า</a>
    </div>`
    return
  }
  container.innerHTML = orders.map((o, i) => {
    const itemList = o.items.length
      ? o.items.map(item => `
          <div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--border);">
            <div style="font-size:20px;">🛍️</div>
            <div style="flex:1;">
              <div style="font-size:13px;color:var(--text);">${item.product_name}</div>
              <div style="font-size:11px;color:var(--text3);">จำนวน ${item.quantity} ชิ้น × ฿${Number(item.unit_price).toLocaleString()}</div>
            </div>
            <div style="font-family:'Cormorant Garamond',serif;font-size:16px;color:var(--accent2);">฿${Number(item.unit_price * item.quantity).toLocaleString()}</div>
          </div>`).join('')
      : '<div style="font-size:12px;color:var(--text3);padding:8px 0;">ไม่มีข้อมูลสินค้า</div>'

    return `
    <div class="order-card fade-up" style="animation-delay:${i*.06}s">
      <div class="order-header">
        <span class="order-id">#${o.id}</span>
        <span class="badge badge-${o.status}">${STATUS_LABEL[o.status] || o.status}</span>
      </div>
      <div style="margin:12px 0;">${itemList}</div>
      <div class="order-meta" style="margin-top:8px;">
        <span style="font-family:'Cormorant Garamond',serif;font-size:18px;color:var(--accent2);">รวม ฿${Number(o.total_price).toLocaleString()}</span>
        <span>${new Date(o.created_at).toLocaleDateString('th-TH')}</span>
      </div>
      <div class="order-address">📍 ${o.shipping_address}</div>
    </div>`
  }).join('')
}

renderNav()
init()