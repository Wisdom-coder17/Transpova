<template>
<section class="hero">
  <svg ref="svg" class="scene" viewBox="0 0 1600 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="h-beam" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <radialGradient id="h-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#00F0FF" stop-opacity=".16"/><stop offset="1" stop-color="#00F0FF" stop-opacity="0"/></radialGradient>

      <!-- vehicle lanes (also used as motion paths) -->
      <path id="pA1" d="M -75,12 L 745,832"/>
      <path id="pA2" d="M 735,846 L -85,26"/>
      <path id="pB1" d="M 505,767 L 1645,-83"/>
      <path id="pB2" d="M 1635,-97 L 495,753"/>
      <path id="pC1" d="M 695,49 L 1635,719"/>
      <path id="pC2" d="M 1645,705 L 705,35"/>
      <path id="ringS" d="M 1218,320 A128,128 0 1,1 962,320 A128,128 0 1,1 1218,320 Z"/>
      <path id="ringL" d="M 1390,320 A300,300 0 1,1 790,320 A300,300 0 1,1 1390,320 Z"/>
      <path id="ringL2" d="M 1402,320 A312,312 0 1,0 778,320 A312,312 0 1,0 1402,320 Z"/>
      <path id="arcB" d="M 1090,790 A230,230 0 1,1 630,790 A230,230 0 1,1 1090,790 Z"/>
      <path id="hwy1" d="M -120,700 L 1720,700"/>
      <path id="hwy2" d="M 1720,722 L -120,722"/>
      <path id="top" d="M 1720,58 L -120,58"/>
      <path v-for="k in 9" :id="'st'+(k-1)" :key="'d'+k" :d="stripe(k-1)"/>

      <!-- top-down vehicle sprites, nose points to +x -->
      <g id="car">
        <path d="M17,-9 L70,-22 L70,22 L17,9Z" fill="url(#h-beam)"/>
        <path d="M-22,-8 Q-22,-10 -19,-10 L17,-10 Q22,-8 22,0 Q22,8 17,10 L-19,10 Q-22,10 -22,8Z" fill="currentColor"/>
        <rect x="-9" y="-7" width="17" height="14" rx="3" fill="#0B0F19" opacity=".78"/>
        <rect x="-4" y="-6" width="9" height="12" rx="2" fill="currentColor"/>
        <rect x="18" y="-8" width="3" height="4" rx="1" fill="#fff"/><rect x="18" y="4" width="3" height="4" rx="1" fill="#fff"/>
        <rect x="-22" y="-7" width="2" height="4" fill="#ff4d4d"/><rect x="-22" y="3" width="2" height="4" fill="#ff4d4d"/>
      </g>
      <g id="bus">
        <path d="M40,-10 L88,-20 L88,20 L40,10Z" fill="url(#h-beam)"/>
        <rect x="-44" y="-11" width="90" height="22" rx="5" fill="currentColor"/>
        <rect x="-38" y="-8" width="16" height="16" rx="2" fill="#0B0F19" opacity=".22"/>
        <rect x="-18" y="-8" width="16" height="16" rx="2" fill="#0B0F19" opacity=".22"/>
        <rect x="2" y="-8" width="16" height="16" rx="2" fill="#0B0F19" opacity=".22"/>
        <rect x="36" y="-9" width="6" height="18" rx="2" fill="#0B0F19" opacity=".75"/>
        <rect x="43" y="-9" width="3" height="4" fill="#fff"/><rect x="43" y="5" width="3" height="4" fill="#fff"/>
      </g>
      <g id="keke">
        <path d="M12,-7 L50,-17 L50,17 L12,7Z" fill="url(#h-beam)"/>
        <path d="M-16,-10 L8,-10 Q19,-6 19,0 Q19,6 8,10 L-16,10Z" fill="currentColor"/>
        <rect x="-14" y="-8" width="18" height="16" rx="3" fill="#0B0F19" opacity=".35"/>
        <rect x="5" y="-5" width="6" height="10" rx="2" fill="#0B0F19" opacity=".75"/>
        <rect x="16" y="-2" width="3" height="4" fill="#fff"/>
      </g>
      <g id="bike">
        <path d="M8,-3 L38,-11 L38,11 L8,3Z" fill="url(#h-beam)"/>
        <rect x="-12" y="-2.2" width="24" height="4.4" rx="2.2" fill="currentColor"/>
        <rect x="6" y="-8" width="2.6" height="16" rx="1.3" fill="#c4cfdb"/>
        <circle cx="-1" cy="0" r="5.2" fill="#0B0F19" opacity=".8"/><circle cx="-1" cy="0" r="3.6" fill="currentColor"/>
      </g>
      <g id="truck">
        <path d="M30,-9 L78,-20 L78,20 L30,9Z" fill="url(#h-beam)"/>
        <rect x="-38" y="-10" width="46" height="20" rx="2" fill="currentColor" opacity=".82"/>
        <path d="M11,-9 L27,-9 Q31,-9 31,-5 L31,5 Q31,9 27,9 L11,9Z" fill="#edf3f8"/>
        <rect x="22" y="-7" width="6" height="14" rx="2" fill="#0B0F19" opacity=".7"/>
        <rect x="28" y="-8" width="3" height="4" fill="#fff"/><rect x="28" y="4" width="3" height="4" fill="#fff"/>
      </g>
    </defs>

    <!-- ambient glow behind the hub -->
    <circle cx="1090" cy="320" r="420" fill="url(#h-glow)"/>

    <!-- diagonal cyan stripes -->
    <g class="stripes"><use v-for="k in 9" :key="'s'+k" :href="'#st'+(k-1)"/></g>

    <!-- avenues -->
    <g class="road">
      <path d="M -65,34 L 735,834"/><path d="M 500,760 L 1640,-90"/><path d="M 700,42 L 1640,712"/>
      <path d="M -120,711 L 1720,711" class="dash"/><path d="M 1720,58 L -120,58" class="dash"/>
    </g>

    <!-- hub: concentric rings -->
    <g class="road">
      <circle cx="1090" cy="320" r="62"/><circle cx="1090" cy="320" r="128"/>
      <circle cx="1090" cy="320" r="300" class="faint"/><circle cx="1090" cy="320" r="312" class="faint"/>
      <circle cx="860" cy="790" r="230"/><circle cx="860" cy="790" r="22"/>
    </g>
    <g class="hub-icon" transform="translate(1090 320) scale(2.1) translate(-12 -12)">
      <path d="M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10z"/><circle cx="12" cy="11" r="2.3"/>
    </g>

    <!-- tilted device with transport icons -->
    <g transform="translate(790 392) rotate(-48)">
      <rect x="-112" y="-292" width="224" height="584" rx="30" class="device"/>
      <line x1="-30" y1="-272" x2="30" y2="-272" class="device"/>
      <g class="ico">
        <g v-for="(ic,i) in icons" :key="i" :transform="`translate(${(i%2?1:-1)*50} ${-205+Math.floor(i/2)*82}) scale(1.35) translate(-12 -12)`" v-html="ic"/>
      </g>
    </g>

    <!-- nodes -->
    <g class="node">
      <circle cx="130" cy="229" r="17"/><path d="M123,222 L137,236 M137,222 L123,236"/>
      <circle cx="1480" cy="29" r="12"/><circle cx="1480" cy="29" r="3.5" class="fill"/>
      <rect x="1493" y="605" width="15" height="15" transform="rotate(45 1500.5 612.5)"/>
      <rect x="513" y="613" width="15" height="15" transform="rotate(45 520.5 620.5)"/>
      <circle cx="860" cy="790" r="9"/>
      <circle cx="1090" cy="320" r="5" class="fill"/>
    </g>

    <!-- moving traffic -->
    <g v-for="(f,i) in fleet" :key="'f'+i">
      <use :href="'#'+f.s" :style="{color:f.c}" transform="scale(1.35)"/>
      <animateMotion :dur="f.d+'s'" :begin="'-'+f.o+'s'" repeatCount="indefinite" rotate="auto"><mpath :href="'#'+f.p"/></animateMotion>
    </g>
  </svg>

  <div class="shade"></div>

  <div class="inner">
    <span class="eyebrow">TRANSOVA &middot; RIDES ACROSS LAGOS &amp; NIGERIA</span>
    <h1>Always got<br>your <em>back.</em></h1>
    <p>Cars, keke, bikes and buses &mdash; short hops or long trips. Pick a verified driver, see clear fares in naira and move.</p>
    <div class="actions">
      <RouterLink to="/booking" class="btn btn-primary">Plan a journey <ArrowUpRight/></RouterLink>
      <RouterLink to="/vehicles" class="btn btn-secondary">Explore vehicles <ArrowRight/></RouterLink>
    </div>
    <div class="trust"><span><ShieldCheck/> Verified drivers</span><span><Wallet/> Fares in &#8358;</span><span><MessagesSquare/> Journey messaging</span></div>
  </div>
</section>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { ArrowUpRight, ArrowRight, ShieldCheck, Wallet, MessagesSquare } from '@/icons/lucide-vue-next.js'

const svg = ref(null)
const stripe = k => `M ${820 + k * 40},800 L ${1520 + k * 40},100`

const icons = [
  '<path d="M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/>',
  '<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M6 15.5V12a3 3 0 0 1 3-3h6"/>',
  '<path d="M4 15l2-7h12l2 7v3H4z"/><circle cx="8" cy="18" r="1.6"/><circle cx="16" cy="18" r="1.6"/>',
  '<rect x="4" y="4" width="16" height="13" rx="2"/><path d="M4 11h16"/><circle cx="8" cy="19.5" r="1.4"/><circle cx="16" cy="19.5" r="1.4"/>',
  '<circle cx="6" cy="16" r="3"/><circle cx="18" cy="16" r="3"/><path d="M6 16l4-7h5l3 7M10 9H8"/>',
  '<path d="M3 17V9h9l3 4h5v4"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
  '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M12 3v7M3.5 14.5l6.5-1.5M20.5 14.5L14 13"/>',
  '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M16 13h3"/>',
  '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
  '<rect x="2" y="7" width="12" height="9" rx="1"/><path d="M14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/>',
  '<path d="M3 11l18-8-8 18-2-8z"/>'
]

const Y = '#f5c518', L = '#CCFF00', C = '#00F0FF', W = '#edf3f8'
const fleet = [
  { p: 'pA1', s: 'car',   c: L, d: 20, o: 0 },  { p: 'pA1', s: 'keke',  c: Y, d: 20, o: 9 },
  { p: 'pA2', s: 'bus',   c: C, d: 26, o: 4 },  { p: 'pA2', s: 'car',   c: Y, d: 26, o: 17 },
  { p: 'pB1', s: 'car',   c: W, d: 18, o: 2 },  { p: 'pB1', s: 'bus',   c: L, d: 18, o: 12 },
  { p: 'pB2', s: 'keke',  c: Y, d: 22, o: 6 },  { p: 'pB2', s: 'truck', c: C, d: 22, o: 16 },
  { p: 'pC1', s: 'car',   c: C, d: 19, o: 3 },  { p: 'pC1', s: 'bike',  c: L, d: 19, o: 11 },
  { p: 'pC2', s: 'car',   c: L, d: 21, o: 7 },  { p: 'pC2', s: 'bike',  c: W, d: 21, o: 15 },
  { p: 'ringS', s: 'bike', c: L, d: 9, o: 0 },  { p: 'ringS', s: 'bike', c: C, d: 9, o: 4.5 },
  { p: 'ringL', s: 'car',  c: Y, d: 24, o: 0 }, { p: 'ringL', s: 'bus',  c: W, d: 24, o: 12 },
  { p: 'ringL2', s: 'keke', c: L, d: 30, o: 5 },
  { p: 'arcB', s: 'car',   c: Y, d: 14, o: 0 },  { p: 'arcB', s: 'bike',  c: C, d: 14, o: 7 },
  { p: 'hwy1', s: 'car',   c: C, d: 9, o: 1 },   { p: 'hwy1', s: 'truck', c: L, d: 13, o: 6 }, { p: 'hwy1', s: 'bike', c: W, d: 7, o: 3 },
  { p: 'hwy2', s: 'bus',   c: Y, d: 15, o: 2 },  { p: 'hwy2', s: 'car',   c: L, d: 8, o: 5 },  { p: 'hwy2', s: 'keke', c: C, d: 11, o: 9 },
  { p: 'top',  s: 'car',   c: W, d: 10, o: 4 },  { p: 'top',  s: 'bike',  c: Y, d: 8, o: 0 },
  { p: 'st1',  s: 'bike',  c: L, d: 8, o: 0 },   { p: 'st3',  s: 'bike',  c: C, d: 9, o: 4 },  { p: 'st5', s: 'keke', c: Y, d: 11, o: 2 }
]

onMounted(() => {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) svg.value?.pauseAnimations?.()
})
</script>

<style scoped>
.hero{position:relative;min-height:clamp(640px,88vh,840px);overflow:hidden;background:#0B0F19;border-bottom:1px solid #233044;display:flex;align-items:center}
.scene{position:absolute;inset:0;width:100%;height:100%}
.road path,.road circle{fill:none;stroke:#566377;stroke-width:1.6;opacity:.8}
.road .faint{opacity:.45}.road .dash{stroke-dasharray:10 14;opacity:.5}
.stripes use{fill:none;stroke:rgba(0,240,255,.3);stroke-width:1.6}
.device{fill:none;stroke:#5b697e;stroke-width:1.8}
.ico{fill:none;stroke:rgba(0,240,255,.55);stroke-width:1.15;stroke-linecap:round;stroke-linejoin:round}
.hub-icon{fill:none;stroke:#aab6c7;stroke-width:1.1;stroke-linecap:round;stroke-linejoin:round}
.node circle,.node rect,.node path{fill:#0B0F19;stroke:#8995a8;stroke-width:1.8}
.node path{fill:none}.node .fill{fill:#8995a8}
.shade{position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,rgba(11,15,25,.93) 0%,rgba(11,15,25,.6) 40%,rgba(11,15,25,0) 72%),linear-gradient(0deg,rgba(11,15,25,.55),transparent 28%)}
.inner{position:relative;z-index:2;width:min(1240px,calc(100% - 48px));margin:auto;padding:84px 0 72px}
h1{font:800 clamp(58px,11.5vw,158px)/.94 Manrope,sans-serif;letter-spacing:-.055em;margin:20px 0 0;color:#fff}
h1 em{font-style:normal;color:var(--lime)}
p{max-width:470px;margin:34px 0 0 clamp(0px,13vw,210px);color:#b4c0cf;line-height:1.75;font-weight:300;font-size:17px}
.actions{display:flex;gap:12px;flex-wrap:wrap;margin:28px 0 0 clamp(0px,13vw,210px)}
.trust{display:flex;gap:18px;flex-wrap:wrap;color:#9baabd;font-size:11px;margin:26px 0 0 clamp(0px,13vw,210px)}
.trust span{display:flex;align-items:center;gap:7px}.trust svg{width:16px;color:var(--cyan)}
@media(max-width:700px){p,.actions,.trust{margin-left:0}.shade{background:linear-gradient(90deg,rgba(11,15,25,.9),rgba(11,15,25,.55))}}
</style>
