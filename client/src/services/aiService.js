import api from './api.js'

const money = n => new Intl.NumberFormat('en-NG',{style:'currency',currency:'NGN',maximumFractionDigits:0}).format(Number(n)||0)
const norm = s => String(s||'').toLowerCase().replace(/[^\w\s₦]/g,' ')
const typeNames = {ride:'cars / Uber-style rides',keke:'Keke tricycles',bike:'motorcycles / bikes',bus:'buses and coaches',cargo:'cargo vans and trucks',ev:'electric vehicles'}
const typeAliases = {ride:['uber','car','sedan','suv','ride','taxi'],keke:['keke','tricycle'],bike:['bike','okada','motorcycle'],bus:['bus','coach','coaster'],cargo:['cargo','truck','van','freight'],ev:['electric','ev']}
const findType = text => Object.entries(typeAliases).find(([,words])=>words.some(w=>text.includes(w)))?.[0]
const available = item => item.available===true || item.status==='available'
const listText = (items,limit=5) => items.slice(0,limit).map(x=>`${x.name}${x.location?` — ${x.location}`:''}`).join('; ')
const sampleNotice = 'Catalogue entries and operator profiles are fictional demonstration data, not verified real-world listings.'
async function getCatalogue(){
 const [v,d,s]=await Promise.all([api.get('/vehicles').then(r=>r.data),api.get('/drivers').then(r=>r.data),api.get('/services').then(r=>r.data)])
 return {vehicles:v,drivers:d,services:s}
}
function fareReply(vehicle,km){
 const total=(Number(vehicle.baseFare)||0)+(Number(vehicle.pricePerKm)||0)*km
 return `For ${vehicle.name}, the illustrative estimate for ${km} km is ${money(total)} (${money(vehicle.baseFare)} base fare + ${money(vehicle.pricePerKm)} per km). This is a prototype estimate, not a confirmed quote.`
}
export const aiService={
 chat:async(message)=>{
  const text=norm(message)
  let data
  try{data=await getCatalogue()}catch{return 'I can still explain how TRANSOVA works, but I cannot reach the live demo catalogue. Please make sure the JSON Server backend is running on port 3002.'}
  const {vehicles,drivers,services}=data
  const activeVehicles=vehicles.filter(available),activeDrivers=drivers.filter(available)
  const type=findType(text)
  const namedPlace=['ikeja','lekki','yaba','ajah','surulere','abuja','ibadan','port harcourt','victoria island','lagos'].find(x=>text.includes(x))
  if(/hello|hi |hey|good morning|good afternoon|who are you/.test(text))
   return `Hello! I’m TRANSOVA AI, your journey-planning assistant. I can search ${vehicles.length} demo vehicles and ${drivers.length} driver profiles, compare vehicle classes, explain services, estimate sample fares, and guide bookings. You can also open Live Map to calculate a Google Maps route. What journey are you planning?`
  if(/how many|number of|total fleet|how large/.test(text))
   return `The current demo catalogue contains ${vehicles.length} vehicles and ${drivers.length} driver profiles, with ${activeVehicles.length} vehicles and ${activeDrivers.length} drivers marked available. Vehicle categories: ${Object.entries(typeNames).map(([k,n])=>`${n}: ${vehicles.filter(v=>v.type===k).length}`).join('; ')}. ${sampleNotice}`
  if(/driver|operator|who drive|drivers near|show.*driver|find.*driver/.test(text)){
   let matches=activeDrivers
   if(type)matches=matches.filter(d=>d.serviceType===type || vehicles.some(v=>v.id===d.vehicleId&&v.type===type))
   if(namedPlace)matches=matches.filter(d=>norm(d.location).includes(namedPlace))
   const details=matches.slice(0,7).map(d=>{const v=vehicles.find(v=>String(v.id)===String(d.vehicleId));return `${d.name} — ${d.location||'location not listed'}; ${v?.name||'vehicle not linked'}; ${d.experience||0} years’ experience; sample rating ${d.rating||'N/A'}`})
   return `${matches.length} matching available demo driver profile(s)${namedPlace?` around ${namedPlace}`:''}${type?` for ${typeNames[type]}`:''}.\n${details.length?details.join('\n'):'No matching available profiles were found in the current catalogue.'}\n${sampleNotice} Open Drivers to view complete profiles.`
  }
  if(/fare|price|cost|how much|estimate|₦|naira|per km/.test(text)){
   const kmMatch=text.match(/(\d+(?:\.\d+)?)\s*(?:km|kilomet(?:er|re)s?)/)
   const km=kmMatch?Number(kmMatch[1]):null
   let matches=type?activeVehicles.filter(v=>v.type===type):activeVehicles.filter(v=>v.type==='ride')
   const vehicle=matches[0]
   if(km&&vehicle)return `${fareReply(vehicle,km)}\n${!type?'I used a standard ride listing as the example. ':''}Open Vehicles to compare other categories, or Live Map to calculate a route distance.`
   if(vehicle)return `All displayed prices use Nigerian naira (₦). ${vehicle.name} starts at ${money(vehicle.baseFare)} plus ${money(vehicle.pricePerKm)} per kilometre. Tell me a distance such as “estimate 12 km by keke” and I’ll calculate an illustrative total.`
   return 'TRANSOVA demo fares use a base fare plus a per-kilometre rate. Tell me the vehicle type and distance (for example, “fare for 15 km by keke”) for an estimate.'
  }
  if(/short distance|local trip|within.*city|city travel/.test(text))
   return `For short-distance city travel, consider Keke tricycles, bikes or standard ride-hailing cars. The catalogue currently has ${vehicles.filter(v=>v.distanceType==='short').length} vehicles marked for short-distance trips. For a route distance, use Live Map; for vehicle availability, check Vehicles.`
  if(/long distance|intercity|between cities|road trip|travel.*abuja|travel.*ibadan/.test(text))
   return `For longer journeys, compare sedans, SUVs, mini buses, Coaster buses and coaches. ${vehicles.filter(v=>v.distanceType==='long').length} catalogue vehicles are marked for long-distance trips. Check the driver and vehicle details before booking. Live Map can preview a driving route where Google Maps supports it.`
  if(/map|route|directions|distance|traffic|navigate|location|pickup|destination/.test(text))
   return 'Open Live Map from the navigation bar. Enter a pickup and destination in Nigeria, select a Google Places suggestion, then choose Show route. The page displays Google’s route distance and estimated drive time, plus an illustrative standard-ride fare. This demo does not track drivers live.'
  if(/book|booking|reserve|trip/.test(text))
   return 'To make a demo booking: sign in, open Book a Journey, enter pickup and destination, choose a vehicle and optionally a driver, review the illustrative naira estimate, then confirm. The checkout is simulated; no real payment is taken. For route distance first, use Live Map.'
  if(/service|what can|offer|cargo|delivery/.test(text))
   return `TRANSOVA offers short-distance and long-distance journeys across six categories: ${Object.entries(typeNames).map(([k,n])=>n).join(', ')}. The current service catalogue has ${services.length} entries. Tell me your preferred distance or vehicle category and I can narrow down the options.`
  if(type){
   const matches=activeVehicles.filter(v=>v.type===type)
   return `I found ${matches.length} available demo ${typeNames[type]} in the catalogue. Examples: ${matches.slice(0,6).map(v=>`${v.name} (${money(v.baseFare)} base + ${money(v.pricePerKm)}/km)`).join('; ')}. ${sampleNotice} Would you like matching drivers, a fare estimate or booking steps?`
  }
  return `I can help plan your TRANSOVA journey using the current catalogue of ${vehicles.length} vehicles, ${drivers.length} sample driver profiles and ${services.length} services. Try asking “show available keke”, “find drivers in Ikeja”, “estimate 12 km by Uber”, “what is best for long distance?”, or “how do I book?”. For route calculations, open Live Map.`
 }
}
