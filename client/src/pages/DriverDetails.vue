<template>
  <div class="page">
    <LoadingSpinner :show="loading" label="Loading driver profile…" />
    <ErrorMessage :message="error" @dismiss="error = null" />

    <div v-if="driver && !loading" class="profile">
      <div class="profile__header">
        <img :src="driver.avatar" :alt="driver.name" class="profile__avatar" />
        <div>
          <h1>{{ driver.name }}</h1>
          <p class="profile__license">License: {{ driver.licenseNumber }}</p>
          <div class="profile__rating">Rating: {{ driver.rating }} · {{ driver.totalTrips }} trips · {{ driver.experience }} years experience</div>
          <div :class="['profile__avail', driver.available ? 'avail--yes' : 'avail--no']">
            {{ driver.available ? 'Currently Available' : 'Currently Unavailable' }}
          </div>
        </div>
      </div>

      <div class="profile__body">
        <section class="profile__section">
          <h2>About</h2>
          <p>{{ driver.bio }}</p>
        </section>

        <section class="profile__section">
          <h2>Languages</h2>
          <div class="tags">
            <span v-for="l in driver.languages" :key="l" class="tag">{{ l }}</span>
          </div>
        </section>

        <section class="profile__section">
          <h2>Specialisations</h2>
          <div class="tags">
            <span v-for="s in driver.specializations" :key="s" class="tag tag--purple">{{ s }}</span>
          </div>
        </section>

        <section class="profile__section" v-if="reviews.length">
          <h2>Customer Reviews</h2>
          <div v-for="r in reviews" :key="r.id" class="review">
            <div class="review__rating"><Star v-for="n in r.rating" :key="n" :size="14" class="review-star"/></div>
            <p>{{ r.comment }}</p>
            <small>{{ new Date(r.createdAt).toLocaleDateString() }}</small>
          </div>
        </section>
      </div>

      <div class="profile__cta">
        <router-link v-if="driver.available" :to="`/booking?driver=${driver.id}&vehicle=${driver.vehicleId}`" class="btn btn--primary">Book {{ driver.name }}</router-link>
        <button type="button" class="btn btn--outline" @click="chat.selectDriver(driver, { open: true })">Message {{ driver.name.split(' ')[0] }}</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { driverService } from '@/services/driverService.js'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import ErrorMessage from '@/components/common/ErrorMessage.vue'
import { Star } from '@/icons/lucide-vue-next.js'
import { useChatStore } from '@/stores/chatStore.js'

const chat    = useChatStore()

const route   = useRoute()
const driver  = ref(null)
const reviews = ref([])
const loading = ref(false)
const error   = ref(null)

onMounted(async () => {
  loading.value = true
  try {
    const [dRes, rRes] = await Promise.all([
      driverService.getById(route.params.id),
      driverService.getReviews(route.params.id)
    ])
    driver.value  = dRes.data
    chat.selectDriver(dRes.data)
    reviews.value = rRes.data
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.page { max-width: 800px; margin: 0 auto; padding: 2rem; }
.profile__header { display: flex; gap: 2rem; align-items: center; background: #1A2230; border-radius: 14px; padding: 2rem; box-shadow: 0 2px 12px rgba(0,0,0,0.08); margin-bottom: 1.5rem; }
.profile__avatar { width: 100px; height: 100px; border-radius: 50%; object-fit: cover; }
.profile__header h1 { font-size: 1.8rem; font-weight: 800; color: #edf3f8; }
.profile__license { color: #91a0b4; font-size: 0.85rem; }
.profile__rating { color: #c4cfdb; margin: 0.3rem 0; }
.avail--yes { color: #a9f2c2; font-weight: 600; }
.avail--no  { color: #ffb5bd; font-weight: 600; }
.profile__section { background: #1A2230; border-radius: 12px; padding: 1.5rem; margin-bottom: 1rem; box-shadow: 0 1px 6px rgba(0,0,0,0.06); }
.profile__section h2 { font-size: 1.1rem; font-weight: 700; color: #edf3f8; margin-bottom: 0.75rem; }
.profile__cta { display: flex; gap: 0.75rem; flex-wrap: wrap; align-items: center; }
.profile__cta .btn { cursor: pointer; background: transparent; border: 1px solid transparent; font-size: 1rem; }
.profile__cta .btn--primary { border-color: var(--lime); }
.btn--outline { border: 1px solid var(--cyan); }
.tags { display: flex; flex-wrap: wrap; gap: 0.5rem; }
.tag { background: #263448; padding: 0.3rem 0.75rem; border-radius: 20px; font-size: 0.85rem; }
.tag--purple { background: #123039; color: #00F0FF; }
.review { border-left: 3px solid #CCFF00; padding-left: 1rem; margin-bottom: 1rem; }
.review__rating { font-size: 1.1rem; }
.btn { display: inline-block; padding: 0.75rem 2rem; border-radius: 8px; text-decoration: none; font-weight: 600; margin-top: 1rem; }
.btn--primary { background: #CCFF00; color: #09111b; }
</style>
