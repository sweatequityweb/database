// Component A rules, tag input and Activity Credits. Loads after app.js and proofs.js.
// [name, points, yearly limit (0 = none), shared group, min grade, max grade]
const C=(n,p,m=1,g=n,lo=7,hi=12)=>({n,p,m,g,lo,hi});
const ACT={
academic:[C('Report card M (95+)',80,1,'rc'),C('Report card P (90–94.9)',60,1,'rc'),C('Report card A (85–89.9)',40,1,'rc'),C('Report card CN (below 85)',0,1,'rc'),C('Peer Tutor',45,1,'tu',8),C('Peer Tutee',20,1,'tu',7,11),C('Tutee grade-gain bonus',10,1,'gain',7,11),C('Academic presentation',25),C('Competition: School',10,2,'comp'),C('Competition: Division',15,2,'comp'),C('Competition: Regional',20,2,'comp'),C('Competition: National',25,2,'comp'),C('School journalism',20),C('Junior concept project',15,1,'jc',7,9),C('Senior Project Phase 1',20),C('Senior Project Phase 2',25),C('Senior Project Phase 3',25),C('Ongoing program business',35)],
community:[C('Community service',15,4),C('Organized a community event',25,1,'lead-event'),C('Community mentoring',20),C('Civic participation',15)],
leadership:[C('Student Council',35,1,'office'),C('Club / class officer',25,1,'office'),C('Leading a project',30,1,'lead-event'),C('Facilitating a workshop',20)],
skills:[C('Internship / work immersion',30),C('TVL certification',25),C('Skills course',15),C('Domestic / caregiving duties',15),C('Skills workshop',5),C('School activity (non-talent)',5,2),C('Varsity / ensemble season',15),C('Public showcase',5),C('Talent competition: School',5,0),C('Talent competition: City',10,0),C('Talent competition: Regional',15,0),C('Talent competition: National',20,0),C('Talent competition: International',25,0)],
bonus:[C('Podium: School',2,0),C('Podium: City',5,0),C('Podium: Regional',7,0),C('Podium: National',10,0),C('Podium: International',12,0),C('Representative: City',5,0),C('Representative: Regional',10,0),C('Representative: National / Intl',15,0),C('Juried exhibition / publication',15)],
parental:[C('Parent volunteer work',20),C('Parent workshop',15),C('Parent event attendance',10)]};
const ONCE=['jc','Senior Project Phase 1','Senior Project Phase 2','Senior Project Phase 3'];
const USES=['Event ticket','School party','Activity fee','Field trip','Printing','Project materials'];
let RD={item:USES[0],n:''},SA={area:'community',i:null};

function calc(s,extra){
 const lg=(extra?S.logs.concat(extra):S.logs).filter(l=>l.sid===s.id&&!l.v&&l.area!=='redeem');
 let base=0,bon=0,pre=0,rows=[],byAll={};
 for(const y of [...new Set(S.years.concat(lg.map(l=>l.y)))].sort()){
  const g=gIn(s,y),before=y<s.y0;if(g<7||g>12||(before&&s.g0<8))continue;
  const w=wt(g),by={};
  lg.filter(l=>l.y===y&&!(before&&(l.area==='parental'||/tutee|ongoing/i.test(l.act)))).forEach(l=>by[l.area]=(by[l.area]||0)+l.raw);
  let cp=0;for(const a in CAP){const v=Math.min(by[a]||0,CAP[a]);cp+=v;if(!before)byAll[a]=(byAll[a]||0)+v*w}
  const b=Math.min(by.bonus||0,30);
  if(before){pre+=(cp+b)*w*.35;continue}
  byAll.bonus=(byAll.bonus||0)+b*w;rows.push({y,g,w,by,base:cp*w,bonus:b*w});base+=cp*w;bon+=b*w}
 const bc=Math.min(bon,90),active=f1(base+bc),retro=f1(Math.min(pre,active*.5)),cum=f1(active+retro),p3=lg.some(l=>l.p3),held=!p3&&cum>=1000,gt=held?999:cum;
 return{rows,cum,gt,p3,gate:true,held,bc,retro,c:cem(gt),byAll,near:LAD.find(r=>r[0]&&gt<r[0]&&r[0]-gt<=15)}}

// Activity Credits: unweighted active labour this year, 150 at most, expiring each April 30
function wallet(s){
 const L=S.logs.filter(l=>l.sid===s.id&&!l.v),now=L.filter(l=>l.y===S.year),by={};
 if(S.year>=s.y0&&gIn(s,S.year)<=12)now.forEach(l=>{if(CAP[l.area]&&l.area!=='parental'&&!/^Report card/.test(l.act))by[l.area]=(by[l.area]||0)+l.raw});
 const earned=Math.min(150,Object.entries(by).reduce((n,[a,v])=>n+Math.min(v,CAP[a]),0)),spent=now.filter(l=>l.area==='redeem'),used=spent.reduce((n,l)=>n+l.raw,0);
 const rc=L.filter(l=>/^Report card/.test(l.act)).sort((a,b)=>a.y-b.y||(a.date>b.date?1:-1)).pop();
 return{earned,used,left:Math.max(0,earned-used),spent,paused:!!rc&&rc.raw===0}}

const tag=(on,label,click,off)=>`<button class="tag ${on?'on':''}" ${off?'disabled':''} onclick="${click}">${label}</button>`;
function used(s,a,y){const L=S.logs.filter(l=>l.sid===s.id&&!l.v&&(ONCE.includes(a.g)||l.y===y));return L.filter(l=>Object.values(ACT).flat().some(x=>x.n===l.act&&x.g===a.g)).length}
function blocked(s,a,y){const g=gIn(s,y);if(g<a.lo||g>a.hi)return`Grades ${a.lo}–${a.hi} only`;if(a.m&&used(s,a,y)>=a.m)return'Already counted';return''}
function tags(s,area,sel,y,pickArea,pickAct){
 return`<label>Category</label><div class="tags">${Object.entries(AREAS).map(([k,v])=>tag(k===area,v,pickArea(k))).join('')}</div>
 <label>Activity</label><div class="tags">${ACT[area].map((a,i)=>{const why=blocked(s,a,y);return tag(i===sel,`${a.n} <b>+${a.p}</b>${why?`<small>${why}</small>`:''}`,pickAct(i),why)}).join('')}</div>`}

const yearOf=()=>F.y||S.year;
function targets(){const s=SC.find(x=>x.id===F.id);return!s?[]:F.a==='parental'?SC.filter(x=>x.hh===s.hh&&gIn(x,yearOf())<=12):[s]}
function prev(){}
function award(){
 if(!SC.length)return empty();
 const s=SC.find(x=>x.id===F.id)||SC[0];F.id=s.id;if(!F.date)F.date=today();
 if(!ACT[F.a][F.i]||blocked(s,ACT[F.a][F.i],yearOf()))F.i=null;
 const pre=s.g0>=8?Array.from({length:s.g0-7},(_,i)=>s.y0-1-i):[];if(F.y&&!pre.includes(F.y))F.y=null;
 const field=(k,l,ph,type='text')=>`<div class="field"><label>${l}</label><input type="${type}" value="${esc(F[k])}" placeholder="${ph}" oninput="F.${k}=this.value"></div>`;
 return`<div class="grid aw"><div class="card"><h2 style="margin-top:0">Award points</h2>
 ${pre.length?`<label>When</label><div class="tags">${tag(!F.y,'This school year','F.y=null;draw()')}${pre.map(y=>tag(F.y===y,`Before joining · G${gIn(s,y)}`,`F.y=${y};draw()`)).join('')}</div>`:''}
 ${tags(s,F.a,F.i,yearOf(),k=>`F.a='${k}';F.i=null;draw()`,i=>`F.i=${i};draw()`)}
 <div class="row">${field('att','Attester (not a relative) *','Name and role')}${field('ev','Evidence *','e.g. certificate, signed log')}</div>
 <div class="row">${field('date','Date','','date')}${field('note','Note','Optional')}</div>${proofField()}
 <button class="btn" onclick="saveAward()" ${F.i==null?'disabled':''}>${F.i==null?'Choose an activity':`Award +${ACT[F.a][F.i].p}`}</button></div>
 <div class="card">${liveV(s)}</div></div><h2>Recent logs · ${s.id}</h2><div class="card scroll">${recentV()}</div>`}
function bars(by){return Object.keys(AREAS).map(k=>{const cap=k==='bonus'?30:CAP[k],v=Math.min(by[k]||0,cap);return`<div class="meter"><span>${AREAS[k]}</span><span class="mut">${v} / ${cap}</span><i><i style="width:${v/cap*100}%"></i></i></div>`}).join('')}
function liveV(s){
 s=s||SC.find(x=>x.id===F.id);const t=calc(s),r=t.rows.find(x=>x.y===S.year);
 return`<h2 style="margin-top:0">This year · ${s.id}</h2>${isA()?`<div class="mut">Grant Odometer</div><div class="big">${t.gt}</div><span class="chip ${cc(t.c[1])}">${rate(t.c)}</span>`:''}${bars(r?r.by:{})}<p class="mut">Raw points against each yearly cap.</p>`}
function liveUpdate(){}
function saveAward(){
 const a=ACT[F.a][F.i],y=yearOf(),link=(F.proof||'').trim();
 if(!a)return toast('Choose an activity.');
 if(!F.att.trim()||!F.ev.trim())return toast('Add the attester and the evidence.');
 if(link&&!parseProof(link))return toast(BADLINK);
 const tg=targets().filter(x=>!blocked(x,a,y));if(!tg.length)return toast('Already counted for this scholar.');
 const sub=SUBS.find(x=>x.id===F.sub&&x.sid===F.id);
 const arr=tg.map(x=>({sid:x.id,y,area:F.a,act:a.n,raw:a.p,date:F.date,note:F.note,att:F.att.trim(),ev:F.ev.trim(),hh:F.a==='parental',p3:a.n==='Senior Project Phase 3',v:false,proof:link}));
 FB.addLogs(arr,sub&&sub.id).then(()=>{F.i=null;F.note='';F.proof='';F.sub=null;toast(`+${a.p} awarded`);draw()}).catch(fbErr)}

function walletCard(s){
 const w=wallet(s);
 return`<div class="card hero"><div class="mut" style="color:#d1c4e9">Activity Credits · ${s.id}${nm(s)?' · '+esc(nm(s)):''}</div><div class="big">${w.left}</div>
 <div>${w.earned} earned · ${w.used} used · expire April 30${isA()?` · <b>${peso(w.left*4)}</b> at ₱4 per credit (cap ₱600)`:''}</div>
 ${w.paused?'<p><span class="chip w">Redeeming is paused during Academic Support</span></p>':''}</div>`}
function pointsV(){
 const s=SC.find(x=>x.id===sel),t=calc(s),w=wallet(s),r=t.rows.find(x=>x.y===S.year),by=r?r.by:{};
 const logs=S.logs.filter(l=>l.sid===s.id&&l.y===S.year&&l.area!=='redeem').sort((a,b)=>(b.date||'')>(a.date||'')?1:-1);
 const odo=isA()?`<div class="card" style="margin-top:14px"><div class="mut">Grant Odometer (admin only)</div><div class="big">${t.gt}<span style="font-size:20px"> / 1000</span></div>
  <p><span class="chip ${cc(t.c[1])}">${rate(t.c)}</span> ${t.held?'<span class="chip w">Needs Phase 3 for 100%</span>':t.p3?'<span class="chip c4">Phase 3 complete</span>':'<span class="chip c1">Phase 3 pending</span>'}${t.near?` <span class="chip w">Within 15 of ${t.near[0]}: portfolio review</span>`:''}</p>
  <div class="mut">Active ${f1(t.cum-t.retro)} · Retro ${t.retro} · Talent bonus ${f1(t.bc)} / 90</div></div>`:'';
 const redeem=isA()&&!w.paused&&w.left?`<label>Redeem for</label><div class="tags">${USES.map((u,i)=>tag(RD.item===u,u,`RD.item=USES[${i}];draw()`)).join('')}</div><div class="row"><div class="field"><label>Credits (${w.left} available)</label><input type="number" min="1" max="${w.left}" value="${RD.n}" oninput="RD.n=this.value"></div><button class="btn" onclick="redeem()">Redeem</button></div>`:'';
 return walletCard(s)+(isS()?'':`<p><button class="btn" onclick="wtab='proofs';draw()">+ Add an activity</button></p>`)+odo
 +`<h2>Use your credits</h2><div class="card">${redeem||`<p class="mut">Exchange credits at school for: ${USES.join(', ').toLowerCase()}.</p>`}${w.spent.map(l=>`<div class="row" style="justify-content:space-between"><span>${esc(l.act)} · ${l.date}</span><span><b>−${l.raw}</b> ${isA()?logBtns(l):''}</span></div>`).join('')}</div>
 <h2>Progress this year</h2><div class="card">${bars(by)}</div><h2>Activities · ${yl(S.year)}</h2><div class="card scroll">${logs.length?`<table><tbody>${logs.map(l=>`<tr style="${l.v?'opacity:.4;text-decoration:line-through':''}"><td>${l.date}</td><td>${esc(l.act)}<div class="mut">${AREAS[l.area]}${isS()&&l.att?` · ${esc(l.att)} · ${esc(l.ev)}`:''}</div>${proofBtn(l)}</td><td class="num">+${l.raw}</td>${isS()?`<td>${logBtns(l)}</td>`:''}</tr>`).join('')}</tbody></table>`:'<p class="mut">Nothing yet this year.</p>'}</div>`}
function redeem(){
 const s=SC.find(x=>x.id===sel),w=wallet(s),n=+RD.n;
 if(w.paused||!(n>0&&n<=w.left&&Number.isInteger(n)))return toast(`Enter 1 to ${w.left} credits.`);
 FB.addLogs([{sid:s.id,y:S.year,area:'redeem',act:RD.item,raw:n,date:today(),note:'',att:'',ev:'',v:false}]).then(()=>{RD.n='';toast('Redeemed')}).catch(fbErr)}

function proofsV(){
 const s=SC.find(x=>x.id===sel),logs=S.logs.filter(l=>l.sid===sel&&parseProof(l.proof)),subs=SUBS.filter(x=>x.sid===sel&&x.status!=='approved');
 if(SA.i!=null&&blocked(s,ACT[SA.area][SA.i],S.year))SA.i=null;
 const form=isS()?'':`<div class="card"><h2 style="margin-top:0">Add an activity</h2>${tags(s,SA.area,SA.i,S.year,k=>`SA={area:'${k}',i:null};draw()`,i=>`SA.i=${i};draw()`)}
 <div class="field"><label>Proof link (Google Drive or Docs, shared as “Anyone with the link”)</label><input value="${esc(SF.proof)}" placeholder="Paste link" oninput="SF.proof=this.value"></div><div class="field"><label>Note (optional)</label><input value="${esc(SF.note)}" oninput="SF.note=this.value"></div><button class="btn" onclick="sendProof()">Send for review</button></div>`;
 return form+`<h2>Proofs</h2>${subs.filter(x=>x.status==='rejected').map(x=>`<p class="mut">“${esc(x.title)}” was not accepted: ${esc(x.reason)}</p>`).join('')}<div class="pg">${subs.concat(logs).map(proofCard).join('')}</div>${subs.length+logs.length?'':'<div class="card mut">No proofs yet.</div>'}`}
function sendProof(){
 const a=ACT[SA.area][SA.i],proof=SF.proof.trim();
 if(!a)return toast('Choose an activity.');if(!parseProof(proof))return toast(BADLINK);
 FB.submit({sid:sel,area:SA.area,title:a.n,proof,note:SF.note.trim()}).then(()=>{SA.i=null;SF.proof=SF.note='';toast('Sent for review');draw()}).catch(fbErr)}
function useProof(id){const x=SUBS.find(v=>v.id===id);if(!x||!SC.find(v=>v.id===x.sid))return toast('That scholar is not in the list.');
 const i=ACT[x.area].findIndex(a=>a.n===x.title);Object.assign(F,{a:x.area,i:i<0?null:i,y:null,proof:x.proof,note:x.note,ev:'Linked file',sub:id});tab='scholars';wtab='award';pick(x.sid)}
