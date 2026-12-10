const CAP={academic:999,community:75,leadership:90,skills:45,parental:50},REF={academic:340,community:75,leadership:90,skills:45,bonus:40,parental:50},AREAS={academic:'Academic',community:'Community',leadership:'Leadership',skills:'Skills',bonus:'Talent bonus',parental:'Parental'};
const TIERS={'Top (98–100)':100,'High Diligent (95–97.9)':80,'Diligent (90–94.9)':60,'Average (85–89.9)':40};
const ACT={academic:[['Report card tier','tier'],['Tutor',60],['Tutee',30],['Presentation',50],['Junior concept',20],['Project Phase 1',30],['Project Phase 2',30],['Project Phase 3 (clears gate)',20,'p3'],['Contest win bonus',20],['Publish bonus',30],['Ongoing business',50]],
community:[['Service instance',15],['Organized an event',25],['Mentoring (per mentee)',20]],leadership:[['Holding a position',40],['Leading a project',30],['Facilitating a workshop',20]],
skills:[['Internship',25],['Course',15],['Workshop',5],['Participation / training term',10]],bonus:[['Win',5],['Podium',2],['Representative selection',5],['Juried work',20]],parental:[['Volunteering',20],['Workshop',15],['Attended an event',10]]};
const LAD=[[800,1,30000],[600,.75,22500],[400,.5,15000],[200,.25,7500],[0,0,0]];
// Personal fields (database only). Parent skills is stored but never shown.
const FLD=[['last','Last name'],['first','First name'],['middle','Middle name'],['barangay','Barangay'],['address','Address'],['gender','Gender'],['citizenship','Citizenship'],['religion','Religion'],['fatherName',"Father's name"],['fatherJob',"Father's occupation"],['motherName',"Mother's name"],['motherJob',"Mother's occupation"],['email','Email'],['contact','Contact number']];
const HMAP={scholarid:'id',id:'id',householdid:'hh',household:'hh',entrygrade:'g0',entryyear:'y0',gradelevel:'grade',grade:'grade',lastname:'last',firstname:'first',middlename:'middle',barangay:'barangay',address:'address',gender:'gender',citizenship:'citizenship',religion:'religion',fathersname:'fatherName',fathersoccupation:'fatherJob',mothersname:'motherName',mothersoccupation:'motherJob',emailaddress:'email',email:'email',contactnumber:'contact',contact:'contact',parentskills:'parentSkills'};
let AUTHUSER=null,UDOC=null,IN={},INL={},INLA=false,dsb='points',ig='type',wtab='points',st='access',US=[],LOADED=false,ME=null,SC=[],INFO={},S={years:[2026],year:2026,logs:[]},tab='scholars',sel=null,q='',editing=false,PEND=null,RM='cap',F={a:'academic',i:0,raw:100,id:null,date:'',note:'',att:'',ev:''},W={add:0,p3:false,pts:450,g:7};
const isA=()=>ME==='admin',isT=()=>ME==='teacher',isS=()=>isA()||isT(),peso=n=>'₱'+n.toLocaleString('en-PH'),P=n=>isA()?peso(n):'',wt=g=>g<=8?.75:1,cem=p=>LAD.find(r=>p>=r[0]),f1=n=>Math.round(n*100)/100;
const today=()=>new Date().toISOString().slice(0,10);
const gIn=(s,y)=>s.g0+(y-s.y0),yl=y=>`SY${y}-${y+1}`,rate=c=>c[1]*100+'%'+(isA()?' · '+peso(c[2]):''),norm=x=>String(x||'').toLowerCase().replace(/[^a-z0-9]/g,''),esc=x=>String(x??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const nm=s=>{const i=INFO[s.id];return isS()&&!hide.checked&&i&&(i.first||i.last)?`${i.first||''} ${i.last||''}`.trim():''};
const gl=s=>{const g=gIn(s,S.year);return g>12?'Grad':'G'+g};
const lab=s=>[s.id,nm(s),gl(s)].filter(Boolean).join(' · ');
const authMsg=e=>({'auth/invalid-credential':'Wrong email or password.','auth/invalid-email':'Enter a valid email.','auth/popup-blocked':'Your browser blocked the Google window. Allow pop-ups for this site and try again.','auth/operation-not-allowed':'This sign-in method is off. Enable it in Firebase Authentication → Sign-in method.','auth/unauthorized-domain':'Add this site’s domain under Authentication → Settings → Authorized domains.','auth/too-many-requests':'Too many tries. Wait a few minutes.'}[e.code]||e.message);
const fbErr=e=>toast(e.code==='permission-denied'?'Not allowed for your account.':e.message);
function uiLoad(){try{const o=JSON.parse(localStorage.getItem('lla.ui')||'null');if(o&&AUTHUSER&&o.u===AUTHUSER.uid){tab=o.tab||tab;wtab=o.wtab||wtab;st=o.st||st;dsb=o.dsb||dsb;ig=o.ig||ig;sel=o.sel||null}}catch(e){}}
function uiSave(){try{if(ME&&ME!=='new'&&ME!=='wait'&&AUTHUSER)localStorage.setItem('lla.ui',JSON.stringify({u:AUTHUSER.uid,tab,wtab,st,dsb,ig,sel}))}catch(e){}}
function setMe(r){ME=r;if(!r){S.logs=[];SC=[];INFO={};IN={};INL={};INLA=false;sel=null;PEND=null;LOADED=false}else{tab=r==='admin'?'dash':'scholars';uiLoad()}draw()}
function calc(s,extra){
 const lg=extra&&extra.length?S.logs.concat(extra):S.logs;
 let base=0,bon=0,rows=[],byAll={};
 for(const y of S.years){const g=gIn(s,y);if(g>12||g<7)continue;const w=wt(g),by={};
  lg.filter(l=>l.sid===s.id&&l.y===y&&!l.v).forEach(l=>by[l.area]=(by[l.area]||0)+l.raw);
  let cp=0;for(const a in CAP){const v=Math.min(by[a]||0,CAP[a]);cp+=v;byAll[a]=(byAll[a]||0)+v*w}
  const b=Math.min(by.bonus||0,40);byAll.bonus=(byAll.bonus||0)+b*w;
  rows.push({y,g,w,by,base:cp*w,bonus:b*w});base+=cp*w;bon+=b*w}
 const bc=Math.min(bon,120),cum=f1(base+bc),p3=lg.some(l=>l.sid===s.id&&l.p3&&!l.v),gate=s.g0<=8,held=gate&&!p3&&cum>=800,gt=held?799:cum;
 return{rows,cum,gt,p3,gate,held,bc,c:cem(gt),byAll}
}
const cc=c=>c>=1?'c4':c>=.75?'c3':c>=.5?'c2':c>0?'c1':'';
const all=()=>SC.map(s=>({s,t:calc(s)}));
function pick(id){sel=id||null;editing=false;W.add=0;const s=SC.find(x=>x.id===id);W.p3=s?calc(s).p3:false;if(id)F.id=id;draw()}
function draw(){yr.textContent=yl(S.year);out.hidden=!ME;hl.hidden=!isS();
 if(!ME){nav.innerHTML='';main.innerHTML=loginV();return}
 if(ME==='new'||ME==='wait'){nav.innerHTML='';main.innerHTML=ME==='new'?newV():waitV();return}
 const T=isA()?{dash:'Dashboard',scholars:'Scholars',review:'Proofs',program:'Program',settings:'Settings'}:isT()?{dash:'Dashboard',scholars:'Scholars',review:'Proofs',program:'Program',settings:'Access'}:{scholars:SC.length>1?'My scholars':'My scholar',program:'Program'};
 if(!T[tab])tab='scholars';
 nav.innerHTML=Object.entries(T).map(([k,v])=>`<button class="${k===tab?'on':''}" onclick="tab='${k}';draw()">${v}${k==='review'&&pending().length?`<span class="bdg">${pending().length}</span>`:''}${k==='settings'&&US.some(u=>u.status==='pending')?`<span class="bdg">${US.filter(u=>u.status==='pending').length}</span>`:''}</button>`).join('');
 main.innerHTML=({review:reviewV,dash:dashV,scholars:workspace,settings:settingsV,program:programV})[tab]();
 if(tab==='scholars'&&wtab==='award')prev();cardify();uiSave()}
function loginV(){return`<div class="login grid"><div class="card"><h2 style="margin-top:0">Staff</h2><p class="mut">Admin and teacher accounts. Sign in with your password.</p>
 <div class="field"><label>Email</label><input id="lem" type="email" placeholder="you@lla.edu" autocomplete="username"></div><div class="field"><label>Password</label><input id="lpw" type="password" autocomplete="current-password" onkeydown="if(event.key==='Enter')doAdmin()"></div>
 <button class="btn" onclick="doAdmin()">Sign in</button></div>
 <div class="card"><h2 style="margin-top:0">Parents and scholars</h2><p class="mut">Sign in with Google. A teacher or admin connects your account to your scholar, and you only see your own records.</p><button class="btn o" onclick="doGoogle()">Sign in with Google</button></div></div><div class="err" id="err" style="text-align:center"></div>`}
function doAdmin(){err.textContent='';FB.login(lem.value.trim(),lpw.value).catch(e=>err.textContent=authMsg(e))}
function doGoogle(){err.textContent='';FB.google().catch(e=>{if(e.code!=='auth/popup-closed-by-user')err.textContent=authMsg(e)})}
const empty=()=>!LOADED?`<div class="card mut">Loading…</div>`:`<div class="card">${isA()?'No scholars in the database yet. Open <b>Data & years</b> and import your scholars Excel file.':'No scholar data yet. Ask the admin to load it.'}</div>`;
function dash(){if(!SC.length)return empty();const a=all().sort((x,y)=>y.t.gt-x.t.gt),tot=a.reduce((n,x)=>n+x.t.cum,0),t100=a.filter(x=>x.t.c[1]>=1).length,held=a.filter(x=>x.t.held).length,hh=new Set(SC.map(s=>s.hh)).size,lo=SC.filter(s=>gIn(s,S.year)<=8).length;
 return`<div class="grid"><div class="card hero"><div class="mut" style="color:#d1c4e9">Cumulative points awarded</div><div class="big">${f1(tot).toLocaleString()}</div></div>
 <div class="card"><div class="mut">Scholars · households</div><div class="big">${SC.length} · ${hh}</div></div>
 <div class="card"><div class="mut">At 100% grant</div><div class="big">${t100}</div></div>
 <div class="card"><div class="mut">Held by project gate</div><div class="big">${held}</div></div></div>
 <div class="card" style="margin-top:14px"><b>Grades 7–8 carry a ×0.75 weight.</b> <span class="mut">${lo} of ${SC.length} scholars are in these grades this year, so their totals run lower than their raw points. That is the program rule, not a bug.</span></div>
 <h2>Leaderboard</h2><div class="card scroll"><table><thead><tr><th>ID</th><th>Name</th><th>Grade</th><th class="num">Cumulative</th><th>Grant</th></tr></thead><tbody>
 ${a.map(({s,t})=>{const g=gIn(s,S.year);return`<tr class="cl" onclick="tab='scholars';wtab='points';pick('${s.id}')"><td>${s.id}</td><td>${esc(nm(s))||'—'}</td><td>${g>12?'Graduated':g+` (×${wt(g)})`}</td><td class="num">${t.gt}${t.held?' <span class="chip w">gate</span>':''}</td><td><span class="chip ${cc(t.c[1])}">${t.c[1]*100}%</span></td></tr>`}).join('')}</tbody></table></div>`}
/* ---- Radar: 5 spokes, Talent bonus folded into Skills ---- */
const R5=[['academic','Academic',340],['skills','Skills + bonus',85],['leadership','Leadership',90],['community','Community',75],['parental','Parental',50]];
function radar(by){
 const cx=200,cy=160,R=90,LR=113;
 const vals=R5.map(([k])=>k==='skills'?Math.min(by.skills||0,CAP.skills)+Math.min(by.bonus||0,40):Math.min(by[k]||0,CAP[k]));
 const tot=vals.reduce((a,b)=>a+b,0);
 const frac=i=>RM==='share'?(tot?vals[i]/tot:0):Math.min(1,vals[i]/R5[i][2]);
 const pt=(i,f)=>{const a=(-90+72*i)*Math.PI/180;return[cx+R*f*Math.cos(a),cy+R*f*Math.sin(a)]};
 const at=i=>{const a=(-90+72*i)*Math.PI/180;return[cx+LR*Math.cos(a),cy+LR*Math.sin(a)]};
 const poly=R5.map((_,i)=>pt(i,frac(i)).map(n=>n.toFixed(1)).join(',')).join(' ');
 return`<svg viewBox="0 0 400 320" role="img" aria-label="Radar chart of points by area" style="width:100%;max-width:460px;display:block;margin:auto">
 ${[.25,.5,.75,1].map(f=>`<polygon class="rg" points="${R5.map((_,i)=>pt(i,f).map(n=>n.toFixed(1)).join(',')).join(' ')}"/>`).join('')}
 ${R5.map((_,i)=>{const[x,y]=pt(i,1);return`<line class="rg" x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`}).join('')}
 <polygon class="rp" points="${poly}"/>
 ${R5.map((_,i)=>{const[x,y]=pt(i,frac(i));return`<circle class="rd" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.5"/>`}).join('')}
 ${R5.map((_,i)=>{const[x,y]=at(i),an=x<cx-6?'end':x>cx+6?'start':'middle';return`<text class="rt" x="${x.toFixed(1)}" y="${(y+4).toFixed(1)}" text-anchor="${an}">${R5[i][1]}</text>`}).join('')}</svg>`}
function radarCard(by){
 return`<div class="card">
 <div class="row" style="justify-content:flex-end;gap:6px;margin:-4px 0 6px">
  <button class="chip ${RM==='cap'?'c3':'c1'}" onclick="RM='cap';draw()">Own cap</button>
  <button class="chip ${RM==='share'?'c3':'c1'}" onclick="RM='share';draw()">Share of total</button>
 </div>
 ${radar(by)}
 <p class="mut" style="text-align:center;margin-bottom:0">${RM==='cap'?'Each spoke is measured against its own realistic annual maximum, so every dimension can reach the rim. Talent bonus is folded into Skills.':'Each spoke shows that dimension’s share of the year’s total, so the five spokes add to 100%. Talent bonus is folded into Skills.'}</p></div>`;
}
function resH(){const s=SC.find(x=>x.id===sel),t=s&&calc(s),base=s?t.cum:W.pts,gate=(s?s.g0:W.g)<=8,pts=f1(base+W.add),held=gate&&!W.p3&&pts>=800,gt=held?799:pts,c=cem(gt),nx=LAD.slice().reverse().find(r=>r[0]>gt);
 return`<div class="mut">Grant at ${gt} points</div><div class="big">${c[1]*100}%</div>${isA()?`<div style="font-size:22px">${peso(c[2])}</div>`:''}${s&&(W.add>0||W.p3!==t.p3)?`<div class="mut">Now: ${rate(t.c)}</div>`:''}
 <p>${held?'The project gate holds this scholar at 799. Completing Phase 3 releases the 100% grant.':nx?`${f1(nx[0]-gt)} more points reach ${nx[1]*100}%${isA()?' ('+peso(nx[2])+')':''}.`:'Top tier reached.'}</p>
 <div class="ladder">${LAD.map(r=>`<div class="step ${r===c?'hit':''}"><span>${r[0]}${r[0]===800?'+':'–'+(r[0]===0?199:r[0]+199)} points</span><span>${r[1]*100}%${isA()?' · '+peso(r[2]):''}</span></div>`).join('')}</div><p class="mut">A step function: 799 points earns 75%, 800 earns 100%.</p>`}
// Searchable checklist picker
const searchList=()=>{const m=q.trim().toLowerCase();return SC.filter(x=>!m||x.id.toLowerCase().includes(m)||(nm(x)||'').toLowerCase().includes(m)||gl(x).toLowerCase().includes(m))};
function pickerRows(list){
 if(!list.length)return`<p class="mut" style="margin:0;padding:8px">${q?`No scholar matches “${esc(q)}”.`:'No scholars loaded.'}</p>`;
 const shown=list.slice(0,80);
 return`<table><tbody>${shown.map(x=>{const on=x.id===sel,t=calc(x);return`<tr class="cl ${on?'on':''}" onclick="pick('${x.id}')" style="${on?'background:var(--s2)':''}">
 <td style="width:32px"><span class="tick">${on?'✓':''}</span></td>
 <td><b>${x.id}</b>${nm(x)?' · '+esc(nm(x)):''}</td>
 <td>${gl(x)}</td>
 <td class="num"><span class="chip ${isS()?cc(t.c[1]):''}">${t.gt}${isS()?' · '+t.c[1]*100+'%':''}</span></td>
 </tr>`}).join('')}</tbody></table>${list.length>80?`<p class="mut" style="padding:8px;margin:0">Showing 80 of ${list.length}. Type more to narrow.</p>`:''}`;
}
function refreshPicker(){const e=document.getElementById('plist');if(e)e.innerHTML=pickerRows(searchList())}
function pickerV(kind){
 const sel0=SC.find(x=>x.id===sel);
 return`<div class="card" style="padding:14px">
 <div class="row" style="align-items:flex-end">
  <div class="field" style="margin:0;flex:1;min-width:200px"><label>Search &amp; tick a scholar</label>
   <input value="${esc(q)}" placeholder="Type an ID${isA()?' or name':''}…" oninput="q=this.value;refreshPicker()"></div>
  ${kind==='scholars'&&isA()?`<button class="btn o" onclick="newScholar()">Add scholar</button>`:''}
  ${isS()?`<button class="btn o" onclick="pick('');wtab='calc';draw()">What-if</button>`:''}
 </div>
 ${sel0?`<p class="mut" style="margin:8px 0 0">Selected <span class="chip c3">${esc(lab(sel0))}</span></p>`:''}
 <div class="scroll" id="plist" style="max-height:var(--ph,260px);margin-top:8px">${pickerRows(searchList())}</div>
 </div>`;
}
function pointsV(){
 const s=SC.find(x=>x.id===sel),t=calc(s),top='';
 const g=gIn(s,S.year),r=t.rows.find(x=>x.y===S.year),by=r?r.by:{},logs=S.logs.filter(l=>l.sid===s.id&&l.y===S.year).slice().sort((a,b)=>(b.date||'')>(a.date||'')?1:-1);
 const hero=`<div class="card hero"><div class="mut" style="color:#d1c4e9">${s.id}${nm(s)?' · '+esc(nm(s)):''}${isS()?' · '+s.hh:''}</div><div class="big">${t.gt}<span style="font-size:20px">/800</span></div><div>${g>12?'Graduated':'Grade '+g+' (×'+wt(g)+')'} · entered at Grade ${s.g0} in ${yl(s.y0)}</div>
 <div style="margin-top:10px"><span class="chip ${t.held?'w':'c4'}">${!t.gate?'Gate not applicable (entry Grade 9+)':t.p3?'Gate cleared · Phase 3 on record':t.held?'Held at 799 · needs Phase 3':'Needs Phase 3 before 800'}</span></div></div>`;
 return top+`<div class="grid" style="margin-top:14px">${hero}</div>`+cumCard(t)
 +`<h2>${yl(S.year)} stat graph</h2>`+radarCard(by)
 +`<h2>Year by year</h2><div class="card scroll"><table><thead><tr><th>Year</th><th>Grade</th><th class="num">Base</th><th class="num">Talent bonus</th><th class="num">Year total</th></tr></thead><tbody>${t.rows.map(x=>`<tr><td>${yl(x.y)}</td><td>${x.g} (×${x.w})</td><td class="num">${f1(x.base)}</td><td class="num">${f1(x.bonus)}</td><td class="num">${f1(x.base+x.bonus)}</td></tr>`).join('')}</tbody></table><p class="mut">Talent bonus lifetime cap is 120. Counted: ${f1(t.bc)}.</p></div>`
 +`<h2>Log history · ${yl(S.year)}</h2><div class="card scroll">${logs.length?`<table><thead><tr><th>Date</th><th>Area</th><th>Activity</th><th>Note</th><th class="num">Raw</th>${isS()?'<th></th>':''}</tr></thead><tbody>${logs.map(l=>`<tr style="${l.v?'opacity:.4;text-decoration:line-through':''}"><td>${l.date}</td><td>${AREAS[l.area]}</td><td>${esc(l.act)}${l.hh?' <span class="chip">household</span>':''}${l.p3?' <span class="chip c3">P3</span>':''}${proofBtn(l)}</td><td>${esc(l.note)||'—'}${isS()&&l.att?`<div class="mut">Attested by ${esc(l.att)} · ${esc(l.ev)}</div>`:''}</td><td class="num">${l.raw}</td>${isS()?`<td>${logBtns(l)}</td>`:''}</tr>`).join('')}</tbody></table>`:`<p class="mut">No logs for ${s.id} yet this year.${isS()?' Award points from the Award points tab.':''}</p>`}</div>`
 }
function workspace(){
 if(!SC.length)return empty();
 const s=SC.find(x=>x.id===sel),side=isS()||SC.length>1;
 const W2=(isS()?[['points','Points'],['proofs','Proofs'],['profile','Profile'],['award','Award'],['calc','Calculator']].concat(isA()?[['info','Info']]:[]):[['points','Points'],['proofs','Proofs'],['profile','Profile']]);
 if(!W2.some(x=>x[0]===wtab))wtab='points';
 let body;
 if(!s&&!(isS()&&wtab==='calc'))body=`<div class="card mut">${isS()?'Select a scholar from the list to open their record.':'Select a scholar.'}</div>`;
 else{if(s)F.id=s.id;body={points:pointsV,proofs:proofsV,profile:profileV,award,calc:calcTab,info:()=>infoV(s)}[wtab]()}
 const bar=(s||(isS()&&wtab==='calc'))?`<div class="sub">${W2.map(([k,v])=>`<button class="${k===wtab?'on':''}" onclick="wtab='${k}';draw()">${v}</button>`).join('')}</div>`:'';
 const head=s&&side?`<div class="row" style="margin-bottom:10px"><button class="btn o back" onclick="pick('')">← Scholars</button><b style="font-size:18px">${esc(lab(s))}</b></div>`:'';
 return`<div class="ws ${s?'has':''} ${side?'':'solo'}">${side?`<aside class="side">${pickerV('scholars')}</aside>`:''}<section>${head}${bar}${body}</section></div>`}
function settingsV(){
 const n=US.filter(u=>u.status==='pending').length,SS=isA()?[['access','Access'+(n?` (${n})`:'')],['program','Program & years'],['data','Import & export']]:[['access','Access']];
 if(!SS.some(x=>x[0]===st))st='access';const C=setCards();
 const body=st==='access'?accessV():st==='program'?`<div class="grid">${C.prog}${C.year}</div>`:`<div class="grid">${C.imp}${C.intake}${C.exp}</div>${pendV()}`;
 return(SS.length>1?`<div class="sub">${SS.map(([k,v])=>`<button class="${k===st?'on':''}" onclick="st='${k}';draw()">${v}</button>`).join('')}</div>`:'')+body}
/* ---- Population view of the intake profiles (staff only) ---- */
const avg=a=>{a=a.filter(x=>x!=null);return a.length?a.reduce((p,c)=>p+c,0)/a.length:null},sdv=a=>{a=a.filter(x=>x!=null);if(a.length<2)return null;const m=avg(a);return Math.sqrt(a.reduce((p,c)=>p+(c-m)**2,0)/(a.length-1))};
const mm=a=>{a=a.filter(x=>x!=null);return a.length?[Math.min(...a),Math.max(...a)]:null};
const up=o=>o.n?o.s/o.max*100:null;
function popAgg(rs){const col=f=>rs.map(f);return{n:rs.length,ep:IPD.map((_,i)=>col(r=>r.sc.ep[i].v)),pe:col(r=>up(r.sc.pe)),cg:col(r=>up(r.sc.cg)),ct:col(r=>up(r.sc.ct)),at:col(r=>up(r.sc.at)),bh:col(r=>up(r.sc.bh))}}
const f0=v=>v==null?'—':Math.round(v)+'%',f2=v=>v==null?'—':v.toFixed(1);
function popBar(label,note,v,cls){return v==null?'':`<div style="margin:16px 0"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><b>${label}</b><span style="white-space:nowrap">${Math.round(v)}% <span class="mut">· group average</span></span></div><div class="pb ${cls||''}" role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(v)}"><i style="width:${Math.round(v)}%"></i></div><div class="mut" style="margin-top:4px">${note}</div></div>`}
function intakeDash(){
 if(!INLA)return`<div class="card mut">Loading…</div>`;
 const ids=new Set(SC.map(s=>s.id)),rs=Object.entries(IN).filter(([id])=>!SC.length||ids.has(id)).map(([id,d])=>({id,d,sc:intakeScores(d)})).filter(r=>r.sc);
 if(!rs.length)return`<div class="card" style="text-align:center"><h2 style="margin-top:0">No profiles yet</h2><p class="mut">${isA()?'Import the intake spreadsheet under Settings → Import & export.':'The admin has not imported the intake profiles yet.'}</p></div>`;
 const A=popAgg(rs),N=SC.length||rs.length,ds=rs.map(r=>r.d.date).filter(Boolean).sort();
 const hdr=`<div class="grid"><div class="card hero"><div class="mut" style="color:#d1c4e9">Profiles completed</div><div class="big">${rs.length}<span style="font-size:20px"> / ${N}</span></div></div>
  <div class="card"><div class="mut">Still pending</div><div class="big">${Math.max(0,N-rs.length)}</div></div>
  <div class="card"><div class="mut">Assessed</div><div style="font:500 18px Roboto,system-ui,sans-serif;margin-top:6px">${ds.length?(fmtD(ds[0])===fmtD(ds[ds.length-1])?fmtD(ds[0]):fmtD(ds[0])+' to '+fmtD(ds[ds.length-1])):'—'}</div></div></div>`;
 const have=new Set(rs.map(r=>r.id)),pl=SC.filter(x=>!have.has(x.id)),pnd=pl.length?`<div class="card" style="margin-top:14px"><b>Pending profiles</b> <span class="mut">Tap a scholar to open their record.</span><div class="row" style="margin-top:8px">${pl.map(x=>`<button class="chip c1" onclick="tab='scholars';wtab='profile';pick('${x.id}')">${x.id}${nm(x)?' · '+esc(nm(x)):''}</button>`).join('')}</div></div>`:'';
 const ep=IPD.map(([k,,ds2],i)=>({k,ds:ds2,v:avg(A.ep[i]),sd:sdv(A.ep[i]),r:mm(A.ep[i])}));
 const epc=`<h2>Well-being (EPOCH) · group average</h2><div class="card">${iRadar(ep)}<div style="margin-top:12px">${ep.map(x=>`<div class="row" style="justify-content:space-between;flex-wrap:nowrap;padding:8px 0;border-top:1px solid var(--line)"><span><b>${x.k}</b><div class="mut">${x.ds}</div></span><span style="text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums">${f2(x.v)} / 5.0<div class="mut">${x.sd==null?'':'spread ±'+x.sd.toFixed(2)+' · '}${x.r?x.r[0].toFixed(1)+' to '+x.r[1].toFixed(1):''}</div></span></div>`).join('')}</div>
  <p class="mut" style="margin-bottom:0">Averages of each scholar’s domain score. Spread is the standard deviation; the range is the lowest to highest score in the group.</p></div>`;
 const gap=avg(A.at)-avg(A.bh);
 const cy=`<h2>Resilience (CYRM-R) · group average</h2><div class="card">${popBar('Personal resilience','Average share of the maximum score',avg(A.pe))}${popBar('Caregiver and relational resilience','Average share of the maximum score',avg(A.cg))}<div style="border-top:1px solid var(--line);margin-top:18px;padding-top:2px">${popBar('Total resilience','All 17 items',avg(A.ct),'tot')}</div></div>`;
 const ce=`<h2>Civic engagement (CES) · group average</h2><div class="card">${popBar('Civic beliefs (attitudes)','What scholars believe about their role in the community',avg(A.at))}${popBar('Civic actions (behaviors)','What scholars do to make a difference',avg(A.bh))}<p class="mut" style="margin-bottom:0">Beliefs average ${Math.abs(gap).toFixed(0)} percentage points ${gap>=0?'above':'below'} actions.</p></div>`;
 const keyf=ig==='grade'?r=>r.d.grade==null?'Unknown':'Grade '+r.d.grade:r=>r.d.type||'Unspecified',G={};rs.forEach(r=>(G[keyf(r)]=G[keyf(r)]||[]).push(r));
 const keys=Object.keys(G).sort((a,b)=>ig==='grade'?(parseInt(a.replace(/\D/g,''))||99)-(parseInt(b.replace(/\D/g,''))||99):a<b?-1:1);
 const tb=`<h2>Compare groups</h2><div class="card"><div class="row" style="margin-bottom:10px"><span class="mut">Group by</span><button class="chip ${ig==='type'?'c3':'c1'}" onclick="ig='type';draw()">Scholar type</button><button class="chip ${ig==='grade'?'c3':'c1'}" onclick="ig='grade';draw()">Grade</button></div>
  <div class="scroll"><table><thead><tr><th>Group</th><th class="num">n</th>${IPD.map(([k])=>`<th class="num">${k}</th>`).join('')}<th class="num">Personal</th><th class="num">Caregiver</th><th class="num">Total</th><th class="num">Beliefs</th><th class="num">Actions</th></tr></thead><tbody>
  ${keys.concat(['All']).map(k=>{const a=k==='All'?A:popAgg(G[k]),b=k==='All'?'b':'';return`<tr><td>${k==='All'?'<b>All scholars</b>':esc(k)}</td><td class="num">${a.n}</td>${a.ep.map(v=>`<td class="num">${f2(avg(v))}</td>`).join('')}${[a.pe,a.cg,a.ct,a.at,a.bh].map(v=>`<td class="num">${f0(avg(v))}</td>`).join('')}</tr>`}).join('')}</tbody></table></div>
  <p class="mut" style="margin-bottom:0">EPOCH columns are averages out of 5.0; the rest are average percentages. Groups with only a few scholars can swing a lot, so read small groups with care.</p></div>`;
 return hdr+pnd+epc+cy+ce+tb}
function dashV(){
 const D=isA()?[['points','Points & grants'],['intake','Profile intake']]:[['intake','Profile intake']];
 if(!D.some(x=>x[0]===dsb))dsb=D[0][0];
 return(D.length>1?`<div class="sub">${D.map(([k,v])=>`<button class="${k===dsb?'on':''}" onclick="dsb='${k}';draw()">${v}</button>`).join('')}</div>`:'')+(dsb==='points'?dash():intakeDash())}
/* ---- Scholar profile intake (EPOCH / CYRM-R / CES). Visible only to the linked scholar's account. ---- */
const IPD=[['Engagement',[5,7,11,12],'Getting absorbed in what you do'],['Perseverance',[2,9,17,19],'Sticking with things until they are done'],['Optimism',[3,13,15,18],'Expecting good things ahead'],['Connectedness',[1,10,14,16],'Having people you can count on and share with'],['Happiness',[4,6,8,20],'Enjoying life and feeling cheerful']];
const CYP=[1,2,3,7,9,10,12,13,14,16],CYG=[4,5,6,8,11,15,17],rng=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
const iMean=(a,ix)=>{const v=ix.map(i=>a[i-1]).filter(x=>x!=null);return v.length?v.reduce((p,c)=>p+c,0)/v.length:null};
const iSum=(a,ix,mx)=>{const v=ix.map(i=>a[i-1]).filter(x=>x!=null),n=v.length,s=v.reduce((p,c)=>p+c,0);return{s,n,t:ix.length,max:n*mx,pct:n?Math.round(s/(n*mx)*100):null}};
function intakeScores(d){
 if(!d)return null;const e=d.epoch||[],c=d.cyrm||[],A=d.cesA||[],B=d.cesB||[];
 if(![...e,...c,...A,...B].some(x=>x!=null))return null;
 return{ep:IPD.map(([k,ix,ds])=>({k,ds,v:iMean(e,ix)})),pe:iSum(c,CYP,5),cg:iSum(c,CYG,5),ct:iSum(c,rng(1,17),5),at:iSum(A,rng(1,8),7),bh:iSum(B,rng(1,6),7)}}
const fmtD=iso=>{const t=/^\d{4}-\d{2}-\d{2}$/.test(iso||'')?new Date(iso+'T00:00:00Z'):null;return t?t.toLocaleDateString('en-PH',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'}):''};
function iRadar(ep){
 const cx=250,cy=180,R=104,LR=132,ang=i=>(-90+72*i)*Math.PI/180,P=n=>n.toFixed(1);
 const pt=(i,f,r=R)=>[cx+r*f*Math.cos(ang(i)),cy+r*f*Math.sin(ang(i))],fr=v=>v==null?0:Math.max(0,Math.min(1,(v-1)/4));
 const lab=i=>{const[x,y]=pt(i,1,LR),an=x<cx-6?'end':x>cx+6?'start':'middle',v=ep[i].v;return`<text class="rt" x="${P(x)}" y="${P(y)}" text-anchor="${an}">${ep[i].k}</text><text class="rv" x="${P(x)}" y="${P(y+17)}" text-anchor="${an}">${v==null?'—':v.toFixed(1)+' / 5.0'}</text>`};
 return`<svg class="ir" viewBox="0 0 500 366" role="img" aria-label="Radar chart of your five well-being areas, each scored from 1 to 5" style="width:100%;max-width:500px;display:block;margin:auto">
 ${[.25,.5,.75,1].map(f=>`<polygon class="rg" points="${ep.map((_,i)=>pt(i,f).map(P).join(',')).join(' ')}"/>`).join('')}
 ${ep.map((_,i)=>{const[x,y]=pt(i,1);return`<line class="rg" x1="${cx}" y1="${cy}" x2="${P(x)}" y2="${P(y)}"/>`}).join('')}
 ${[2,3,4,5].map(n=>`<text class="rv" x="${cx+5}" y="${P(cy-R*(n-1)/4+4)}">${n}</text>`).join('')}
 <polygon class="rp" points="${ep.map((d,i)=>pt(i,fr(d.v)).map(P).join(',')).join(' ')}"/>
 ${ep.map((d,i)=>{const[x,y]=pt(i,fr(d.v));return`<circle class="rd" cx="${P(x)}" cy="${P(y)}" r="4"><title>${d.k}: ${d.v==null?'not answered':d.v.toFixed(1)+' / 5.0'}</title></circle>`}).join('')}
 ${ep.map((_,i)=>lab(i)).join('')}</svg>`}
function pBar(label,note,v,cls){
 if(!v.n)return`<div style="margin:14px 0"><b>${label}</b><div class="mut">Not answered yet</div></div>`;
 return`<div style="margin:16px 0"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><b>${label}</b><span style="white-space:nowrap">${v.pct}% <span class="mut">· ${v.s} / ${v.max}</span></span></div>
 <div class="pb ${cls||''}" role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${v.pct}"><i style="width:${v.pct}%"></i></div>
 <div class="mut" style="margin-top:4px">${note}${v.n<v.t?` · ${v.t-v.n} item${v.t-v.n>1?'s':''} unanswered, score shown out of ${v.max}`:''}</div></div>`}
function profileV(){
 if(!SC.length)return empty();
 const pk='';
 const s=SC.find(x=>x.id===sel);
 if(!s)return pk+`<div class="card mut">Tick a scholar above to see their profile.</div>`;
 if(!(isS()?INLA:INL[s.id]))return pk+`<div class="card mut">Loading…</div>`;
 const d=IN[s.id],sc=intakeScores(d);
 if(!sc)return pk+`<div class="card" style="text-align:center"><h2 style="margin-top:0">Profile assessment pending</h2><p class="mut">${s.id}’s intake profile has not been entered yet. It will appear here once the school has recorded the answers.</p></div>`;
 const hero=`<div class="card hero"><div class="mut" style="color:#d1c4e9">${s.id}${nm(s)?' · '+esc(nm(s)):''} · Scholar profile</div><div style="font:800 28px/1.2 'Roboto Flex',Roboto,sans-serif;margin:6px 0">${isS()?'Strengths snapshot':'Your strengths snapshot'}</div><div>${d.type?esc(d.type)+' scholar · ':''}Answered ${fmtD(d.date)||'at intake'}</div></div>`;
 const intro=`<div class="card" style="margin-top:14px"><p style="margin:0">${isS()?'A picture of this scholar’s strengths and supports on the day they answered the intake questions. It is not a grade, so please share it supportively. Only staff and the linked account can see it.':'This is a picture of the strengths and supports in your life on the day you answered the intake questions. There are no right or wrong answers, and it is not a grade. Only you, your linked account and school staff can see this page.'}</p></div>`;
 const epc=`<h2>Well-being profile</h2><div class="card">${iRadar(sc.ep)}
  <div style="margin-top:12px">${sc.ep.map(x=>`<div class="row" style="justify-content:space-between;flex-wrap:nowrap;padding:8px 0;border-top:1px solid var(--line)"><span><b>${x.k}</b><div class="mut">${x.ds}</div></span><span style="font-variant-numeric:tabular-nums;white-space:nowrap">${x.v==null?'—':x.v.toFixed(1)+' / 5.0'}</span></div>`).join('')}</div>
  <p class="mut" style="margin-bottom:0">Each point is your average from 1 to 5 in that area. The five areas stay separate, so there is no single overall score.</p></div>`;
 const cy=`<h2>Resilience</h2><div class="card"><p class="mut" style="margin-top:0">Access to internal and relational support resources.</p>
  ${pBar('Personal resilience','Strengths and supports within you',sc.pe)}${pBar('Caregiver and relational resilience','Support from family, caregivers and people around you',sc.cg)}
  <div style="border-top:1px solid var(--line);margin-top:18px;padding-top:2px">${pBar('Total resilience','All 17 items together',sc.ct,'tot')}</div></div>`;
 const ce=`<h2>Civic engagement</h2><div class="card"><p class="mut" style="margin-top:0">Your beliefs about helping your community, next to the actions you take. Seeing them side by side can show where you may want to grow.</p>
  ${pBar('Civic beliefs (attitudes)','What you believe about your role in your community',sc.at)}${pBar('Civic actions (behaviors)','What you do to make a difference',sc.bh)}</div>`;
 return pk+`<div class="grid">${hero}</div>`+intro+epc+cy+ce+`<div class="row" style="margin-top:14px"><button class="btn o" onclick="window.print()">Print or save as PDF</button></div>`}
function cumCard(t){
 const rows=Object.keys(AREAS).map(k=>({k,v:k==='bonus'?Math.min(t.byAll[k]||0,120):(t.byAll[k]||0)}));
 const tot=rows.reduce((n,r)=>n+r.v,0);
 const bar=v=>`<div style="background:var(--s2);height:8px;border-radius:6px;overflow:hidden"><div style="height:100%;width:${tot?Math.max(0,Math.min(100,v/tot*100)):0}%;background:var(--p)"></div></div>`;
 return`<h2>Cumulative · all years</h2><div class="card">
 <div class="row" style="justify-content:space-between;align-items:flex-end">
  <div><div class="mut">Points earned (caps and ×0.75 applied)</div><div class="big" style="font-size:36px">${f1(t.cum)}</div></div>
  <div style="text-align:right"><div class="mut">Counted toward grant</div><div class="big" style="font-size:36px">${t.gt}</div></div>
  <div style="text-align:right">${isS()?`<span class="chip ${cc(t.c[1])}">${rate(t.c)}</span>${paceChip(t)}${t.held?' <span class="chip w">gate</span>':''}${t.bc>=120?' <span class="chip c2">bonus capped</span>':''}`:''}</div>
 </div>
 <div class="scroll" style="margin-top:12px"><table><thead><tr><th>Area</th><th class="num">Points</th><th style="width:45%">Share</th></tr></thead><tbody>
 ${rows.map(r=>`<tr><td>${AREAS[r.k]}</td><td class="num">${f1(r.v)}</td><td>${bar(r.v)}</td></tr>`).join('')}
 <tr><td><b>Total</b></td><td class="num"><b>${f1(t.cum)}</b></td><td></td></tr>
 </tbody></table></div>
 <p class="mut">Every year's weighted points are added here. Annual caps and the ×0.75 for Grades 7–8 are already applied; talent bonus is shown after the lifetime cap of 120.</p></div>`;
}
function calcTab(){
 if(!SC.length)return empty();
 const s=SC.find(x=>x.id===sel),t=s&&calc(s);
 const top='';
 const calcCard=`<div class="card"><h2 style="margin-top:0">Grant calculator</h2>${s?`<div class="mut">Starting from ${t.cum} points earned${t.held?' · gate holds counted total at 799':''}</div>`:`<div class="field"><label>Cumulative points</label><input type="number" min="0" value="${W.pts}" oninput="W.pts=+this.value||0;cres.innerHTML=resH()"></div><div class="field"><label>Entry grade</label><select onchange="W.g=+this.value;cres.innerHTML=resH()">${[7,8,9,10,11,12].map(g=>`<option ${g===W.g?'selected':''}>${g}</option>`).join('')}</select></div>`}
 <div class="field"><label>What if they earn more? <b id="addv">+${W.add}</b> points</label><input type="range" min="0" max="400" step="5" value="${W.add}" oninput="W.add=+this.value;addv.textContent='+'+this.value;cres.innerHTML=resH()" style="padding:0;accent-color:#b388ff"></div>
 <label class="row"><input type="checkbox" style="width:auto" ${W.p3?'checked':''} onchange="W.p3=this.checked;cres.innerHTML=resH()"> Phase 3 project completed</label><div id="cres">${resH()}</div></div>`;
 return top+`<div class="grid" style="margin-top:14px">${calcCard}</div>`;
}
function award(){
 if(!SC.length)return empty();
 const A=ACT[F.a],it=A[F.i]||A[0];
 if(!F.id||!SC.find(x=>x.id===F.id))F.id=SC[0].id;
 if(!F.date)F.date=today();
 return`<div class="grid">
 <div class="card"><h2 style="margin-top:0">Award points</h2>
 <div class="row"><div class="field"><label>Scholar</label><div><b>${esc(lab(SC.find(x=>x.id===F.id)||{id:F.id}))}</b><div class="mut">Parental awards go to every active sibling in the household.</div></div></div>
 <div class="field"><label>Area</label><select onchange="F.a=this.value;F.i=0;F.raw=ACT[F.a][0][1]==='tier'?100:ACT[F.a][0][1];draw()">${Object.entries(AREAS).map(([k,v])=>`<option value="${k}" ${k===F.a?'selected':''}>${v}</option>`).join('')}</select></div>
 <div class="field"><label>Activity</label><select onchange="F.i=+this.value;const v=ACT[F.a][F.i][1];F.raw=v==='tier'?100:v;draw()">${A.map((x,i)=>`<option value="${i}" ${i===F.i?'selected':''}>${x[0]}</option>`).join('')}</select></div></div>
 <div class="row">${it[1]==='tier'?`<div class="field"><label>Report card tier</label><select onchange="F.raw=+this.value;prev();liveUpdate()">${Object.entries(TIERS).map(([k,v])=>`<option value="${v}" ${v===F.raw?'selected':''}>${k} → ${v}</option>`).join('')}</select></div>`:`<div class="field"><label>Raw points</label><input type="number" min="0" value="${F.raw}" oninput="F.raw=+this.value;prev();liveUpdate()"></div>`}
 <div class="field"><label>Date</label><input type="date" value="${F.date}" onchange="F.date=this.value"></div>
 <div class="field"><label>Note</label><input id="nt" value="${esc(F.note)}" placeholder="e.g. test — check with adviser" oninput="F.note=this.value"></div></div>
 <div class="row"><div class="field"><label>Attester (not a relative) *</label><input id="at" value="${esc(F.att)}" placeholder="Name and role, e.g. Ms. Cruz, adviser" oninput="F.att=this.value"></div><div class="field"><label>Evidence *</label><input id="ev" value="${esc(F.ev)}" placeholder="e.g. signed log, certificate, report card" oninput="F.ev=this.value"></div></div>
 ${proofField()}<div class="prev" id="prev"></div><button class="btn" onclick="saveAward()">Award points</button></div>
 <div class="card" id="live">${liveV()}</div>
 </div>
 <h2>Recent logs · ${F.id} <span class="mut" style="font-size:13px">newest first · void any mistake</span></h2><div class="card scroll">${recentV()}</div>`;
}
function liveV(){
 const s=SC.find(x=>x.id===F.id);if(!s)return'<p class="mut">Pick a scholar to see live points.</p>';
 const t=calc(s),g=gIn(s,S.year),r=t.rows.find(x=>x.y===S.year),by=r?r.by:{};
 const it=ACT[F.a][F.i]||ACT[F.a][0],raw=Math.max(0,+F.raw||0),tg=targets();
 const nt=calc(s,tg.map(x=>({sid:x.id,y:S.year,area:F.a,raw,p3:it[2]==='p3'})));
 const bmax=a=>a==='academic'?REF.academic:(a==='bonus'?40:CAP[a]);
 const bars=Object.keys(AREAS).map(a=>{
  const cap=a==='bonus'?40:CAP[a],v=by[a]||0,pen=a===F.a?Math.min(raw,Math.max(0,cap-v)):0;
  const base=Math.min(100,v/bmax(a)*100),add=Math.min(100-base,pen/bmax(a)*100);
  return`<div style="margin:7px 0"><div class="row" style="justify-content:space-between;font-size:13px"><span>${AREAS[a]}</span><span class="mut">${v}/${cap}${pen?` · <b style="color:var(--p)">+${pen}</b>`:''}</span></div>
  <div style="position:relative;background:var(--s2);height:8px;border-radius:6px;overflow:hidden;margin-top:3px"><div style="position:absolute;left:0;top:0;bottom:0;width:${base}%;background:var(--p)"></div>${pen?`<div style="position:absolute;top:0;bottom:0;left:${base}%;width:${add}%;background:#b388ff66"></div>`:''}</div></div>`}).join('');
 return`<h2 style="margin-top:0">Live points · ${s.id}</h2>
 <div class="mut">${g>12?'Graduated':'Grade '+g+' (×'+wt(g)+')'} · ${yl(S.year)}</div>
 <div class="row" style="justify-content:space-between;align-items:flex-end;margin-top:8px">
  <div><div class="mut">Cumulative</div><div class="big" style="font-size:38px">${t.cum}</div></div>
  <div style="text-align:right"><div class="mut">Counted</div><div class="big" style="font-size:38px">${t.gt}</div></div>
 </div>
 <div class="row" style="margin-top:6px"><span class="chip ${cc(t.c[1])}">${rate(t.c)}</span>${t.held?'<span class="chip w">gate held</span>':t.gate&&!t.p3?'<span class="chip c1">Phase 3 pending</span>':t.p3?'<span class="chip c4">Phase 3 cleared</span>':'<span class="chip c1">gate N/A</span>'}</div>
 ${raw>0?`<div class="prev" style="margin:12px 0"><div class="mut">Award this now${tg.length>1?` · ${tg.length} siblings`:''}</div>
  <div>${t.cum} → <b>${nt.cum}</b> (+${f1(nt.cum-t.cum)}) · counted ${nt.gt} · <span class="chip ${cc(nt.c[1])}">${rate(nt.c)}</span>${t.held&&!nt.held?' <span class="chip c4">gate cleared</span>':''}${!t.held&&nt.held?' <span class="chip w">would be held</span>':''}</div></div>`:''}
 <div style="margin-top:12px">${bars}</div>
 <p class="mut" style="margin-bottom:0">Bars: ${yl(S.year)} points against each annual cap. The lighter part is the pending award.</p>`;
}
function liveUpdate(){const e=document.getElementById('live');if(e)e.innerHTML=liveV()}
function recentV(){
 const rows=S.logs.filter(l=>l.sid===F.id).slice().sort((a,b)=>(b.date||'')>(a.date||'')?1:-1).slice(0,15);
 if(!rows.length)return`<p class="mut">No logs for ${F.id} yet.</p>`;
 return`<table><thead><tr><th>Date</th><th>Year</th><th>Area</th><th>Activity</th><th>Note</th><th class="num">Raw</th><th></th></tr></thead><tbody>
 ${rows.map(l=>`<tr style="${l.v?'opacity:.45;text-decoration:line-through':''}"><td>${l.date}</td><td>${yl(l.y)}</td><td>${AREAS[l.area]}</td><td>${esc(l.act)}${l.hh?' <span class="chip">household</span>':''}${l.p3?' <span class="chip c3">P3</span>':''}${proofBtn(l)}</td><td>${esc(l.note)||'—'}${isS()&&l.att?`<div class="mut">Attested by ${esc(l.att)} · ${esc(l.ev)}</div>`:''}</td><td class="num">${l.raw}</td><td>${logBtns(l)}</td></tr>`).join('')}</tbody></table>`;
}
function targets(){const s=SC.find(x=>x.id===F.id);return!s?[]:F.a==='parental'?SC.filter(x=>x.hh===s.hh&&gIn(x,S.year)<=12):[s]}
function prev(){const e=document.getElementById('prev');if(!e)return;const a=F.a,cap=a==='bonus'?40:CAP[a];e.innerHTML=targets().map(s=>{const w=wt(gIn(s,S.year)),c=Math.min(F.raw,cap);return`<div><b>${s.id}</b> · raw ${F.raw} → capped ${c} → ×${w} → <b>${f1(c*w)}</b> weighted${F.raw>cap?' <span class="chip w">over annual cap</span>':''}</div>`}).join('')+(a==='parental'?'<div class="mut">One log per active sibling, each weighted to that sibling’s grade.</div>':'')+(a==='bonus'?'<div class="mut">Annual cap 40 and lifetime cap 120 apply to the total, not each entry.</div>':'')}
function saveAward(){
 const A=ACT[F.a],it=A[F.i]||A[0],raw=+F.raw;
 if(!(raw>=0)){toast('Enter points of 0 or more.');return}
 const tg=targets();if(!tg.length){toast('Pick a scholar first.');return}
 if(!(F.att||'').trim()||!(F.ev||'').trim()){toast('Add the attester and the evidence.');return}
 const link=(F.proof||'').trim();if(link&&!parseProof(link)){toast(BADLINK);return}
 const sub=SUBS.find(x=>x.id===F.sub&&x.sid===F.id);
 const arr=tg.map(s=>({sid:s.id,y:S.year,area:F.a,act:it[0],raw,date:F.date||today(),note:(F.note||'').trim(),att:F.att.trim(),ev:F.ev.trim(),hh:F.a==='parental',p3:it[2]==='p3',v:false,proof:link}));
 FB.addLogs(arr,sub&&sub.id).then(()=>{F.proof='';F.sub=null;F.note='';F.ev='';const n=document.getElementById('nt');if(n)n.value='';const e=document.getElementById('ev');if(e)e.value='';toast(arr.length>1?`Points awarded to ${arr.length} siblings`:'Points awarded')}).catch(fbErr)}
function toast(m){const t=document.createElement('div');t.className='toast';t.textContent=m;document.body.appendChild(t);setTimeout(()=>t.remove(),3200)}
function infoV(s){const i=INFO[s.id]||{};
 if(hide.checked)return`<h2>Scholar information</h2><div class="card mut">Hidden. Untick “Hide names” to view.</div>`;
 if(editing)return`<h2>Edit scholar</h2><div class="card"><div class="row">${FLD.map(([k,l])=>`<div class="field"><label>${l}</label><input id="e_${k}" value="${esc(i[k])}"></div>`).join('')}
 <div class="field"><label>Household ID</label><input id="e_hh" value="${esc(s.hh)}"></div><div class="field"><label>Entry grade (7–12)</label><input id="e_g0" type="number" min="7" max="12" value="${s.g0}"></div><div class="field"><label>Entry school year (start)</label><input id="e_y0" type="number" value="${s.y0}"></div></div>
 <div class="row"><button class="btn" onclick="saveEdit()">Save changes</button><button class="btn o" onclick="editing=false;draw()">Cancel</button></div></div>`;
 const ex=Object.entries(i.extra||{});
 return`<h2>Scholar information</h2><div class="card"><dl>${FLD.map(([k,l])=>`<dt>${l}</dt><dd>${esc(i[k])||'—'}</dd>`).join('')}<dt>Household</dt><dd>${s.hh}</dd><dt>Entry</dt><dd>Grade ${s.g0} · ${yl(s.y0)}</dd>${ex.map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
 <div class="row" style="margin-top:14px"><button class="btn o" onclick="editing=true;draw()">Edit information</button></div></div>`}
function saveEdit(){const info={};FLD.forEach(([k])=>info[k]=document.getElementById('e_'+k).value.trim());
 const g0=+e_g0.value,y0=+e_y0.value;if(!(g0>=7&&g0<=12)||!y0){toast('Entry grade must be 7 to 12 and the year a number like 2026.');return}
 FB.saveScholar(sel,{hh:e_hh.value.trim(),g0,y0},info).then(()=>{editing=false;toast('Saved')}).catch(fbErr)}
function nextId(){return'S'+String(Math.max(0,...SC.map(s=>+s.id.slice(1)))+1).padStart(3,'0')}
function nextHH(){return'H'+String(Math.max(0,...SC.map(s=>+s.hh.slice(1)||0))+1).padStart(2,'0')}
function newScholar(){const id=nextId();FB.saveScholar(id,{hh:nextHH(),g0:7,y0:S.year},{first:'',last:''}).then(()=>{sel=id;F.id=id;editing=true;tab='scholars';wtab='info';W.add=0;W.p3=false;toast('Fill in the details and save')}).catch(fbErr)}
function newV(){return`<div class="login"><div class="card"><h2 style="margin-top:0">Request access</h2><p class="mut">Signed in as ${esc(AUTHUSER?.email||'')}. Tell us which scholar this account is for. A teacher or admin will confirm and connect it.</p><div class="field"><label>Scholar ID (ask the school if you don't know it)</label><input id="clm" placeholder="e.g. S012" onkeydown="if(event.key==='Enter')sendReq()"></div><button class="btn" onclick="sendReq()">Send request</button></div></div>`}
function waitV(){return`<div class="login"><div class="card" style="text-align:center"><h2 style="margin-top:0">Waiting for approval</h2><p class="mut">Your request${UDOC&&UDOC.claim?' for '+esc(UDOC.claim):''} was sent. This page updates by itself once a teacher or admin approves it.</p></div></div>`}
function sendReq(){const c=clm.value.trim();if(!c)return toast('Enter the scholar ID');FB.sendRequest(c).catch(fbErr)}
function accessV(){const P=US.filter(u=>u.status==='pending'),A=US.filter(u=>u.status==='active');
 const row=(u,act)=>`<div class="card" style="margin-bottom:10px"><div class="row" style="justify-content:space-between"><b>${esc(u.email)}</b><span class="chip ${u.status==='active'?'c4':'w'}">${u.status}</span></div><div class="mut">${esc(u.name||'')}${u.claim?' · asked for: '+esc(u.claim):''}</div>${(u.scholarIds||[]).length?`<div style="margin-top:6px">Linked: ${u.scholarIds.map(i=>`<span class="chip c3">${esc(i)}</span>`).join(' ')}</div>`:''}<div class="row" style="margin-top:10px">${act}</div></div>`;
 return`<h2 style="margin-top:0">Waiting for approval (${P.length})</h2>`+(P.map(u=>row(u,`<button class="btn" onclick="matchUser('${u.id}')">Match &amp; approve</button><button class="btn o" onclick="rejectUser('${u.id}')">Reject</button>`)).join('')||'<div class="card mut">No requests.</div>')+`<h2>Active accounts (${A.length})</h2>`+(A.map(u=>row(u,`<button class="btn o" onclick="matchUser('${u.id}')">Change linked scholars</button><button class="btn o" onclick="rejectUser('${u.id}')">Remove access</button>`)).join('')||'<div class="card mut">None yet.</div>')}
function rejectUser(id){if(confirm('Remove this account\'s access?'))FB.removeUser(id).then(()=>toast('Removed')).catch(fbErr)}
function matchUser(id){const u=US.find(x=>x.id===id);if(!u)return;
 const sel2=new Set(u.scholarIds||[]),cl=norm(u.claim);SC.forEach(x=>{if(norm(x.id)===cl)sel2.add(x.id)});
 const d=document.createElement('dialog');d.style.cssText='background:var(--s1);color:var(--on);border:1px solid var(--line);border-radius:16px;max-width:460px;width:94%';
 d.innerHTML=`<h2 style="margin-top:0">Match ${esc(u.email)}</h2><p class="mut">Asked for: ${esc(u.claim||'—')}. Tick every scholar this account may see (tick siblings too).</p><div class="field"><label>Search</label><input id="mq" placeholder="ID${isA()?' or name':''}"></div><div id="ml" style="max-height:240px;overflow:auto"></div><div class="row" style="margin-top:12px"><button class="btn" id="mS">Approve</button><button class="btn o" id="mC">Cancel</button></div>`;
 document.body.appendChild(d);d.showModal();
 const paint=()=>{const q2=norm(d.querySelector('#mq').value),L=SC.filter(x=>!q2||norm(lab(x)+' '+x.hh).includes(q2)).slice(0,60);
  d.querySelector('#ml').innerHTML=L.map(x=>`<label class="row" style="color:var(--on);font-size:15px;padding:6px 0;flex-wrap:nowrap"><input type="checkbox" style="width:24px;min-height:24px;flex:none" data-id="${x.id}" ${sel2.has(x.id)?'checked':''}> ${esc(lab(x))} · HH ${esc(x.hh)}</label>`).join('')||'<p class="mut">No matches.</p>';
  d.querySelectorAll('#ml input').forEach(i=>i.onchange=()=>i.checked?sel2.add(i.dataset.id):sel2.delete(i.dataset.id))};paint();
 d.querySelector('#mq').oninput=paint;const done=()=>{d.close();d.remove()};d.querySelector('#mC').onclick=done;
 d.querySelector('#mS').onclick=()=>{if(!sel2.size)return toast('Pick at least one scholar');FB.approveUser(id,[...sel2]).then(()=>{toast('Approved');done()}).catch(fbErr)}}
function cardify(){main.querySelectorAll('table').forEach(t=>{const h=[...t.querySelectorAll('thead th')].map(x=>x.textContent);if(!h.length)return;t.classList.add('rc');t.querySelectorAll('tbody tr').forEach(r=>[...r.children].forEach((c,i)=>{if(h[i])c.dataset.l=h[i]}))})}
function logBtns(l){return l.v?'<span class="chip c1">voided</span> <button class="btn o" onclick="restoreLog(\''+l.id+'\')">Restore</button>':'<button class="btn o" onclick="editLog(\''+l.id+'\')">Edit</button> <button class="btn o" onclick="voidLog(\''+l.id+'\')">Void</button>'}
function restoreLog(id){if(confirm('Restore this log so it counts again?'))FB.restoreLog(id).then(()=>toast('Log restored')).catch(fbErr)}
function editLog(id){const l=S.logs.find(x=>x.id===id);if(!l||!isS())return;
 const d=document.createElement('dialog');d.style.cssText='background:var(--s1);color:var(--on);border:1px solid var(--line);border-radius:16px;max-width:420px;width:92%';
 d.innerHTML=`<h2 style="margin-top:0">Edit log</h2><div class="field"><label>Points (raw)</label><input id="eR" type="number" value="${l.raw}"></div><div class="field"><label>Date</label><input id="eD" type="date" value="${esc(l.date)}"></div><div class="field"><label>Note</label><input id="eN" value="${esc(l.note)}"></div><div class="field"><label>Attester</label><input id="eA" value="${esc(l.att)}"></div><div class="field"><label>Evidence</label><input id="eE" value="${esc(l.ev)}"></div><div class="field"><label>Proof link (Drive or Docs)</label><input id="eP" value="${esc(l.proof)}"></div><div class="row" style="margin-top:12px"><button class="btn" id="eS">Save</button><button class="btn o" id="eC">Cancel</button></div>`;
 document.body.appendChild(d);d.showModal();const done=()=>{d.close();d.remove()};
 d.querySelector('#eC').onclick=done;
 d.querySelector('#eS').onclick=()=>{const raw=+d.querySelector('#eR').value;if(!(raw>=0))return toast('Enter the points');
  const proof=d.querySelector('#eP').value.trim();if(proof&&!parseProof(proof))return toast(BADLINK);
  FB.editLog(id,{proof,raw,date:d.querySelector('#eD').value,note:d.querySelector('#eN').value.trim(),att:d.querySelector('#eA').value.trim(),ev:d.querySelector('#eE').value.trim()},{proof:l.proof||'',raw:l.raw,date:l.date||'',note:l.note||'',att:l.att||'',ev:l.ev||''}).then(()=>{toast('Log updated');done()}).catch(fbErr)}}
function paceChip(t){const s=SC.find(x=>x.id===sel);if(!s)return'';const ys=S.yearStart;if(!ys||today()<ys)return' <span class="chip c1">Not started</span>';
 const g=gIn(s,S.year),n=Math.max(1,13-s.g0),el=Math.min(1,Math.max(0,(Date.now()-new Date(ys))/315576e5)),exp=(S.paceGoal||800)*((g-s.g0)+el)/n,r=t.cum/exp;
 return r>=.95?' <span class="chip c4">On pace</span>':r>=.75?' <span class="chip c2">Close</span>':' <span class="chip w">Behind</span>'}
function savePrg(){FB.setConfig({yearStart:yst.value,paceGoal:+pgl.value||800,slidesUrl:sll.value.trim()}).then(()=>toast('Saved')).catch(fbErr)}
const slideEmbed=u=>{const m=String(u||'').match(/presentation\/d\/(e\/)?([\w-]+)/);return m?`https://docs.google.com/presentation/d/${m[1]||''}${m[2]}/embed?start=false&loop=false`:''};
function programV(){const u=slideEmbed(S.slidesUrl);return`<div class="card"><h2 style="margin-top:0">About the program</h2>${u?`<div style="position:relative;padding-top:56.25%;border-radius:12px;overflow:hidden"><iframe src="${esc(u)}" style="position:absolute;inset:0;width:100%;height:100%;border:0" allowfullscreen title="Program presentation"></iframe></div><p><a href="${esc(S.slidesUrl)}" target="_blank" rel="noopener" style="color:var(--p)">Open in Google Slides</a></p>`:`<p class="mut">${isA()?'Add a Google Slides link under Data & years.':'The presentation has not been added yet.'}</p>`}</div>`}
function voidLog(id){const l=S.logs.find(x=>x.id===id);
 const d=l?`${l.date||''} · ${AREAS[l.area]} · ${l.act}${l.note?' · “'+l.note+'”':''} · ${l.raw} pts`:'this log';
 if(confirm(`Void ${d}?\nIt stays on record but stops counting.`))FB.voidLog(id).then(()=>toast('Log voided')).catch(fbErr)}
function setCards(){return{prog:`<div class="card"><h2 style="margin-top:0">Program settings</h2><div class="field"><label>Program year starts</label><input id="yst" type="date" value="${esc(S.yearStart||'')}"></div><div class="field"><label>Pace goal (points by graduation)</label><input id="pgl" type="number" value="${S.paceGoal||800}"></div><div class="field"><label>Google Slides link (Program tab)</label><input id="sll" value="${esc(S.slidesUrl||'')}" placeholder="https://docs.google.com/presentation/d/..."></div><button class="btn" onclick="savePrg()">Save</button></div>`,imp:`<div class="card"><h2 style="margin-top:0">Import scholars from Excel</h2><p class="mut">Reads the columns by name, so extra or reordered columns are fine. Scholars already in the database are matched by Scholar ID, or by name, and updated. New names are added.</p>
 <div class="field"><label>School year of this file</label><select id="iy">${S.years.map(y=>`<option value="${y}" ${y===S.year?'selected':''}>${yl(y)}</option>`).join('')}</select></div>
 <div class="field"><label>Excel file (.xlsx)</label><input type="file" accept=".xlsx,.xls" onchange="readXlsx(this.files[0])"></div></div>
 `,exp:`<div class="card"><h2 style="margin-top:0">Export to Excel</h2><p class="mut">One file with three sheets: Scholars (all saved information), Points and Logs. The Scholars sheet can be imported again.</p><button class="btn" onclick="exportXlsx()">Download Excel</button></div>
 `,intake:`<div class="card"><h2 style="margin-top:0">Import scholar profile intake</h2><p class="mut">Reads the Jamovi template (Sheet1) by column name. Saves each scholar’s answers privately: only staff and the account linked to that scholar can read them. Open a scholar’s Profile tab to view them.</p><div class="field"><label>Intake file (.xlsx)</label><input type="file" accept=".xlsx,.xls" onchange="readIntake(this.files[0]);this.value=''"></div></div>
 `,year:`<div class="card"><h2 style="margin-top:0">School years</h2><p>Active: <b>${yl(S.year)}</b>. Scholars advance one grade each year; grades above 12 graduate and keep their points.</p><div class="field"><label>Switch year</label><select onchange="FB.setConfig({years:S.years,year:+this.value}).catch(fbErr)">${S.years.map(y=>`<option value="${y}" ${y===S.year?'selected':''}>${yl(y)}</option>`).join('')}</select></div><button class="btn" onclick="newYear()">Start ${yl(Math.max(...S.years)+1)}</button></div>`}}
function readIntake(f){if(!f)return;if(!window.XLSX){toast('The Excel library did not load. Check your connection and reload.');return}
 f.arrayBuffer().then(b=>{const wb=XLSX.read(b);let rows=null,H=null,hi=-1;
  for(const n of wb.SheetNames){const r=XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,defval:null,raw:true}),i=r.findIndex(x=>x.some(c=>norm(c)==='scholarid'));if(i>=0){rows=r;hi=i;break}}
  if(!rows){toast('No sheet with a Scholar_ID column was found.');return}
  H=rows[hi].map(norm);const col=n=>H.indexOf(norm(n)),names=[...rng(1,20).map(i=>'Epoch_'+i),...rng(1,17).map(i=>'CYRM_'+i),...rng(1,8).map(i=>'CES_A'+i),...rng(9,14).map(i=>'CES_B'+i)],miss=names.filter(n=>col(n)<0);
  if(miss.length){toast('Missing columns: '+miss.slice(0,4).join(', ')+(miss.length>4?'…':''));return}
  const items=[];let pend=0,part=0,bad=0,unk=0;
  const get=(r,n,mx)=>{const v=r[col(n)];if(v==null||String(v).trim()==='')return null;const x=Number(v);if(!Number.isInteger(x)||x<1||x>mx){bad++;return null}return x};
  const dt=v=>{if(typeof v==='number'){const p=XLSX.SSF.parse_date_code(v);return p?`${p.y}-${String(p.m).padStart(2,'0')}-${String(p.d).padStart(2,'0')}`:''}
   const m=String(v||'').match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);return m?`${m[3].length===2?'20'+m[3]:m[3]}-${m[1].padStart(2,'0')}-${m[2].padStart(2,'0')}`:''};
  const txt=(r,n)=>{const i=col(n);return i<0||r[i]==null?'':String(r[i]).trim()},num=(r,n)=>{const i=col(n),x=i<0?NaN:Number(r[i]);return Number.isFinite(x)?x:null};
  for(const r of rows.slice(hi+1)){const id=String(r[col('Scholar_ID')]||'').trim().toUpperCase();if(!/^S\d+$/.test(id))continue;
   const epoch=rng(1,20).map(i=>get(r,'Epoch_'+i,5)),cyrm=rng(1,17).map(i=>get(r,'CYRM_'+i,5)),cesA=rng(1,8).map(i=>get(r,'CES_A'+i,7)),cesB=rng(9,14).map(i=>get(r,'CES_B'+i,7)),n=[...epoch,...cyrm,...cesA,...cesB].filter(x=>x!=null).length;
   if(!n){pend++;continue}if(n<51)part++;if(!SC.find(s=>s.id===id))unk++;
   items.push({id,data:{grade:num(r,'Grade'),age:num(r,'Age'),sex:txt(r,'Sex'),type:txt(r,'Scholar_Type'),date:dt(r[col('Date')]),epoch,cyrm,cesA,cesB,importedAt:Date.now()}})}
  if(!items.length){toast('No completed profiles found in that file.');return}
  const msg=`Save ${items.length} scholar profiles?\n\n• ${pend} scholars have no answers yet and are skipped.\n• ${part} have unanswered items (scored on the items answered).`+(bad?`\n• ${bad} answers outside the allowed range were left blank.`:'')+(unk?`\n• ${unk} IDs are not in the scholars list.`:'')+`\n\nThis replaces any profile already saved for those IDs.`;
  if(!confirm(msg))return;
  FB.saveIntake(items).then(()=>toast(items.length+' profiles saved')).catch(fbErr)}).catch(e=>toast('Could not read that file: '+e.message))}
function newYear(){const y=Math.max(...S.years)+1;if(confirm(`Start ${yl(y)}? Every scholar advances one grade. All logs stay on record.`))FB.setConfig({years:[...S.years,y],year:y}).then(()=>toast(yl(y)+' started')).catch(fbErr)}
function readXlsx(f){if(!f)return;if(!window.XLSX){toast('The Excel library did not load. Check your connection and reload.');return}
 const yr0=+iy.value;f.arrayBuffer().then(b=>{const wb=XLSX.read(b);let rows=null;
  for(const n of wb.SheetNames){const r=XLSX.utils.sheet_to_json(wb.Sheets[n],{defval:'',raw:false});if(r.length&&Object.keys(r[0]).some(h=>norm(h)==='lastname')){rows=r;break}}
  if(!rows){toast('No sheet with “Last Name” and “First Name” columns was found.');return}
  PEND=plan(rows,yr0);draw()}).catch(e=>toast('Could not read that file: '+e.message))}
function plan(rows,y){const byName={},fam={};let nid=Math.max(0,...SC.map(s=>+s.id.slice(1))),nh=Math.max(0,...SC.map(s=>+s.hh.slice(1)||0));
 SC.forEach(s=>{const i=INFO[s.id]||{};byName[norm(i.last)+norm(i.first)+norm(i.middle)]=s.id;fam[norm(i.last)+'|'+norm(i.barangay)]=s.hh});
 const items=[];let mis=0;
 for(const row of rows){const rec={},extra={};
  for(const[h,v]of Object.entries(row)){const val=String(v??'').trim();if(!val)continue;const k=HMAP[norm(h)];if(k)rec[k]=val;else if(norm(h)!=='no'&&norm(h)!=='')extra[h]=val}
  if(!rec.last&&!rec.first)continue;
  const nk=norm(rec.last)+norm(rec.first)+norm(rec.middle),fk=norm(rec.last)+'|'+norm(rec.barangay);
  const id=rec.id||byName[nk]||'S'+String(++nid).padStart(3,'0'),old=SC.find(s=>s.id===id);
  const hh=rec.hh||(old&&old.hh)||fam[fk]||'H'+String(++nh).padStart(2,'0');fam[fk]=fam[fk]||hh;byName[nk]=id;
  const gn=parseInt(String(rec.grade||'').replace(/\D/g,''))||null,info={};
  FLD.forEach(([k])=>{if(rec[k])info[k]=rec[k]});if(rec.parentSkills)info.parentSkills=rec.parentSkills;if(Object.keys(extra).length)info.extra=extra;
  const pub=old?{}:{hh,g0:+rec.g0||gn||7,y0:+rec.y0||y};if(old&&rec.hh)pub.hh=rec.hh;if(old&&rec.g0)pub.g0=+rec.g0;if(old&&rec.y0)pub.y0=+rec.y0;
  let changed=!old;if(old){const oi=INFO[id]||{};changed=Object.entries(info).some(([k,v])=>k==='extra'?JSON.stringify(v)!==JSON.stringify(oi.extra||{}):oi[k]!==v)||Object.keys(pub).length>0;if(gn&&gIn(old,y)!==gn)mis++}
  items.push({id,pub,info,isNew:!old,changed,name:`${rec.first||''} ${rec.last||''}`.trim(),grade:gn,hh})}
 return{items,mis,year:y}}
function pendV(){if(!PEND)return'';const n=PEND.items.filter(x=>x.isNew).length,u=PEND.items.filter(x=>!x.isNew&&x.changed).length,same=PEND.items.length-n-u;
 return`<h2>Review import</h2><div class="card"><p><b>${PEND.items.length}</b> scholars found: <span class="chip c4">${n} new</span> <span class="chip c3">${u} updated</span> <span class="chip c1">${same} unchanged</span>${PEND.mis?` <span class="chip w">${PEND.mis} grade${PEND.mis>1?'s':''} differ from the database</span>`:''}</p>
 ${PEND.mis?'<p class="mut">Grades in the database move forward with each school year, so the file’s grade is not used to change existing scholars. Fix any grade by editing the scholar.</p>':''}
 <div class="scroll"><table><thead><tr><th>ID</th><th>Name</th><th>Grade</th><th>Household</th><th>Status</th></tr></thead><tbody>${PEND.items.slice(0,60).map(x=>`<tr><td>${x.id}</td><td>${esc(x.name)}</td><td>${x.grade||'—'}</td><td>${x.hh}</td><td>${x.isNew?'New':x.changed?'Updated':'Unchanged'}</td></tr>`).join('')}</tbody></table></div>
 <div class="row" style="margin-top:14px"><button class="btn" onclick="commitImport()">Save to database</button><button class="btn o" onclick="PEND=null;draw()">Cancel</button></div></div>`}
function commitImport(){const n=PEND.items.length;FB.saveScholars(PEND.items.filter(x=>x.changed)).then(()=>{PEND=null;toast(n+' scholars saved to the database');draw()}).catch(fbErr)}
function exportXlsx(){if(!window.XLSX){toast('The Excel library did not load. Reload and try again.');return}
 const sc=SC.map(s=>{const i=INFO[s.id]||{},o={'Scholar ID':s.id,'Household ID':s.hh,'Entry Year':s.y0,'Entry Grade':s.g0,'Grade Level':gIn(s,S.year)>12?'Graduated':'Grade '+gIn(s,S.year),'Barangay':i.barangay||'','Last Name':i.last||'','First Name':i.first||'','Middle Name':i.middle||'','Address':i.address||'','Gender':i.gender||'','Citizenship':i.citizenship||'','Religion':i.religion||'',"Father's Name":i.fatherName||'',"Father's Occupation":i.fatherJob||'',"Mother's Name":i.motherName||'',"Mother's Occupation":i.motherJob||'','E-mail Address':i.email||'','Contact Number':i.contact||'','Parent Skills':i.parentSkills||''};return Object.assign(o,i.extra||{})});
 const pts=SC.map(s=>{const t=calc(s),i=INFO[s.id]||{},o={'Scholar ID':s.id,Name:`${i.first||''} ${i.last||''}`.trim(),Grade:gIn(s,S.year),'Cumulative points':t.cum,'Counted total':t.gt,'Grant %':t.c[1]*100,'Grant (PHP)':t.c[2],'Project gate':t.held?'Held':t.p3?'Cleared':t.gate?'Pending':'N/A'};t.rows.forEach(r=>o[yl(r.y)]=f1(r.base+r.bonus));return o});
 const lg=S.logs.map(l=>({'Scholar ID':l.sid,Year:yl(l.y),Date:l.date,Area:AREAS[l.area],Activity:l.act,'Raw points':l.raw,Household:l.hh?'yes':'',Note:l.note||'',Voided:l.v?'yes':'',Proof:l.proof||''}));
 const wb=XLSX.utils.book_new();[['Scholars',sc],['Points',pts],['Logs',lg]].forEach(([n,d])=>XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(d),n));
 XLSX.writeFile(wb,`sweat-equity_${new Date().toISOString().slice(0,10)}.xlsx`)}
draw();
