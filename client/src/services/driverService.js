import api from './api.js'

export const driverService = {
  getAll:        ()         => api.get('/drivers'),
  getById:       (id)       => api.get(`/drivers/${id}`),
  getAvailable:  ()         => api.get('/drivers?available=true'),
  create:        (data)     => api.post('/drivers', data),
  update:        (id, data) => api.put(`/drivers/${id}`, data),
  patch:         (id, data) => api.patch(`/drivers/${id}`, data),
  remove:        (id)       => api.delete(`/drivers/${id}`),

  /** GET /reviews?driverId=:id */
  getReviews: (driverId) => api.get(`/reviews?driverId=${driverId}`)
}
