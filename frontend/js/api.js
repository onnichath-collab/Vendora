const BASE_URL = 'http://localhost:3000/api'

const api = {
  users: {
    getAll:   ()          => axios.get(`${BASE_URL}/users`),
    getById:  (id)        => axios.get(`${BASE_URL}/users/${id}`),
    register: (data)      => axios.post(`${BASE_URL}/users/register`, data),
    login:    (data)      => axios.post(`${BASE_URL}/users/login`, data),
    update:   (id, data)  => axios.put(`${BASE_URL}/users/${id}`, data),  
    remove:   (id)        => axios.delete(`${BASE_URL}/users/${id}`)
  },
  products: {
    getAll:       (category_id) => axios.get(`${BASE_URL}/products`, { params: { category_id } }),
    getById:      (id)          => axios.get(`${BASE_URL}/products/${id}`),
    create:       (data)        => axios.post(`${BASE_URL}/products`, data),
    update:       (id, data)    => axios.put(`${BASE_URL}/products/${id}`, data),
    remove:       (id)          => axios.delete(`${BASE_URL}/products/${id}`)
  },
  orders: {
    getAll:       ()              => axios.get(`${BASE_URL}/orders`),
    getById:      (id)            => axios.get(`${BASE_URL}/orders/${id}`),
    getByUser:    (user_id)       => axios.get(`${BASE_URL}/orders/user/${user_id}`),
    create:       (data)          => axios.post(`${BASE_URL}/orders`, data),
    update:       (id, data)      => axios.put(`${BASE_URL}/orders/${id}`, data),  
    updateStatus: (id, status)    => axios.patch(`${BASE_URL}/orders/${id}/status`, { status }),
    remove:       (id)            => axios.delete(`${BASE_URL}/orders/${id}`)
  },
  cart: {
    get:          (user_id)     => axios.get(`${BASE_URL}/cart/${user_id}`),
    add:          (data)        => axios.post(`${BASE_URL}/cart`, data),
    update:       (data)        => axios.put(`${BASE_URL}/cart`, data),
    remove:       (data)        => axios.delete(`${BASE_URL}/cart`, { data })
  }
}