// Scholar and parent view: a portrait, app-like screen. Staff screens are unchanged.
let GT='home';
const ICO={academic:'M12 6L3 4v14l9 2 9-2V4l-9 2v14',community:'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2 20c0-8 12-8 12 0M17 11a2.5 2.5 0 1 0 0-5M16 14c4 0 6 2 6 6',
leadership:'M5 21V4h13l-3 4.500 3 4.500H5',skills:'M4 20l9-9M13 11l-2-2 5-6 5 5-6 5Z',bonus:'M12 3l2.7 5.7 6.3.8-4.600 4.300 1.200 6.200-5.600-3.100L6.400 20l1.200-6.200L3 9.500l6.300-.8Z',parental:'M3 11l9-7 9 7M6 10v10h12V10M10 20v-6h4v6',
home:'M3 11l9-7 9 7M6 10v10h12V10',add:'M12 5v14M5 12h14',redeem:'M4 11h16v9H4ZM3 7h18v4H3ZM12 7v13M12 7C7 7 6 3 9 3s3 4 3 4 0-4 3-4 2 4-3 4',history:'M12 7v5l4 2M12 3a9 9 0 1 0 .1 0',profile:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21c0-8 16-8 16 0',program:'M5 3h14v18H5ZM8 8h8M8 12h8M8 16h5'};
const ico=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICO[k]}"/></svg>`;
const coin='<span class="coin" aria-hidden="true">★</span>';
const go=t=>{GT=t;draw();scrollTo(0,0)};

function gHome(s){
 const w=wallet(s),r=calc(s).rows.find(x=>x.y===S.year),by=r?r.by:{};
 return`<div class="purse">${coin}<div class="amt">${w.left}</div><div>Activity Credits</div><small>Use by April 30</small>
 ${w.paused?'<p class="chip w">Redeeming is paused during Academic Support</p>':''}
 <div class="row"><button class="btn" onclick="go('add')">Add activity</button><button class="btn o" onclick="go('redeem')">Redeem</button></div></div>
 <h2>Points this year</h2><div class="tiles">${Object.entries(AREAS).map(([k,v])=>{const cap=k==='bonus'?30:CAP[k],p=Math.min(by[k]||0,cap);
 return`<button class="tile a-${k}" onclick="SA={area:'${k}',i:null};go('add')">${ico(k)}<b>${p}</b><span>${v}</span><small>${p>=cap?'Yearly maximum reached':`up to ${cap}`}</small></button>`}).join('')}</div>`}

function gAdd(s){
 if(SA.i!=null&&blocked(s,ACT[SA.area][SA.i],S.year))SA.i=null;
 const a=ACT[SA.area][SA.i];
 return`<h2>1 · Pick a category</h2><div class="strip">${Object.entries(AREAS).map(([k,v])=>`<button class="round a-${k} ${k===SA.area?'on':''}" onclick="SA={area:'${k}',i:null};draw()">${ico(k)}<span>${v}</span></button>`).join('')}</div>
 <h2>2 · Pick what you did</h2><div class="list">${ACT[SA.area].map((x,i)=>{const why=blocked(s,x,S.year);return`<button class="item ${i===SA.i?'on':''}" ${why?'disabled':''} onclick="SA.i=${i};draw()"><span>${x.n}${why?`<small>${why}</small>`:''}</span><b>+${x.p}</b></button>`}).join('')}</div>
 <h2>3 · Show your proof</h2><div class="card"><div class="field"><label>Google Drive or Docs link, shared as “Anyone with the link”</label><input value="${esc(SF.proof)}" oninput="SF.proof=this.value" placeholder="Paste link"></div>
 <div class="field"><label>Note (optional)</label><input value="${esc(SF.note)}" oninput="SF.note=this.value"></div><button class="btn wide" onclick="sendProof()">${a?`Send for review · +${a.p}`:'Send for review'}</button></div>`}

function gRedeem(s){
 const w=wallet(s);
 return`<h2>Redeem your credits</h2><p class="mut">Tap an item, then show this screen at the school office.</p>
 <div class="tiles">${USES.map((u,i)=>`<button class="tile ${RD.item===u?'on':''}" onclick="RD.item=USES[${i}];draw()">${ico('redeem')}<span>${u}</span></button>`).join('')}</div>
 <div class="ticket"><small>${s.id} would like to redeem for</small><b>${RD.item}</b><div>${coin} ${w.paused?'Paused':w.left+' available'}</div></div>
 ${w.spent.length?`<h2>Redeemed</h2><div class="list">${w.spent.map(l=>`<div class="item"><span>${esc(l.act)}<small>${l.date}</small></span><b>−${l.raw}</b></div>`).join('')}</div>`:''}`}

function gHistory(s){
 const logs=S.logs.filter(l=>l.sid===s.id&&l.y===S.year&&!l.v&&l.area!=='redeem').sort((a,b)=>(b.date||'')>(a.date||'')?1:-1),subs=SUBS.filter(x=>x.sid===s.id&&x.status!=='approved');
 return`${subs.length?`<h2>Sent for review</h2>${subs.filter(x=>x.status==='rejected').map(x=>`<p class="mut">“${esc(x.title)}” was not accepted: ${esc(x.reason)}</p>`).join('')}<div class="pg">${subs.map(proofCard).join('')}</div>`:''}
 <h2>Recorded activities</h2><div class="list">${logs.map(l=>`<div class="item"><span>${esc(l.act)}<small>${AREAS[l.area]} · ${l.date}</small>${proofBtn(l)}</span><b>+${l.raw}</b></div>`).join('')||'<div class="card mut">Nothing recorded yet this year.</div>'}</div>`}

function gameV(){
 const s=SC.find(x=>x.id===sel);
 const body=tab==='program'?programV():{home:gHome,add:gAdd,redeem:gRedeem,history:gHistory,profile:profileV}[GT](s);
 const cur=tab==='program'?'program':GT;
 return`<div class="app"><div class="top"><span class="who">${ico('profile')}<span><b>${s.id}</b><small>Grade ${Math.min(12,gIn(s,S.year))}</small></span></span><button class="bal" onclick="tab='scholars';go('redeem')">${coin}<b>${wallet(s).left}</b></button></div>
 ${SC.length>1?`<div class="tags">${SC.map(x=>tag(x.id===sel,x.id,`SA.i=null;pick('${x.id}')`)).join('')}</div>`:''}${body}
 <div class="dock">${[['home','Home'],['history','History'],['add','Add'],['redeem','Redeem'],['profile','Profile'],['program','About']].map(([k,v])=>`<button class="${k===cur?'on':''} d-${k}" onclick="${k==='program'?"tab='program';draw()":`tab='scholars';go('${k}')`}">${ico(k)}<span>${v}</span></button>`).join('')}</div></div>`}

const staffDraw=draw;
draw=function(){
 if(ME==='viewer'&&SC.length&&!SC.some(x=>x.id===sel))sel=SC[0].id;
 staffDraw();
 const on=ME==='viewer'&&SC.length>0;document.body.classList.toggle('game',on);
 if(on){nav.innerHTML='';main.innerHTML=gameV()}};
