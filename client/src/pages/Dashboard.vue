<template>
  <div class="page">
    <div class="page__header">
      <h1>Welcome back, {{ auth.currentUser?.name?.split(' ')[0] }} </h1>
      <p>Your personal transport dashboard.</p>
    </div>

    <!-- Tab nav -->
    <div class="tabs">
      <button v-for="tab in tabs" :key="tab.id"
        :class="['tab', activeTab === tab.id && 'tab--active']"
        @click="activeTab = tab.id">
        {{ tab.label }}
      </button>
    </div>

    <!-- Overview -->
    <div v-if="activeTab === 'overview'" class="tab-content">
      <div class="stats-grid">
        <div class="stat-card">
          <span class="stat-card__icon"></span>
          <div><strong>{{ bookingStore.bookings.length }}</strong><span>Total Bookings</span></div>
        </div>
        <div class="stat-card">
          <span class="stat-card__icon"></span>
          <div><strong>{{ completedCount }}</strong><span>Completed</span></div>
        </div>
        <div class="stat-card">
          <span class="stat-card__icon"></span>
          <div><strong>{{ msgStore.unreadCount }}</strong><span>Unread Messages</span></div>
        </div>
      </div>
    </div>

    <!-- My Bookings -->
    <div v-if="activeTab === 'bookings'" class="tab-content">
      <LoadingSpinner :show="bookingStore.loading" label="Loading bookings…" />
      <div v-if="!bookingStore.loading">
        <div v-if="bookingStore.bookings.length === 0" class="empty">No bookings yet.</div>
        <div v-for="b in bookingStore.bookings" :key="b.id" class="booking-row">
          <div>
            <strong>#{{ b.id }}</strong> — {{ b.pickupAddress }} → {{ b.dropoffAddress }}
            <div class="booking-row__meta">{{ b.pickupDate }} at {{ b.pickupTime }}</div>
          </div>
          <span :class="`status status--${b.status}`">{{ b.status }}</span>
          <button v-if="b.status === 'pending'" class="btn btn--danger" @click="cancel(b.id)">Cancel</button>
        </div>
      </div>
    </div>

    <!-- Messages -->
    <div v-if="activeTab === 'messages'" class="tab-content">
      <LoadingSpinner :show="msgStore.loading" label="Loading messages…" />
      <div v-if="!msgStore.loading">
        <div v-if="msgStore.messages.length === 0" class="empty">No messages.</div>
        <div v-for="m in msgStore.messages" :key="m.id" class="message-row" :class="{ 'message-row--unread': !m.read }">
          <strong>{{ m.senderName }}</strong>
          <p>{{ m.content }}</p>
          <small>{{ new Date(m.timestamp).toLocaleString() }}</small>
          <button v-if="!m.read" class="btn btn--sm" @click="msgStore.markRead(m.id)">Mark Read</button>
        </div>
      </div>
    </div>

    <!-- Notifications -->
    <div v-if="activeTab === 'notifications'" class="tab-content">
      <div v-if="notifications.length === 0" class="empty">No notifications.</div>
      <div v-for="n in notifications" :key="n.id" :class="['notif', `notif--${n.type}`]">
        <strong>{{ n.title }}</strong>
        <p>{{ n.message }}</p>
      </div>
    </div>

    <!-- Profile -->
    <div v-if="activeTab === 'profile'" class="tab-content">
      <div class="profile-card">
        <img :src="auth.currentUser?.avatar" :alt="auth.currentUser?.name" class="profile-avatar" />
        <div>
          <h2>{{ auth.currentUser?.name }}</h2>
          <p>{{ auth.currentUser?.email }}</p>
          <p>{{ auth.currentUser?.phone }}</p>
          <span class="role-badge">{{ auth.currentUser?.role }}</span>
        </div>
      </div>
    </div>

    <ToastNotification :message="bookingStore.successMessage" type="success" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/authStore.js'
import { useBookingStore } from '@/stores/bookingStore.js'
import { useMessageStore } from '@/stores/messageStore.js'
import api from '@/services/api.js'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import ToastNotification from '@/components/common/ToastNotification.vue'

const auth         = useAuthStore()
const bookingStore = useBookingStore()
const msgStore     = useMessageStore()
const notifications = ref([])
const activeTab    = ref('overview')

const tabs = [
  { id: 'overview',       label: ' Overview' },
  { id: 'bookings',       label: ' My Bookings' },
  { id: 'messages',       label: ' Messages' },
  { id: 'notifications',  label: ' Notifications' },
  { id: 'profile',        label: ' Profile' }
]

const completedCount = computed(() =>
  bookingStore.bookings.filter(b => b.status === 'completed').length
)

async function cancel(id) {
  await bookingStore.cancelBooking(id)
}

onMounted(async () => {
  const userId = auth.currentUser?.id || 1
  await Promise.all([
    bookingStore.fetchUserBookings(userId),
    msgStore.fetchForUser(userId)
  ])
  const { data } = await api.get(`/notifications?userId=${userId}`)
  notifications.value = data
})
</script>

<style scoped>
.page { max-width: 900px; margin: 0 auto; padding: 2rem; }
.page__header h1 { font-size: 2rem; font-weight: 800; color: #edf3f8; }
.tabs { display: flex; gap: 0.5rem; flex-wrap: wrap; margin: 1.5rem 0; border-bottom: 2px solid #263448; padding-bottom: 0.5rem; }
.tab { padding: 0.5rem 1rem; border: none; background: none; cursor: pointer; font-size: 0.9rem; border-radius: 8px 8px 0 0; color: #91a0b4; }
.tab--active { background: #CCFF00; color: #09111b; }
.tab-content { padding-top: 1rem; }
.stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 1rem; }
.stat-card { background: #1A2230; border-radius: 12px; padding: 1.5rem; display: flex; gap: 1rem; align-items: center; box-shadow: 0 2px 8px rgba(0,0,0,0.07); }
.stat-card__icon { font-size: 2rem; }
.stat-card strong { display: block; font-size: 1.5rem; font-weight: 800; color: #edf3f8; }
.stat-card span { color: #91a0b4; font-size: 0.85rem; }
.booking-row { background: #1A2230; border-radius: 10px; padding: 1rem 1.25rem; margin-bottom: 0.75rem; box-shadow: 0 1px 6px rgba(0,0,0,0.06); display: flex; justify-content: space-between; align-items: center; gap: 1rem; flex-wrap: wrap; }
.booking-row__meta { color: #91a0b4; font-size: 0.85rem; }
.status { padding: 0.3rem 0.75rem; border-radius: 20px; font-size: 0.8rem; font-weight: 600; }
.status--confirmed { background: #163426; color: #a9f2c2; }
.status--pending   { background: #292817; color: #f2dc8b; }
.status--completed { background: #123039; color: #7fe9f5; }
.status--cancelled { background: #3a2228; color: #ffb5bd; }
.message-row { background: #1A2230; border-radius: 10px; padding: 1rem; margin-bottom: 0.75rem; box-shadow: 0 1px 6px rgba(0,0,0,0.06); }
.message-row--unread { border-left: 4px solid #CCFF00; }
.message-row small { color: #9ca3af; font-size: 0.8rem; }
.notif { border-radius: 10px; padding: 1rem; margin-bottom: 0.75rem; }
.notif--success { background: #163426; color: #a9f2c2; }
.notif--warning { background: #292817; color: #f2dc8b; }
.notif--info    { background: #123039; color: #7fe9f5; }
.profile-card { background: #1A2230; border-radius: 14px; padding: 2rem; display: flex; gap: 1.5rem; align-items: center; box-shadow: 0 2px 12px rgba(0,0,0,0.08); }
.profile-avatar { width: 80px; height: 80px; border-radius: 50%; object-fit: cover; }
.profile-card h2 { font-size: 1.3rem; font-weight: 700; color: #edf3f8; }
.role-badge { background: #123039; color: #00F0FF; padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.85rem; }
.btn { padding: 0.4rem 0.85rem; border-radius: 6px; border: none; cursor: pointer; font-size: 0.85rem; }
.btn--danger { background: #3a2228; color: #ffb5bd; }
.btn--sm { background: #123039; color: #00F0FF; }
.empty { color: #9ca3af; text-align: center; padding: 2rem; }
</style>
