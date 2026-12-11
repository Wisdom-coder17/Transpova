<template>
  <div class="page">
    <LoadingSpinner :show="loading" label="Loading confirmation…" />

    <div v-if="booking && !loading" class="confirmation">
      <div class="confirmation__icon"></div>
      <h1>Booking Confirmed!</h1>
      <p class="confirmation__sub">Reference: <strong>#{{ booking.id }}</strong></p>
      <p class="demo-notice"> DEMONSTRATION — No real payment was charged.</p>

      <div class="confirmation__details">
        <div class="detail"><span>From</span><strong>{{ booking.pickupAddress }}</strong></div>
        <div class="detail"><span>To</span><strong>{{ booking.dropoffAddress }}</strong></div>
        <div class="detail"><span>Date</span><strong>{{ booking.pickupDate }}</strong></div>
        <div class="detail"><span>Time</span><strong>{{ booking.pickupTime }}</strong></div>
        <div class="detail"><span>Status</span>
          <strong :class="`status--${booking.status}`">{{ booking.status }}</strong>
        </div>
        <div class="detail"><span>Total (Demo)</span><strong>₦{{ Number(booking.totalPrice).toLocaleString('en-NG') }}</strong></div>
        <div class="detail"><span>Payment</span><strong>{{ booking.paymentMethod }}</strong></div>
      </div>

      <div class="confirmation__actions">
        <router-link to="/dashboard" class="btn btn--primary">Go to Dashboard</router-link>
        <router-link to="/booking" class="btn btn--outline">New Booking</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { bookingService } from '@/services/bookingService.js'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

const route   = useRoute()
const booking = ref(null)
const loading = ref(false)

onMounted(async () => {
  loading.value = true
  try {
    const { data } = await bookingService.getById(route.params.id)
    booking.value = data
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.page { max-width: 600px; margin: 4rem auto; padding: 2rem; text-align: center; }
.confirmation__icon { font-size: 4rem; }
h1 { font-size: 2rem; font-weight: 800; color: #a9f2c2; margin: 0.5rem 0; }
.confirmation__sub { color: #91a0b4; }
.demo-notice { background: #292817; border: 1px solid #fbbf24; border-radius: 8px; padding: 0.75rem; margin: 1rem 0; font-size: 0.85rem; color: #f2dc8b; }
.confirmation__details { background: #1A2230; border-radius: 14px; padding: 1.5rem; box-shadow: 0 2px 12px rgba(0,0,0,0.08); text-align: left; margin: 1.5rem 0; }
.detail { display: flex; justify-content: space-between; padding: 0.6rem 0; border-bottom: 1px solid #263448; }
.detail span { color: #91a0b4; font-size: 0.9rem; }
.detail strong { color: #edf3f8; }
.status--confirmed { color: #a9f2c2; }
.status--pending   { color: #f2dc8b; }
.confirmation__actions { display: flex; gap: 1rem; justify-content: center; }
.btn { padding: 0.75rem 1.5rem; border-radius: 8px; text-decoration: none; font-weight: 600; }
.btn--primary { background: #CCFF00; color: #09111b; }
.btn--outline { border: 1px solid #00F0FF; color: #00F0FF; }
</style>
