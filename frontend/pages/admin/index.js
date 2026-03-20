function showToast(msg, isError = false) {
  const t = document.getElementById('toast')
  t.textContent = msg
  t.className = 'toast show' + (isError ? ' error' : '')
  setTimeout(() => t.classList.remove('show'), 3500)
}

const STATUS_LABEL = {
  pending:'รอชำระ', paid:'ชำระแล้ว',
  shipped:'จัดส่งแล้ว', delivered:'ได้รับแล้ว', cancelled:'ยกเลิก'
}

function logout() {
  if (!confirm('ออกจากระบบใช่ไหมครับ?')) return
  localStorage.removeItem('user')
  location.href = '../auth/index.html'
}

// ── GUARD ──
const user = JSON.parse(localStorage.getItem('user') || 'null')
if (!user || user.role !== 'admin') location.href = '../auth/index.html'

// ── IMAGE UPLOAD ──
function previewImage(input) {
  const file = input.files[0]
  if (!file) return

  const reader = new FileReader()
  reader.onload = (e) => {
    const base64 = e.target.result
    document.getElementById('pImage').value = base64
    document.getElementById('previewImg').src = base64
    document.getElementById('imagePreview').style.display = 'flex'
    document.getElementById('imagePreview').style.alignItems = 'center'
  }
  reader.readAsDataURL(file)
}

function clearImage() {
  document.getElementById('pImage').value = ''
  document.getElementById('pImageFile').value = ''
  document.getElementById('previewImg').src = ''
  document.getElementById('imagePreview').style.display = 'none'
}

// ── LOAD CATEGORIES ──
async function loadCategories() {
  try {
    const res = await fetch('http://localhost:3000/api/products')
    const products = await res.json()
    const cats = [...new Map(products.map(p => [p.category_id, { id: p.category_id, name: p.category_name }])).values()]
    const select = document.getElementById('pCategory')
    cats.forEach(c => {
      const opt = document.createElement('option')
      opt.value = c.id
      opt.textContent = c.name
      select.appendChild(opt)
    })
  } catch(e) {}
}

// ── TABS ──
function showTab(tab) {
  document.querySelectorAll('.admin-tab').forEach(b => b.classList.remove('active'))
  document.querySelectorAll('.admin-pane').forEach(p => p.style.display = 'none')
  document.querySelector(`[data-tab="${tab}"]`).classList.add('active')
  document.getElementById(tab).style.display = 'block'
  if (tab === 'products') loadProducts()
  if (tab === 'orders')   loadOrders()
}

// ── PRODUCTS ──
async function loadProducts() {
  const res = await fetch('http://localhost:3000/api/products')
  const products = await res.json()
  const tbody = document.getElementById('productTable')
  tbody.innerHTML = products.map(p => `
    <tr>
      <td>${p.id}</td>
      <td class="td-name">${p.name}</td>
      <td>${p.category_name}</td>
      <td class="td-price">฿${Number(p.price).toLocaleString()}</td>
      <td>${p.stock}</td>
      <td>
        <button class="btn-edit" onclick="editProduct(${p.id})">แก้ไข</button>
        <button class="btn-del" onclick="deleteProduct(${p.id})">ลบ</button>
      </td>
    </tr>
  `).join('')
}

async function deleteProduct(id) {
  if (!confirm('ยืนยันลบสินค้านี้?\n\n⚠️ ประวัติในออเดอร์จะถูกลบด้วย')) return
  try {
    const res = await fetch(`http://localhost:3000/api/products/${id}`, { method: 'DELETE' })
    const data = await res.json()
    if (!res.ok) { showToast(data.message || 'ลบไม่สำเร็จ', true); return }
    showToast('ลบสินค้าสำเร็จ')
    loadProducts()
  } catch(e) {
    showToast('เกิดข้อผิดพลาด', true)
  }
}

function previewEditImage(input) {
  const file = input.files[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = (e) => {
    const base64 = e.target.result
    document.getElementById('eImage').value = base64
    document.getElementById('editPreviewImg').src = base64
    document.getElementById('editImagePreview').style.display = 'flex'
    document.getElementById('editImagePreview').style.alignItems = 'center'
  }
  reader.readAsDataURL(file)
}

function clearEditImage() {
  document.getElementById('eImage').value = ''
  document.getElementById('eImageFile').value = ''
  document.getElementById('editPreviewImg').src = ''
  document.getElementById('editImagePreview').style.display = 'none'
}

let editingId = null

async function editProduct(id) {
  try {
    const res = await fetch(`http://localhost:3000/api/products/${id}`)
    const p = await res.json()
    editingId = id

    document.getElementById('eName').value  = p.name
    document.getElementById('ePrice').value = p.price
    document.getElementById('eStock').value = p.stock
    document.getElementById('eImage').value = p.image_url || ''
    document.getElementById('eDesc').value  = p.description || ''

    // แสดง preview รูปเดิม
    if (p.image_url) {
      document.getElementById('editPreviewImg').src = p.image_url
      document.getElementById('editImagePreview').style.display = 'flex'
      document.getElementById('editImagePreview').style.alignItems = 'center'
    } else {
      document.getElementById('editImagePreview').style.display = 'none'
    }

    // โหลด categories ลง select
    const sel = document.getElementById('eCategory')
    sel.innerHTML = ''
    const resCat = await fetch('http://localhost:3000/api/products')
    const prods = await resCat.json()
    const cats = [...new Map(prods.map(x => [x.category_id, { id: x.category_id, name: x.category_name }])).values()]
    cats.forEach(c => {
      const opt = document.createElement('option')
      opt.value = c.id
      opt.textContent = c.name
      if (c.id === p.category_id) opt.selected = true
      sel.appendChild(opt)
    })

    const modal = document.getElementById('editModal')
    modal.style.display = 'flex'
  } catch(e) {
    showToast('โหลดข้อมูลสินค้าไม่ได้', true)
  }
}

async function saveEdit() {
  if (!editingId) return
  const data = {
    name:        document.getElementById('eName').value,
    price:       parseFloat(document.getElementById('ePrice').value),
    stock:       parseInt(document.getElementById('eStock').value),
    category_id: parseInt(document.getElementById('eCategory').value),
    image_url:   document.getElementById('eImage').value || null,
    description: document.getElementById('eDesc').value || '',
  }
  try {
    const res = await fetch(`http://localhost:3000/api/products/${editingId}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
    const result = await res.json()
    if (!res.ok) return showToast(result.message, true)
    showToast('แก้ไขสินค้าสำเร็จ')
    closeModal()
    loadProducts()
  } catch(e) {
    showToast('เกิดข้อผิดพลาด', true)
  }
}

function closeModal() {
  document.getElementById('editModal').style.display = 'none'
  editingId = null
}

// ปิด modal เมื่อคลิกพื้นหลัง
document.getElementById('editModal').addEventListener('click', function(e) {
  if (e.target === this) closeModal()
})

async function createProduct(e) {
  e.preventDefault()
  const data = {
    name:        document.getElementById('pName').value,
    description: document.getElementById('pDesc').value,
    price:       parseFloat(document.getElementById('pPrice').value),
    stock:       parseInt(document.getElementById('pStock').value),
    category_id: parseInt(document.getElementById('pCategory').value),
    image_url:   document.getElementById('pImage').value || null,
    user_id:     user.id,
  }
  const res = await fetch('http://localhost:3000/api/products', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  const result = await res.json()
  if (!res.ok) return showToast(result.message, true)
  showToast('เพิ่มสินค้าสำเร็จ')
  e.target.reset()
  loadProducts()
}

// ── ORDERS ──
async function loadOrders() {
  const res = await fetch('http://localhost:3000/api/orders')
  const orders = await res.json()

  // ดึงรายการสินค้าของทุกออเดอร์พร้อมกัน
  const ordersWithItems = await Promise.all(orders.map(async (o) => {
    const r = await fetch(`http://localhost:3000/api/orders/${o.id}`)
    const detail = await r.json()
    return { ...o, items: detail.items || [] }
  }))

  const tbody = document.getElementById('orderTable')
  tbody.innerHTML = ordersWithItems.map(o => {
    const itemList = o.items.length
      ? o.items.map(i => `<span style="display:inline-block;background:var(--bg2);border-radius:3px;padding:2px 8px;font-size:11px;margin:2px 2px 2px 0;">${i.product_name} ×${i.quantity}</span>`).join('')
      : '<span style="color:var(--text3);font-size:11px;">ไม่มีข้อมูล</span>'
    return `
    <tr>
      <td>
        <div class="td-name">#${o.id}</div>
        <div style="margin-top:6px;">${itemList}</div>
      </td>
      <td>${o.firstname} ${o.lastname}</td>
      <td class="td-price">฿${Number(o.total_price).toLocaleString()}</td>
      <td><span class="badge badge-${o.status}">${STATUS_LABEL[o.status]||o.status}</span></td>
      <td>
        <select class="status-select" onchange="updateStatus(${o.id}, this.value)">
          ${Object.entries(STATUS_LABEL).map(([k,v]) => `<option value="${k}" ${o.status===k?'selected':''}>${v}</option>`).join('')}
        </select>
      </td>
    </tr>`
  }).join('')
}

async function updateStatus(id, status) {
  const res = await fetch(`http://localhost:3000/api/orders/${id}/status`, {
    method: 'PATCH', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  })
  const data = await res.json()
  showToast(res.ok ? 'อัปเดตสถานะแล้ว' : data.message, !res.ok)
}

// ── INIT ──
showTab('products')
loadCategories()