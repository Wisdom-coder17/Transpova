import { defineStore } from 'pinia'
import { bookingService } from '@/services/bookingService.js'

export const useBookingStore = defineStore('booking', {
  state: () => ({
    bookings: [],
    currentBooking: null,
    loading: false,
    error: null,
    successMessage: null
  }),

  actions: {
    clearMessages() {
      this.error = null
      this.successMessage = null
    },

    async fetchUserBookings(userId) {
      this.loading = true
      this.error = null
      try {
        const { data } = await bookingService.getByUser(userId)
        this.bookings = data
      } catch (err) {
        this.error = err.message
      } finally {
        this.loading = false
      }
    },

    async fetchAll() {
      this.loading = true
      this.error = null
      try {
        const { data } = await bookingService.getAll()
        this.bookings = data
      } catch (err) {
        this.error = err.message
      } finally {
        this.loading = false
      }
    },

    async createBooking(bookingData) {
      this.loading = true
      this.error = null
      try {
        const { data } = await bookingService.create(bookingData)
        this.bookings.push(data)
        this.currentBooking = data
        this.successMessage = 'Booking created successfully!'
        return data
      } catch (err) {
        this.error = err.message
        throw err
      } finally {
        this.loading = false
      }
    },

    async cancelBooking(id) {
      this.loading = true
      this.error = null
      try {
        await bookingService.cancel(id)
        const idx = this.bookings.findIndex(b => b.id === id)
        if (idx !== -1) this.bookings[idx].status = 'cancelled'
        this.successMessage = 'Booking cancelled.'
      } catch (err) {
        this.error = err.message
      } finally {
        this.loading = false
      }
    },

    async updateBooking(id, data) {
      this.loading = true
      this.error = null
      try {
        const { data: updated } = await bookingService.update(id, data)
        const idx = this.bookings.findIndex(b => b.id === id)
        if (idx !== -1) this.bookings[idx] = updated
        this.successMessage = 'Booking updated.'
      } catch (err) {
        this.error = err.message
      } finally {
        this.loading = false
      }
    }
  }
})
