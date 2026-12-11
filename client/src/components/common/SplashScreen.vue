<template>
<Transition name="splash">
<div v-if="show" class="splash" role="status" aria-label="Loading TRANSOVA">
  <button class="skip" @click="close">Skip</button>
  <svg class="stage" viewBox="0 0 800 420" aria-hidden="true">
    <defs>
      <radialGradient id="sp-smoke" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#7d8ba3" stop-opacity=".8"/><stop offset=".6" stop-color="#6a7890" stop-opacity=".45"/><stop offset="1" stop-color="#6a7890" stop-opacity="0"/></radialGradient>
      <radialGradient id="sp-lamp" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#CCFF00" stop-opacity=".28"/><stop offset="1" stop-color="#CCFF00" stop-opacity="0"/></radialGradient>
      <linearGradient id="sp-beam" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    </defs>

    <!-- skyline -->
    <g fill="#111a28">
      <rect x="20" y="190" width="70" height="170"/><rect x="100" y="150" width="56" height="210"/><rect x="165" y="215" width="80" height="145"/>
      <rect x="520" y="170" width="64" height="190"/><rect x="594" y="205" width="90" height="155"/><rect x="694" y="140" width="70" height="220"/>
    </g>
    <g fill="#CCFF00" opacity=".55"><rect x="34" y="210" width="6" height="8"/><rect x="58" y="244" width="6" height="8"/><rect x="116" y="176" width="6" height="8"/><rect x="134" y="230" width="6" height="8"/><rect x="536" y="198" width="6" height="8"/><rect x="618" y="236" width="6" height="8"/><rect x="712" y="170" width="6" height="8"/><rect x="738" y="214" width="6" height="8"/></g>
    <g fill="#00F0FF" opacity=".45"><rect x="76" y="270" width="6" height="8"/><rect x="190" y="248" width="6" height="8"/><rect x="560" y="250" width="6" height="8"/><rect x="654" y="264" width="6" height="8"/><rect x="740" y="262" width="6" height="8"/></g>

    <!-- street lamp -->
    <ellipse cx="150" cy="360" rx="90" ry="14" fill="url(#sp-lamp)"/>
    <rect x="148" y="214" width="4" height="146" fill="#2b394f"/><rect x="148" y="212" width="34" height="4" rx="2" fill="#2b394f"/><circle cx="180" cy="220" r="6" fill="#CCFF00"/>

    <!-- ground -->
    <rect x="0" y="360" width="800" height="60" fill="#0e1521"/>
    <rect x="0" y="360" width="800" height="3" fill="#263448"/>
    <rect x="560" y="346" width="240" height="14" fill="#18243a"/>
    <path d="M0 395H800" stroke="#26344a" stroke-width="3" stroke-dasharray="26 20"/>

    <!-- bus stop -->
    <rect x="698" y="206" width="5" height="154" fill="#4a586d"/>
    <g><rect x="672" y="198" width="57" height="42" rx="7" fill="#0f2a33" stroke="#00F0FF" stroke-width="2"/>
      <rect x="682" y="206" width="37" height="14" rx="3" fill="none" stroke="#00F0FF" stroke-width="1.6"/><circle cx="689" cy="224" r="2.2" fill="#00F0FF"/><circle cx="712" cy="224" r="2.2" fill="#00F0FF"/>
      <text x="700.5" y="236" text-anchor="middle" font-size="7.5" font-weight="800" fill="#00F0FF" font-family="Manrope,sans-serif" letter-spacing="1">BUS STOP</text></g>

    <!-- smoke trail (drawn behind the car) -->
    <g class="smoke">
      <circle v-for="(s,i) in puffs" :key="i" class="puff" :cx="s[0]" :cy="s[1]" :r="s[2]" fill="url(#sp-smoke)" :style="{animationDelay:s[3]+'s'}"/>
    </g>

    <!-- TRANSOVA car -->
    <g transform="translate(0 360)">
      <g class="car">
        <path d="M198,-34 L420,-60 L420,6 L198,-18Z" fill="url(#sp-beam)" opacity=".35"/>
        <path d="M8,-18 L8,-34 Q8,-40 16,-42 L52,-46 L78,-70 Q82,-74 90,-74 L138,-74 Q146,-74 150,-70 L170,-46 L190,-42 Q198,-40 198,-32 L198,-18 Q198,-12 192,-12 L14,-12 Q8,-12 8,-18Z" fill="#CCFF00"/>
        <path d="M64,-47 L84,-67 L104,-67 L104,-47Z" fill="#0B0F19" opacity=".88"/>
        <path d="M110,-67 L136,-67 L156,-47 L110,-47Z" fill="#0B0F19" opacity=".88"/>
        <path d="M107,-68 V-14" stroke="#0B0F19" stroke-opacity=".35" stroke-width="1.5"/>
        <path d="M153,-44 V-14M62,-44 V-14" stroke="#0B0F19" stroke-opacity=".2" stroke-width="1.2"/>
        <g class="door"><rect x="110" y="-66" width="40" height="33" fill="#05080d"/><path d="M110 -66H150V-33H110Z" fill="none" stroke="#CCFF00" stroke-width="1.5"/></g>
        <g class="sil"><circle cx="128" cy="-60" r="5.5" fill="#b87a52"/><path d="M118,-47 Q118,-54 128,-54 Q138,-54 138,-47Z" fill="#00F0FF"/></g>
        <text x="103" y="-21" text-anchor="middle" font-family="Manrope,sans-serif" font-weight="800" font-size="10.5" letter-spacing="1" fill="#0B0F19">TRANSOVA</text>
        <rect x="104" y="-80" width="26" height="7" rx="2" fill="#0B0F19"/><text x="117" y="-74.4" text-anchor="middle" font-size="5.5" font-weight="800" fill="#CCFF00" font-family="Manrope,sans-serif">T</text>
        <rect x="194" y="-35" width="5" height="7" rx="2" fill="#fff"/><rect x="6" y="-34" width="4" height="8" rx="2" fill="#ff4d4d"/>
        <g class="wheel"><circle cx="48" cy="-17" r="17" fill="#0a0f17" stroke="#2c3a4e" stroke-width="2"/><circle cx="48" cy="-17" r="8" fill="#8a97a8"/><path d="M48 -25V-9M40 -17H56" stroke="#0a0f17" stroke-width="2.4"/></g>
        <g class="wheel"><circle cx="158" cy="-17" r="17" fill="#0a0f17" stroke="#2c3a4e" stroke-width="2"/><circle cx="158" cy="-17" r="8" fill="#8a97a8"/><path d="M158 -25V-9M150 -17H166" stroke="#0a0f17" stroke-width="2.4"/></g>
      </g>
    </g>

    <!-- waiting character -->
    <g transform="translate(620 360)">
      <g class="walk"><g class="enter"><g class="bob">
        <g class="leg l1"><rect x="-6" y="-30" width="9" height="28" rx="4" fill="#2a3a55"/><rect x="-11" y="-5" width="15" height="5" rx="2.5" fill="#edf3f8"/></g>
        <g class="leg l2"><rect x="-1" y="-30" width="9" height="28" rx="4" fill="#22304a"/><rect x="-4" y="-5" width="15" height="5" rx="2.5" fill="#edf3f8"/></g>
        <rect x="6" y="-60" width="11" height="25" rx="4" fill="#CCFF00"/>
        <rect x="-12" y="-62" width="24" height="35" rx="9" fill="#00F0FF"/>
        <rect x="-5" y="-57" width="7" height="25" rx="3.5" fill="#00c4d1"/>
        <rect x="-15" y="-45" width="7" height="11" rx="1.5" fill="#0B0F19" stroke="#CCFF00" stroke-width="1.3"/>
        <circle cx="-1" cy="-74" r="10" fill="#b87a52"/><circle cx="-11" cy="-73" r="2" fill="#b87a52"/>
        <path d="M-11,-76 Q-10,-88 2,-86 Q11,-84 10,-75 Q3,-81 -11,-76Z" fill="#111"/>
      </g></g></g>
    </g>

    <!-- name + motto in the smoke -->
    <text class="logo" x="400" y="274" text-anchor="middle" font-family="Manrope,sans-serif" font-weight="800" font-size="62" fill="#fff">TRANSOVA<tspan fill="#CCFF00">.</tspan></text>
    <text class="motto" x="400" y="314" text-anchor="middle" font-family="'DM Sans',sans-serif" font-weight="600" font-size="17" letter-spacing="3" fill="#CCFF00">Transova always got your back</text>
  </svg>
  <div class="bar"><i></i></div>
</div>
</Transition>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'

const show = ref(true)
let timer
const puffs = [
  [310,340,38,3.45],[340,336,48,3.55],[375,334,58,3.65],[285,322,44,3.7],[415,328,62,3.8],[335,305,66,3.9],[455,315,58,3.95],
  [380,285,72,4.05],[300,280,60,4.1],[440,280,62,4.2],[345,250,70,4.3],[410,238,68,4.35],[480,255,56,4.4],[260,255,50,4.4]
]

function close () {
  show.value = false
  document.body.style.overflow = ''
  clearTimeout(timer)
}

onMounted(() => {
  document.body.style.overflow = 'hidden'
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  timer = setTimeout(close, reduce ? 1400 : 6600)
})
onBeforeUnmount(() => { clearTimeout(timer); document.body.style.overflow = '' })
</script>

<style scoped>
.splash{position:fixed;inset:0;z-index:9999;background:radial-gradient(ellipse at 50% 60%,#13203a,#0B0F19 70%);display:grid;place-items:center}
.stage{width:min(96vw,940px);height:auto;aspect-ratio:800/420;overflow:visible}
.skip{position:absolute;top:18px;right:20px;background:#172333;border:1px solid #34445a;color:#c4cfdb;border-radius:999px;padding:8px 16px;font-size:12px;font-weight:700;cursor:pointer}
.skip:hover{border-color:var(--cyan,#00F0FF);color:#fff}
.bar{position:absolute;left:0;right:0;bottom:0;height:3px;background:#162132}
.bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#CCFF00,#00F0FF);animation:fill 6s linear forwards}
.splash-leave-active{transition:opacity .55s ease}.splash-leave-to{opacity:0}

/* timeline (s): car in .3-2.0 · door 2.0 · walk 2.0-2.9 · board 2.9 · drive off 3.4-4.9 · smoke 3.45+ · name 4.3 · motto 4.9 */
.car{animation:carIn 1.7s .3s cubic-bezier(.16,.8,.3,1) both,carOut 1.5s 3.4s cubic-bezier(.55,0,.85,.4) forwards}
.wheel{transform-box:fill-box;transform-origin:center;animation:spinIn 1.7s .3s cubic-bezier(.16,.8,.3,1) both,spinOut 1.5s 3.4s cubic-bezier(.55,0,.85,.4) forwards}
.door{opacity:0;animation:door 1.2s 2.0s both}
.sil{opacity:0;animation:show .25s 3.05s forwards}
.walk{animation:walk .9s 2.0s cubic-bezier(.45,0,.55,1) both}
.enter{transform-box:fill-box;transform-origin:50% 100%;animation:enter .32s 2.9s ease-in forwards}
.bob{animation:bob .9s ease-in-out infinite}
.leg{transform-box:fill-box;transform-origin:50% 0}
.l1{animation:swing .22s 2.0s 4 alternate both}.l2{animation:swing .22s 2.0s 4 alternate-reverse both}
.puff{transform-box:fill-box;transform-origin:center;opacity:0;animation:puff 2.6s ease-out forwards}
.logo{opacity:0;letter-spacing:22px;animation:logo 1s 4.3s cubic-bezier(.2,.7,.2,1) forwards}
.motto{opacity:0;animation:show .8s 4.95s ease forwards}

@keyframes carIn{from{transform:translateX(-320px)}to{transform:translateX(300px)}}
@keyframes carOut{from{transform:translateX(300px)}to{transform:translateX(980px)}}
@keyframes spinIn{to{transform:rotate(720deg)}}
@keyframes spinOut{to{transform:rotate(1080deg)}}
@keyframes door{0%{opacity:0}15%,85%{opacity:1}100%{opacity:0}}
@keyframes walk{from{transform:translateX(0)}to{transform:translateX(-190px)}}
@keyframes enter{to{opacity:0;transform:scale(.55)}}
@keyframes bob{50%{transform:translateY(-1.6px)}}
@keyframes swing{from{transform:rotate(-24deg)}to{transform:rotate(24deg)}}
@keyframes puff{0%{opacity:0;transform:scale(.15) translateY(10px)}30%{opacity:.9}100%{opacity:.8;transform:scale(1.1) translateY(-14px)}}
@keyframes logo{from{opacity:0;letter-spacing:22px;transform:translateY(10px)}to{opacity:1;letter-spacing:6px;transform:none}}
@keyframes show{to{opacity:1}}
@keyframes fill{to{width:100%}}

@media (prefers-reduced-motion:reduce){
  .car,.walk,.puff{display:none}
  .bar i{animation:none;width:100%}
  .logo{animation:none;opacity:1;letter-spacing:6px}.motto{animation:none;opacity:1}
}
</style>
