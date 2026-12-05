/* =========================================================
   Pasatiempos · Flow
   Uní cada par de puntos del mismo color y llená toda la grilla.
   ========================================================= */
const Flow=(()=>{
const PAL=['#ff3b3b','#2f80ff','#2fd15b','#ffd43b','#ff8a1f','#20d4d4','#c04bff','#ff4fb5','#a8642c','#ffffff','#8a8f9e','#5b4bff','#b8f02a','#7a1f3d'];
let G=null;
const L=makeLevelGame({key:'fl',store:'pt_flow',name:'Flow',logo:['FL','OW'],
  sub:'Uní los puntos del mismo color y llená toda la grilla',
  modes:{facil:{name:'Fácil',desc:'5×5 a 8×8'},dificil:{name:'Difícil',desc:'8×8 a 11×11'}},
  tools:`<button class="tool" id="flUndo"><span>↩️</span>Deshacer</button><button class="tool" id="flReset"><span>🧹</span>Limpiar</button><button class="tool" id="flHint"><span>💡</span>Pista</button>`,
  levelInfo:(md,n)=>{const c=cfgFor(md,n);return c.w+'×'+c.w;},
  onStart:start,onLeave(){persist();G=null;}});
const S=L.scr;
S.body.insertAdjacentHTML('beforeend',`<canvas id="flCv"></canvas><div id="flInfo"></div>`);
const cv=$('#flCv'),cx=cv.getContext('2d'),info=$('#flInfo');

/* ---------- generador: camino que recorre toda la grilla, cortado en tramos ---------- */
function cfgFor(md,n){if(md==='facil'){const w=n<=20?5:n<=45?6:n<=75?7:8;return{w,k:w-1+(n%2)};}
  const w=n<=25?8:n<=55?9:n<=85?10:11;return{w,k:w+(n%3===0?1:0)};}
function generate(md,n){
  const {w,k}=cfgFor(md,n),N=w*w;
  for(let attempt=0;attempt<60;attempt++){
    const r=mulberry32((md==='facil'?5:8)*100000+n*631+attempt*17);
    let p=[];for(let y=0;y<w;y++)for(let i=0;i<w;i++)p.push([y%2?w-1-i:i,y]);
    const adj=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])===1;
    for(let t=0;t<N*30;t++){const atStart=r()<.5,e=atStart?p[0]:p[N-1];
      const nb=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>[e[0]+dx,e[1]+dy]).filter(([x,y])=>x>=0&&y>=0&&x<w&&y<w);
      const c=nb[Math.floor(r()*nb.length)],i=p.findIndex(q=>q[0]===c[0]&&q[1]===c[1]);
      if(atStart){if(i<=1)continue;p=p.slice(0,i).reverse().concat(p.slice(i));}
      else{if(i>=N-2)continue;p=p.slice(0,i+1).concat(p.slice(i+1).reverse());}}
    // cortar en k tramos de largo ≥3
    const cuts=[];let ok=false;
    for(let tt=0;tt<200&&!ok;tt++){const lens=Array(k).fill(3);let rest=N-3*k;if(rest<0)break;while(rest>0){lens[Math.floor(r()*k)]++;rest--;}
      let pos=0;const segs=lens.map(l=>{const s=p.slice(pos,pos+l);pos+=l;return s;});
      ok=segs.every(s=>!adj(s[0],s[s.length-1]));if(ok)cuts.push(...segs);}
    if(ok)return{w,k,sol:cuts};}
  return null;
}
/* ---------- dibujo ---------- */
function layout(){if(!G)return;const W=S.body.clientWidth-12,H=S.body.clientHeight-info.offsetHeight-16,size=Math.min(W,H,620),dpr=devicePixelRatio||1;
  G.cs=size/G.w;cv.style.width=cv.style.height=size+'px';cv.width=cv.height=Math.round(size*dpr);cx.setTransform(dpr,0,0,dpr,0,0);draw();}
const key=(x,y)=>y*100+x;
function draw(){
  const s=G.cs,w=G.w;cx.clearRect(0,0,s*w,s*w);
  // fondo de celdas ocupadas
  G.paths.forEach((p,c)=>p.forEach(([x,y])=>{cx.fillStyle=PAL[c]+'2e';cx.fillRect(x*s,y*s,s,s);}));
  cx.strokeStyle='#3a3f4c';cx.lineWidth=1;for(let i=0;i<=w;i++){cx.beginPath();cx.moveTo(i*s+.5,0);cx.lineTo(i*s+.5,w*s);cx.stroke();cx.beginPath();cx.moveTo(0,i*s+.5);cx.lineTo(w*s,i*s+.5);cx.stroke();}
  G.paths.forEach((p,c)=>{if(p.length<2)return;cx.strokeStyle=PAL[c];cx.lineWidth=s*.34;cx.lineCap='round';cx.lineJoin='round';cx.beginPath();p.forEach(([x,y],i)=>{const X=(x+.5)*s,Y=(y+.5)*s;i?cx.lineTo(X,Y):cx.moveTo(X,Y);});cx.stroke();});
  G.ends.forEach((e,c)=>e.forEach(([x,y])=>{cx.fillStyle=PAL[c];cx.beginPath();cx.arc((x+.5)*s,(y+.5)*s,s*.36,0,7);cx.fill();
    if(G.done[c]){cx.strokeStyle='#ffffffaa';cx.lineWidth=2;cx.stroke();}}));
  const filled=new Set();G.paths.forEach(p=>p.forEach(([x,y])=>filled.add(key(x,y))));const pct=Math.round(filled.size/(w*w)*100),dn=G.done.filter(Boolean).length;
  info.innerHTML=`<span>Conectados <b>${dn}/${G.k}</b></span><span>Grilla <b>${pct}%</b></span><span>Movimientos <b>${G.moves}</b></span>`;
  S.sub.textContent=`${w}×${w} · ${G.k} colores`;S.bar.style.width=(dn/G.k*100)+'%';
  $('#flHint').innerHTML=`<span>💡</span>Pista (${G.hintsLeft})`;$('#flHint').disabled=!G.hintsLeft||G.over;$('#flUndo').disabled=!G.hist.length||G.over;
}
/* ---------- trazar ---------- */
const at=(x,y)=>{for(let c=0;c<G.k;c++){const i=G.paths[c].findIndex(q=>q[0]===x&&q[1]===y);if(i>=0)return{c,i};}return null;};
const endOf=(x,y)=>{for(let c=0;c<G.k;c++)for(const e of G.ends[c])if(e[0]===x&&e[1]===y)return c;return -1;};
function cellOf(e){const r=cv.getBoundingClientRect();return[Math.floor((e.clientX-r.left)/G.cs),Math.floor((e.clientY-r.top)/G.cs)];}
let drawing=null;
cv.addEventListener('pointerdown',e=>{if(!G||G.over)return;e.preventDefault();const [x,y]=cellOf(e);if(x<0||y<0||x>=G.w||y>=G.w)return;
  const ec=endOf(x,y),h=JSON.stringify(G.paths);
  if(ec>=0){G.paths[ec]=[[x,y]];G.done[ec]=false;drawing={c:ec,h};}
  else{const a=at(x,y);if(!a)return;G.paths[a.c]=G.paths[a.c].slice(0,a.i+1);G.done[a.c]=false;drawing={c:a.c,h};}
  cv.setPointerCapture(e.pointerId);SFX.tick();draw();});
cv.addEventListener('pointermove',e=>{if(!drawing)return;let [x,y]=cellOf(e);x=Math.max(0,Math.min(G.w-1,x));y=Math.max(0,Math.min(G.w-1,y));
  const p=G.paths[drawing.c];let last=p[p.length-1];
  // avanzar de a una casilla aunque el dedo salte
  let guard=0;while((last[0]!==x||last[1]!==y)&&guard++<30){const dx=Math.sign(x-last[0]),dy=Math.sign(y-last[1]);const nx=Math.abs(x-last[0])>=Math.abs(y-last[1])?[last[0]+dx,last[1]]:[last[0],last[1]+dy];
    if(!step(nx[0],nx[1]))break;last=G.paths[drawing.c][G.paths[drawing.c].length-1];}});
function step(x,y){
  const c=drawing.c,p=G.paths[c];if(G.done[c])return false;
  const i=p.findIndex(q=>q[0]===x&&q[1]===y);if(i>=0){G.paths[c]=p.slice(0,i+1);SFX.tick();draw();return true;}// volver atrás
  const ec=endOf(x,y);if(ec>=0&&ec!==c)return false;
  const a=at(x,y);if(a&&a.c!==c){G.paths[a.c]=G.paths[a.c].slice(0,a.i);G.done[a.c]=false;}// cortar otro color
  p.push([x,y]);
  if(ec===c&&p.length>1){G.done[c]=true;SFX.place(Math.min(6,G.done.filter(Boolean).length),1);const r=cv.getBoundingClientRect();burst(r.left+(x+.5)*G.cs,r.top+(y+.5)*G.cs,14,false);}
  else SFX.tick();draw();return true;}
const endDraw=()=>{if(!drawing)return;const changed=drawing.h!==JSON.stringify(G.paths);if(changed){G.hist.push(drawing.h);G.moves++;}drawing=null;draw();persist();check();};
cv.addEventListener('pointerup',endDraw);cv.addEventListener('pointercancel',endDraw);
function check(){
  if(!G.done.every(Boolean))return;const filled=new Set();G.paths.forEach(p=>p.forEach(([x,y])=>filled.add(key(x,y))));
  if(filled.size<G.w*G.w){if(!G.warned){G.warned=true;S.toast('¡Casi!','falta llenar toda la grilla');}return;}
  win();}
function hint(){if(!G||G.over||!G.hintsLeft)return;const c=G.sol.findIndex((s,i)=>!G.done[i]||JSON.stringify(G.paths[i])!==JSON.stringify(orient(s,i)));if(c<0)return;
  G.hist.push(JSON.stringify(G.paths));const sp=orient(G.sol[c],c);
  // liberar las casillas que usa el camino correcto
  sp.forEach(([x,y])=>{const a=at(x,y);if(a&&a.c!==c){G.paths[a.c]=G.paths[a.c].slice(0,a.i);G.done[a.c]=false;}});
  G.paths[c]=sp.map(q=>q.slice());G.done[c]=true;G.hintsLeft--;G.hints++;SFX.hint();draw();persist();check();}
const orient=(s,c)=>{const e=G.ends[c][0];return s[0][0]===e[0]&&s[0][1]===e[1]?s:s.slice().reverse();};
$('#flHint').onclick=hint;
$('#flUndo').onclick=()=>{if(!G||!G.hist.length||G.over)return;G.paths=JSON.parse(G.hist.pop());G.done=G.paths.map((p,c)=>p.length>1&&isEnd(p[p.length-1],c)&&isEnd(p[0],c));SFX.drop();draw();persist();};
$('#flReset').onclick=()=>{if(!G||G.over)return;G.hist.push(JSON.stringify(G.paths));G.paths=G.ends.map(()=>[]);G.done=G.ends.map(()=>false);SFX.drop();draw();persist();};
const isEnd=(q,c)=>G.ends[c].some(e=>e[0]===q[0]&&e[1]===q[1]);
function persist(){if(!G||G.over)return;L.setCur(G.n,{p:G.paths,m:G.moves,h:G.hints,hl:G.hintsLeft});}
function start(n,md){
  const g=generate(md,n),sv=L.getCur(n);
  G={n,w:g.w,k:g.k,sol:g.sol,ends:g.sol.map(s=>[s[0],s[s.length-1]]),paths:sv?sv.p:g.sol.map(()=>[]),moves:sv?sv.m:0,hints:sv?sv.h:0,hintsLeft:sv?sv.hl:(md==='facil'?3:2),hist:[],over:false,warned:false,cs:40};
  G.done=G.paths.map((p,c)=>p.length>1&&isEnd(p[p.length-1],c)&&isEnd(p[0],c));
  layout();requestAnimationFrame(layout);
  L.tutorial(`<h2>Flow</h2><p>Arrastrá el dedo desde un punto hasta el otro del mismo color para unirlos.</p><p>Los caminos no se pueden cruzar: si pasás por encima de otro, lo cortás. Para ganar hay que unir todos los pares <b>y llenar toda la grilla</b>.</p><p>3 estrellas si trazás cada color una sola vez y sin pistas.</p>`);
}
function win(){G.over=true;draw();const extra=G.moves-G.k,st=G.hints?(extra<=4?2:1):(extra<=0?3:extra<=4?2:1);
  L.win(G.n,st,`<div class="res"><div><b>${G.w}×${G.w}</b><small>grilla</small></div><div><b>${G.moves}</b><small>movimientos</small></div><div><b>${G.hints}</b><small>pistas</small></div></div>`,`3 estrellas en ${G.k} movimientos (uno por color) y sin pistas`);}
window.addEventListener('resize',()=>{if(G)layout();});
EXTRA_GAMES.push({id:'flow',name:'Flow',desc:'Uní los colores',mod:()=>Flow,
  art:()=>`<div class="art-fl"><svg viewBox="0 0 100 100" fill="none" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"><path d="M18 18H82" stroke="#ff3b3b"/><path d="M18 50H50V82" stroke="#2f80ff"/><path d="M82 50V82" stroke="#2fd15b"/><path d="M18 82" stroke="#ffd43b"/>${[[18,18,'#ff3b3b'],[82,18,'#ff3b3b'],[18,50,'#2f80ff'],[50,82,'#2f80ff'],[82,50,'#2fd15b'],[82,82,'#2fd15b'],[18,82,'#ffd43b']].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="10" fill="${c}" stroke="none"/>`).join('')}</svg></div>`,
  sub:m=>doneSub(m,'nivel completo','niveles completos')});
return{home:L.home,leave:L.leave,start:L.start,stars:L.stars,maxStars:L.maxStars,next:L.next,summary:L.summary};
})();
