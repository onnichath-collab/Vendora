function showToast(msg, isError = false) {
  const t = document.getElementById('toast')
  t.textContent = msg
  t.className = 'toast show' + (isError ? ' error' : '')
  setTimeout(() => t.classList.remove('show'), 2500)
}

function showTab(tab) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'))
  document.querySelectorAll('.tab-pane').forEach(p => p.style.display = 'none')
  document.querySelector(`[data-tab="${tab}"]`).classList.add('active')
  document.getElementById(tab).style.display = 'block'
}

async function handleLogin(e) {
  e.preventDefault()
  const email    = document.getElementById('loginEmail').value
  const password = document.getElementById('loginPassword').value
  try {
    const res = await fetch('http://localhost:3000/api/users/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })
    const data = await res.json()
    if (!res.ok) return showToast(data.message || 'เข้าสู่ระบบไม่สำเร็จ', true)
    localStorage.setItem('user', JSON.stringify(data.data))
    showToast('เข้าสู่ระบบสำเร็จ')
    setTimeout(() => {
      location.href = data.data.role === 'admin' ? '../admin/index.html' : '../../index.html'
    }, 800)
  } catch(e) {
    showToast('เกิดข้อผิดพลาด กรุณาลองใหม่', true)
  }
}

async function handleRegister(e) {
  e.preventDefault()
  const data = {
    firstname: document.getElementById('regFirstname').value,
    lastname:  document.getElementById('regLastname').value,
    email:     document.getElementById('regEmail').value,
    password:  document.getElementById('regPassword').value,
  }
  try {
    const res = await fetch('http://localhost:3000/api/users/register', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
    const result = await res.json()
    if (!res.ok) return showToast(result.message || 'สมัครไม่สำเร็จ', true)
    showToast('สมัครสมาชิกสำเร็จ! กรุณาเข้าสู่ระบบ')
    setTimeout(() => showTab('login'), 1000)
  } catch(e) {
    showToast('เกิดข้อผิดพลาด กรุณาลองใหม่', true)
  }
}