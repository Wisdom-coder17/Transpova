import { defineStore } from 'pinia'
import { driverService } from '@/services/driverService.js'

export const useDriverStore = defineStore('driver', {
  state: () => ({
    drivers: [],
    selectedDriver: null,
    loading: false,
    error: null,
    successMessage: null
  }),

  actions: {
    async fetchAll() {
      this.loading = true
      this.error = null
      try {
        const { data } = await driverService.getAll()
        this.drivers = data
      } catch (err) {
        this.error = err.message
      } finally {
        this.loading = false
      }
    },

    async fetchById(id) {
      this.loading = true
      this.error = null
      try {
        const { data } = await driverService.getById(id)
        this.selectedDriver = data
      } catch (err) {
        this.error = err.message
      } finally {
        this.loading = false
      }
    },

    async createDriver(data) {
      this.loading = true
      try {
        const { data: created } = await driverService.create(data)
        this.drivers.push(created)
        this.successMessage = 'Driver added successfully.'
      } catch (err) {
        this.error = err.message
      } finally {
        this.loading = false
      }
    },

    async updateDriver(id, data) {
      this.loading = true
      try {
        const { data: updated } = await driverService.update(id, data)
        const idx = this.drivers.findIndex(d => d.id === id)
        if (idx !== -1) this.drivers[idx] = updated
        this.successMessage = 'Driver updated.'
      } catch (err) {
        this.error = err.message
      } finally {
        this.loading = false
      }
    },

    async removeDriver(id) {
      this.loading = true
      try {
        await driverService.remove(id)
        this.drivers = this.drivers.filter(d => d.id !== id)
        this.successMessage = 'Driver removed.'
      } catch (err) {
        this.error = err.message
      } finally {
        this.loading = false
      }
    }
  }
})
