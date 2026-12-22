/* Where the work is kept. Two kinds with the same functions:
   LocalStore  - this device only (also used for the demo)
   CloudStore  - Firebase, so that parents and teachers see progress on their own phones */
const S={classes:{},learners:{},secrets:{},role:null,me:null,kid:null,cls:null,school:''};
const listeners=new Set();const emit=()=>listeners.forEach(f=>f());
const day=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const daysAgo=n=>{const d=new Date();d.setDate(d.getDate()-n);return d};
const rnd=(n,abc='ABCDEFGHJKMNPQRSTUVWXYZ23456789')=>{const a=new Uint32Array(n);crypto.getRandomValues(a);return[...a].map(x=>abc[x%abc.length]).join('')};
const famCode=()=>rnd(4)+'-'+rnd(4)+'-'+rnd(4);
const newPin=()=>{const a=[...AKEYS.keys()],o=[];while(o.length<3)o.push(a.splice(Math.floor(crypto.getRandomValues(new Uint32Array(1))[0]/2**32*a.length),1)[0]);return o};
const setPath=(o,p,v)=>{const k=p.split('.');let q=o;k.slice(0,-1).forEach(x=>q=q[x]=q[x]||{});if(v===undefined)delete q[k.at(-1)];else q[k.at(-1)]=v};
const blankKid=(name,cls,av)=>({name,cls,av,pr:{},mins:{},art:[],inv:[],ch:[],ty:[],prom:null,lim:40,reg:{},at:0});
class LocalStore{
 constructor(key){this.kind='local';this.key=key}
 async init(){let d=null;try{d=JSON.parse(localStorage.getItem(this.key))}catch(e){}if(!d&&this.key==='ta-demo')d=demoData();if(d)Object.assign(S,{classes:d.classes,learners:d.learners,secrets:d.secrets,school:d.school,tpin:d.tpin});return!!d}
 write(){clearTimeout(this.t);this.t=setTimeout(()=>{try{localStorage.setItem(this.key,JSON.stringify({classes:S.classes,learners:S.learners,secrets:S.secrets,school:S.school,tpin:S.tpin}))}catch(e){this.failed=1}},120);emit()}
 hasSchool(){return Object.keys(S.classes).length>0||!!S.tpin}
 async teacherSignup(school,_,pin){S.school=school;S.tpin=pin;S.role='teacher';this.write()}
 async teacherLogin(_,pin){if(S.tpin&&pin!==S.tpin)throw Error('That PIN is not right. Try again.');S.role='teacher'}
 async findClass(code){const c=S.classes[code];if(!c)throw Error('We cannot find that class code. Check it with your teacher.');return{...c,id:code,roster:Object.entries(S.learners).filter(([,l])=>l.cls===code).map(([id,l])=>({id,name:l.name,av:l.av}))}}
 async learnerLogin(code,id,pin){if(String(S.secrets[id].pin)!==String(pin))throw Error('Not those animals. Try again!');S.role='learner';S.kid=id;S.cls=code}
 async parentLogin(fam){const id=Object.keys(S.secrets).find(k=>S.secrets[k].fam===fam);if(!id)throw Error('We cannot find that family code. It is on the card from school.');S.role='parent';S.kid=id;S.cls=S.learners[id].cls}
 async saveClass(id,patch){S.classes[id]=Object.assign(S.classes[id]||{},clone(patch));this.write()}
 async saveKid(id,patch){for(const k in patch)setPath(S.learners[id],k,patch[k]===undefined?undefined:clone(patch[k]));this.write()}
 async addKids(cls,names){names.forEach((n,i)=>{const id='L'+rnd(12);S.learners[id]=blankKid(n,cls,AKEYS[(i+Object.keys(S.learners).length)%AKEYS.length]);S.secrets[id]={pin:newPin(),fam:famCode()}});this.write()}
 async newCodes(id){S.secrets[id]={pin:newPin(),fam:famCode()};this.write()}
 async removeKid(id){delete S.learners[id];delete S.secrets[id];this.write()}
 async removeClass(id){for(const k in S.learners)if(S.learners[k].cls===id){delete S.learners[k];delete S.secrets[k]}delete S.classes[id];this.write()}
 async logout(){S.role=null;S.kid=null}
 reset(){try{localStorage.removeItem(this.key)}catch(e){}Object.assign(S,{classes:{},learners:{},secrets:{},tpin:null,school:''})}
}
class CloudStore{
 constructor(cfg){this.kind='cloud';this.cfg=cfg}
 async init(){const L=s=>new Promise((y,n)=>{const e=document.createElement('script');e.src=s;e.onload=y;e.onerror=()=>n(Error('Could not load '+s));document.head.append(e)});if(!window.firebase){await L('vendor/firebase-app-compat.js');await L('vendor/firebase-auth-compat.js');await L('vendor/firebase-firestore-compat.js')}
  if(!firebase.apps.length)firebase.initializeApp(this.cfg);this.au=firebase.auth();this.db=firebase.firestore();
  if(this.cfg.emulator){this.au.useEmulator('http://127.0.0.1:9099',{disableWarnings:true});this.db.useEmulator('127.0.0.1',8080)}
  try{await this.db.enablePersistence({synchronizeTabs:true})}catch(e){}
  await new Promise(r=>{const u=this.au.onAuthStateChanged(()=>{u();r()})});let s={};try{s=JSON.parse(localStorage.getItem('ta-session')||'{}')}catch(e){}
  if(this.user())try{if(s.role==='teacher')await this.asTeacher();else if(s.solo)await this.solo();else if(s.kid){await this.watchKid(s.kid);S.role=s.role}}catch(e){S.role=null;if(navigator.onLine)this.forget()}
  return true}
 user(){return this.au&&this.au.currentUser}
 async google(){try{const p=new firebase.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});await this.au.signInWithPopup(p)}catch(e){throw this.nice(e)}}
 remember(){try{localStorage.setItem('ta-session',JSON.stringify({kid:S.kid,role:S.role,solo:S.solo}))}catch(e){}}forget(){try{localStorage.removeItem('ta-session')}catch(e){}}
 hasSchool(){return true}off(){(this.subs||[]).forEach(f=>f());this.subs=[]}
 nice(e){const m={'auth/popup-closed-by-user':'The Google window was closed before you finished. Try again.','auth/cancelled-popup-request':'The Google window was closed before you finished. Try again.','auth/popup-blocked':'Your browser blocked the Google window. Allow pop-ups for this page, then try again.','auth/admin-restricted-operation':'This Google account may not sign in to other apps. Ask the adult who manages it.','auth/user-disabled':'This account has been switched off.','auth/network-request-failed':'Google could not be reached. Check the internet and try again.','auth/too-many-requests':'Too many tries. Wait a few minutes.','unavailable':'There is no internet. Signing in needs internet once.'};return Error(m[e.code]||e.message)}
 async anon(){if(!this.user())throw Error('Sign in with Google first.')}
 async teacherSignup(school){try{await this.db.doc('teachers/'+this.user().uid).set({school});await this.asTeacher()}catch(e){throw this.nice(e)}}
 /* "Play on my own": a private class with one learner in it, owned by this Google account */
 async solo(){await this.asTeacher(true);let id=Object.keys(S.classes)[0];const mine=()=>Object.keys(S.learners).find(k=>S.learners[k].cls===id);
  if(!id||!mine()){if(!navigator.onLine)throw Error('There is no internet. Starting needs internet once.');if(!id){id=rnd(6);await this.saveClass(id,{name:'My own learning',solo:true,grade:7,open:8,arena:10,roster:[]})}
   const n=(this.user().displayName||'').trim().split(/\s+/)[0].slice(0,24)||'Me';await this.addKids(id,[n]);await this.saveKid(mine(),{lim:0})}
  Object.assign(S,{role:'learner',kid:mine(),cls:id,solo:true});this.remember()}
 /* Removes every class, learner and code this account made, then the account itself */
 async deleteAccount(){const u=this.user(),uid=u.uid;try{if(Date.now()-Date.parse(u.metadata.lastSignInTime)>4*6e4)await u.reauthenticateWithPopup(new firebase.auth.GoogleAuthProvider());
   this.off();const refs=[];for(const c of['learners','secrets','classes']){const q=await this.db.collection(c).where('teacher','==',uid).get();q.docs.forEach(d=>{refs.push(d.ref);if(c==='secrets')refs.push(this.db.doc('families/'+d.data().fam))})}
   refs.push(this.db.doc('teachers/'+uid));for(let i=0;i<refs.length;i+=400){const b=this.db.batch();refs.slice(i,i+400).forEach(r=>b.delete(r));await b.commit()}
   await u.delete()}catch(e){throw this.nice(e)}this.forget();this.clear()}
 clear(){Object.assign(S,{role:null,kid:null,cls:null,solo:false,school:'',classes:{},learners:{},secrets:{}})}
 async asTeacher(solo=false){this.off();const uid=this.uid=this.user().uid;this.clear();const t=await this.db.doc('teachers/'+uid).get();S.school=t.exists?t.data().school:'';if(!solo&&!t.exists)return false;
  const w=(c,k)=>new Promise((y,n)=>{this.subs.push(this.db.collection(c).where('teacher','==',uid).onSnapshot(q=>{S[k]=Object.fromEntries(q.docs.map(d=>[d.id,d.data()]).filter(([,d])=>c!=='classes'||!!d.solo===solo));emit();y()},n))});await Promise.all([w('classes','classes'),w('learners','learners'),w('secrets','secrets')]);if(!solo){S.role='teacher';this.remember()}return true}
 async findClass(code){await this.anon();let d;try{d=await this.db.doc('classes/'+code).get()}catch(e){throw this.nice(e)}if(!d.exists)throw Error('We cannot find that class code. Check it with your teacher.');S.classes[code]=d.data();return{...d.data(),id:code}}
 async claim(id,role,key,msg){await this.anon();try{await this.db.doc(`claims/${this.au.currentUser.uid}_${id}`).set({uid:this.au.currentUser.uid,learner:id,role,key});await this.watchKid(id)}catch(e){throw e.code==='permission-denied'?Error(msg):this.nice(e)}S.role=role;this.remember()}
 async watchKid(id){this.off();await new Promise((y,n)=>{this.subs.push(this.db.doc('learners/'+id).onSnapshot(d=>{if(!d.exists)return n(Error('This learner was removed.'));S.learners={[id]:d.data()};emit();y()},n))});S.kid=id;S.cls=S.learners[id].cls;try{const c=await this.db.doc('classes/'+S.cls).get();if(c.exists)S.classes[S.cls]=c.data()}catch(e){}}
 learnerLogin(code,id,pin){return this.claim(id,'learner',pin.join('-'),'Not those animals. Try again!')}
 async parentLogin(fam){await this.anon();let d;try{d=await this.db.doc('families/'+fam).get()}catch(e){throw this.nice(e)}if(!d.exists)throw Error('We cannot find that family code. It is on the card from school.');return this.claim(d.data().learner,'parent',fam,'This family code has been replaced. Ask the school for a new card.')}
 go(p){p.catch(e=>{console.warn(e);toast('That change was not saved. Check your internet and try again.')})}
 roster(cls){return Object.entries(S.learners).filter(([,l])=>l.cls===cls).map(([id,l])=>({id,name:l.name,av:l.av}))}
 async saveClass(id,patch){S.classes[id]=Object.assign(S.classes[id]||{},clone(patch));emit();this.go(this.db.doc('classes/'+id).set({...clone(patch),teacher:this.uid},{merge:true}))}
 async saveKid(id,patch){const p={};for(const k in patch){setPath(S.learners[id],k,patch[k]);p[k]=patch[k]===undefined?firebase.firestore.FieldValue.delete():clone(patch[k])}emit();this.go(this.db.doc('learners/'+id).update(p));if(S.role==='teacher'&&('name'in patch||'av'in patch))this.saveClass(S.learners[id].cls,{roster:this.roster(S.learners[id].cls)})}
 async addKids(cls,names){const b=this.db.batch();names.forEach((n,i)=>{const id='L'+rnd(16),pin=newPin(),fam=famCode(),k={...blankKid(n,cls,AKEYS[(i+Object.keys(S.learners).length)%AKEYS.length]),teacher:this.uid};S.learners[id]=k;S.secrets[id]={pin,fam};b.set(this.db.doc('learners/'+id),k);b.set(this.db.doc('secrets/'+id),{pin,key:pin.join('-'),fam,teacher:this.uid});b.set(this.db.doc('families/'+fam),{learner:id,teacher:this.uid})});b.set(this.db.doc('classes/'+cls),{roster:this.roster(cls),teacher:this.uid},{merge:true});emit();this.go(b.commit())}
 async newCodes(id){const old=S.secrets[id],pin=newPin(),fam=famCode(),b=this.db.batch();b.set(this.db.doc('secrets/'+id),{pin,key:pin.join('-'),fam,teacher:this.uid});b.set(this.db.doc('families/'+fam),{learner:id,teacher:this.uid});if(old)b.delete(this.db.doc('families/'+old.fam));this.go(b.commit())}
 async removeKid(id){const cls=S.learners[id].cls,s=S.secrets[id],b=this.db.batch();delete S.learners[id];b.delete(this.db.doc('learners/'+id));b.delete(this.db.doc('secrets/'+id));if(s)b.delete(this.db.doc('families/'+s.fam));b.set(this.db.doc('classes/'+cls),{roster:this.roster(cls),teacher:this.uid},{merge:true});emit();this.go(b.commit())}
 async removeClass(id){for(const k of Object.keys(S.learners))if(S.learners[k].cls===id)await this.removeKid(k);delete S.classes[id];emit();this.go(this.db.doc('classes/'+id).delete())}
 /* A class learner leaves the Google account signed in, so the next learner can use a shared device.
    Everybody else signs out of Google too, so nobody walks into their space. */
 async logout(){const r=S.role,k=S.kid,solo=S.solo,u=this.user();this.off();this.forget();this.clear();
  if(u&&k&&!solo){const d=this.db.doc(`claims/${u.uid}_${k}`).delete().catch(()=>{});await Promise.race([d,new Promise(y=>setTimeout(y,2500))])}
  if(!(r==='learner'&&!solo))await this.au.signOut()}
}
/* Invented learners for the demo. The same every time, with dates counted back from today. */
function demoData(){let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647;const c4='NAMIB4',c6='ETOSH6';
 const D={school:'Dune View Primary',classes:{[c4]:{name:'Grade 4 A',grade:4,open:5,arena:5},[c6]:{name:'Grade 6 B',grade:6,open:8,arena:10}},learners:{},secrets:{}};
 const mk=(id,name,cls,av,lv,pj,o={})=>{const k=blankKid(name,cls,av);let hard=o.hard;const n=lv+pj;for(let i=0;i<lv;i++){const L=LEVELS[i],ago=Math.max(o.idle||0,Math.round((lv-1-i)*.55)+(o.idle||0));k.pr[L.id]={s:R()<.62?3:R()<.6?2:1,t:1+Math.floor(R()*3),f:Math.floor(R()*3),at:+daysAgo(ago),p:parseSol(L.sol)}}
  for(let i=0;i<pj;i++){const P=PROJECTS[i];k.pr[P.id]={s:R()<.7?3:2,t:1+Math.floor(R()*3),f:Math.floor(R()*2),at:+daysAgo((o.idle||0)+(pj-1-i)*2),p:{m:P.sol,f:[]},b:['uno','microbit','esp32','pico'][i%4]}}
  if(hard)k.pr[LEVELS[lv].id]={s:0,t:hard,f:hard,at:+daysAgo(o.idle||0)};
  for(let d=0;d<28;d++){const wd=daysAgo(d).getDay();if(wd%6&&d>=(o.idle||0)&&R()<(o.busy||.5))k.mins[day(daysAgo(d))]=8+Math.floor(R()*22);if(wd%6)k.reg[day(daysAgo(d))]=R()<.86?'p':R()<.6?'l':'a'}k.at=+daysAgo(o.idle||0);D.learners[id]=k;const q=['oryx','flamingo','gecko'].map(a=>AKEYS.indexOf(a));D.secrets[id]={pin:id==='Ldemo1'?q:[Math.floor(R()*9),Math.floor(R()*9),Math.floor(R()*9)],fam:id==='Ldemo1'?'DUNE-STAR-2026':'DEMO-'+id.slice(5).padStart(4,'0')+'-'+cls.slice(0,4)};return k};
 const hb=(k,n)=>{for(let i=0;i<n;i++)k.pr['h'+(i+1)]={s:3,t:1,f:0,at:+daysAgo((n-i)*3-2)}};const a=mk('Ldemo1','Ndapewa',c4,'flamingo',21,4,{busy:.75});a.art=[{id:'x1',name:'Desert flower',at:+daysAgo(2),p:DEMOART[0]},{id:'x2',name:'Basket',at:+daysAgo(9),p:DEMOART[1]}];hb(a,3);a.ty=[{to:'Kuku',for:'washing my clothes',say:'Tangi unene',st:'elephant',at:+daysAgo(1)}];a.prom={job:'Water the plants',at:+daysAgo(4),days:{[day(daysAgo(3))]:1,[day(daysAgo(2))]:1,[day(daysAgo(1))]:1}};a.ch=[{from:'Mama',msg:'I am so proud of your flower! Show me how it works tonight.',st:'flamingo',at:+daysAgo(1)}];
 [['Tangeni','oryx',14,2],['Selma','meerkat',18,3],['Petrus','elephant',9,1,{hard:7}],['Kauna','cheetah',24,5,{busy:.8}],['Johannes','penguin',12,2,{idle:12}],['Liina','gecko',17,3],['Elago','seal',11,1],['Maria','zebra',19,4],['Ruben','oryx',8,1,{hard:6}],['Hilma','flamingo',16,2],['Simon','cheetah',13,2]].forEach((x,i)=>mk('Ldemo'+(i+2),x[0],c4,x[1],x[2],x[3],x[4]));Object.values(D.learners).slice(1).forEach((k,i)=>hb(k,(i*5)%7));
 [['Anna','meerkat',38,8,{busy:.7}],['Festus','elephant',31,6],['Loide','gecko',44,10,{busy:.8}],['Paulus','penguin',27,5,{hard:5}],['Frieda','zebra',35,7],['Andreas','seal',29,6]].forEach((x,i)=>mk('Ldemo'+(i+20),x[0],c6,x[1],x[2],x[3],x[4]));Object.values(D.learners).slice(12).forEach((k,i)=>hb(k,4+(i*3)%6));return D}
const DEMOART=[{m:[{k:'size',n:4},{k:'rep',n:12,b:[{k:'color',c:0},{k:'rep',n:4,b:[{k:'fd',n:60},{k:'turn',a:90}]},{k:'color',c:2},{k:'fd',n:35},{k:'turn',a:180},{k:'jump',n:35},{k:'turn',a:180},{k:'turn',a:30}]}],f:[]},
 {m:[{k:'size',n:6},{k:'rep',n:8,b:[{k:'color',c:4},{k:'rep',n:6,b:[{k:'fd',n:40},{k:'turn',a:60}]},{k:'color',c:1},{k:'rep',n:3,b:[{k:'fd',n:70},{k:'turn',a:120}]},{k:'turn',a:45}]}],f:[]}];
