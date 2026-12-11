<template>
  <section class="maps-page">
    <div class="maps-heading">
      <div><span class="eyebrow">TRANSOVA NAVIGATION</span><h1>Plan your journey.</h1><p>Search Nigerian locations, preview your route and get a distance-based trip estimate.</p></div>
      <span class="map-status"><i></i> Google Maps demo</span>
    </div>
    <div class="maps-layout">
      <aside class="route-panel">
        <div class="route-panel-head"><div class="map-icon">⌖</div><div><h2>Route planner</h2><p>Choose where your journey begins and ends.</p></div></div>
        <div class="field"><label>Pickup location</label><input ref="pickupInput" v-model="pickup" placeholder="e.g. Ikeja, Lagos" autocomplete="off"></div>
        <div class="field"><label>Destination</label><input ref="dropInput" v-model="dropoff" placeholder="e.g. Victoria Island, Lagos" autocomplete="off"></div>
        <button class="swap-btn" type="button" @click="swapLocations">↕ Swap locations</button>
        <button class="route-btn" :disabled="!ready || !pickup.trim() || !dropoff.trim()" @click="calculateRoute">{{loading ? 'Calculating route…' : 'Show route'}}</button>
        <p v-if="error" class="error">{{error}}</p>
        <div v-if="routeInfo" class="route-result">
          <div class="result-grid"><div><small>DISTANCE</small><strong>{{routeInfo.distance}}</strong></div><div><small>EST. DRIVE</small><strong>{{routeInfo.duration}}</strong></div></div>
          <div class="fare-block"><span>Illustrative ride estimate</span><strong>{{money(1000 + routeInfo.km * 850)}}</strong><small>Based on demo standard-ride rates; actual fares may differ.</small></div>
          <button class="book-btn" @click="continueBooking">Continue to booking <b>↗</b></button>
        </div>
        <div v-else class="map-tip"><b>Helpful tip</b><p>Start typing a Nigerian address or landmark and choose a suggested place. Routes and travel times come from Google Maps.</p></div>
        <div class="map-disclaimer">Map data and route estimates depend on Google Maps availability. This demo does not provide live driver tracking.</div>
      </aside>
      <div class="map-frame">
        <div v-if="!ready && !error" class="map-loading"><span class="loader"></span><b>Loading map experience…</b><small>Connecting to Google Maps</small></div>
        <div v-if="error && !ready" class="map-error"><b>Map could not load</b><p>{{error}}</p><small>Check your Maps key, billing and enabled APIs.</small></div>
        <div id="transova-google-map" ref="mapEl"></div>
        <div class="map-overlay"><span class="live-dot"></span> TRANSOVA GPS · ROUTE PREVIEW</div>
        <div v-if="routeInfo" class="gta-hud"><div class="hud-top"><span>ROUTE LOCKED</span><b>{{routeInfo.distance}}</b></div><div class="hud-time">{{routeInfo.duration}} <small>ESTIMATED DRIVE</small></div><div class="hud-line"><span>A</span><i></i><span>B</span></div><div class="hud-places"><span>{{routeInfo.start}}</span><span>{{routeInfo.end}}</span></div></div>
        <div v-if="routeInfo" class="map-compass">N<br>↑</div>
      </div>
    </div>
  </section>
</template>
<script setup>
import {ref,onMounted} from 'vue'
import {useRouter} from 'vue-router'
const router=useRouter(),pickup=ref('Ikeja, Lagos'),dropoff=ref('Victoria Island, Lagos'),mapEl=ref(null),pickupInput=ref(null),dropInput=ref(null)
const ready=ref(false),loading=ref(false),error=ref(''),routeInfo=ref(null)
let map,directionsService,directionsRenderer,autoPickup,autoDrop,pickupMarker,dropMarker
const money=n=>new Intl.NumberFormat('en-NG',{style:'currency',currency:'NGN',maximumFractionDigits:0}).format(n||0)
function loadMaps(){
 return new Promise((resolve,reject)=>{
  if(window.google?.maps){resolve(window.google);return}
  const key=import.meta.env.VITE_GOOGLE_MAPS_API_KEY
  if(!key){reject(new Error('Add VITE_GOOGLE_MAPS_API_KEY to client/.env.local to enable the map.'));return}
  const existing=document.querySelector('script[data-transova-maps]')
  if(existing){existing.addEventListener('load',()=>resolve(window.google),{once:true});existing.addEventListener('error',()=>reject(new Error('Google Maps script failed to load.')),{once:true});return}
  window.transovaMapsReady=()=>resolve(window.google)
  const script=document.createElement('script');script.dataset.transovaMaps='true'
  script.src=`https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&libraries=places&callback=transovaMapsReady`
  script.async=true;script.defer=true;script.onerror=()=>reject(new Error('Google Maps could not load. Check the API key and enabled APIs.'))
  document.head.appendChild(script)
 })
}
onMounted(async()=>{
 try{
  const google=await loadMaps()
  map=new google.maps.Map(mapEl.value,{center:{lat:6.5244,lng:3.3792},zoom:11,mapTypeControl:false,streetViewControl:false,fullscreenControl:true, styles:[{elementType:'geometry',stylers:[{color:'#111b29'}]},{elementType:'labels.text.fill',stylers:[{color:'#9aabba'}]},{elementType:'labels.text.stroke',stylers:[{color:'#111b29'}]},{featureType:'road',elementType:'geometry',stylers:[{color:'#26384c'}]},{featureType:'water',elementType:'geometry',stylers:[{color:'#07111d'}]},{featureType:'poi',elementType:'labels',stylers:[{visibility:'off'}]}]})
  directionsService=new google.maps.DirectionsService()
  directionsRenderer=new google.maps.DirectionsRenderer({map,suppressMarkers:true,preserveViewport:false,polylineOptions:{strokeColor:'#00F0FF',strokeWeight:7,strokeOpacity:0.95}})
  const options={componentRestrictions:{country:'ng'},fields:['formatted_address','geometry','name']}
  autoPickup=new google.maps.places.Autocomplete(pickupInput.value,options);autoDrop=new google.maps.places.Autocomplete(dropInput.value,options)
  autoPickup.addListener('place_changed',()=>{const p=autoPickup.getPlace();if(p.formatted_address)pickup.value=p.formatted_address})
  autoDrop.addListener('place_changed',()=>{const p=autoDrop.getPlace();if(p.formatted_address)dropoff.value=p.formatted_address})
  ready.value=true
 }catch(e){error.value=e.message}
})
function calculateRoute(){
 if(!ready.value)return
 loading.value=true;error.value='';routeInfo.value=null
 directionsService.route({origin:pickup.value,destination:dropoff.value,travelMode:google.maps.TravelMode.DRIVING,region:'NG'},(result,status)=>{
  loading.value=false
  if(status!=='OK'||!result){error.value='We could not find a driving route. Try a more specific pickup or destination.';return}
  directionsRenderer.setDirections(result)
  const leg=result.routes[0].legs[0],meters=leg.distance.value
  routeInfo.value={distance:leg.distance.text,duration:leg.duration.text,km:meters/1000,start:leg.start_address,end:leg.end_address}
  if(pickupMarker)pickupMarker.setMap(null);if(dropMarker)dropMarker.setMap(null)
  pickupMarker=new google.maps.Marker({map,position:leg.start_location,title:'Pickup · '+leg.start_address,label:{text:'A',color:'#07111b',fontWeight:'900'},icon:{path:google.maps.SymbolPath.CIRCLE,scale:13,fillColor:'#CCFF00',fillOpacity:1,strokeColor:'#07111b',strokeWeight:3}})
  dropMarker=new google.maps.Marker({map,position:leg.end_location,title:'Destination · '+leg.end_address,label:{text:'B',color:'#07111b',fontWeight:'900'},icon:{path:google.maps.SymbolPath.CIRCLE,scale:13,fillColor:'#00F0FF',fillOpacity:1,strokeColor:'#07111b',strokeWeight:3}})
  map.fitBounds(result.routes[0].bounds,{top:90,right:90,bottom:110,left:90})
 })
}
function swapLocations(){const old=pickup.value;pickup.value=dropoff.value;dropoff.value=old}
function continueBooking(){router.push({path:'/booking',query:{pickup:pickup.value,dropoff:dropoff.value,distance:routeInfo.value?.km?.toFixed(1)||''}})}
</script>
<style scoped>
.maps-page{max-width:1320px;margin:auto;padding:48px 24px 24px;color:#edf3f8}.maps-heading{display:flex;align-items:flex-end;justify-content:space-between;gap:20px;margin-bottom:26px}.maps-heading h1{font:800 clamp(30px,4vw,48px) Manrope,sans-serif;letter-spacing:-1.8px;margin:9px 0}.maps-heading p{color:#91a0b4;margin:0}.map-status{border:1px solid #263448;border-radius:30px;padding:9px 13px;color:#aebdca;font-size:11px;white-space:nowrap}.map-status i,.live-dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:#ccff00;margin-right:7px;box-shadow:0 0 12px #ccff00}.maps-layout{display:grid;grid-template-columns:340px 1fr;gap:18px;min-height:620px}.route-panel,.map-frame{background:#111b29;border:1px solid #263448;border-radius:20px;overflow:hidden}.route-panel{padding:23px;display:flex;flex-direction:column}.route-panel-head{display:flex;gap:12px;align-items:center;margin-bottom:26px}.map-icon{display:grid;place-items:center;background:#16333b;color:#00f0ff;border-radius:12px;width:42px;height:42px;font-size:24px}.route-panel h2{font:750 18px Manrope;margin:0 0 4px}.route-panel-head p{font-size:11px;color:#91a0b4;margin:0}.field{margin-bottom:16px}.field label{display:block;font-size:11px;font-weight:700;color:#b8c5d2;margin-bottom:8px}.field input{width:100%;background:#0b1420;border:1px solid #2b3a4e;color:#edf3f8;border-radius:10px;padding:13px;font-size:13px;outline:none}.field input:focus{border-color:#00f0ff}.swap-btn{align-self:flex-end;border:0;background:transparent;color:#00f0ff;font-size:11px;cursor:pointer;margin:-5px 0 16px}.route-btn,.book-btn{border:0;border-radius:10px;padding:14px;background:#ccff00;color:#0b111b;font-weight:800;cursor:pointer}.route-btn:disabled{opacity:.5;cursor:not-allowed}.error{color:#ff9b9b;font-size:12px;line-height:1.5}.route-result{margin-top:22px;padding-top:20px;border-top:1px solid #263448}.result-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}.result-grid div{background:#0b1420;padding:13px;border-radius:10px}.result-grid small,.fare-block small{display:block;color:#8293a6;font-size:9px;letter-spacing:1px}.result-grid strong{display:block;font-size:17px;margin-top:6px}.fare-block{margin:16px 0;padding:14px;background:#142331;border:1px solid #244352;border-radius:12px}.fare-block span{display:block;color:#aebdca;font-size:11px}.fare-block strong{display:block;color:#ccff00;font-size:25px;margin:6px 0}.fare-block small{letter-spacing:0;font-size:10px;line-height:1.5}.book-btn{width:100%;display:flex;justify-content:space-between}.map-tip{margin-top:24px;background:#0b1420;border:1px solid #263448;border-radius:12px;padding:15px}.map-tip b{color:#00f0ff;font-size:12px}.map-tip p,.map-disclaimer{font-size:11px;line-height:1.6;color:#91a0b4}.map-disclaimer{margin-top:auto;padding-top:24px}.map-frame{position:relative;min-height:620px;background:#0b1420}#transova-google-map{position:absolute;inset:0;width:100%;height:100%}.map-overlay{position:absolute;top:16px;left:16px;background:#0b1420e8;border:1px solid #263448;border-radius:30px;padding:10px 13px;font-size:9px;letter-spacing:1.2px;pointer-events:none}.gta-hud{position:absolute;left:18px;bottom:18px;width:min(340px,calc(100% - 36px));padding:16px 18px;background:linear-gradient(135deg,#07111beF,#101d2bea);border:1px solid #00f0ff77;border-radius:15px;box-shadow:0 10px 35px #0009,0 0 25px #00f0ff18;backdrop-filter:blur(12px);pointer-events:none}.hud-top{display:flex;justify-content:space-between;align-items:center;color:#9db0c2;font-size:9px;letter-spacing:1.5px}.hud-top span{color:#ccff00}.hud-top b{font:800 20px Manrope;color:#fff;letter-spacing:0}.hud-time{font:800 25px Manrope;color:#00f0ff;margin:9px 0}.hud-time small{display:block;font:700 8px 'DM Sans';letter-spacing:1.5px;color:#91a0b4;margin-top:2px}.hud-line{display:flex;align-items:center;gap:8px;margin:12px 0 7px}.hud-line span{width:20px;height:20px;border-radius:50%;display:grid;place-items:center;background:#ccff00;color:#09111b;font-size:10px;font-weight:900}.hud-line span:last-child{background:#00f0ff}.hud-line i{height:2px;flex:1;background:linear-gradient(90deg,#ccff00,#00f0ff);box-shadow:0 0 10px #00f0ff}.hud-places{display:flex;justify-content:space-between;gap:12px;color:#9aabbd;font-size:9px}.hud-places span{max-width:48%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.map-compass{position:absolute;right:18px;bottom:18px;width:42px;height:48px;border-radius:12px;background:#0b1420e8;border:1px solid #40536a;display:grid;place-content:center;text-align:center;color:#ccff00;font-size:12px;font-weight:900;pointer-events:none}.map-loading,.map-error{position:absolute;inset:0;z-index:1;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:10px;background:#0b1420;color:#edf3f8;text-align:center;padding:25px}.map-loading small,.map-error small{color:#91a0b4}.map-error p{font-size:12px;color:#f3a1a1}.loader{width:28px;height:28px;border:3px solid #263448;border-top-color:#00f0ff;border-radius:50%;animation:spin .8s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}@media(max-width:850px){.maps-layout{grid-template-columns:1fr}.map-frame{min-height:480px;grid-row:1}.route-panel{grid-row:2}.maps-heading{align-items:flex-start;flex-direction:column}}@media(max-width:500px){.maps-page{padding:30px 14px}.map-frame{min-height:390px}.route-panel{padding:18px}}
</style>