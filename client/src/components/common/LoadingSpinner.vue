<template>
  <div v-if="show" class="spinner-overlay">
    <div class="spinner"></div>
    <p v-if="label" class="spinner-label">{{ label }}</p>
  </div>
</template>

<script setup>
defineProps({
  show:  { type: Boolean, default: false },
  label: { type: String,  default: '' }
})
</script>

<style scoped>
.spinner-overlay {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem;
}
.spinner {
  width: 42px;
  height: 42px;
  border: 4px solid #263448;
  border-top-color: #CCFF00;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
.spinner-label {
  margin-top: 0.75rem;
  color: #6b7280;
  font-size: 0.9rem;
}
@keyframes spin { to { transform: rotate(360deg); } }
</style>
