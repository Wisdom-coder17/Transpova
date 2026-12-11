<template>
  <div v-if="message" class="error-banner" role="alert">
    <span> {{ message }}</span>
    <button @click="$emit('dismiss')"></button>
  </div>
</template>

<script setup>
defineProps({ message: { type: String, default: '' } })
defineEmits(['dismiss'])
</script>

<style scoped>
.error-banner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #3a2228;
  color: #ffb5bd;
  border: 1px solid #6b2f38;
  border-radius: 8px;
  padding: 0.75rem 1rem;
  margin-bottom: 1rem;
}
.error-banner button {
  background: none;
  border: none;
  cursor: pointer;
  color: #ffb5bd;
  font-size: 1rem;
}
</style>
