<template>
  <div v-if="visible" class="dchat">
    <button v-if="!chat.open" class="launcher" @click="openChat" :aria-label="chat.driver ? `Message ${chat.driver.name}` : 'Messages'">
      <MessagesSquare :size="18" />
      <span>{{ chat.driver ? `Message ${firstName}` : 'Messages' }}</span>
      <i v-if="chat.unread" class="badge">{{ chat.unread }}</i>
    </button>

    <section v-else class="panel-chat" role="dialog" aria-label="Chat with driver">
      <header class="head">
        <template v-if="chat.driver">
          <img v-if="chat.driver.avatar" :src="chat.driver.avatar" :alt="chat.driver.name" class="av" />
          <span v-else class="av av-init">{{ chat.driver.name[0] }}</span>
          <div class="who">
            <b>{{ chat.driver.name }}</b>
            <small><i :class="['dot', chat.driver.available ? 'on' : 'off']"></i>{{ chat.driver.available ? 'Available' : 'Unavailable' }}<template v-if="vehicleLabel"> · {{ vehicleLabel }}</template></small>
          </div>
        </template>
        <div v-else class="who"><b>Message a driver</b><small>Pick a driver to start</small></div>
        <RouterLink v-if="chat.driver" :to="`/drivers/${chat.driver.id}`" class="mini-link">Profile</RouterLink>
        <button class="x" @click="chat.open = false" aria-label="Close chat"><X :size="16" /></button>
      </header>

      <div v-if="!chat.driver" class="state">
        <p>Choose a driver on the Drivers page, or pick one while booking, and this chat switches to them.</p>
        <RouterLink to="/drivers" class="cta" @click="chat.open = false">Browse drivers</RouterLink>
      </div>

      <div v-else-if="!auth.isLoggedIn" class="state">
        <p>Sign in to message {{ chat.driver.name }}.</p>
        <RouterLink :to="`/login?redirect=${encodeURIComponent($route.fullPath)}`" class="cta" @click="chat.open = false">Sign in</RouterLink>
      </div>

      <template v-else>
        <div ref="body" class="body">
          <p v-if="!chat.messages.length && !chat.error" class="empty">No messages yet. Say hello to {{ firstName }}.</p>
          <div v-for="m in chat.messages" :key="m.id" :class="['row', m.senderRole === 'driver' ? 'them' : 'me']">
            <div class="bubble">{{ m.content }}<small>{{ time(m.timestamp) }}</small></div>
          </div>
          <div v-if="chat.typing" class="row them"><div class="bubble typing"><i></i><i></i><i></i></div></div>
        </div>
        <p v-if="chat.error" class="err">{{ chat.error }}</p>
        <div class="quick">
          <button v-for="q in quick" :key="q" @click="send(q)">{{ q }}</button>
        </div>
        <form class="composer" @submit.prevent="send(draft)">
          <input v-model="draft" :placeholder="`Message ${firstName}…`" maxlength="500" autocomplete="off" />
          <button :disabled="!draft.trim() || chat.sending" aria-label="Send"><Send :size="16" /></button>
        </form>
        <p class="note">Demo chat. Driver replies are automated.</p>
      </template>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onBeforeUnmount } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { useChatStore } from '@/stores/chatStore.js'
import { useAuthStore } from '@/stores/authStore.js'
import { MessagesSquare, X, Send } from '@/icons/lucide-vue-next.js'

const chat = useChatStore()
const auth = useAuthStore()
const route = useRoute()
const draft = ref('')
const body = ref(null)
const quick = ['Where are you?', 'How much is the fare?', 'I\'m at the pickup point']

const hidden = ['/admin', '/login', '/signup']
const visible = computed(() => !hidden.some(p => route.path.startsWith(p)))
const firstName = computed(() => chat.driver?.name.split(' ')[0] || '')
const vehicleLabel = computed(() => chat.vehicle?.vehicleType || chat.vehicle?.name || '')
const time = iso => new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

async function openChat() {
  chat.open = true
  await chat.loadConversation()
}
async function send(text) {
  const t = String(text || '').trim()
  if (!t) return
  draft.value = ''
  await chat.send(t)
}
const scroll = () => nextTick(() => { if (body.value) body.value.scrollTop = body.value.scrollHeight })
watch(() => [chat.messages.length, chat.typing, chat.open], scroll)

// Reload when the passenger signs in/out.
watch(() => auth.user?.id, () => chat.loadConversation())

// Pick up new messages while the panel is open.
let timer = null
watch(() => chat.open && !!chat.driver && auth.isLoggedIn, on => {
  clearInterval(timer)
  if (on) timer = setInterval(() => { if (!chat.sending && !chat.typing) chat.loadConversation() }, 5000)
}, { immediate: true })
onBeforeUnmount(() => clearInterval(timer))
</script>

<style scoped>
.dchat{position:fixed;right:20px;bottom:20px;z-index:60;font-family:'DM Sans',sans-serif}
.launcher{display:flex;align-items:center;gap:9px;background:var(--lime);color:#09111b;border:0;border-radius:30px;padding:13px 18px;font-weight:800;font-size:12px;cursor:pointer;box-shadow:0 12px 35px #0008;position:relative}
.badge{position:absolute;top:-6px;right:-4px;min-width:20px;height:20px;border-radius:10px;background:#ff5d73;color:#fff;font-style:normal;font-size:10px;display:grid;place-items:center;padding:0 5px}
.panel-chat{width:360px;max-width:calc(100vw - 24px);height:500px;max-height:calc(100vh - 100px);display:flex;flex-direction:column;background:linear-gradient(145deg,#111d2b,#0c1521);border:1px solid var(--line);border-radius:18px;overflow:hidden;box-shadow:0 25px 80px #000a}
.head{display:flex;align-items:center;gap:11px;padding:14px 14px;border-bottom:1px solid var(--line);background:#111a27}
.av{width:38px;height:38px;border-radius:50%;object-fit:cover;flex:0 0 38px}
.av-init{display:grid;place-items:center;background:#16343c;color:var(--cyan);font-weight:800}
.who{flex:1;min-width:0}.who b{display:block;font:700 13px Manrope;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.who small{display:block;font-size:10px;color:var(--muted);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dot{display:inline-block;width:6px;height:6px;border-radius:50%;margin-right:5px}.dot.on{background:#4ade80}.dot.off{background:#ff7b8a}
.mini-link{font-size:10px;color:var(--cyan);font-weight:700}
.x{background:none;border:0;color:#aab7c7;cursor:pointer;display:grid;place-items:center;padding:4px}
.state{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:28px;text-align:center}
.state p{font-size:13px;color:#b8c5d2;line-height:1.6;margin:0}
.cta{background:var(--lime);color:#09111b;padding:11px 18px;border-radius:10px;font-weight:800;font-size:12px}
.body{flex:1;overflow-y:auto;padding:16px 14px;display:flex;flex-direction:column;gap:10px;background:radial-gradient(ellipse at 50% 0,#142638 0%,#0b1420 70%)}
.empty{margin:auto;color:var(--muted);font-size:12px;text-align:center}
.row{display:flex}.row.me{justify-content:flex-end}
.bubble{max-width:80%;padding:9px 12px;border-radius:13px;font-size:12px;line-height:1.55;background:#192738;border:1px solid #293c50;color:#dce6ee;white-space:pre-wrap;word-break:break-word}
.me .bubble{background:var(--lime);color:#101711;border-color:var(--lime);border-radius:13px 13px 3px 13px;font-weight:600}
.them .bubble{border-radius:13px 13px 13px 3px}
.bubble small{display:block;font-size:9px;opacity:.55;margin-top:4px;text-align:right}
.typing{display:flex;gap:4px;padding:12px}.typing i{width:5px;height:5px;border-radius:50%;background:var(--cyan);animation:p .9s infinite alternate}.typing i:nth-child(2){animation-delay:.2s}.typing i:nth-child(3){animation-delay:.4s}
@keyframes p{to{opacity:.25;transform:translateY(-3px)}}
.err{margin:0;padding:8px 14px;font-size:11px;color:#ffb5bd;background:#2a1a20}
.quick{display:flex;gap:6px;overflow-x:auto;padding:8px 12px 0;background:#111a27}
.quick button{white-space:nowrap;background:#172333;border:1px solid #2a4053;color:#c9d6e1;border-radius:20px;padding:6px 10px;font-size:10px;cursor:pointer}
.quick button:hover{border-color:var(--cyan);color:#fff}
.composer{display:flex;gap:8px;padding:10px 12px;background:#111a27}
.composer input{flex:1;min-width:0;padding:11px 13px;font-size:12px;border-radius:10px}
.composer button{width:42px;border:0;border-radius:10px;background:var(--lime);color:#0b111b;cursor:pointer;display:grid;place-items:center}
.composer button:disabled{opacity:.45;cursor:not-allowed}
.note{margin:0;padding:0 12px 9px;background:#111a27;font-size:9px;color:#738397;text-align:center}
@media(max-width:600px){.dchat{right:12px;bottom:12px}.panel-chat{width:calc(100vw - 24px);height:min(520px,calc(100vh - 90px))}}
</style>
