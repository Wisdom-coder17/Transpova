<template>
  <div class="page">
    <div class="page__header">
      <h1>Book Your Ride</h1>
      <p>Fill in the form below to make a booking. All payments shown are for demonstration only.</p>
    </div>

    <div class="booking-layout">
      <!-- Form -->
      <form class="booking-form" @submit.prevent="submitBooking" novalidate>
        <ErrorMessage :message="store.error" @dismiss="store.error = null" />

        <div class="form-group">
          <label>Pickup Address *</label>
          <input v-model="form.pickupAddress" type="text" placeholder="e.g. Ikeja, Lagos" :class="{ 'input--error': errors.pickupAddress }" />
          <span v-if="errors.pickupAddress" class="field-error">{{ errors.pickupAddress }}</span>
        </div>

        <div class="form-group">
          <label>Drop-off Address *</label>
          <input v-model="form.dropoffAddress" type="text" placeholder="e.g. Victoria Island, Lagos" :class="{ 'input--error': errors.dropoffAddress }" />
          <span v-if="errors.dropoffAddress" class="field-error">{{ errors.dropoffAddress }}</span>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>Date *</label>
            <input v-model="form.pickupDate" type="date" :min="today" :class="{ 'input--error': errors.pickupDate }" />
            <span v-if="errors.pickupDate" class="field-error">{{ errors.pickupDate }}</span>
          </div>
          <div class="form-group">
            <label>Time *</label>
            <input v-model="form.pickupTime" type="time" :class="{ 'input--error': errors.pickupTime }" />
            <span v-if="errors.pickupTime" class="field-error">{{ errors.pickupTime }}</span>
          </div>
        </div>

        <div class="form-group">
          <label>Vehicle *</label>
          <select v-model="form.vehicleId" :class="{ 'input--error': errors.vehicleId }">
            <option value="">— Select a vehicle —</option>
            <option v-for="v in vehicles" :key="v.id" :value="v.id">{{ v.name }} ({{ v.type }})</option>
          </select>
          <span v-if="errors.vehicleId" class="field-error">{{ errors.vehicleId }}</span>
        </div>

        <div class="form-group">
          <label>Driver</label>
          <select v-model="form.driverId">
            <option value="">— Select a driver (optional) —</option>
            <option v-for="d in availableDrivers" :key="d.id" :value="d.id">{{ d.name }} (Rating: {{ d.rating }})</option>
          </select>
        </div>

        <div class="form-group">
          <label>Notes</label>
          <textarea v-model="form.notes" rows="3" placeholder="e.g. 2 large suitcases, flight number…"></textarea>
        </div>

        <!-- DEMO payment notice -->
        <div class="demo-notice">
           <strong>DEMONSTRATION ONLY</strong> — No real payment is processed. This is a simulated checkout.
          <div class="form-group" style="margin-top:0.75rem">
            <label>Payment Method (Demo)</label>
            <select v-model="form.paymentMethod">
              <option>DEMO — Card ending 4242</option>
              <option>DEMO — EFT</option>
              <option>DEMO — Cash on arrival</option>
            </select>
          </div>
        </div>

        <div v-if="estimatedPrice" class="price-estimate">
          Estimated Fare: <strong>₦{{ Number(estimatedPrice).toLocaleString('en-NG') }}</strong>
        </div>

        <button type="submit" class="btn btn--primary" :disabled="store.loading">
          <span v-if="store.loading">Booking…</span>
          <span v-else>Confirm Booking</span>
        </button>
      </form>

      <!-- Summary panel -->
      <div class="booking-summary">
        <h3>Booking Summary</h3>
        <p v-if="selectedVehicle"><strong>Vehicle:</strong> {{ selectedVehicle.name }}</p>
        <p v-if="form.pickupDate"><strong>Date:</strong> {{ form.pickupDate }}</p>
        <p v-if="form.pickupTime"><strong>Time:</strong> {{ form.pickupTime }}</p>
        <p v-if="form.pickupAddress"><strong>From:</strong> {{ form.pickupAddress }}</p>
        <p v-if="form.dropoffAddress"><strong>To:</strong> {{ form.dropoffAddress }}</p>
      </div>
    </div>

    <ToastNotification :message="store.successMessage" type="success" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useBookingStore } from '@/stores/bookingStore.js'
import { useAuthStore } from '@/stores/authStore.js'
import { useChatStore } from '@/stores/chatStore.js'
import { vehicleService } from '@/services/vehicleService.js'
import { driverService } from '@/services/driverService.js'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import ErrorMessage from '@/components/common/ErrorMessage.vue'
import ToastNotification from '@/components/common/ToastNotification.vue'

const store    = useBookingStore()
const auth     = useAuthStore()
const chat     = useChatStore()
const router   = useRouter()
const route    = useRoute()
const vehicles = ref([])
const drivers  = ref([])
const errors   = ref({})
const today    = new Date().toISOString().split('T')[0]

const form = ref({
  pickupAddress:  '',
  dropoffAddress: '',
  pickupDate:     '',
  pickupTime:     '',
  vehicleId:      '',
  driverId:       '',
  notes:          '',
  paymentMethod:  'DEMO — Card ending 4242'
})

const selectedVehicle  = computed(() => vehicles.value.find(v => v.id === form.value.vehicleId))
const availableDrivers = computed(() => drivers.value.filter(d => d.available))
const estimatedPrice   = computed(() => {
  if (!selectedVehicle.value) return null
  const km = Number(route.query.distance) > 0 ? Number(route.query.distance) : 20
  return (selectedVehicle.value.baseFare + selectedVehicle.value.pricePerKm * km).toFixed(0)
})

function validate() {
  const e = {}
  if (!form.value.pickupAddress)  e.pickupAddress  = 'Pickup address is required.'
  if (!form.value.dropoffAddress) e.dropoffAddress = 'Drop-off address is required.'
  if (!form.value.pickupDate)     e.pickupDate     = 'Date is required.'
  if (!form.value.pickupTime)     e.pickupTime     = 'Time is required.'
  if (!form.value.vehicleId)      e.vehicleId      = 'Please select a vehicle.'
  errors.value = e
  return Object.keys(e).length === 0
}

async function submitBooking() {
  if (!validate()) return
  const userId = auth.currentUser?.id || 1
  const payload = {
    ...form.value,
    vehicleId: Number(form.value.vehicleId),
    driverId:  form.value.driverId ? Number(form.value.driverId) : null,
    userId,
    status: 'pending',
    paymentStatus: 'pending',
    totalPrice: parseFloat(estimatedPrice.value),
    estimatedDistance: Number(route.query.distance) > 0 ? Number(route.query.distance) : 20,
    distanceType: selectedVehicle.value?.distanceType || 'short',
    currency: 'NGN',
    estimatedDuration: 30
  }
  try {
    const booking = await store.createBooking(payload)
    setTimeout(() => router.push(`/booking/confirmation/${booking.id}`), 1000)
  } catch {}
}

watch(() => form.value.driverId, (id) => {
  const d = drivers.value.find(x => x.id === Number(id))
  if (d) chat.selectDriver(d)
})

onMounted(async () => {
  const [vRes, dRes] = await Promise.all([
    vehicleService.getAvailable(),
    driverService.getAll()
  ])
  vehicles.value = vRes.data
  drivers.value  = dRes.data
  if (route.query.pickup) form.value.pickupAddress = String(route.query.pickup)
  if (route.query.dropoff) form.value.dropoffAddress = String(route.query.dropoff)
  const qv = Number(route.query.vehicle), qd = Number(route.query.driver)
  if (qv && vehicles.value.some(v => v.id === qv)) form.value.vehicleId = qv
  if (qd && drivers.value.some(d => d.id === qd)) form.value.driverId = qd
})
</script>

<style scoped>
.page { max-width: 1100px; margin: 0 auto; padding: 2rem; }
.page__header { text-align: center; margin-bottom: 2rem; }
.page__header h1 { font-size: 2rem; font-weight: 800; color: #edf3f8; }
.booking-layout { display: grid; grid-template-columns: 2fr 1fr; gap: 2rem; }
@media (max-width: 768px) { .booking-layout { grid-template-columns: 1fr; } }
.booking-form { background: #111a27; border-radius: 14px; padding: 2rem; box-shadow: 0 2px 12px rgba(0,0,0,0.08); }
.form-group { margin-bottom: 1rem; }
.form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
label { display: block; font-size: 0.9rem; font-weight: 600; color: #c4cfdb; margin-bottom: 0.4rem; }
input, select, textarea { width: 100%; padding: 0.65rem 0.85rem; border: 1px solid #263448; border-radius: 8px; font-size: 0.95rem; box-sizing: border-box; }
input:focus, select:focus, textarea:focus { outline: none; border-color: #00F0FF; }
.input--error { border-color: #ef4444; }
.field-error { color: #ef4444; font-size: 0.8rem; }
.demo-notice { background: #302b16; border: 1px solid #fbbf24; border-radius: 8px; padding: 1rem; margin: 1rem 0; font-size: 0.9rem; color: #f2dc8b; }
.price-estimate { font-size: 1.1rem; font-weight: 600; color: #edf3f8; margin: 1rem 0; }
.btn { width: 100%; padding: 0.85rem; border-radius: 8px; border: none; cursor: pointer; font-size: 1rem; font-weight: 600; }
.btn--primary { background: #ccff00; color: #09111b; }
.btn:disabled { opacity: 0.6; cursor: not-allowed; }
.booking-summary { background: #111a27; border-radius: 14px; padding: 1.5rem; box-shadow: 0 2px 12px rgba(0,0,0,0.05); height: fit-content; }
.booking-summary h3 { font-size: 1.1rem; font-weight: 700; color: #edf3f8; margin-bottom: 1rem; }
.booking-summary p { font-size: 0.9rem; color: #c4cfdb; margin-bottom: 0.5rem; }
</style>
