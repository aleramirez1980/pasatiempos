/* =========================================================
   Pasatiempos · Tuberías
   Girá los caños hasta que el agua llegue a todas las casillas.
   ========================================================= */
const Tuberias=(()=>{
let G=null;
const L=makeLevelGame({key:'tb',store:'pt_tuberias',name:'Tuberías',logo:['TUBE','RÍAS'],
  sub:'Girá los caños para que el agua llegue a todos lados',
  modes:{facil:{name:'Fácil',desc:'4×4 a 7×7'},dificil:{name:'Difícil',desc:'7×7 a 10×10'}},
  tools:`<button class="tool" id="tbUndo"><span>↩️</span>Deshacer</button><button class="tool" id="tbHint"><span>💡</span>Pista</button>`,
  levelInfo:(md,n)=>{const w=sizeFor(md,n);return w+'×'+w;},
  onStart:start,onLeave(){persist();G=null;}});
const S=L.scr;
S.body.insertAdjacentHTML('beforeend',`<div id="tbGrid"></div><div id="tbInfo"></div>`);
const grid=$('#tbGrid'),info=$('#tbInfo');
// bits: 1 arriba, 2 derecha, 4 abajo, 8 izquierda
const DIRS=[[0,-1,1,4],[1,0,2,8],[0,1,4,1],[-1,0,8,2]];
const rot=(m,r)=>{r=((r%4)+4)%4;for(let i=0;i<r;i++)m=((m<<1)|(m>>3))&15;return m;};
function sizeFor(md,n){return md==='facil'?(n<=20?4:n<=45?5:n<=75?6:7):(n<=25?7:n<=55?8:n<=85?9:10);}

/* ---------- generador: árbol que cubre toda la grilla ---------- */
function generate(md,n){
  const w=sizeFor(md,n),N=w*w,r=mulberry32((md==='facil'?3:9)*100000+n*977);
  const m=Array(N).fill(0),inT=Array(N).fill(false),src=Math.floor(w/2)*w+Math.floor((w-1)/2);
  inT[src]=true;const front=[];
  const addF=i=>{const x=i%w,y=(i/w)|0;DIRS.forEach(([dx,dy,b,o])=>{const X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<w&&Y<w&&!inT[Y*w+X])front.push([i,Y*w+X,b,o]);});};
  addF(src);
  while(front.length){const k=Math.floor(r()*front.length),[a,b,bit,ob]=front[k];front.splice(k,1);if(inT[b])continue;
    // evitar cruces de 4 salidas casi siempre
    if(m[a]&&[1,2,4,8].filter(q=>m[a]&q).length>=3&&r()<.85){const alt=front.some(f=>!inT[f[1]]&&f[1]===b&&f[0]!==a);if(alt)continue;}
    m[a]|=bit;m[b]|=ob;inT[b]=true;addF(b);}
  // mezclar: cada casilla con un giro al azar (que la mayoría quede mal)
  const rr=m.map(q=>Math.floor(r()*4));
  let wrong=m.filter((q,i)=>rot(q,rr[i])!==q).length;
  for(let i=0;i<N&&wrong<N*.7;i++)if(rot(m[i],rr[i])===m[i]&&rot(m[i],1)!==m[i]){rr[i]=1+Math.floor(r()*3);if(rot(m[i],rr[i])!==m[i])wrong++;}
  return{w,m,src,rr};
}
const cur=i=>rot(G.m[i],G.r[i]);
const minTaps=(i,r)=>{for(let t=0;t<4;t++)if(rot(G.m[i],r+t)===G.m[i])return t;return 0;};
function flood(){
  const w=G.w,lit=new Set([G.src]),q=[G.src];
  while(q.length){const i=q.shift(),x=i%w,y=(i/w)|0,c=cur(i);
    DIRS.forEach(([dx,dy,b,o])=>{if(!(c&b))return;const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=w||Y>=w)return;const j=Y*w+X;if(lit.has(j)||!(cur(j)&o))return;lit.add(j);q.push(j);});}
  return lit;
}
/* ---------- dibujo ---------- */
function svgFor(mask,isSrc){
  const arms=[[50,50,50,-2],[50,50,102,50],[50,50,50,102],[50,50,-2,50]].filter((a,k)=>mask&(1<<k))
    .map(([a,b,c,d])=>`<line x1="${a}" y1="${b}" x2="${c}" y2="${d}"/>`).join('');
  const leaf=[1,2,4,8].filter(q=>mask&q).length===1;
  return `<svg viewBox="0 0 100 100"><g class="p">${arms}<circle cx="50" cy="50" r="${isSrc?24:leaf?17:13}"/></g>${!isSrc&&leaf?'<circle class="end" cx="50" cy="50" r="7"/>':''}</svg>`;
}
function build(){
  const w=G.w;grid.innerHTML='';grid.style.gridTemplateColumns=`repeat(${w},1fr)`;
  for(let i=0;i<w*w;i++){const d=document.createElement('button');d.className='tbc';d.dataset.i=i;
    d.innerHTML=`<div class="rt" style="transform:rotate(${G.r[i]*90}deg)">${svgFor(G.m[i],i===G.src)}</div>${i===G.src?'<svg class="dropw" viewBox="0 0 100 100"><path class="drop" d="M50 34c7 9 11 14 11 19a11 11 0 0 1-22 0c0-5 4-10 11-19z"/></svg>':''}`;grid.appendChild(d);}
  layout();paint();
}
function layout(){if(!G)return;const W=S.body.clientWidth-12,H=S.body.clientHeight-info.offsetHeight-20,size=Math.min(W,H,600);grid.style.width=grid.style.height=size+'px';}
function paint(){
  const lit=flood(),cells=grid.children;
  for(let i=0;i<cells.length;i++){cells[i].classList.toggle('on',lit.has(i));cells[i].classList.toggle('lk',G.lock.includes(i));}
  const pct=Math.round(lit.size/(G.w*G.w)*100);
  info.innerHTML=`<span>Con agua <b>${pct}%</b></span><span>Giros <b>${G.taps}</b></span>`;
  S.sub.textContent=`${G.w}×${G.w} · tocá para girar`;S.bar.style.width=pct+'%';
  $('#tbHint').innerHTML=`<span>💡</span>Pista (${G.hintsLeft})`;$('#tbHint').disabled=!G.hintsLeft||G.over;$('#tbUndo').disabled=!G.hist.length||G.over;
  return lit;
}
function turn(i,d=1,rec=true){
  G.r[i]+=d;const e=grid.children[i].firstChild;e.style.transform=`rotate(${G.r[i]*90}deg)`;
  if(rec){G.hist.push(i);G.taps++;}
  const before=G.litN,lit=paint();G.litN=lit.size;
  if(lit.size>before&&rec)SFX.place(Math.min(6,Math.ceil((lit.size-before)/2)),1);else SFX.rotate();
  persist();if(lit.size===G.w*G.w)win();
}
grid.addEventListener('click',e=>{const c=e.target.closest('.tbc');if(!c||!G||G.over)return;const i=+c.dataset.i;
  if(G.lock.includes(i)){c.classList.remove('shk');void c.offsetWidth;c.classList.add('shk');return;}turn(i);});
$('#tbUndo').onclick=()=>{if(!G||G.over||!G.hist.length)return;const i=G.hist.pop();turn(i,-1,false);SFX.drop();};
$('#tbHint').onclick=()=>{if(!G||G.over||!G.hintsLeft)return;
  const lit=flood(),cand=[];for(let i=0;i<G.w*G.w;i++)if(!G.lock.includes(i)&&cur(i)!==G.m[i])cand.push(i);if(!cand.length)return;
  // preferir una casilla vecina al agua
  const w=G.w,near=cand.filter(i=>DIRS.some(([dx,dy])=>{const X=i%w+dx,Y=((i/w)|0)+dy;return X>=0&&Y>=0&&X<w&&Y<w&&lit.has(Y*w+X);}));
  const i=(near.length?near:cand)[0];G.hintsLeft--;G.hints++;G.lock.push(i);SFX.hint();turn(i,minTaps(i,G.r[i]),false);};
function persist(){if(!G||G.over)return;L.setCur(G.n,{r:G.r,t:G.taps,h:G.hints,hl:G.hintsLeft,lk:G.lock});}
function start(n,md){
  const g=generate(md,n),sv=L.getCur(n);
  G={n,w:g.w,m:g.m,src:g.src,r:sv?sv.r:g.rr.slice(),taps:sv?sv.t:0,hints:sv?sv.h:0,hintsLeft:sv?sv.hl:(md==='facil'?3:2),lock:sv?sv.lk:[],hist:[],over:false};
  G.min=g.m.reduce((s,q,i)=>s+minTaps(i,g.rr[i]),0);
  build();G.litN=flood().size;requestAnimationFrame(layout);
  L.tutorial(`<h2>Tuberías</h2><p>Tocá un caño para girarlo. El agua sale de la canilla 💧 y avanza por los caños que quedan unidos.</p><p>Ganás cuando el agua llega a <b>todas</b> las casillas. 3 estrellas si lo resolvés con pocos giros y sin pistas.</p>`);
}
function win(){G.over=true;paint();
  const lim3=Math.ceil(G.min*1.25)+2,lim2=G.min*2+4,st=G.hints?(G.taps<=lim2?2:1):(G.taps<=lim3?3:G.taps<=lim2?2:1);
  grid.classList.add('won');setTimeout(()=>grid.classList.remove('won'),900);
  L.win(G.n,st,`<div class="res"><div><b>${G.w}×${G.w}</b><small>grilla</small></div><div><b>${G.taps}</b><small>giros</small></div><div><b>${G.hints}</b><small>pistas</small></div></div>`,`3 estrellas con hasta ${lim3} giros y sin pistas`);}
window.addEventListener('resize',()=>{if(G)layout();});
EXTRA_GAMES.push({id:'tuberias',name:'Tuberías',desc:'Hacé correr el agua',mod:()=>Tuberias,
  art:()=>`<div class="art-tb"><svg viewBox="0 0 100 100" fill="none" stroke-linecap="round"><path d="M70 22H90M78 78V92" stroke="#4a5266" stroke-width="11"/><path d="M10 50H50V14M50 50V80H90" stroke="#3ab0ff" stroke-width="11"/><circle cx="50" cy="50" r="13" fill="#3ab0ff"/><path d="M50 42c4 5 6 8 6 10.5a6 6 0 0 1-12 0c0-2.5 2-5.5 6-10.5z" fill="#fff"/></svg></div>`,
  sub:m=>doneSub(m,'nivel completo','niveles completos')});
return{home:L.home,leave:L.leave,start:L.start,stars:L.stars,maxStars:L.maxStars,next:L.next,summary:L.summary};
})();
