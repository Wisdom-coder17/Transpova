<template>
  <div class="adm">
    <div v-if="sideOpen" class="scrim" @click="sideOpen=false"></div>

    <aside :class="['side',{open:sideOpen}]">
      <div class="side-brand">
        <span class="logo">T</span>
        <div><b>TRANSOVA</b><small>Control Centre</small></div>
      </div>

      <nav class="side-nav">
        <p class="side-label">Dashboard</p>
        <button :class="{on:active==='overview'}" @click="go('overview')"><svg class="ic" viewBox="0 0 24 24"><path :d="icons.overview"/></svg><span>Overview</span></button>
        <p class="side-label">Manage</p>
        <button v-for="t in tabs" :key="t.id" :class="{on:active===t.id}" @click="go(t.id)">
          <svg class="ic" viewBox="0 0 24 24"><path :d="icons[t.id]"/></svg><span>{{t.label}}</span>
          <b v-if="tabCount(t.id)" :class="{alert:t.id==='applications'}">{{tabCount(t.id)}}</b>
        </button>
      </nav>

      <div class="side-foot">
        <div class="me"><span class="me-av">{{(auth.user?.name||'A')[0]}}</span><div><b>{{auth.user?.name||'Admin'}}</b><small>Administrator</small></div></div>
        <RouterLink to="/" class="side-link"><svg class="ic" viewBox="0 0 24 24"><path :d="icons.back"/></svg>Back to site</RouterLink>
      </div>
    </aside>

    <main class="adm-main">
      <header class="topbar">
        <button class="burger" @click="sideOpen=true" aria-label="Open menu"><svg class="ic" viewBox="0 0 24 24"><path :d="icons.menu"/></svg></button>
        <div class="crumb"><small>Control Centre</small><h1>{{title}}</h1></div>
        <div class="top-actions">
          <button v-if="isTable" class="ghost-btn" @click="exportCsv"><svg class="ic" viewBox="0 0 24 24"><path :d="icons.download"/></svg><span>Export CSV</span></button>
          <button class="ghost-btn" @click="loadAll"><svg class="ic" viewBox="0 0 24 24"><path :d="icons.refresh"/></svg><span>Refresh</span></button>
        </div>
      </header>

      <!-- OVERVIEW -->
      <template v-if="active==='overview'">
        <div class="stats-grid">
          <article class="stat"><small>TOTAL BOOKINGS</small><strong>{{bookings.length}}</strong><span>{{count(bookings,'status','pending')}} pending</span></article>
          <article class="stat"><small>ACTIVE DRIVERS</small><strong>{{drivers.filter(d=>d.available).length}}</strong><span>{{drivers.length}} registered profiles</span></article>
          <article class="stat"><small>FLEET VEHICLES</small><strong>{{vehicles.length}}</strong><span>{{vehicles.filter(v=>v.available).length}} available</span></article>
          <article class="stat"><small>COMPLETED REVENUE</small><strong>{{money(totalRevenue)}}</strong><span>Completed demo bookings only</span></article>
        </div>

        <section class="chart-panel panel">
          <div class="panel-head"><div><span class="eyebrow">REVENUE ANALYTICS</span><h2>Completed booking revenue</h2><p>Monthly totals calculated from bookings marked completed.</p></div><strong class="chart-total">{{money(totalRevenue)}}</strong></div>
          <div class="chart-wrap"><div class="y-labels"><span>{{money(maxRevenue)}}</span><span>{{money(maxRevenue/2)}}</span><span>₦0</span></div>
            <div class="chart-area"><div class="grid-lines"><i></i><i></i><i></i></div>
              <div class="bars"><div v-for="m in revenueMonths" :key="m.label" class="bar-col"><div class="bar-value" v-if="m.value">{{money(m.value)}}</div><div class="bar" :style="{height:`${Math.max(3,m.value/maxRevenue*100)}%`}" :title="`${m.label}: ${money(m.value)}`"></div><small>{{m.label}}</small></div></div>
            </div>
          </div>
          <p class="chart-note">Revenue is a demonstration metric, not a payment settlement report. Pending, cancelled and confirmed trips are excluded.</p>
        </section>

        <div class="two-col">
          <section class="panel pad">
            <h3>Bookings by status</h3>
            <div v-for="s in statusBreakdown" :key="s.key" class="meter"><div class="meter-top"><span><i :class="['sw',s.cls]"></i>{{s.key}}</span><b>{{s.n}}</b></div><div class="track"><div :class="['fill',s.cls]" :style="{width:s.pct+'%'}"></div></div></div>
            <p v-if="!bookings.length" class="empty small">No bookings yet.</p>
          </section>
          <section class="panel pad">
            <h3>Fleet by category</h3>
            <div v-for="c in categoryBreakdown" :key="c.key" class="meter"><div class="meter-top"><span>{{typeName(c.key)}}</span><b>{{c.n}}</b></div><div class="track"><div class="fill cyan" :style="{width:c.pct+'%'}"></div></div></div>
          </section>
        </div>

        <div class="two-col">
          <section class="panel pad">
            <div class="row-head"><h3>Recent bookings</h3><button class="link-btn" @click="go('bookings')">View all</button></div>
            <div v-for="b in recentBookings" :key="b.id" class="mini-row"><div><b>{{b.pickupAddress||b.pickup||'Pickup'}} → {{b.dropoffAddress||b.destination||'Destination'}}</b><small>{{customerName(b.userId)}} · {{b.pickupDate||'—'}} · {{money(b.totalPrice||b.fare)}}</small></div><span :class="['pill',statusClass(b.status)]">{{b.status}}</span></div>
            <p v-if="!recentBookings.length" class="empty small">No bookings yet.</p>
          </section>
          <section class="panel pad">
            <div class="row-head"><h3>Pending applications</h3><button class="link-btn" @click="go('applications')">Review</button></div>
            <div v-for="a in pendingApps" :key="a.id" class="mini-row"><div><b>{{a.name}}</b><small>{{a.vehicleName}} · {{a.location}}</small></div><span class="pill yellow">pending</span></div>
            <p v-if="!pendingApps.length" class="empty small">Nothing waiting for review.</p>
          </section>
        </div>
      </template>

      <!-- TABLE SECTIONS -->
      <template v-else>
        <div class="toolbar">
          <input v-model="search" :placeholder="`Search ${active}…`">
          <select v-if="active==='vehicles'" v-model="filter"><option value="">All categories</option><option v-for="t in ['ride','keke','bike','bus','cargo','ev']" :key="t" :value="t">{{typeName(t)}}</option></select>
          <select v-if="active==='vehicles'||active==='drivers'" v-model="filter2"><option value="">Any availability</option><option value="yes">Available</option><option value="no">Unavailable</option></select>
          <select v-if="active==='bookings'||active==='applications'" v-model="filter"><option value="">All statuses</option><option v-for="s in (active==='bookings'?['pending','confirmed','completed','cancelled']:['pending','approved','rejected'])" :key="s" :value="s">{{s[0].toUpperCase()+s.slice(1)}}</option></select>
          <span class="result-count">{{currentFiltered.length}} result{{currentFiltered.length===1?'':'s'}}</span>
        </div>

        <section v-if="active==='vehicles'" class="table-panel panel"><div class="table-scroll"><table><thead><tr><th>Vehicle</th><th>Category</th><th>Rate / km</th><th>Status</th><th>Actions</th></tr></thead><tbody>
          <tr v-for="v in paged" :key="v.id"><td><b>{{v.name}}</b><small>#{{v.id}} · {{v.vehicleType}}</small></td><td>{{typeName(v.type)}}</td><td>{{money(v.pricePerKm)}}</td><td><span :class="['pill',v.available?'green':'red']">{{v.available?'Available':'Unavailable'}}</span></td><td class="actions"><button @click="edit('vehicle',v)">Edit</button><button @click="toggleVehicle(v)">{{v.available?'Pause':'Activate'}}</button><button class="danger" @click="remove('vehicles',v.id)">Delete</button></td></tr>
        </tbody></table></div></section>

        <section v-if="active==='drivers'" class="table-panel panel"><div class="table-scroll"><table><thead><tr><th>Driver</th><th>Service area</th><th>Rating</th><th>Availability</th><th>Actions</th></tr></thead><tbody>
          <tr v-for="d in paged" :key="d.id"><td><b>{{d.name}}</b><small>#{{d.id}} · {{d.phone}}</small></td><td>{{d.location}}</td><td>★ {{d.rating||'—'}}</td><td><span :class="['pill',d.available?'green':'red']">{{d.available?'Available':'Unavailable'}}</span></td><td class="actions"><button @click="edit('driver',d)">Edit</button><button @click="toggleDriver(d)">{{d.available?'Pause':'Activate'}}</button><button class="danger" @click="remove('drivers',d.id)">Delete</button></td></tr>
        </tbody></table></div></section>

        <section v-if="active==='applications'" class="table-panel panel"><div class="application-list">
          <article v-for="a in paged" :key="a.id" class="application-row"><div class="app-main"><div class="app-avatar">{{a.name?.slice(0,1)||'D'}}</div><div><b>{{a.name}}</b><small>{{a.email}} · {{a.phone}}</small><small>{{a.vehicleName}} · {{typeName(a.vehicleType)}} · {{a.location}}</small><small>Licence: {{a.licenseNumber}} · {{a.experience}} yrs experience</small><p>{{a.bio||'No additional bio supplied.'}}</p></div></div>
            <div class="app-actions"><span :class="['pill',a.status==='approved'?'green':a.status==='rejected'?'red':'yellow']">{{a.status}}</span><button v-if="a.status==='pending'" @click="approve(a)">Approve &amp; add driver</button><button v-if="a.status==='pending'" class="danger" @click="setApplication(a,'rejected')">Reject</button><button class="danger ghost" @click="remove('driverApplications',a.id)">Delete</button></div></article>
          <p v-if="!paged.length" class="empty">No applications yet. New submissions will appear here.</p>
        </div></section>

        <section v-if="active==='bookings'" class="table-panel panel"><div class="table-scroll"><table><thead><tr><th>Trip</th><th>Customer</th><th>Date</th><th>Fare</th><th>Status</th><th>Actions</th></tr></thead><tbody>
          <tr v-for="b in paged" :key="b.id"><td><b>{{b.pickupAddress||b.pickup||'Pickup'}}</b><small>to {{b.dropoffAddress||b.destination||'Destination'}}</small></td><td>{{customerName(b.userId)}}</td><td>{{b.pickupDate||'—'}}</td><td>{{money(b.totalPrice||b.fare)}}</td><td><span :class="['pill',statusClass(b.status)]">{{b.status}}</span></td><td class="actions"><select :value="b.status" @change="updateBooking(b,$event.target.value)"><option value="pending">Pending</option><option value="confirmed">Confirmed</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select><button class="danger" @click="remove('bookings',b.id)">Delete</button></td></tr>
        </tbody></table></div></section>

        <section v-if="active==='messages'" class="table-panel panel">
          <article v-for="m in paged" :key="m.id" class="message-row"><div><b>{{m.senderName||'User'}} <em v-if="m.senderRole" class="role">{{m.senderRole}}</em></b><small>{{new Date(m.timestamp||Date.now()).toLocaleString()}}</small><p>{{m.content}}</p></div><button class="danger" @click="remove('messages',m.id)">Delete</button></article>
        </section>

        <p v-if="!paged.length && active!=='applications'" class="empty panel">Nothing matches your filters.</p>

        <div v-if="pageCount>1" class="pager">
          <button :disabled="page<=1" @click="page--">‹ Prev</button>
          <span>Page {{page}} of {{pageCount}}</span>
          <button :disabled="page>=pageCount" @click="page++">Next ›</button>
        </div>
      </template>
    </main>

    <div v-if="editor.open" class="modal-backdrop" @click.self="editor.open=false"><form class="edit-modal panel" @submit.prevent="saveEdit"><div class="modal-head"><div><span class="eyebrow">RECORD EDITOR</span><h2>Edit {{editor.kind}}</h2></div><button type="button" class="close" @click="editor.open=false">✕</button></div><template v-if="editor.kind==='vehicle'"><label>Display name<input v-model="editor.form.name" required></label><label>Vehicle model<input v-model="editor.form.vehicleType"></label><label>Category<select v-model="editor.form.type"><option v-for="t in ['ride','keke','bike','bus','cargo','ev']" :key="t" :value="t">{{typeName(t)}}</option></select></label><label>Base fare (₦)<input v-model.number="editor.form.baseFare" type="number" min="0"></label><label>Price per km (₦)<input v-model.number="editor.form.pricePerKm" type="number" min="0"></label><label>Availability<select v-model="editor.form.available"><option :value="true">Available</option><option :value="false">Unavailable</option></select></label></template><template v-else><label>Driver name<input v-model="editor.form.name" required></label><label>Phone<input v-model="editor.form.phone"></label><label>Service location<input v-model="editor.form.location"></label><label>Experience (years)<input v-model.number="editor.form.experience" type="number" min="0"></label><label>Rating<input v-model.number="editor.form.rating" type="number" min="0" max="5" step="0.1"></label><label>Availability<select v-model="editor.form.available"><option :value="true">Available</option><option :value="false">Unavailable</option></select></label><label>Bio<textarea v-model="editor.form.bio" rows="3"></textarea></label></template><div class="modal-actions"><button type="button" class="secondary" @click="editor.open=false">Cancel</button><button class="save" :disabled="saving">{{saving?'Saving…':'Save changes'}}</button></div></form></div>
    <div v-if="notice" class="toast">{{notice}}</div>
  </div>
</template>
<script setup>
import{ref,computed,onMounted,onBeforeUnmount,reactive,watch}from'vue'
import{RouterLink}from'vue-router'
import{useAuthStore}from'@/stores/authStore.js'
import api from'@/services/api.js'
import{vehicleService}from'@/services/vehicleService.js'
import{driverService}from'@/services/driverService.js'
import{bookingService}from'@/services/bookingService.js'
import{messageService}from'@/services/messageService.js'
const auth=useAuthStore(),active=ref('overview'),search=ref(''),filter=ref(''),filter2=ref(''),page=ref(1),sideOpen=ref(false),users=ref([]),PER=10,vehicles=ref([]),drivers=ref([]),bookings=ref([]),applications=ref([]),messages=ref([]),notice=ref(''),saving=ref(false)
const tabs=[{id:'vehicles',label:'Vehicles'},{id:'drivers',label:'Drivers'},{id:'applications',label:'Applications'},{id:'bookings',label:'Bookings'},{id:'messages',label:'Messages'}]
const icons={overview:'M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z',vehicles:'M5 17h14M6 17l1-6a2 2 0 0 1 2-1h6a2 2 0 0 1 2 1l1 6M7.5 17v2M16.5 17v2M8 13.5h8',drivers:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',applications:'M9 4h6v3H9zM7 5H5v16h14V5h-2M9 12h6M9 16h4',bookings:'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4',messages:'M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',back:'M19 12H5M12 19l-7-7 7-7',refresh:'M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5',menu:'M4 6h16M4 12h16M4 18h16',download:'M12 3v12M7 10l5 5 5-5M4 21h16'}
const titles={overview:'Operations overview',vehicles:'Fleet management',drivers:'Driver crew',applications:'Driver applications',bookings:'Booking operations',messages:'Messages'}
const title=computed(()=>titles[active.value])
const isTable=computed(()=>active.value!=='overview'&&active.value!=='messages')
function go(id){active.value=id;sideOpen.value=false;history.replaceState(null,'','#'+id);window.scrollTo({top:0})}
watch(active,()=>{search.value='';filter.value='';filter2.value='';page.value=1})
watch([search,filter,filter2],()=>{page.value=1})
const count=(list,key,val)=>list.filter(x=>x[key]===val).length
const customerName=id=>users.value.find(u=>u.id===id)?.name||`#${id}`
const recentBookings=computed(()=>[...bookings.value].sort((a,b)=>String(b.createdAt||b.pickupDate||'').localeCompare(String(a.createdAt||a.pickupDate||''))||b.id-a.id).slice(0,5))
const pendingApps=computed(()=>applications.value.filter(a=>a.status==='pending').slice(0,4))
const statusBreakdown=computed(()=>['pending','confirmed','completed','cancelled'].map(k=>{const n=count(bookings.value,'status',k);return{key:k,n,cls:statusClass(k),pct:bookings.value.length?Math.max(n?4:0,n/bookings.value.length*100):0}}))
const categoryBreakdown=computed(()=>{const keys=['ride','keke','bike','bus','cargo','ev'],max=Math.max(1,...keys.map(k=>count(vehicles.value,'type',k)));return keys.map(k=>{const n=count(vehicles.value,'type',k);return{key:k,n,pct:n/max*100}})})
const has=(t,q)=>t.toLowerCase().includes(q.toLowerCase())
const yn=(v,f)=>!f||(f==='yes'?!!v:!v)
const currentFiltered=computed(()=>{const q=search.value,f=filter.value,f2=filter2.value
  switch(active.value){
    case'vehicles':return vehicles.value.filter(v=>has(`${v.name} ${v.vehicleType} ${v.type}`,q)&&(!f||v.type===f)&&yn(v.available,f2))
    case'drivers':return drivers.value.filter(d=>has(`${d.name} ${d.location} ${d.phone}`,q)&&yn(d.available,f2))
    case'applications':return applications.value.filter(a=>has(`${a.name} ${a.email} ${a.location} ${a.vehicleName}`,q)&&(!f||a.status===f))
    case'bookings':return bookings.value.filter(b=>has(`${b.id} ${customerName(b.userId)} ${b.pickupAddress||b.pickup} ${b.dropoffAddress||b.destination} ${b.status}`,q)&&(!f||b.status===f))
    case'messages':return messages.value.filter(m=>has(`${m.senderName} ${m.content}`,q))
    default:return[]}})
const pageCount=computed(()=>Math.max(1,Math.ceil(currentFiltered.value.length/PER)))
const paged=computed(()=>currentFiltered.value.slice((page.value-1)*PER,page.value*PER))
function exportCsv(){const cols={vehicles:['id','name','vehicleType','type','baseFare','pricePerKm','available'],drivers:['id','name','phone','location','experience','rating','available'],applications:['id','name','email','phone','location','vehicleName','status'],bookings:['id','userId','pickupAddress','dropoffAddress','pickupDate','totalPrice','status']}[active.value];if(!cols)return
  const esc=v=>`"${String(v??'').replace(/"/g,'""')}"`,rows=[cols.join(','),...currentFiltered.value.map(r=>cols.map(c=>esc(r[c])).join(','))]
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([rows.join('\n')],{type:'text/csv'}));a.download=`transova-${active.value}.csv`;a.click();URL.revokeObjectURL(a.href)}
const onKey=e=>{if(e.key==='Escape'){sideOpen.value=false;editor.open=false}}
const editor=reactive({open:false,kind:'',id:null,form:{}})
const money=n=>new Intl.NumberFormat('en-NG',{style:'currency',currency:'NGN',maximumFractionDigits:0}).format(Number(n)||0)
const totalRevenue=computed(()=>bookings.value.filter(b=>b.status==='completed').reduce((s,b)=>s+Number(b.totalPrice||b.fare||0),0))
const revenueMonths=computed(()=>{const now=new Date(),out=[];for(let i=5;i>=0;i--){const d=new Date(now.getFullYear(),now.getMonth()-i,1),key=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`,value=bookings.value.filter(b=>b.status==='completed'&&String(b.completedAt||b.createdAt||b.pickupDate||'').slice(0,7)===key).reduce((s,b)=>s+Number(b.totalPrice||b.fare||0),0);out.push({label:d.toLocaleString('en',{month:'short'}),value})}return out})
const maxRevenue=computed(()=>Math.max(1000,...revenueMonths.value.map(m=>m.value)))
function tabCount(id){return{vehicles:vehicles.value.length,drivers:drivers.value.length,applications:applications.value.filter(a=>a.status==='pending').length,bookings:bookings.value.length,messages:messages.value.length}[id]}
function typeName(t){return({ride:'Ride-hailing',keke:'Keke / tricycle',bike:'Motorcycle',bus:'Bus / coach',cargo:'Cargo',ev:'Electric vehicle'})[t]||t||'—'}
function statusClass(s){return s==='completed'?'green':s==='cancelled'?'red':s==='pending'?'yellow':'cyan'}
function notify(s){notice.value=s;setTimeout(()=>{notice.value=''},2800)}
async function loadAll(){try{const [v,d,b,a,m,u]=await Promise.all([vehicleService.getAll(),driverService.getAll(),bookingService.getAll(),api.get('/driverApplications'),messageService.getAll(),api.get('/users')]);users.value=u.data.map(({id,name,email})=>({id,name,email}));vehicles.value=v.data;drivers.value=d.data;bookings.value=b.data;applications.value=a.data;messages.value=m.data;notify('Admin data refreshed.')}catch(e){notify(`Could not load all admin data: ${e.message}`)}}
async function toggleVehicle(v){try{const value=!v.available;await vehicleService.patch(v.id,{available:value});v.available=value;notify('Vehicle status updated.')}catch(e){notify(e.message)}}
async function toggleDriver(d){try{const value=!d.available;await driverService.patch(d.id,{available:value});d.available=value;notify('Driver status updated.')}catch(e){notify(e.message)}}
function edit(kind,item){editor.kind=kind;editor.id=item.id;editor.form={...item};editor.open=true}
async function saveEdit(){saving.value=true;try{if(editor.kind==='vehicle'){await vehicleService.patch(editor.id,editor.form);vehicles.value=vehicles.value.map(x=>x.id===editor.id?{...x,...editor.form}:x)}else{await driverService.patch(editor.id,editor.form);drivers.value=drivers.value.map(x=>x.id===editor.id?{...x,...editor.form}:x)}editor.open=false;notify('Record updated successfully.')}catch(e){notify(e.message)}finally{saving.value=false}}
async function remove(resource,id){if(!confirm(`Delete this ${resource==='driverApplications'?'application':resource.slice(0,-1)}? This cannot be undone.`))return;try{await api.delete(`/${resource}/${id}`);({vehicles:vehicles,drivers:drivers,bookings:bookings,messages:messages,driverApplications:applications})[resource].value=({vehicles:vehicles,drivers:drivers,bookings:bookings,messages:messages,driverApplications:applications})[resource].value.filter(x=>x.id!==id);notify('Record deleted.')}catch(e){notify(e.message)}}
async function updateBooking(b,status){try{const patch={status};if(status==='completed')patch.completedAt=new Date().toISOString();await bookingService.patch(b.id,patch);Object.assign(b,patch);notify('Booking status updated.')}catch(e){notify(e.message)}}
async function setApplication(a,status){try{await api.patch(`/driverApplications/${a.id}`,{status,reviewedAt:new Date().toISOString()});a.status=status;notify(`Application ${status}.`)}catch(e){notify(e.message)}}
async function approve(a){if(!confirm(`Approve ${a.name} and add their vehicle and driver profile to the live demo catalogue?`))return;try{const vehiclePayload={name:a.vehicleName,vehicleType:a.vehicleName,type:a.vehicleType,available:false,baseFare:({ride:1000,keke:300,bike:250,bus:500,cargo:2000,ev:800})[a.vehicleType]||500,pricePerKm:({ride:850,keke:300,bike:250,bus:150,cargo:500,ev:700})[a.vehicleType]||250,distanceType:'both',features:['Driver-submitted vehicle','Pending verification'],plateNumber:a.plateNumber,location:a.location};const{data:v}=await vehicleService.create(vehiclePayload);const{data:d}=await driverService.create({name:a.name,email:a.email,phone:a.phone,location:a.location,experience:Number(a.experience)||0,licenseNumber:a.licenseNumber,bio:a.bio||'New TRANSOVA driver crew member.',vehicleId:v.id,available:false,verified:false,rating:0,totalTrips:0,avatar:'',serviceType:a.vehicleType,joinedDate:new Date().toISOString().slice(0,10),languages:[],specializations:[a.vehicleName]});await api.patch(`/driverApplications/${a.id}`,{status:'approved',reviewedAt:new Date().toISOString(),createdDriverId:d.id,createdVehicleId:v.id});a.status='approved';drivers.value.push(d);vehicles.value.push(v);notify('Approved. Driver and vehicle added as unavailable pending verification.')}catch(e){notify(`Approval failed: ${e.message}`)}}
onMounted(()=>{const h=location.hash.slice(1);if(titles[h])active.value=h;window.addEventListener('keydown',onKey);loadAll()})
onBeforeUnmount(()=>window.removeEventListener('keydown',onKey))
</script>
<style scoped>
.adm{display:grid;grid-template-columns:260px minmax(0,1fr);max-width:1560px;margin:0 auto;min-height:calc(100vh - 76px);color:var(--text)}
.ic{width:17px;height:17px;flex:0 0 17px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}

/* sidebar */
.side{position:sticky;top:76px;height:calc(100vh - 76px);display:flex;flex-direction:column;padding:22px 14px;background:linear-gradient(180deg,#0f1825,#0b121c);border-right:1px solid var(--line);overflow-y:auto}
.side-brand{display:flex;align-items:center;gap:11px;padding:4px 10px 22px}
.logo{width:36px;height:36px;border-radius:11px;background:var(--lime);color:#0b111b;display:grid;place-items:center;font:800 17px Manrope}
.side-brand b{display:block;font:800 14px Manrope;letter-spacing:.5px}.side-brand small{font-size:10px;color:var(--muted)}
.side-nav{display:flex;flex-direction:column;gap:3px;flex:1}
.side-label{margin:16px 10px 7px;font-size:9px;letter-spacing:1.6px;text-transform:uppercase;color:#64778c;font-weight:800}
.side-nav button{display:flex;align-items:center;gap:11px;width:100%;padding:11px 12px;border:0;border-radius:10px;background:transparent;color:#aebccb;font-size:13px;cursor:pointer;text-align:left;position:relative;transition:background .15s,color .15s}
.side-nav button:hover{background:#142131;color:#fff}
.side-nav button.on{background:#17283a;color:var(--lime);font-weight:700}
.side-nav button.on::before{content:'';position:absolute;left:-14px;top:9px;bottom:9px;width:3px;border-radius:0 3px 3px 0;background:var(--lime)}
.side-nav button b{margin-left:auto;font-size:10px;min-width:22px;text-align:center;padding:3px 7px;border-radius:20px;background:#1d2d40;color:#9fb1c4}
.side-nav button b.alert{background:#3a3417;color:#f2dc8b}
.side-foot{border-top:1px solid var(--line);padding-top:14px;display:grid;gap:10px}
.me{display:flex;align-items:center;gap:10px;padding:0 6px}
.me-av{width:34px;height:34px;border-radius:50%;background:#16333b;color:var(--cyan);display:grid;place-items:center;font-weight:800}
.me b{display:block;font-size:12px}.me small{font-size:10px;color:var(--muted)}
.side-link{display:flex;align-items:center;gap:9px;padding:10px 12px;border-radius:10px;font-size:12px;color:#aebccb;border:1px solid var(--line)}
.side-link:hover{color:#fff;border-color:#35506a}
.scrim{display:none}

/* main */
.adm-main{padding:28px 32px 60px;min-width:0}
.topbar{display:flex;align-items:center;gap:16px;margin-bottom:24px}
.crumb{flex:1;min-width:0}.crumb small{font-size:10px;letter-spacing:1.5px;text-transform:uppercase;color:var(--cyan);font-weight:800}
.crumb h1{font:800 clamp(24px,3vw,34px) Manrope;letter-spacing:-1px;margin:4px 0 0}
.top-actions{display:flex;gap:8px}
.ghost-btn{display:inline-flex;align-items:center;gap:8px;background:#142030;color:#d3dfeb;border:1px solid #28405a;padding:10px 14px;border-radius:10px;font-size:12px;cursor:pointer}
.ghost-btn:hover{border-color:var(--cyan);color:var(--cyan)}
.burger{display:none;background:#142030;border:1px solid #28405a;color:#fff;border-radius:10px;padding:10px;cursor:pointer}

.stats-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:22px}
.stat{padding:20px;background:linear-gradient(145deg,#172433,#101a27);border:1px solid var(--line);border-radius:15px}
.stat small{display:block;color:#8fa0b4;font-size:9px;letter-spacing:1.4px;font-weight:800}
.stat strong{display:block;font:800 25px Manrope;margin:10px 0 5px}.stat span{font-size:10px;color:var(--muted)}
.pad{padding:22px}.pad h3{font:750 15px Manrope;margin:0 0 16px}
.two-col{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-top:18px}
.row-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px}.row-head h3{margin:0}
.link-btn{background:none;border:0;color:var(--cyan);font-size:11px;cursor:pointer;font-weight:700}
.meter{margin-bottom:14px}.meter-top{display:flex;justify-content:space-between;font-size:12px;margin-bottom:7px;text-transform:capitalize;color:#c7d3df}
.sw{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:8px}
.track{height:7px;background:#1a2738;border-radius:6px;overflow:hidden}.fill{height:100%;border-radius:6px;transition:width .5s}
.fill.green,.sw.green{background:#4ade80}.fill.red,.sw.red{background:#ff7b8a}.fill.yellow,.sw.yellow{background:#f2dc8b}.fill.cyan,.sw.cyan{background:var(--cyan)}
.mini-row{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid #1f2d40}
.mini-row:last-child{border:0}.mini-row b{display:block;font-size:12px}.mini-row small{display:block;font-size:10px;color:var(--muted);margin-top:4px}

.chart-panel{padding:24px}.panel-head,.section-head{display:flex;justify-content:space-between;align-items:center;gap:20px}
.panel-head h2{font:750 19px Manrope;margin:7px 0}.panel-head p{color:var(--muted);font-size:13px;margin:0}
.chart-total{font:800 23px Manrope;color:var(--lime)}
.chart-wrap{height:220px;display:flex;gap:12px;margin-top:20px}
.y-labels{display:flex;flex-direction:column;justify-content:space-between;padding-bottom:23px;color:#7f91a5;font-size:9px;width:75px}
.chart-area{flex:1;position:relative}.grid-lines{position:absolute;inset:0 0 24px;display:flex;flex-direction:column;justify-content:space-between}.grid-lines i{border-top:1px dashed #2b3a4e}
.bars{position:absolute;inset:0;display:flex;justify-content:space-around;align-items:stretch}
.bar-col{width:12%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:flex-end}
.bar{width:min(42px,65%);min-height:2px;border-radius:7px 7px 2px 2px;background:linear-gradient(180deg,var(--cyan),#246c83);box-shadow:0 0 16px #00f0ff22;z-index:1}
.bar-value{font-size:9px;color:var(--lime);margin-bottom:5px;white-space:nowrap}.bar-col small{font-size:10px;color:#91a0b4;margin-top:8px}
.chart-note{color:#8091a5;font-size:10px;margin:14px 0 0}

/* toolbar + tables */
.toolbar{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:16px}
.toolbar input{flex:1 1 220px;max-width:340px}.toolbar select{width:auto;min-width:170px}
.result-count{margin-left:auto;font-size:11px;color:var(--muted)}
.table-panel{padding:8px 20px 12px}.table-scroll{overflow:auto}
table{border-collapse:collapse;width:100%;min-width:760px;text-align:left}
th{font-size:9px;letter-spacing:1px;text-transform:uppercase;color:#8496aa;padding:14px 12px;border-bottom:1px solid var(--line)}
td{padding:13px 12px;border-bottom:1px solid #233145;font-size:12px;color:#d9e2ec}
tbody tr:hover td{background:#121e2d}
td small{display:block;color:#8496aa;font-size:10px;margin-top:4px}td b{font-weight:700}
.pill{display:inline-flex;padding:5px 9px;border-radius:30px;font-size:10px;font-weight:800;text-transform:capitalize}
.green{background:#163426;color:#a9f2c2}.red{background:#3a2228;color:#ffb5bd}.yellow{background:#292817;color:#f2dc8b}.cyan{background:#123039;color:#80e9f4}
.actions{white-space:nowrap}
.actions button,.app-actions button{border:1px solid #30445a;background:#19283a;color:#d8e4ee;border-radius:7px;padding:7px 9px;font-size:10px;margin-right:5px;cursor:pointer}
.actions button:hover,.app-actions button:hover{border-color:var(--cyan)}
.actions button.danger,.app-actions button.danger{color:#ffb5bd;border-color:#57303a;background:#301c25}
.actions select{width:auto;padding:7px;font-size:10px;margin-right:5px}
.application-list{display:grid;gap:12px;padding:12px 0}
.application-row{display:flex;justify-content:space-between;gap:20px;padding:16px;background:#101a27;border:1px solid #263448;border-radius:13px}
.app-main{display:flex;gap:13px}.app-avatar{width:40px;height:40px;flex-shrink:0;border-radius:12px;display:grid;place-items:center;background:#16333b;color:var(--cyan);font-weight:800}
.app-main b,.app-main small{display:block}.app-main small{font-size:10px;color:#8fa0b4;margin-top:4px}.app-main p{font-size:12px;color:#b8c5d2;margin:9px 0 0}
.app-actions{display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:flex-end}
.message-row{display:flex;justify-content:space-between;gap:15px;padding:16px 6px;border-bottom:1px solid var(--line)}
.message-row small{display:block;color:var(--muted);font-size:10px;margin-top:4px}.message-row p{font-size:12px;color:#c7d2de}
.message-row .danger{align-self:flex-start;border:1px solid #57303a;background:#301c25;color:#ffb5bd;border-radius:7px;padding:7px 9px;font-size:10px;cursor:pointer}
.role{font-style:normal;font-size:9px;text-transform:uppercase;letter-spacing:1px;color:var(--cyan);margin-left:6px}
.empty{color:var(--muted);padding:25px;text-align:center}.empty.small{padding:12px 0;text-align:left;font-size:12px}
.pager{display:flex;justify-content:center;align-items:center;gap:16px;margin-top:18px;font-size:12px;color:var(--muted)}
.pager button{background:#142030;border:1px solid #28405a;color:#d3dfeb;border-radius:9px;padding:8px 14px;cursor:pointer;font-size:12px}
.pager button:disabled{opacity:.35;cursor:not-allowed}

/* modal + toast */
.modal-backdrop{position:fixed;inset:0;z-index:100;background:#02060bd9;display:grid;place-items:center;padding:18px}
.edit-modal{width:min(520px,100%);max-height:90vh;overflow:auto;padding:24px}
.modal-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:20px}.modal-head h2{font:800 23px Manrope;margin:7px 0}
.close{background:transparent;color:#aab7c7;border:0;font-size:18px;cursor:pointer}
.edit-modal label{display:block;margin:12px 0;font-size:11px;color:#aebdca}.edit-modal input,.edit-modal select,.edit-modal textarea{display:block;margin-top:7px}
.modal-actions{display:flex;justify-content:flex-end;gap:10px;margin-top:20px}.modal-actions button{border:0;border-radius:9px;padding:11px 16px;cursor:pointer;font-weight:700}
.secondary{background:#233145;color:#e5edf5}.save{background:var(--lime);color:#0b111b}
.toast{position:fixed;bottom:25px;right:25px;z-index:120;background:#172d37;border:1px solid #236074;color:#dffaff;border-radius:12px;padding:14px 18px;box-shadow:0 12px 35px #0008;font-size:12px}

@media(max-width:1100px){.stats-grid{grid-template-columns:repeat(2,1fr)}.two-col{grid-template-columns:1fr}}
@media(max-width:900px){
  .adm{grid-template-columns:1fr}
  .side{position:fixed;left:0;top:0;height:100vh;width:272px;z-index:95;transform:translateX(-102%);transition:transform .25s;box-shadow:0 0 60px #000a}
  .side.open{transform:none}
  .scrim{display:block;position:fixed;inset:0;z-index:90;background:#02060bb0}
  .burger{display:inline-flex}
  .adm-main{padding:20px 16px 50px}
  .side-nav button.on::before{left:-14px}
  .ghost-btn span{display:none}
  .application-row{flex-direction:column}.app-actions{justify-content:flex-start}
}
@media(max-width:500px){.stats-grid{gap:8px}.stat{padding:14px}.stat strong{font-size:20px}.chart-panel,.pad{padding:15px}.chart-total{font-size:17px}.result-count{width:100%;margin:0}.toolbar select{flex:1}}

</style>
