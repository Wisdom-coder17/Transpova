import api from './api.js'

export const bookingService = {
  getAll:          ()         => api.get('/bookings'),
  getById:         (id)       => api.get(`/bookings/${id}`),

  /** GET /bookings?userId=:id */
  getByUser:       (userId)   => api.get(`/bookings?userId=${userId}`),

  /** GET /bookings?status=confirmed */
  getByStatus:     (status)   => api.get(`/bookings?status=${status}`),

  /** POST /bookings — create new booking
   *  NOTE: Payment simulation is for demonstration only.
   *  No real financial transaction occurs.
   */
  create:          (data)     => api.post('/bookings', {
    ...data,
    createdAt: new Date().toISOString()
  }),

  update:          (id, data) => api.put(`/bookings/${id}`, data),
  patch:           (id, data) => api.patch(`/bookings/${id}`, data),
  cancel:          (id)       => api.patch(`/bookings/${id}`, { status: 'cancelled' }),
  remove:          (id)       => api.delete(`/bookings/${id}`)
}
