import { defineStore } from 'pinia'
import { aiService } from '@/services/aiService.js'

export const useAiStore = defineStore('ai', {
  state: () => ({
    messages: [],
    loading: false,
    error: null
  }),

  actions: {
    async sendMessage(text) {
      this.messages.push({ role: 'user', content: text, id: `${Date.now()}-user-${this.messages.length}` })
      this.loading = true
      this.error = null
      try {
        const reply = await aiService.chat(text)
        this.messages.push({ role: 'assistant', content: reply, id: `${Date.now()}-assistant-${this.messages.length}` })
      } catch (err) {
        this.error = err.message
      } finally {
        this.loading = false
      }
    },

    clearChat() {
      this.messages = []
    }
  }
})
