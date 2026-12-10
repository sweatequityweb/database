// Proof links: submit, review and preview Google Drive / Docs files.
let SUBS=[],VSUB={},SF={area:'community',title:'',proof:'',note:''};
const BADLINK='Paste a link to one Google Drive file, Doc, Sheet or Slides (not a folder).';
// Only Google hosts pass, so a stored link can never run script or frame another site.
function parseProof(url){
 let u;try{u=new URL(String(url||'').trim())}catch(e){return null}
 if(u.protocol!=='https:'||!['drive.google.com','docs.google.com'].includes(u.hostname))return null;
 const m=u.pathname.match(/\/(file|document|spreadsheets|presentation)\/(?:u\/\d+\/)?d\/([\w-]{20,})/);
 const id=m?m[2]:['/open','/uc'].includes(u.pathname)&&/^[\w-]{20,}$/.test(u.searchParams.get('id')||'')?u.searchParams.get('id'):null;
 if(!id)return null;
 const t=m?m[1]:'file',rk=u.searchParams.get('resourcekey'),k=rk?'resourcekey='+encodeURIComponent(rk):'';
 const base=t==='file'?`https://drive.google.com/file/d/${id}`:`https://docs.google.com/${t}/d/${id}`;
 return{type:{file:'File',document:'Document',spreadsheets:'Spreadsheet',presentation:'Slides'}[t],
  embed:`${base}/${t==='presentation'?'embed':'preview'}${k?'?'+k:''}`,
  open:`${base}/view${k?'?'+k:''}`,
  thumb:`https://drive.google.com/thumbnail?id=${id}&sz=w400${k?'&'+k:''}`}}
const pending=()=>SUBS.filter(x=>x.status==='pending');
const findItem=id=>S.logs.find(x=>x.id===id)||SUBS.find(x=>x.id===id);
const proofBtn=l=>parseProof(l.proof)?` <button class="chip c3" onclick="openProof('${l.id}')">View proof</button>`:'';
function openProof(id){
 const x=findItem(id),p=x&&parseProof(x.proof);if(!p)return;
 const d=document.createElement('dialog');d.className='pv';
 d.innerHTML=`<header><div><b>${esc(x.act||x.title)}</b><div class="mut">${esc(x.sid)} · ${AREAS[x.area]||''} · ${p.type}${x.raw!=null?' · '+x.raw+' raw points':''}</div></div><button class="btn o">Close</button></header>
 <iframe src="${esc(p.embed)}" title="Proof preview" allow="autoplay"></iframe>
 <footer>${x.note?esc(x.note)+'<br>':''}${isS()&&x.att?'Attested by '+esc(x.att)+'<br>':''}Blank or asking for access? The file must be shared as “Anyone with the link can view”. <a href="${esc(p.open)}" target="_blank" rel="noopener">Open in Google</a></footer>`;
 document.body.appendChild(d);d.querySelector('button').onclick=()=>d.close();d.onclose=()=>d.remove();d.showModal()}
function proofCard(x){const p=parseProof(x.proof);if(!p)return'';
 const st=x.v?'Voided':x.status?x.status[0].toUpperCase()+x.status.slice(1):'Counted';
 return`<button class="pf" onclick="openProof('${x.id}')"><span class="th">${p.type}<img src="${esc(p.thumb)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()"></span><span><b>${esc(x.act||x.title)}</b><span class="mut" style="display:block">${AREAS[x.area]} · ${esc(x.date||new Date(x.at).toLocaleDateString('en-PH'))}</span><span class="chip ${st==='Counted'?'c4':st==='Pending'?'w':'c1'}">${st}</span></span></button>`}
function proofsV(){
 const logs=S.logs.filter(l=>l.sid===sel&&parseProof(l.proof));
 const subs=SUBS.filter(s=>s.sid===sel&&s.status!=='approved');
 const form=isS()?'':`<div class="card"><h2 style="margin-top:0">Send a proof</h2><p class="mut">Upload the file to your Google Drive, tap Share, choose “Anyone with the link”, then paste the link here. Anyone who has that link can open the file, so share it only with the school.</p>
 <div class="row"><div class="field"><label>Area</label><select onchange="SF.area=this.value">${Object.entries(AREAS).map(([k,v])=>`<option value="${k}" ${k===SF.area?'selected':''}>${v}</option>`).join('')}</select></div>
 ${[['title','What did you do?'],['proof','Drive or Docs link'],['note','Note (optional)']].map(([k,l])=>`<div class="field"><label>${l}</label><input value="${esc(SF[k])}" oninput="SF.${k}=this.value"></div>`).join('')}</div>
 <button class="btn" onclick="sendProof()">Send for review</button></div>`;
 const rej=subs.filter(s=>s.status==='rejected').map(s=>`<p class="mut">“${esc(s.title)}” was not accepted: ${esc(s.reason)}</p>`).join('');
 return form+`<h2>Proofs</h2>${rej}<div class="pg">${subs.concat(logs).map(proofCard).join('')}</div>${subs.length+logs.length?'':'<div class="card mut">No proofs yet.</div>'}`}
function sendProof(){
 const title=SF.title.trim(),proof=SF.proof.trim();
 if(!title)return toast('Say what you did.');if(!parseProof(proof))return toast(BADLINK);
 FB.submit({sid:sel,area:SF.area,title,proof,note:SF.note.trim()}).then(()=>{SF={area:SF.area,title:'',proof:'',note:''};toast('Sent for review');draw()}).catch(fbErr)}
function reviewV(){
 const L=pending().sort((a,b)=>a.at-b.at);
 return`<h2 style="margin-top:0">Waiting for review (${L.length})</h2>${L.length?'':'<div class="card mut">Nothing to review.</div>'}<div class="pg">${L.map(x=>`<div>${proofCard(x)}<div class="mut">${esc(x.sid)}${x.note?' · '+esc(x.note):''}</div><div class="row" style="margin-top:6px"><button class="btn" onclick="useProof('${x.id}')">Award points</button><button class="btn o" onclick="declineProof('${x.id}')">Reject</button></div></div>`).join('')}</div>`}
function useProof(id){const x=SUBS.find(s=>s.id===id);if(!x||!SC.find(s=>s.id===x.sid))return toast('That scholar is not in the list.');
 Object.assign(F,{a:x.area,i:0,raw:ACT[x.area][0][1]==='tier'?100:ACT[x.area][0][1],proof:x.proof,note:x.title,ev:'Linked file',sub:id});
 tab='scholars';wtab='award';pick(x.sid)}
function declineProof(id){const r=prompt('Why is it not accepted? The family will see this.');if(r&&r.trim())FB.rejectSub(id,r.trim()).catch(fbErr)}
function proofField(){return`<div class="field"><label>Proof link (Drive or Docs, optional)</label><input value="${esc(F.proof)}" oninput="F.proof=this.value">${F.sub&&SUBS.some(s=>s.id===F.sub&&s.sid===F.id)?`<div class="row">Approving a submitted proof ${proofBtn(SUBS.find(s=>s.id===F.sub))}</div>`:''}</div>`}
