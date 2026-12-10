import{initializeApp}from"https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import{getAuth,signInWithPopup,GoogleAuthProvider,signInWithEmailAndPassword,signOut,onAuthStateChanged}from"https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import{getFirestore,collection,doc,onSnapshot,updateDoc,setDoc,writeBatch,arrayUnion,query,where,deleteDoc}from"https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
const app=initializeApp({apiKey:"AIzaSyCHASICndfzOKOoP2FA9b9N-tv21Y2CXHo",authDomain:"sweatequity-dac96.firebaseapp.com",projectId:"sweatequity-dac96",storageBucket:"sweatequity-dac96.firebasestorage.app",messagingSenderId:"618283070090",appId:"1:618283070090:web:4c11812b5c3525af9af373"});
const auth=getAuth(app),db=getFirestore(app);let unsubs=[];
const put=(b,it)=>{if(Object.keys(it.pub).length)b.set(doc(db,'scholars',it.id),it.pub,{merge:true});b.set(doc(db,'scholarInfo',it.id),it.info,{merge:true})};
window.FB={
 submit:s=>setDoc(doc(collection(db,'submissions')),{...s,status:'pending',by:auth.currentUser.uid,at:Date.now()}),
 rejectSub:(id,reason)=>updateDoc(doc(db,'submissions',id),{status:'rejected',reason}),
 saveIntake:async items=>{for(let i=0;i<items.length;i+=200){const b=writeBatch(db);items.slice(i,i+200).forEach(it=>b.set(doc(db,'intake',it.id),it.data));await b.commit()}},
 login:(e,p)=>signInWithEmailAndPassword(auth,e,p),
 google:()=>signInWithPopup(auth,new GoogleAuthProvider()),
 sendRequest:claim=>setDoc(doc(db,'users',auth.currentUser.uid),{email:(auth.currentUser.email||'').toLowerCase(),name:auth.currentUser.displayName||'',claim,role:'viewer',status:'pending',scholarIds:[]}),
 approveUser:(id,ids)=>updateDoc(doc(db,'users',id),{status:'active',scholarIds:ids,approvedBy:auth.currentUser?.email||'',approvedAt:Date.now()}),
 removeUser:id=>deleteDoc(doc(db,'users',id)),
 logout:()=>signOut(auth),
 voidLog:id=>updateDoc(doc(db,'logs',id),{v:true,history:arrayUnion({at:Date.now(),by:auth.currentUser?.email||'',act:'void'})}),
 restoreLog:id=>updateDoc(doc(db,'logs',id),{v:false,history:arrayUnion({at:Date.now(),by:auth.currentUser?.email||'',act:'restore'})}),
 editLog:(id,f,prev)=>updateDoc(doc(db,'logs',id),{...f,editedAt:Date.now(),editedBy:auth.currentUser?.email||'',history:arrayUnion({at:Date.now(),by:auth.currentUser?.email||'',act:'edit',from:prev})}),
 setConfig:c=>setDoc(doc(db,'config','program'),c,{merge:true}),
 addLogs:(arr,subId)=>{const b=writeBatch(db);if(subId)b.update(doc(db,'submissions',subId),{status:'approved'});arr.forEach(l=>b.set(doc(collection(db,'logs')),{...l,by:auth.currentUser?.email||'',at:Date.now()}));return b.commit()},
 saveScholar:(id,pub,info)=>{const b=writeBatch(db);put(b,{id,pub,info});return b.commit()},
 saveScholars:async items=>{for(let i=0;i<items.length;i+=200){const b=writeBatch(db);items.slice(i,i+200).forEach(it=>put(b,it));await b.commit()}}
};
const no=()=>Promise.reject({code:'permission-denied'});
['setConfig','saveScholar','saveScholars','saveIntake'].forEach(k=>{const fn=FB[k];FB[k]=(...a)=>ME==='admin'?fn(...a):no()});
['voidLog','restoreLog','editLog','addLogs','approveUser','removeUser','rejectSub'].forEach(k=>{const fn=FB[k];FB[k]=(...a)=>ME==='admin'||ME==='teacher'?fn(...a):no()});
let vsubs=[],VS={},VL={};
const cfgH=s=>{if(s.exists()){const d=s.data();if(d.years)S.years=d.years;if(d.year)S.year=d.year;S.yearStart=d.yearStart||'';S.paceGoal=d.paceGoal||800;S.slidesUrl=d.slidesUrl||'';draw()}};
const rebuild=()=>{SC=Object.values(VS).sort((a,b)=>a.id<b.id?-1:1);S.logs=Object.values(VL).flat();LOADED=true;if(sel&&!SC.find(x=>x.id===sel))sel=null;if(!sel&&SC.length===1)sel=SC[0].id;draw()};
onAuthStateChanged(auth,u=>{unsubs.forEach(f=>f());unsubs=[];vsubs.forEach(f=>f());vsubs=[];VS={};VL={};IN={};INL={};INLA=false;US=[];SUBS=[];VSUB={};UDOC=null;AUTHUSER=u;
 if(!u){setMe(null);return}
 if(!u.email){signOut(auth);return}
 const em=(u.email||'').toLowerCase(),pw=u.providerData.some(p=>p.providerId==='password'),role=pw&&em==='admin@lla.edu'?'admin':pw&&em==='teacher@lla.edu'?'teacher':'viewer';
 if(role!=='viewer'){setMe(role);
  unsubs.push(onSnapshot(collection(db,'logs'),s=>{S.logs=s.docs.map(d=>({id:d.id,...d.data()}));draw()},fbErr));
  unsubs.push(onSnapshot(doc(db,'config','program'),cfgH,fbErr));
  unsubs.push(onSnapshot(collection(db,'scholars'),s=>{LOADED=true;SC=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>a.id<b.id?-1:1);if(sel&&!SC.find(x=>x.id===sel))sel=null;draw()},fbErr));
  unsubs.push(onSnapshot(collection(db,'users'),s=>{US=s.docs.map(d=>({id:d.id,...d.data()}));draw()},fbErr));
  unsubs.push(onSnapshot(collection(db,'scholarInfo'),s=>{INFO={};s.docs.forEach(d=>INFO[d.id]=d.data());draw()},fbErr));
  unsubs.push(onSnapshot(collection(db,'submissions'),s=>{SUBS=s.docs.map(d=>({id:d.id,...d.data()}));draw()},fbErr));
  unsubs.push(onSnapshot(collection(db,'intake'),s=>{IN={};s.docs.forEach(d=>IN[d.id]=d.data());INLA=true;draw()},fbErr));
  return}
 unsubs.push(onSnapshot(doc(db,'users',u.uid),s=>{
  vsubs.forEach(f=>f());vsubs=[];UDOC=s.exists()?s.data():null;
  if(!UDOC){setMe('new');return}
  if(UDOC.status!=='active'){setMe('wait');return}
  if(ME!=='viewer')setMe('viewer');SUBS=[];VSUB={};VS={};VL={};IN={};INL={};
  vsubs.push(onSnapshot(doc(db,'config','program'),cfgH,fbErr));
  (UDOC.scholarIds||[]).forEach(id=>{
   vsubs.push(onSnapshot(doc(db,'scholars',id),x=>{if(x.exists())VS[id]={id,...x.data()};else delete VS[id];rebuild()},fbErr));
   vsubs.push(onSnapshot(query(collection(db,'submissions'),where('sid','==',id)),x=>{VSUB[id]=x.docs.map(d=>({id:d.id,...d.data()}));SUBS=Object.values(VSUB).flat();draw()},fbErr));
   vsubs.push(onSnapshot(doc(db,'intake',id),x=>{if(x.exists())IN[id]=x.data();else delete IN[id];INL[id]=true;draw()},fbErr));
   vsubs.push(onSnapshot(query(collection(db,'logs'),where('sid','==',id)),x=>{VL[id]=x.docs.map(d=>({id:d.id,...d.data()}));rebuild()},fbErr))})
 },fbErr));
});
