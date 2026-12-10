// Space-time sky: four talent systems bend a fabric of light. The pointer is a
// mass; clicks and tab switches send gravitational waves through everything.
(()=>{
const c=document.createElement('canvas');c.id='sky';c.setAttribute('aria-hidden','true');document.body.prepend(c);
const x=c.getContext('2d'),still=matchMedia('(prefers-reduced-motion: reduce)'),light=matchMedia('(prefers-color-scheme: light)');
// sun emblems as points on a -1..1 square and the lines between them
const SYS=[
 {n:'Academics',at:[.09,.33],col:['#9cc3ff','#1e4fa8'],p:[[0,-.4],[-.9,-.55],[-.9,.4],[0,.6],[.9,.4],[.9,-.55]],l:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[0,3]]},
 {n:'Arts',at:[.9,.32],col:['#ff80ab','#ad1457'],p:[[.8,-.8],[0,0],[-.25,.05],[-.05,.25],[-.8,.8],[-.55,.2]],l:[[0,1],[1,2],[1,3],[2,5],[5,4],[4,3]]},
 {n:'Performance',at:[.1,.8],col:['#ffd54f','#8d6000'],p:[[-.4,.55],[-.7,.75],[-.4,-.7],[.6,-.85],[.6,.4],[.3,.6]],l:[[1,0],[0,2],[2,3],[3,4],[4,5]]},
 {n:'Athletics',at:[.9,.82],col:['#69f0ae','#1b6e3c'],p:[[.35,-.85],[.1,-.35],[-.2,.2],[-.8,.15],[.7,-.15],[.4,.4],[.5,.9],[-.5,.75]],l:[[0,1],[1,2],[1,3],[1,4],[2,5],[5,6],[2,7]]}
];
const PL=[[52,.00055,4.5],[86,.00034,6.5],[122,.0002,5.5]]; // orbit radius, speed, size
let W,H,S,stars=[],waves=[],m=null,mass=0,last={x:0,y:0},off=0,raf=0;
function size(){const d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0);
 S=Math.max(.65,Math.min(1.25,Math.min(W,H)/750));
 stars=Array.from({length:Math.min(170,W*H/8000|0)},()=>[Math.random()*W,Math.random()*H,.4+Math.random()*1.2,Math.random()*7]);
 if(still.matches)paint()}
// where a point of flat space ends up once masses and waves have bent it
function warp(px,py,now){
 let ox=px,oy=py;
 const pull=(mx,my,k,r)=>{const dx=mx-px,dy=my-py,f=k*Math.exp(-(dx*dx+dy*dy)/(r*r));ox+=dx*f;oy+=dy*f};
 for(const s of SYS)pull(s.at[0]*W,s.at[1]*H,.35,110*S);
 if(mass>.01)pull(last.x,last.y,.55*mass,150);
 for(const w of waves){const age=now-w.t,dx=px-w.x,dy=py-w.y,d=Math.hypot(dx,dy)||1,u=(d-age*.7)/55;
  if(u>-3&&u<3){const a=26*w.k*Math.exp(-u*u)*Math.cos(u*2)*Math.max(0,1-age/2200);ox+=dx/d*a;oy+=dy/d*a}}
 return[ox,oy]}
function path(pts,now){x.beginPath();pts.forEach(([a,b],i)=>{const q=warp(a,b,now);i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])});x.stroke()}
const dot=(a,b,r)=>{x.beginPath();x.arc(a,b,Math.max(0,r),0,7);x.fill()};
function paint(){
 const now=performance.now(),L=light.matches,css=getComputedStyle(document.documentElement),p=css.getPropertyValue('--p').trim();
 x.clearRect(0,0,W,H);
 mass+=((m?1:0)-mass)*.07;if(m){last.x+=(m.x-last.x)*.18;last.y+=(m.y-last.y)*.18}
 waves=waves.filter(w=>now-w.t<2200);
 // fabric
 x.strokeStyle=p;x.lineWidth=1;x.globalAlpha=L?.34:.55;
 for(let a=24;a<W;a+=56)path(Array.from({length:Math.ceil(H/18)+1},(_,i)=>[a,i*18]),now);
 for(let b=24;b<H;b+=56)path(Array.from({length:Math.ceil(W/18)+1},(_,i)=>[i*18,b]),now);
 x.fillStyle=p;
 for(const[a,b,r,t]of stars){x.globalAlpha=(L?.6:.8)+Math.sin(now/900+t)*.2;const q=warp(a,b,now);dot(q[0],q[1],r)}
 SYS.forEach((s,n)=>{
  const cx=s.at[0]*W,cy=s.at[1]*H,col=s.col[L?1:0],near=m?Math.max(0,1-Math.hypot(m.x-cx,m.y-cy)/260):0,tilt=(n%2?-1:1)*.35,ct=Math.cos(tilt),st=Math.sin(tilt);
  const orbit=(r,a)=>{const u=Math.cos(a)*r*S,v=Math.sin(a)*r*S*.48;return[cx+u*ct-v*st,cy+u*st+v*ct]};
  x.strokeStyle=x.fillStyle=col;
  PL.forEach(([r,v,z],i)=>{x.globalAlpha=.7+near*.3;x.lineWidth=1.6;path(Array.from({length:49},(_,j)=>orbit(r,j/48*6.2832)),now);
   const a=now*v+n*2+i*2.1;
   for(let k=7;k>=0;k--){const q=warp(...orbit(r,a-k*.07),now);x.globalAlpha=k?.28*(1-k/8):.95;dot(q[0],q[1],z*S*(1-k/12))}});
  const[sx,sy]=warp(cx,cy,now),R=(25+near*5)*S;
  x.globalAlpha=.3;dot(sx,sy,R*1.9+Math.sin(now/700+n)*2);x.globalAlpha=.95;dot(sx,sy,R);
  x.strokeStyle=L?'#fff':'#140a24';x.lineWidth=2;x.lineCap='round';x.beginPath();
  for(const[a,b]of s.l){x.moveTo(sx+s.p[a][0]*R*.65,sy+s.p[a][1]*R*.65);x.lineTo(sx+s.p[b][0]*R*.65,sy+s.p[b][1]*R*.65)}x.stroke();
  x.globalAlpha=.85+near*.15;x.font='500 13px Roboto,system-ui,sans-serif';x.textAlign='center';x.fillText(s.n,sx,sy+R+20)});
 x.strokeStyle=p;x.lineWidth=2;
 for(const w of waves){const age=now-w.t;for(let i=0;i<3;i++){const r=age*.7-i*38;if(r<=0)continue;x.globalAlpha=.55*w.k*(1-age/2200)/(i+1);x.beginPath();x.arc(w.x,w.y,r,0,7);x.stroke()}}
 x.globalAlpha=1}
// ask for the next frame first, so one bad frame can never stop the animation
function loop(){raf=still.matches?0:requestAnimationFrame(loop);paint()}
function ripple(px,py,k){if(still.matches)return;waves.push({x:px,y:py,k,t:performance.now()});if(waves.length>6)waves.shift()}
const release=()=>{m=null};
function point(e){clearTimeout(off);if(!m){last={x:e.clientX,y:e.clientY}}m={x:e.clientX,y:e.clientY}}
addEventListener('pointermove',point,{passive:true});
addEventListener('pointerdown',e=>{point(e);if(!e.target.closest('nav,.sub,input,select,textarea,dialog'))ripple(e.clientX,e.clientY,.6)});
addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')off=setTimeout(release,900)});
addEventListener('pointercancel',release);
document.documentElement.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')release()});
// capture phase: runs before the page redraws and replaces the tab button
addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('nav button,.sub button');if(!b)return;const r=b.getBoundingClientRect();
 ripple(e.clientX||r.x+r.width/2,e.clientY||r.y+r.height/2,1)},true);
addEventListener('resize',()=>{if(innerWidth!==W||Math.abs(innerHeight-H)>120)size()});
still.addEventListener('change',()=>{size();if(!still.matches&&!raf)loop()});
light.addEventListener('change',()=>{if(still.matches)paint()});
size();if(!still.matches)loop();
})();
