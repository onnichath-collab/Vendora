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
      <a href="../orders/index.html" class="nav-icon" title="ออเดอร์ของฉัน">📦</a>
      <a href="index.html" class="nav-icon cart-badge" data-count="0" title="ตะกร้า">🛒</a>
      <button onclick="logout()" style="cursor:pointer;background:transparent;border:1px solid var(--border);padding:0 14px;height:36px;border-radius:20px;font-size:12px;color:var(--text2);font-family:'DM Sans',sans-serif;transition:all .2s;" onmouseover="this.style.borderColor='var(--danger)';this.style.color='var(--danger)'" onmouseout="this.style.borderColor='var(--border)';this.style.color='var(--text2)'">ออกจากระบบ</button>
    `
  } else {
    icons.innerHTML = `
      <a href="../auth/index.html" class="nav-icon" title="เข้าสู่ระบบ">👤</a>
      <a href="index.html" class="nav-icon cart-badge" data-count="0">🛒</a>
    `
  }
}

function logout() {
  if (!confirm('ออกจากระบบใช่ไหมครับ?')) return
  localStorage.removeItem('user')
  location.href = '../auth/index.html'
}

function getCart() { return JSON.parse(localStorage.getItem('cart') || '[]') }
function saveCart(cart) { localStorage.setItem('cart', JSON.stringify(cart)) }

function renderCart() {
  const cart = getCart()
  const container = document.getElementById('cartItems')
  const summary   = document.getElementById('cartSummary')

  if (!cart.length) {
    container.innerHTML = `<div style="text-align:center;padding:80px;color:var(--text3)">
      <p style="font-size:32px">🛒</p><p style="margin-top:12px">ตะกร้าว่างเปล่า</p>
      <a href="../../index.html" class="btn btn-primary btn-sm" style="margin-top:20px">เลือกสินค้า</a>
    </div>`
    summary.style.display = 'none'
    return
  }

  const total = cart.reduce((s, i) => s + i.price * i.quantity, 0)

  container.innerHTML = cart.map(item => `
    <div class="cart-item fade-up">
      <div class="cart-item-img" style="overflow:hidden;border-radius:6px;background:var(--bg3);">
        ${item.image_url
          ? `<img src="${item.image_url}" alt="${item.name}" style="width:100%;height:100%;object-fit:cover;">`
          : `<span style="font-size:24px;display:flex;align-items:center;justify-content:center;height:100%;">🛍️</span>`
        }
      </div>
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">฿${Number(item.price).toLocaleString()}</div>
      </div>
      <div class="cart-item-qty">
        <button class="qty-btn" onclick="changeQty(${item.id}, -1)">−</button>
        <span>${item.quantity}</span>
        <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
      </div>
      <div class="cart-item-subtotal">฿${Number(item.price * item.quantity).toLocaleString()}</div>
      <button class="cart-remove" onclick="removeItem(${item.id})">✕</button>
    </div>
  `).join('')

  document.getElementById('cartTotal2').textContent = '฿' + total.toLocaleString()
  summary.style.display = 'block'
}

function changeQty(id, delta) {
  let cart = getCart()
  const item = cart.find(i => i.id === id)
  if (!item) return
  item.quantity += delta
  if (item.quantity <= 0) cart = cart.filter(i => i.id !== id)
  saveCart(cart)
  renderCart()
}

function removeItem(id) {
  saveCart(getCart().filter(i => i.id !== id))
  renderCart()
  showToast('ลบสินค้าออกจากตะกร้าแล้ว')
}

async function checkout() {
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  if (!user) return showToast('กรุณาเข้าสู่ระบบก่อน', true) || (location.href = '../auth/index.html')

  const cart = getCart()
  if (!cart.length) return showToast('ตะกร้าว่างเปล่า', true)

  const address = document.getElementById('shippingAddress').value.trim()
  if (!address) return showToast('กรุณากรอกที่อยู่จัดส่ง', true)

  const items = cart.map(i => ({ product_id: i.id, quantity: i.quantity, unit_price: i.price }))

  try {
    const res = await fetch('http://localhost:3000/api/orders', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: user.id, shipping_address: address, items })
    })
    const data = await res.json()
    if (!res.ok) return showToast(data.message || 'สั่งซื้อไม่สำเร็จ', true)
    localStorage.removeItem('cart')
    showToast('สั่งซื้อสำเร็จ!')
    setTimeout(() => location.href = '../orders/index.html', 1000)
  } catch(e) {
    showToast('เกิดข้อผิดพลาด', true)
  }
}

renderNav()
renderCart()