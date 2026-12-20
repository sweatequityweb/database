// Pond: four koi for the four talents, lily pads with their emblems, paper boats
// for scholars' journeys. The pointer dips the water; clicks and tabs ripple it.
(()=>{
const c=document.createElement('canvas');c.id='sky';c.setAttribute('aria-hidden','true');document.body.prepend(c);
const x=c.getContext('2d'),still=matchMedia('(prefers-reduced-motion: reduce)'),light=matchMedia('(prefers-color-scheme: light)');
const T=[
 {n:'Academics',at:[.09,.32],col:'#4f8ef7',e:'M0-5L-11-7V6L0 9L11 6V-7L0-5V9'},
 {n:'Arts',at:[.9,.3],col:'#f0558c',e:'M9-9L0 0L-3 1L1 4L0 0M-3 1Q-6 9-10 9Q-7 5-3 1'},
 {n:'Performance',at:[.1,.8],col:'#e0a100',e:'M-4 6V-7L7-9V4M-4 6A3 3 0 1 1-5 5M7 4A3 3 0 1 1 6 3'},
 {n:'Athletics',at:[.9,.81],col:'#25b865',e:'M4-9L1-4L-3 2L-9 1M1-4L8-1M-3 2L4 4L6 10M-3 2L-9 8'}
];
let W,H,waves=[],fish=[],m=null,dip=0,last={x:0,y:0},off=0,raf=0,rain=0,prev=0;
function size(){const d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0);
 fish=T.map((t,i)=>{const px=W*(.2+.2*i),py=H*(i%2?.7:.4);return{col:t.col,h:i*1.7,v:38+i*4,b:Array.from({length:12},(_,j)=>[px-j*6,py])}});
 if(still.matches)paint()}
// bend a point of the still surface by the pointer's dip and every ripple
function warp(px,py,now){
 let ox=px,oy=py;
 if(dip>.01){const dx=last.x-px,dy=last.y-py,f=.45*dip*Math.exp(-(dx*dx+dy*dy)/19600);ox+=dx*f;oy+=dy*f}
 for(const w of waves){const age=now-w.t,dx=px-w.x,dy=py-w.y,d=Math.hypot(dx,dy)||1,u=(d-age*.35)/42;
  if(u>-3&&u<3){const a=20*w.k*Math.exp(-u*u)*Math.cos(u*2.4)*Math.max(0,1-age/3200);ox+=dx/d*a;oy+=dy/d*a}}
 return[ox,oy]}
const shape=(pts,fill)=>{x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));if(fill){x.closePath();x.fill()}else x.stroke()};
function koi(f,dt,now){
 if(dt){const[hx,hy]=f.b[0],edge=hx<60||hx>W-60||hy<130||hy>H-60;
  if(edge){const want=Math.atan2(H/2-hy,W/2-hx);f.h+=Math.sin(want-f.h)*dt*1.6}else f.h+=Math.sin(now/2300+f.v)*dt*.5;
  f.b[0]=[hx+Math.cos(f.h)*f.v*dt,hy+Math.sin(f.h)*f.v*dt];
  for(let i=1;i<f.b.length;i++){const[ax,ay]=f.b[i-1],[bx,by]=f.b[i],d=Math.hypot(bx-ax,by-ay)||1;f.b[i]=[ax+(bx-ax)/d*6,ay+(by-ay)/d*6]}}
 const L=[],R=[],S=[];
 f.b.forEach(([px,py],i)=>{const[ax,ay]=f.b[Math.max(0,i-1)],[bx,by]=f.b[Math.min(11,i+1)],a=Math.atan2(ay-by,ax-bx),
   sw=Math.sin(now/170-i*.55+f.v)*i*.35,w=[7,10,11,11,10,9,8,6.5,5,3.5,2.5,1.5][i],
   q=warp(px-Math.sin(a)*sw,py+Math.cos(a)*sw,now);S.push([q,a]);
  L.push([q[0]-Math.sin(a)*w,q[1]+Math.cos(a)*w]);R.push([q[0]+Math.sin(a)*w,q[1]-Math.cos(a)*w])});
 x.fillStyle=f.col;x.globalAlpha=.85;
 const[t,a]=S[11],fin=(p,ang,len,spread)=>shape([p,[p[0]-Math.cos(ang-spread)*len,p[1]-Math.sin(ang-spread)*len],[p[0]-Math.cos(ang+spread)*len,p[1]-Math.sin(ang+spread)*len]],1);
 fin(t,a,20,.6);fin(S[3][0],S[3][1]+1.1,17,.35);fin(S[3][0],S[3][1]-1.1,17,.35);
 shape(L.concat(R.reverse()),1);x.beginPath();x.arc(S[0][0][0],S[0][0][1],7,0,7);x.fill();
 x.fillStyle='#fff';x.globalAlpha=.75;for(const i of[2,6]){x.beginPath();x.arc(S[i][0][0],S[i][0][1],i===2?5:3.5,0,7);x.fill()}}
function paint(){
 const now=performance.now(),dt=still.matches?0:Math.min(.05,(now-(prev||now))/1000),L=light.matches;prev=now;
 const ink=L?'#4a6fd0':'#8fb4ff';
 const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,L?'#eef6ff':'#050a1c');g.addColorStop(1,L?'#d6e4ff':'#0d1440');
 x.globalAlpha=1;x.fillStyle=g;x.fillRect(0,0,W,H);
 dip+=((m?1:0)-dip)*.08;if(m){last.x+=(m.x-last.x)*.2;last.y+=(m.y-last.y)*.2}
 waves=waves.filter(w=>now-w.t<3200);
 if(dt&&now>rain){rain=now+900+Math.random()*1400;ripple(Math.random()*W,Math.random()*H,.25)}
 x.strokeStyle=ink;x.lineWidth=1.3;x.globalAlpha=L?.28:.3;
 for(let b=20;b<H+20;b+=34)shape(Array.from({length:Math.ceil(W/16)+2},(_,i)=>warp(i*16,b+Math.sin(i*.28+now/1100+b)*5+Math.sin(i*.11-now/1700)*4,now)));
 for(const f of fish)koi(f,dt,now);
 T.forEach((t,i)=>{
  const[px,py]=warp(t.at[0]*W,t.at[1]*H+Math.sin(now/900+i)*4,now),r=Math.max(30,Math.min(46,W/28)),cut=i*1.8+.4;
  x.fillStyle='#000';x.globalAlpha=L?.1:.35;x.beginPath();x.arc(px+5,py+8,r,0,7);x.fill();
  x.fillStyle=L?'#4fae72':'#2c8a58';x.globalAlpha=1;x.beginPath();x.moveTo(px,py);x.arc(px,py,r,cut+.45,cut+6.28);x.fill();
  x.fillStyle=t.col;x.beginPath();x.arc(px,py,r*.52,0,7);x.fill();
  x.save();x.translate(px,py);x.strokeStyle='#fff';x.lineWidth=2;x.lineCap='round';x.stroke(new Path2D(t.e));x.restore();
  x.fillStyle=L?'#1c2550':'#e6ecff';x.font='500 13px Roboto,system-ui,sans-serif';x.textAlign='center';x.fillText(t.n,px,py+r+18)});
 for(let i=0;i<3;i++){const bx=((now*(.008+i*.003)+i*W*.37)%(W+120))-60,[px,py]=warp(bx,H*[.18,.57,.93][i]+Math.sin(now/800+i*2)*4,now);
  x.globalAlpha=.95;x.fillStyle='#fff';shape([[px-22,py],[px+22,py],[px+12,py+11],[px-12,py+11]],1);shape([[px,py-22],[px,py-2],[px+15,py-2]],1);
  x.fillStyle='#b388ff';shape([[px-1,py-18],[px-1,py-2],[px-12,py-2]],1)}
 x.strokeStyle=ink;
 for(const w of waves){const age=now-w.t;for(let i=0;i<3;i++){const r=age*.35-i*30;if(r<=0)continue;x.globalAlpha=.8*w.k*(1-age/3200)/(i+1);x.lineWidth=2.5;x.beginPath();x.arc(w.x,w.y,r,0,7);x.stroke()}}
 x.globalAlpha=1}
// ask for the next frame first, so one bad frame can never stop the animation
function loop(){raf=still.matches?0:requestAnimationFrame(loop);paint()}
function ripple(px,py,k){if(still.matches)return;waves.push({x:px,y:py,k,t:performance.now()});if(waves.length>7)waves.shift()}
const release=()=>{m=null};
function point(e){clearTimeout(off);if(!m)last={x:e.clientX,y:e.clientY};m={x:e.clientX,y:e.clientY}}
addEventListener('pointermove',point,{passive:true});
addEventListener('pointerdown',e=>{point(e);if(!e.target.closest('nav,.sub,input,select,textarea,dialog'))ripple(e.clientX,e.clientY,.7)});
addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')off=setTimeout(release,900)});
addEventListener('pointercancel',release);
document.documentElement.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')release()});
addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('nav button,.sub button,.dock button');if(!b)return;const r=b.getBoundingClientRect();
 ripple(e.clientX||r.x+r.width/2,e.clientY||r.y+r.height/2,1)},true);
addEventListener('resize',()=>{if(innerWidth!==W||Math.abs(innerHeight-H)>120)size()});
still.addEventListener('change',()=>{size();if(!still.matches&&!raf)loop()});
light.addEventListener('change',()=>{if(still.matches)paint()});
size();if(!still.matches)loop();
})();
