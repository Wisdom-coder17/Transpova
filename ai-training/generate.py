import json, random, csv, re
random.seed(7)
db=json.load(open('../server/db.json'))
veh=[v['name'] for v in db['vehicles']]
drv=[d['name'] for d in db['drivers']]
places=['Ikeja','Lekki','Yaba','Ajah','Surulere','Victoria Island','Lagos','Abuja','Ibadan','Port Harcourt','Wuse','Garki','Maryland','Ikoyi','Oshodi','Festac','Gbagada','Magodo','Ojota','Apapa','Badagry','Epe','Sango','Mushin','Ketu','Lekki Phase 1','Chevron','Berger','Mile 12','Obalende','Murtala Muhammed Airport','Jibowu','Ikorodu','Oyingbo']
vt={'ride':['uber','car','sedan','suv','ride','taxi','bolt-like ride','executive car','airport suv'],
    'keke':['keke','tricycle','keke napep','covered keke'],
    'bike':['bike','okada','motorcycle','bike ride'],
    'bus':['bus','coach','coaster','mini bus','luxury coach'],
    'cargo':['cargo van','truck','van','freight truck','delivery van'],
    'ev':['electric car','ev','electric suv','electric vehicle']}
def km(): return random.choice([1,2,3,4,5,6,7,8,10,12,15,18,20,25,30,35,40,50,60,75,100,120,150,200,300,450,530])
def pl(): return random.choice(places)
def vtype(): return random.choice(random.choice(list(vt.values())))
def vkey():
    k=random.choice(list(vt)); return random.choice(vt[k])
G=['hello','hi','hey','hi there','hello transova','good morning','good afternoon','good evening','hey there','who are you','who are you?','what are you','yo','wassup','how far','hello ai','hi transova ai','morning','who be you','introduce yourself']
T={
'greeting':lambda:random.choice(G),
'fleet_count':lambda:random.choice(['how many {v}s do you have','how many vehicles are in the fleet','total fleet size','number of drivers','how many drivers are available','how large is your fleet','how many {v} are available','number of vehicles you have','how many cars do you have','how many drivers do you have in {p}','what is the total fleet','how many {v}s can i choose from']).format(v=vkey(),p=pl()),
'drivers':lambda:random.choice(['show drivers in {p}','find drivers in {p}','find a {v} driver','who drives {v}','drivers near {p}','show me {v} drivers in {p}','any driver in {p}','i need a driver around {p}','list available drivers','show all drivers','find me a driver for {v}','which operators are in {p}','who are the drivers in {p}','is {d} available','tell me about driver {d}','show driver {d}','available {v} drivers','find experienced drivers in {p}','drivers with high rating in {p}','show me drivers']).format(v=vkey(),p=pl(),d=random.choice(drv)),
'fare':lambda:random.choice(['estimate {k} km by {v}','fare for {k} km by {v}','how much is {k}km by {v}','what is the price of a {v} for {k} km','cost of {v} from {p} to {p2}','how much to go from {p} to {p2}','price per km for {v}','how much is a {v}','fare estimate for {v}','how much will {k} km cost me','{v} fare {k}km','what is the cost per km','estimate my fare {k} km','how much for {v} to {p}','is {v} expensive','cheapest way to {p}','price in naira for {v}','how much is {v} {k} kilometres','₦ cost of {k}km trip','what does a {v} cost per km']).format(v=vkey(),k=km(),p=pl(),p2=pl()),
'short_distance':lambda:random.choice(['short distance trip','i want a local trip','travel within the city','best option for city travel','what is good for short trips','quick ride within {p}','local trip around {p}','short distance options','i am going somewhere close in {p}','best vehicle for a short trip','city travel options','cheap short trip in {p}','nearby trip, what do you recommend','short distance travel please']).format(p=pl()),
'long_distance':lambda:random.choice(['long distance travel','intercity trip options','travel from {p} to {p2}','i want to travel to {p2} from {p}','road trip to {p2}','between cities, what is best','best vehicle for long distance','long distance options please','travel to abuja','travel to ibadan','trip from lagos to {p2}','what is best for a long trip','i need a coach to {p2}','which vehicle for intercity']).format(p=pl(),p2=pl()),
'map':lambda:random.choice(['show me the map','how do i get directions','open live map','route from {p} to {p2}','how far is {p} from {p2}','what is the distance to {p}','traffic to {p}','navigate to {p}','where is the map','set pickup and destination','how do i see my route','how long to drive from {p} to {p2}','directions to {p}','calculate distance {p} to {p2}','how do i enter pickup location','map page','show route on map']).format(p=pl(),p2=pl()),
'booking':lambda:random.choice(['how do i book','book a ride','i want to book a trip','reserve a {v}','how to make a booking','book {v} to {p}','booking steps','how do i reserve a ride','i want to book a {v} from {p}','help me book','can i book a driver','make a reservation','how does booking work','book a trip to {p2}','i need to book a {v} for tomorrow']).format(v=vkey(),p=pl(),p2=pl()),
'services':lambda:random.choice(['what services do you offer','what can you do','what do you offer','tell me about your services','do you do delivery','cargo services','do you have cargo','what can i do here','services list','what can you help me with','do you deliver packages','what is transova','what kind of trips','do you offer delivery in {p}']).format(p=pl()),
'vehicle_type':lambda:random.choice(['show available {v}','show me {v}','list {v}','i want a {v}','available {v}s','do you have {v}','what {v} options','any {v} available','{v} please','{v}','tell me about {v} options','show {vn}','details about {vn}','is {vn} available','compare {v} and {v2}']).format(v=vkey(),v2=vkey(),vn=random.choice(veh)),
'fallback':lambda:random.choice(['what is the weather','tell me a joke','who won the match','what is 2+2','recipe for jollof rice','asdfgh','blah blah','can you sing','what time is it','tell me about football','how do i cook rice','capital of france','play music','what is the meaning of life','random text here','lorem ipsum','help','ok','thanks','nothing','what is the price of bitcoin','who is the president','where can i buy shoes','???','hmm']),
}
def noise(s):
    r=random.random()
    if r<0.10: s=s.upper()
    elif r<0.25: s=s.capitalize()
    r=random.random()
    if r<0.12 and len(s)>5:
        i=random.randrange(1,len(s)-1); s=s[:i]+s[i+1:]
    elif r<0.20 and len(s)>5:
        i=random.randrange(1,len(s)-2); s=s[:i]+s[i+1]+s[i]+s[i+2:]
    r=random.random()
    if r<0.12: s=random.choice(['pls ','please ','abeg ','hey, ','hi, ','quick one: ','ok so ','tell me, ','can you '])+s
    elif r<0.22: s+=random.choice([' pls',' please',' abeg',' thanks','?','!',' asap',' now','.'])
    return s
weights={'greeting':.05,'fleet_count':.07,'drivers':.16,'fare':.20,'short_distance':.06,'long_distance':.07,'map':.08,'booking':.08,'services':.05,'vehicle_type':.12,'fallback':.06}
seen=set();rows=[]
total=10000
quota={k:round(total*w) for k,w in weights.items()}
quota['fare']+=total-sum(quota.values())
tries=0
for intent,n in quota.items():
    c=0
    while c<n:
        tries+=1
        t=noise(T[intent]())
        # greetings/fallback have small pools -> allow numbered variants only when exhausted
        key=t.lower()
        if key in seen:
            if tries%50==0 and intent in('greeting','fallback'):
                t=t+' '+str(random.randint(1,99)); key=t.lower()
                if key in seen: continue
            else: continue
        seen.add(key); rows.append({'text':t,'intent':intent}); c+=1
random.shuffle(rows)
with open('transova_training_10000.jsonl','w') as f:
    for r in rows: f.write(json.dumps(r,ensure_ascii=False)+'\n')
with open('transova_training_10000.csv','w',newline='',encoding='utf-8') as f:
    w=csv.DictWriter(f,fieldnames=['text','intent']);w.writeheader();w.writerows(rows)
print(len(rows))
import collections;print(collections.Counter(r['intent'] for r in rows))
for r in rows[:12]:print(r)
