import api from './api.js'

export const vehicleService = {
  /** GET /vehicles */
  getAll: () => api.get('/vehicles'),

  /** GET /vehicles/:id */
  getById: (id) => api.get(`/vehicles/${id}`),

  /** GET /vehicles?category=luxury */
  getByCategory: (category) => api.get(`/vehicles?category=${category}`),

  /** GET /vehicles?available=true */
  getAvailable: () => api.get('/vehicles?available=true'),

  /** POST /vehicles */
  create: (data) => api.post('/vehicles', data),

  /** PUT /vehicles/:id */
  update: (id, data) => api.put(`/vehicles/${id}`, data),

  /** PATCH /vehicles/:id */
  patch: (id, data) => api.patch(`/vehicles/${id}`, data),

  /** DELETE /vehicles/:id */
  remove: (id) => api.delete(`/vehicles/${id}`)
}
