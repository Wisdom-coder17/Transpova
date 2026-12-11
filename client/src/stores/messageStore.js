import { defineStore } from 'pinia'
import { messageService } from '@/services/messageService.js'

export const useMessageStore = defineStore('message', {
  state: () => ({
    messages: [],
    loading: false,
    error: null
  }),

  getters: {
    unreadCount: (state) => state.messages.filter(m => !m.read).length
  },

  actions: {
    async fetchForUser(userId) {
      this.loading = true
      this.error = null
      try {
        const { data } = await messageService.getByUser(userId)
        this.messages = data
      } catch (err) {
        this.error = err.message
      } finally {
        this.loading = false
      }
    },

    async sendMessage(data) {
      this.loading = true
      try {
        const { data: sent } = await messageService.send(data)
        this.messages.push(sent)
      } catch (err) {
        this.error = err.message
      } finally {
        this.loading = false
      }
    },

    async markRead(id) {
      try {
        await messageService.markRead(id)
        const msg = this.messages.find(m => m.id === id)
        if (msg) msg.read = true
      } catch (err) {
        this.error = err.message
      }
    }
  }
})
