import { defineStore } from 'pinia'
import api from '@/services/api.js'
import { useAuthStore } from '@/stores/authStore.js'

const KEY = 'transova_chat_driver'
const money = n => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(Number(n) || 0)

// Demo-only: drivers are sample profiles, so replies are generated locally and saved like real messages.
function demoReply(text, driver, vehicle, user) {
  const t = text.toLowerCase()
  const first = (user?.name || 'there').split(' ')[0]
  if (!driver.available) return `Hi ${first}, I'm offline right now. I'll reply as soon as I'm back on the road.`
  if (/thank|thanks|cheers/.test(t)) return `You're welcome, ${first}!`
  if (/where|eta|how long|arriv|close|far/.test(t)) return `I'm about ${4 + (driver.id % 9)} minutes away. I'll message you when I'm outside.`
  if (/price|fare|cost|how much|naira|₦|per km/.test(t)) return vehicle ? `The ${vehicle.vehicleType || vehicle.name} is ${money(vehicle.baseFare)} base plus ${money(vehicle.pricePerKm)} per km. The booking page shows your total.` : 'The booking page shows the full estimate for your trip.'
  if (/pick ?up|meet|gate|landmark|address|location/.test(t)) return 'Send me a landmark close to your pickup point and I\'ll find you.'
  if (/luggage|bag|boot|load|box/.test(t)) return vehicle ? `This vehicle takes up to ${vehicle.luggage ?? 2} bags comfortably. Tell me if you have more.` : 'Tell me what you are carrying and I\'ll confirm.'
  if (/seat|people|passenger|group|friends/.test(t)) return vehicle ? `It seats ${vehicle.seats || vehicle.capacity || 4}. How many are travelling?` : 'How many people are travelling?'
  if (/hello|hi\b|hey|good (morning|afternoon|evening)/.test(t)) return `Hello ${first}! This is ${driver.name.split(' ')[0]}. How can I help with your trip?`
  return 'Got it. I\'ll confirm shortly.'
}

export const useChatStore = defineStore('chat', {
  state: () => ({
    driver: null,
    vehicle: null,
    open: false,
    conversationId: null,
    messages: [],
    sending: false,
    typing: false,
    error: null
  }),

  getters: {
    unread: s => s.messages.filter(m => m.senderRole === 'driver' && !m.read).length
  },

  actions: {
    async restore() {
      const id = Number(localStorage.getItem(KEY))
      if (id) await this.selectDriver(id)
    },

    async selectDriver(d, { open = false } = {}) {
      const id = typeof d === 'object' ? d?.id : Number(d)
      if (!id) return
      if (this.driver?.id !== id) {
        this.messages = []
        this.conversationId = null
        this.typing = false
        this.error = null
        try {
          const driver = typeof d === 'object' ? d : (await api.get(`/drivers/${id}`)).data
          const vehicle = driver.vehicleId ? (await api.get(`/vehicles/${driver.vehicleId}`).catch(() => ({ data: null }))).data : null
          this.driver = driver
          this.vehicle = vehicle
        } catch {
          this.error = 'Could not load that driver.'
          return
        }
        localStorage.setItem(KEY, String(id))
        await this.loadConversation()
      }
      if (open) {
        this.open = true
        await this.markRead()
      }
    },

    async loadConversation() {
      const user = useAuthStore().user
      if (!user || !this.driver) {
        this.messages = []
        this.conversationId = null
        return
      }
      const driverId = this.driver.id
      try {
        const { data: convs } = await api.get('/conversations', { params: { customerId: user.id, driverId } })
        if (this.driver?.id !== driverId) return
        const conv = convs[0]
        this.conversationId = conv?.id ?? null
        if (!conv) { this.messages = []; return }
        const { data } = await api.get('/messages', { params: { conversationId: conv.id, _sort: 'timestamp', _order: 'asc' } })
        if (this.driver?.id !== driverId) return
        this.messages = data
        this.error = null
        if (this.open) await this.markRead()
      } catch {
        this.error = 'Chat is offline. Make sure the JSON Server backend is running.'
      }
    },

    async markRead() {
      const pending = this.messages.filter(m => m.senderRole === 'driver' && !m.read)
      for (const m of pending) {
        m.read = true
        api.patch(`/messages/${m.id}`, { read: true }).catch(() => {})
      }
    },

    async send(raw) {
      const text = String(raw || '').trim()
      const user = useAuthStore().user
      if (!text || !user || !this.driver || this.sending) return
      this.sending = true
      this.error = null
      const driver = this.driver, vehicle = this.vehicle
      const now = new Date().toISOString()
      try {
        if (!this.conversationId) {
          const { data } = await api.post('/conversations', { customerId: user.id, driverId: driver.id, bookingId: null, lastMessage: text, updatedAt: now })
          this.conversationId = data.id
        }
        const convId = this.conversationId
        const { data: sent } = await api.post('/messages', {
          conversationId: convId, customerId: user.id, driverId: driver.id,
          senderRole: 'customer', senderId: user.id, senderName: user.name,
          receiverRole: 'driver', receiverId: driver.id,
          content: text, timestamp: now, read: false, type: 'driver'
        })
        this.messages.push(sent)
        api.patch(`/conversations/${convId}`, { lastMessage: text, updatedAt: now }).catch(() => {})
        this.queueReply(convId, text, driver, vehicle, user)
      } catch {
        this.error = 'Message not sent. Check your connection.'
      } finally {
        this.sending = false
      }
    },

    queueReply(convId, text, driver, vehicle, user) {
      this.typing = true
      setTimeout(async () => {
        const same = () => this.driver?.id === driver.id && this.conversationId === convId
        try {
          const when = new Date().toISOString()
          const { data } = await api.post('/messages', {
            conversationId: convId, customerId: user.id, driverId: driver.id,
            senderRole: 'driver', senderId: driver.id, senderName: driver.name,
            receiverRole: 'customer', receiverId: user.id,
            content: demoReply(text, driver, vehicle, user), timestamp: when,
            read: same() && this.open, type: 'driver', auto: true
          })
          api.patch(`/conversations/${convId}`, { lastMessage: data.content, updatedAt: when }).catch(() => {})
          if (same() && !this.messages.some(m => m.id === data.id)) this.messages.push(data)
        } catch { /* demo reply is best-effort */ }
        if (same()) this.typing = false
      }, 1300 + Math.random() * 1200)
    }
  }
})
