import api from './api.js'

export const messageService = {
  getAll:            ()             => api.get('/messages'),
  getById:           (id)           => api.get(`/messages/${id}`),
  getByUser:         (userId)       => api.get(`/messages?receiverId=${userId}&senderRole=driver`),
  send:              (data)         => api.post('/messages', {
    ...data,
    timestamp: new Date().toISOString(),
    read: false
  }),
  markRead:          (id)           => api.patch(`/messages/${id}`, { read: true }),
  remove:            (id)           => api.delete(`/messages/${id}`)
}
