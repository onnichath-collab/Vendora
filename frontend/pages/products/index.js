const EMOJI_MAP = { 'เสื้อผ้า':'👕','อิเล็กทรอนิกส์':'📱','ของใช้ในบ้าน':'🏠','default':'🛍️' }
let allProducts = []

function showToast(msg, isError = false) {
  const t = document.getElementById('toast')
  t.textContent = msg
  t.className = 'toast show' + (isError ? ' error' : '')
  setTimeout(() => t.classList.remove('show'), 2500)
}

function renderNav() {
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  const icons = document.getElementById('navIcons')
  const cart = JSON.parse(localStorage.getItem('cart') || '[]')
  const count = cart.reduce((s, i) => s + i.quantity, 0)
  if (user) {
    icons.innerHTML = `
      ${user.role === 'admin' ? `<a href="../admin/index.html" class="nav-icon" style="width:auto;padding:0 12px;border-radius:20px;font-size:12px;">⚙ Admin</a>` : ''}
      <a href="../orders/index.html" class="nav-icon" title="ออเดอร์ของฉัน">📦</a>
      <a href="../cart/index.html" class="nav-icon cart-badge" data-count="${count}" title="ตะกร้า">🛒</a>
      <button onclick="logout()" style="cursor:pointer;background:transparent;border:1px solid var(--border);padding:0 14px;height:36px;border-radius:20px;font-size:12px;color:var(--text2);font-family:'DM Sans',sans-serif;transition:all .2s;" onmouseover="this.style.borderColor='var(--danger)';this.style.color='var(--danger)'" onmouseout="this.style.borderColor='var(--border)';this.style.color='var(--text2)'">ออกจากระบบ</button>
    `
  } else {
    icons.innerHTML = `
      <a href="../auth/index.html" class="nav-icon" title="เข้าสู่ระบบ">👤</a>
      <a href="../cart/index.html" class="nav-icon cart-badge" data-count="${count}" title="ตะกร้า">🛒</a>
    `
  }
}

function logout() {
  if (!confirm('ออกจากระบบใช่ไหมครับ?')) return
  localStorage.removeItem('user')
  renderNav()
  showToast('ออกจากระบบแล้ว')
}

function updateCartBadge() {
  const cart = JSON.parse(localStorage.getItem('cart') || '[]')
  const count = cart.reduce((s, i) => s + i.quantity, 0)
  document.querySelector('.cart-badge')?.setAttribute('data-count', count)
}

function addToCart(product) {
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  if (!user) {
    showToast('กรุณาเข้าสู่ระบบก่อนเพิ่มสินค้า', true)
    setTimeout(() => location.href = '../auth/index.html', 1200)
    return
  }
  let cart = JSON.parse(localStorage.getItem('cart') || '[]')
  const existing = cart.find(i => i.id === product.id)
  if (existing) { existing.quantity++ }
  else { cart.push({ id: product.id, name: product.name, price: product.price, quantity: 1, image_url: product.image_url || null }) }
  localStorage.setItem('cart', JSON.stringify(cart))
  updateCartBadge()
  showToast(`เพิ่ม "${product.name}" ลงตะกร้าแล้ว`)
}

function renderProducts(products) {
  const grid = document.getElementById('productGrid')
  document.getElementById('loadingGrid').style.display = 'none'
  grid.style.display = 'grid'
  if (!products.length) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:60px;color:var(--text3)">ไม่มีสินค้าในหมวดนี้</div>`
    return
  }
  grid.innerHTML = products.map((p, i) => {
    const emoji = EMOJI_MAP[p.category_name] || EMOJI_MAP.default
    const imgContent = p.image_url
      ? `<img src="${p.image_url}" alt="${p.name}" style="width:100%;height:100%;object-fit:cover;position:absolute;inset:0;">`
      : `<span>${emoji}</span>`
    const imgUrl = (p.image_url || '').replace(/'/g, "\\'")
    return `
    <div class="product-card fade-up" style="animation-delay:${i*.06}s">
      <div class="product-img">
        ${imgContent}
        ${p.stock===0 ? '<span class="stock-badge">หมด</span>' : ''}
        <div class="card-overlay">
          <button onclick="event.stopPropagation();addToCart({id:${p.id},name:'${p.name.replace(/'/g,"\\'")}',price:${p.price},image_url:'${imgUrl}'})" ${p.stock===0?'disabled':''}>+ ใส่ตะกร้า</button>
        </div>
      </div>
      <div class="product-info">
        <span class="product-tag">${p.category_name||'สินค้า'}</span>
        <div class="product-name">${p.name}</div>
        <div class="product-price">฿${Number(p.price).toLocaleString()} <span>/ ชิ้น</span></div>
      </div>
    </div>`
  }).join('')
}

function filterCategory(category_id, btn) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'))
  btn.classList.add('active')
  renderProducts(category_id ? allProducts.filter(p => p.category_id == category_id) : allProducts)
}

async function init() {
  updateCartBadge()
  try {
    const res = await fetch('http://localhost:3000/api/products')
    allProducts = await res.json()
    renderProducts(allProducts)
    const cats = [...new Map(allProducts.map(p=>[p.category_id,{id:p.category_id,name:p.category_name}])).values()]
    const bar = document.getElementById('filterBar')
    cats.forEach(c => {
      const btn = document.createElement('button')
      btn.className = 'filter-btn'
      btn.textContent = c.name
      btn.onclick = () => filterCategory(c.id, btn)
      bar.appendChild(btn)
    })
  } catch(e) {
    document.getElementById('loadingGrid').style.display = 'none'
    document.getElementById('productGrid').style.display = 'grid'
    document.getElementById('productGrid').innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:60px;color:var(--text3)">⚠️ ไม่สามารถโหลดสินค้าได้</div>`
  }
}

renderNav()
init()