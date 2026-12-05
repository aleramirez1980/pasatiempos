/* =========================================================
   Pasatiempos · Laberintos
   Llevá la bolita hasta la salida. Deslizá, arrastrá o usá las flechas.
   ========================================================= */
const Laberinto=(()=>{
let G=null;
const L=makeLevelGame({key:'lb',store:'pt_laberinto',name:'Laberintos',logo:['LABE','RINTOS'],
  sub:'Encontrá la salida con la menor cantidad de pasos',
  modes:{facil:{name:'Fácil',desc:'8 a 15 de ancho'},dificil:{name:'Difícil',desc:'15 a 25 · con niebla'}},
  tools:`<button class="tool lbd" data-d="3"><span>⬅️</span></button><button class="tool lbd" data-d="0"><span>⬆️</span></button><button class="tool lbd" data-d="2"><span>⬇️</span></button><button class="tool lbd" data-d="1"><span>➡️</span></button><button class="tool" id="lbHint"><span>💡</span><em id="lbHn"></em></button>`,
  levelInfo:(md,n)=>{const c=cfgFor(md,n);return c.w+'×'+c.h+(c.fog?' 🌫':'');},
  onStart:start,onLeave(){persist();stopTimer();G=null;}});
const S=L.scr;
S.body.insertAdjacentHTML('beforeend',`<canvas id="lbCv"></canvas><div id="lbInfo"></div>`);
const cv=$('#lbCv'),cx=cv.getContext('2d'),info=$('#lbInfo');
// direcciones: 0 arriba, 1 derecha, 2 abajo, 3 izquierda (bit = 1<<d)
const DX=[0,1,0,-1],DY=[-1,0,1,0];
function cfgFor(md,n){
  if(md==='facil'){const w=n<=20?8:n<=45?10:n<=75?12:15;return{w,h:Math.round(w*1.35),mix:0.95,fog:false};}
  const w=n<=25?15:n<=55?18:n<=80?21:25;return{w,h:Math.round(w*1.4),mix:0.55,fog:n>40,r:n>75?3:4};}
/* ---------- generador: "growing tree" (mezcla de pasillos largos y ramas) ---------- */
function generate(md,n){
  const c=cfgFor(md,n),{w,h}=c,r=mulberry32((md==='facil'?6:2)*100000+n*389),M=new Uint8Array(w*h),seen=new Uint8Array(w*h);
  const act=[0];seen[0]=1;
  while(act.length){const k=r()<c.mix?act.length-1:Math.floor(r()*act.length),i=act[k],x=i%w,y=(i/w)|0;
    const opts=[0,1,2,3].filter(d=>{const X=x+DX[d],Y=y+DY[d];return X>=0&&Y>=0&&X<w&&Y<h&&!seen[Y*w+X];});
    if(!opts.length){act.splice(k,1);continue;}
    const d=opts[Math.floor(r()*opts.length)],j=(y+DY[d])*w+x+DX[d];M[i]|=1<<d;M[j]|=1<<((d+2)%4);seen[j]=1;act.push(j);}
  return{...c,M,goal:w*h-1};
}
function bfs(from,to){const prev=new Int32Array(G.w*G.h).fill(-1),q=[from];prev[from]=from;
  while(q.length){const i=q.shift();if(i===to)break;for(let d=0;d<4;d++)if(G.M[i]&(1<<d)){const j=i+DX[d]+DY[d]*G.w;if(prev[j]<0){prev[j]=i;q.push(j);}}}
  const p=[];for(let i=to;i!==from;i=prev[i])p.push(i);return p.reverse();}
/* ---------- dibujo ---------- */
function layout(){if(!G)return;const W=S.body.clientWidth-12,H=S.body.clientHeight-info.offsetHeight-16,dpr=devicePixelRatio||1;
  G.cs=Math.floor(Math.min(W/G.w,H/G.h)*2)/2;const cw=G.cs*G.w+4,ch=G.cs*G.h+4;
  cv.style.width=cw+'px';cv.style.height=ch+'px';cv.width=Math.round(cw*dpr);cv.height=Math.round(ch*dpr);cx.setTransform(dpr,0,0,dpr,2,2);draw();}
function draw(){
  const s=G.cs,w=G.w,h=G.h;cx.clearRect(-2,-2,s*w+4,s*h+4);
  cx.fillStyle='#161a22';cx.fillRect(0,0,s*w,s*h);
  // pistas y rastro
  const gx=G.goal%w,gy=(G.goal/w)|0;
  cx.fillStyle='#2fd15b33';cx.fillRect(gx*s,gy*s,s,s);
  if(G.trail.length>1){cx.strokeStyle='#ff7a59aa';cx.lineWidth=Math.max(2,s*.22);cx.lineCap='round';cx.lineJoin='round';cx.beginPath();
    G.trail.forEach((i,k)=>{const X=(i%w+.5)*s,Y=(((i/w)|0)+.5)*s;k?cx.lineTo(X,Y):cx.moveTo(X,Y);});cx.stroke();}
  // paredes
  cx.strokeStyle='#c9cfdd';cx.lineWidth=Math.max(1.5,s*.12);cx.lineCap='round';cx.beginPath();
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const m=G.M[y*w+x],X=x*s,Y=y*s;
    if(!(m&1)){cx.moveTo(X,Y);cx.lineTo(X+s,Y);}if(!(m&8)){cx.moveTo(X,Y);cx.lineTo(X,Y+s);}
    if(x===w-1&&!(m&2)){cx.moveTo(X+s,Y);cx.lineTo(X+s,Y+s);}if(y===h-1&&!(m&4)){cx.moveTo(X,Y+s);cx.lineTo(X+s,Y+s);}}
  cx.stroke();
  // meta
  cx.font=`${s*.75}px system-ui`;cx.textAlign='center';cx.textBaseline='middle';cx.fillText('🏁',(gx+.5)*s,(gy+.55)*s);
  // niebla
  if(G.fog&&!G.over){const px=(G.pos%w+.5)*s,py=(((G.pos/w)|0)+.5)*s,R=G.r*s;
    cx.save();cx.fillStyle='#0d0f14';cx.beginPath();cx.rect(-2,-2,s*w+4,s*h+4);cx.moveTo(px+R,py);cx.arc(px,py,R,0,Math.PI*2,true);cx.fill('evenodd');
    const gr=cx.createRadialGradient(px,py,R*.55,px,py,R);gr.addColorStop(0,'#0d0f1400');gr.addColorStop(1,'#0d0f14');cx.fillStyle=gr;cx.beginPath();cx.arc(px,py,R+.5,0,7);cx.fill();
    // lo ya recorrido queda apenas visible
    cx.restore();cx.fillStyle='#ff7a5926';G.vis.forEach(i=>{const X=(i%w)*s,Y=((i/w)|0)*s;if(Math.hypot(X+s/2-px,Y+s/2-py)>R)cx.fillRect(X+s*.3,Y+s*.3,s*.4,s*.4);});
    cx.fillText('🏁',(gx+.5)*s,(gy+.55)*s);cx.strokeStyle='#c9cfdd55';cx.lineWidth=Math.max(1.5,s*.12);cx.strokeRect(0,0,s*w,s*h);}
  if(G.showHint){cx.fillStyle='#ffd16655';G.showHint.forEach(i=>{cx.beginPath();cx.arc((i%w+.5)*s,(((i/w)|0)+.5)*s,s*.22,0,7);cx.fill();});}
  // jugador
  const px=(G.pos%w+.5)*s,py=(((G.pos/w)|0)+.5)*s;cx.fillStyle='#ff7a59';cx.beginPath();cx.arc(px,py,s*.34,0,7);cx.fill();cx.fillStyle='#fff6';cx.beginPath();cx.arc(px-s*.1,py-s*.1,s*.1,0,7);cx.fill();
  info.innerHTML=`<span>Pasos <b>${G.steps}</b></span><span>Tiempo <b>${fmtSecs(G.time)}</b></span>`;
  S.sub.textContent=`${w}×${h}${G.fog?' · con niebla':''} · deslizá o arrastrá`;
  const left=bfs(G.pos,G.goal).length;S.bar.style.width=Math.max(0,100-left/G.opt*100)+'%';
  $('#lbHn').textContent=G.hintsLeft;$('#lbHint').disabled=!G.hintsLeft||G.over;
}
/* ---------- movimiento ---------- */
const open=(i,d)=>G.M[i]&(1<<d);
function stepTo(d){const j=G.pos+DX[d]+DY[d]*G.w;G.pos=j;G.steps++;
  if(G.trail.length>1&&G.trail[G.trail.length-2]===j)G.trail.pop();else G.trail.push(j);G.vis.add(j);startTimer();}
// avanzar hasta un cruce, siguiendo las curvas del pasillo
function slide(d){if(!G||G.over||!open(G.pos,d)){if(G&&!G.over)SFX.drop();return;}
  let guard=0;stepTo(d);
  while(guard++<G.w*G.h&&G.pos!==G.goal){const ex=[0,1,2,3].filter(k=>open(G.pos,k)&&k!==(d+2)%4);if(ex.length!==1)break;d=ex[0];stepTo(d);}
  SFX.tick();draw();persist();if(G.pos===G.goal)win();}
function moveOne(d){if(!G||G.over||!open(G.pos,d))return false;stepTo(d);SFX.tick();draw();if(G.pos===G.goal){persist();win();}return true;}
S.tools.addEventListener('click',e=>{const b=e.target.closest('.lbd');if(b)slide(+b.dataset.d);});
document.addEventListener('keydown',e=>{if(!G||S.screen.classList.contains('hidden')||$('#modal').classList.contains('show'))return;
  const d={ArrowUp:0,ArrowRight:1,ArrowDown:2,ArrowLeft:3,w:0,d:1,s:2,a:3}[e.key];if(d!==undefined){e.preventDefault();slide(d);}});
let ptr=null;
cv.addEventListener('pointerdown',e=>{if(!G||G.over)return;e.preventDefault();const r=cv.getBoundingClientRect(),x=(e.clientX-r.left-2)/G.cs,y=(e.clientY-r.top-2)/G.cs;
  const near=Math.hypot(x-(G.pos%G.w+.5),y-(((G.pos/G.w)|0)+.5))<1.3;ptr={x0:e.clientX,y0:e.clientY,drag:near,moved:false};cv.setPointerCapture(e.pointerId);});
cv.addEventListener('pointermove',e=>{if(!ptr||!ptr.drag||!G)return;const r=cv.getBoundingClientRect(),x=Math.floor((e.clientX-r.left-2)/G.cs),y=Math.floor((e.clientY-r.top-2)/G.cs);
  let guard=0;while(guard++<8){const px=G.pos%G.w,py=(G.pos/G.w)|0;if(px===x&&py===y)break;const dx=x-px,dy=y-py;
    const pref=Math.abs(dx)>=Math.abs(dy)?[dx>0?1:3,dy>0?2:0]:[dy>0?2:0,dx>0?1:3];
    const d=pref.find(k=>(k===1||k===3?dx:dy)!==0&&open(G.pos,k));if(d===undefined||!moveOne(d))break;ptr.moved=true;if(G.over)break;}});
const endPtr=e=>{if(!ptr||!G)return;const p=ptr;ptr=null;if(G.over)return;if(p.drag&&p.moved){persist();return;}
  const dx=e.clientX-p.x0,dy=e.clientY-p.y0;if(Math.hypot(dx,dy)<18)return;slide(Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0));};
cv.addEventListener('pointerup',endPtr);cv.addEventListener('pointercancel',()=>{ptr=null;});
$('#lbHint').onclick=()=>{if(!G||G.over||!G.hintsLeft)return;G.hintsLeft--;G.hints++;G.showHint=bfs(G.pos,G.goal).slice(0,Math.max(10,Math.round(G.opt*.3)));SFX.hint();draw();persist();
  clearTimeout(G.ht);G.ht=setTimeout(()=>{if(G){G.showHint=null;draw();}},3500);};
/* ---------- tiempo ---------- */
let tmr=null;
function startTimer(){if(tmr||!G||G.over)return;let last=performance.now();tmr=setInterval(()=>{if(!G||document.hidden){last=performance.now();return;}const t=performance.now();G.time+=(t-last)/1000;last=t;
  info.querySelector('span:nth-child(2) b').textContent=fmtSecs(G.time);},500);}
function stopTimer(){clearInterval(tmr);tmr=null;}
function persist(){if(!G||G.over)return;L.setCur(G.n,{p:G.pos,t:G.trail,s:G.steps,tm:Math.round(G.time),h:G.hints,hl:G.hintsLeft,v:[...G.vis]});}
function start(n,md){
  stopTimer();const g=generate(md,n),sv=L.getCur(n);
  G={n,md,...g,pos:sv?sv.p:0,trail:sv?sv.t:[0],steps:sv?sv.s:0,time:sv?sv.tm:0,hints:sv?sv.h:0,hintsLeft:sv?sv.hl:(md==='facil'?2:1),vis:new Set(sv?sv.v:[0]),over:false,showHint:null,cs:20};
  G.opt=bfs(0,G.goal).length;layout();requestAnimationFrame(layout);
  L.tutorial(`<h2>Laberintos</h2><p>Llevá la bolita 🟠 hasta la bandera 🏁.</p><p><b>Deslizá</b> el dedo en una dirección y la bolita avanza sola hasta el próximo cruce. También podés <b>arrastrarla</b> paso a paso o usar las flechas.</p><p>3 estrellas si llegás casi sin desviarte del camino más corto. En Difícil, más adelante, aparece la niebla.</p>`);
}
function win(){G.over=true;stopTimer();G.showHint=null;draw();const ratio=G.steps/G.opt;
  let st=ratio<=1.2?3:ratio<=2?2:1;if(G.hints)st=Math.min(st,2);
  L.win(G.n,st,`<div class="res"><div><b>${G.steps}</b><small>pasos</small></div><div><b>${G.opt}</b><small>camino corto</small></div><div><b>${fmtSecs(G.time)}</b><small>tiempo</small></div></div>`,`3 estrellas con hasta ${Math.floor(G.opt*1.2)} pasos y sin pistas`);}
window.addEventListener('resize',()=>{if(G)layout();});
EXTRA_GAMES.push({id:'laberintos',name:'Laberintos',desc:'Encontrá la salida',mod:()=>Laberinto,
  art:()=>`<div class="art-lb"><svg viewBox="0 0 100 100" fill="none" stroke-linecap="round"><path d="M12 12H88V88H12V30M30 12V70H48M48 30H70V52M88 70H66V88M30 88" stroke="#c9cfdd" stroke-width="5"/><path d="M21 21V79H39" stroke="#ff7a59" stroke-width="5" opacity=".8"/><circle cx="39" cy="79" r="6" fill="#ff7a59"/></svg></div>`,
  sub:m=>doneSub(m,'nivel completo','niveles completos')});
return{home:L.home,leave:L.leave,start:L.start,stars:L.stars,maxStars:L.maxStars,next:L.next,summary:L.summary};
})();
