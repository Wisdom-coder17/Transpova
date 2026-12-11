<template>
  <Transition name="toast">
    <div v-if="visible" :class="['toast', `toast--${type}`]" role="alert">
      <span class="toast__icon">{{ icons[type] }}</span>
      <span class="toast__message">{{ message }}</span>
      <button class="toast__close" @click="visible = false"></button>
    </div>
  </Transition>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  message: { type: String, default: '' },
  type:    { type: String, default: 'success' }, // success | error | warning | info
  duration:{ type: Number, default: 3500 }
})

const visible = ref(false)
const icons = { success: '', error: '', warning: '', info: 'ℹ️' }

let timer = null

watch(() => props.message, (val) => {
  if (!val) return
  visible.value = true
  clearTimeout(timer)
  timer = setTimeout(() => { visible.value = false }, props.duration)
})
</script>

<style scoped>
.toast {
  position: fixed;
  bottom: 1.5rem;
  right: 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.9rem 1.2rem;
  border-radius: 10px;
  font-size: 0.95rem;
  box-shadow: 0 4px 20px rgba(0,0,0,0.15);
  z-index: 9999;
  min-width: 260px;
  max-width: 400px;
}
.toast--success { background: #d1fae5; color: #065f46; border-left: 4px solid #10b981; }
.toast--error   { background: #3a2228; color: #ffb5bd; border-left: 4px solid #ef4444; }
.toast--warning { background: #292817; color: #f2dc8b; border-left: 4px solid #f59e0b; }
.toast--info    { background: #dbeafe; color: #1e40af; border-left: 4px solid #3b82f6; }
.toast__close { margin-left: auto; background: none; border: none; cursor: pointer; font-size: 1rem; opacity: 0.6; }
.toast__close:hover { opacity: 1; }
.toast-enter-active, .toast-leave-active { transition: all 0.3s ease; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateY(1rem); }
</style>
