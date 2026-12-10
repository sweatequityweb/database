// Constellations of talent: stars gather around the pointer into a brush,
// a music note, a runner or a book. Click for the next one; tabs send a wave.
(()=>{
const c=document.createElement('canvas');c.id='sky';c.setAttribute('aria-hidden','true');document.body.prepend(c);
const x=c.getContext('2d'),still=matchMedia('(prefers-reduced-motion: reduce)'),light=matchMedia('(prefers-color-scheme: light)');
// points on a -1..1 square, then the lines joining them
const FIG=[
 {p:[[.9,-.9],[.35,-.35],[.05,-.05],[-.2,.05],[-.05,.3],[-.35,.65],[-.9,.9],[-.65,.35]],l:[[0,1],[1,2],[2,3],[2,4],[3,7],[7,6],[6,5],[5,4]]}, // brush
 {p:[[-.45,.65],[-.7,.85],[-.7,.55],[-.2,.55],[-.2,-.65],[.7,-.85],[.7,.35],[.45,.6],[.2,.4],[.45,.2]],l:[[0,1],[1,2],[2,0],[0,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,6]]}, // notes
 {p:[[.3,-.85],[.1,-.45],[-.15,.15],[-.4,-.35],[-.75,-.1],[.5,-.2],[.85,-.4],[.35,.3],[.3,.85],[-.45,.55],[-.9,.5]],l:[[0,1],[1,2],[1,3],[3,4],[1,5],[5,6],[2,7],[7,8],[2,9],[9,10]]}, // runner
 {p:[[0,-.35],[-.45,-.6],[-.95,-.45],[-.95,.45],[-.45,.3],[0,.6],[.45,.3],[.95,.45],[.95,-.45],[.45,-.6]],l:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,0],[0,5]]} // book
];
let W,H,stars=[],waves=[],fig=0,m=null,group=[],glow=0,off=0;
function size(){const d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0);
 const n=Math.min(150,Math.max(60,W*H/9000|0));
 stars=Array.from({length:n},()=>({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.12,vy:(Math.random()-.5)*.12,r:.6+Math.random()*1.4,t:Math.random()*7}));group=[];if(still.matches)paint(0)}
// pick the nearest free star for each point of the figure
function gather(){const free=new Set(stars);group=FIG[fig].p.map(([a,b])=>{const tx=m.x+a*90,ty=m.y+b*90;let best,bd=1e12;for(const s of free){const d=(s.x-tx)**2+(s.y-ty)**2;if(d<bd){bd=d;best=s}}free.delete(best);return best})}
function paint(now){
 const css=getComputedStyle(document.documentElement),col=css.getPropertyValue('--p').trim(),base=light.matches?.35:.55;
 x.clearRect(0,0,W,H);x.fillStyle=x.strokeStyle=col;
 const held=new Map(group.map((s,i)=>[s,FIG[fig].p[i]]));
 glow+=((m?1:0)-glow)*.06;
 waves=waves.filter(w=>now-w.t<1400);
 for(const s of stars){let lit=0;
  if(!still.matches){
   const g=held.get(s);
   if(m&&g){s.x+=(m.x+g[0]*90-s.x)*.09;s.y+=(m.y+g[1]*90-s.y)*.09}
   else{s.x=(s.x+s.vx+W)%W;s.y=(s.y+s.vy+H)%H;
    if(m){const dx=m.x-s.x,dy=m.y-s.y,d=Math.hypot(dx,dy);if(d<240&&d>130){s.x+=dx/d*.25;s.y+=dy/d*.25}}}
   for(const w of waves){const dx=s.x-w.x,dy=s.y-w.y,d=Math.hypot(dx,dy)||1,k=1-Math.abs(d-(now-w.t)*.9)/60;
    if(k>0){const f=k*(1-(now-w.t)/1400);s.x+=dx/d*f*3;s.y+=dy/d*f*3;lit=Math.max(lit,f)}}
  }
  x.globalAlpha=Math.min(1,base+(g=>g?.4:0)(held.has(s)&&m)+lit+Math.sin(now/900+s.t)*.12);
  x.beginPath();x.arc(s.x,s.y,s.r+lit*2+(m&&held.has(s)?1.2:0),0,7);x.fill()}
 if(group.length&&glow>.02){x.globalAlpha=glow*(light.matches?.5:.7);x.lineWidth=1;x.beginPath();
  for(const[a,b]of FIG[fig].l){x.moveTo(group[a].x,group[a].y);x.lineTo(group[b].x,group[b].y)}x.stroke()}
 for(const w of waves){const a=now-w.t;x.globalAlpha=.35*(1-a/1400);x.lineWidth=2;x.beginPath();x.arc(w.x,w.y,a*.9,0,7);x.stroke()}
 x.globalAlpha=1}
function loop(now){paint(now);if(!still.matches)requestAnimationFrame(loop)}
function point(e){clearTimeout(off);const fresh=!m||Math.hypot(e.clientX-m.x,e.clientY-m.y)>120;m={x:e.clientX,y:e.clientY};if(fresh||!group.length)gather()}
const release=()=>{m=null};
addEventListener('pointermove',point,{passive:true});
addEventListener('pointerdown',e=>{if(e.target.closest('button,input,select,textarea,a,label,dialog,tr'))return;if(m){fig=(fig+1)%4}point(e);gather()});
addEventListener('pointerup',e=>{if(e.pointerType==='touch')off=setTimeout(()=>{release();fig=(fig+1)%4},1800)});
document.documentElement.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')release()});
addEventListener('pointercancel',release);
// capture phase: runs before the page redraws and replaces the tab button
addEventListener('click',e=>{const b=e.target.closest('nav button,.sub button');if(!b||still.matches)return;const r=b.getBoundingClientRect();
 waves.push({x:e.clientX||r.x+r.width/2,y:e.clientY||r.y+r.height/2,t:performance.now()})},true);
addEventListener('resize',()=>{if(innerWidth!==W||Math.abs(innerHeight-H)>120)size()});
still.addEventListener('change',()=>{size();if(!still.matches)requestAnimationFrame(loop)});
light.addEventListener('change',()=>{if(still.matches)paint(0)});
size();if(!still.matches)requestAnimationFrame(loop);
})();
