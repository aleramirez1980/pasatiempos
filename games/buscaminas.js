/* =========================================================
   Pasatiempos · Buscaminas
   El primer toque siempre es seguro. Toque largo (o modo 🚩) pone bandera.
   ========================================================= */
const Minas=(()=>{
let G=null,timer=null;
const L=makeLevelGame({key:'bm',store:'pt_minas',name:'el Buscaminas',logo:['BUSCA','MINAS'],
  sub:'Despejá el campo sin pisar ninguna mina · 100 niveles por modo',
  modes:{facil:{name:'Fácil',desc:'campos chicos'},dificil:{name:'Difícil',desc:'campos grandes'}},
  tools:`<button class="tool" id="bmFlag"><span>🚩</span>Modo bandera</button>`,
  levelInfo:(md,n)=>{const c=cfgFor(md,n);return c.m+' 💣';},
  onStart:start,onLeave(){stopTimer();G=null;}});
const S=L.scr;
S.body.insertAdjacentHTML('beforeend',`<div id="bmGrid"></div>`);
const gridEl=$('#bmGrid');

function cfgFor(md,n){const t=(n-1)/99;
  if(md==='facil'){const w=8+Math.round(t*2),h=9+Math.round(t*4);return{w,h,m:Math.round(w*h*(.11+t*.05))};}
  const w=10+Math.round(t*2),h=14+Math.round(t*4);return{w,h,m:Math.round(w*h*(.15+t*.05))};}
const nb=(x,y)=>{const o=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const a=x+dx,b=y+dy;if(a>=0&&b>=0&&a<G.w&&b<G.h)o.push([a,b]);}return o;};
function plant(sx,sy){
  const r=mulberry32(G.seed+sx*131+sy*17),cells=[];
  for(let y=0;y<G.h;y++)for(let x=0;x<G.w;x++)if(Math.abs(x-sx)>1||Math.abs(y-sy)>1)cells.push([x,y]);
  shuffle(cells,r).slice(0,G.m).forEach(([x,y])=>G.mine[y][x]=true);
  for(let y=0;y<G.h;y++)for(let x=0;x<G.w;x++)G.num[y][x]=nb(x,y).filter(([a,b])=>G.mine[b][a]).length;
  G.planted=true;
}
function layout(){if(!G)return;const w=S.body.clientWidth-10,h=S.body.clientHeight-10;const s=Math.max(22,Math.min(46,Math.floor(Math.min(w/G.w,h/G.h))));gridEl.style.setProperty('--s',s+'px');gridEl.style.gridTemplateColumns=`repeat(${G.w},${s}px)`;}
function render(){gridEl.innerHTML='';for(let y=0;y<G.h;y++)for(let x=0;x<G.w;x++){const d=document.createElement('div');d.className='bmc';bindCell(d,x,y);gridEl.appendChild(d);}paint();layout();}
const cell=(x,y)=>gridEl.children[y*G.w+x];
function paint(){
  for(let y=0;y<G.h;y++)for(let x=0;x<G.w;x++){const d=cell(x,y),o=G.open[y][x],f=G.flag[y][x];
    d.className='bmc'+(o?' op n'+G.num[y][x]:'')+(f&&!o?' fl':'')+(G.lost&&G.mine[y][x]?' mine':'')+(G.boom&&G.boom[0]===x&&G.boom[1]===y?' boom':'')+(G.lost&&f&&!G.mine[y][x]?' wrong':'');
    d.textContent=o&&G.num[y][x]?G.num[y][x]:(f&&!o?'🚩':(G.lost&&G.mine[y][x]?'💣':''));}
  const flags=G.flag.flat().filter(Boolean).length;
  S.sub.textContent=`💣 ${G.m-flags} · ${fmtSecs(G.time)}`;S.bar.style.width=(G.opened/(G.w*G.h-G.m)*100)+'%';
  $('#bmFlag').classList.toggle('on',G.flagMode);
}
/* toque corto: abrir · toque largo: bandera */
function bindCell(d,x,y){
  let t=null,long=false;
  d.addEventListener('pointerdown',e=>{e.preventDefault();long=false;t=setTimeout(()=>{long=true;toggleFlag(x,y);vibrate(25);},380);});
  const up=e=>{if(t){clearTimeout(t);t=null;}if(!long&&e.type==='pointerup')tap(x,y);long=false;};
  d.addEventListener('pointerup',up);d.addEventListener('pointerleave',()=>{if(t){clearTimeout(t);t=null;}});d.addEventListener('pointercancel',up);
  d.addEventListener('contextmenu',e=>{e.preventDefault();});
}
function toggleFlag(x,y){if(!G||G.over||G.open[y][x])return;G.flag[y][x]=!G.flag[y][x];SFX.rotate();paint();}
function tap(x,y){
  if(!G||G.over)return;
  if(G.flagMode&&!G.open[y][x]){toggleFlag(x,y);return;}
  if(G.flag[y][x])return;
  if(!G.planted){plant(x,y);startTimer();}
  if(G.open[y][x]){// abrir vecinos si ya están todas las banderas
    const n=nb(x,y);if(G.num[y][x]&&n.filter(([a,b])=>G.flag[b][a]).length===G.num[y][x]){let any=false;n.forEach(([a,b])=>{if(!G.open[b][a]&&!G.flag[b][a]){any=true;reveal(a,b);}});if(any)after();}
    return;}
  reveal(x,y);after();
}
function reveal(x,y){
  if(G.over||G.open[y][x]||G.flag[y][x])return;
  if(G.mine[y][x]){G.lost=true;G.over=true;G.boom=[x,y];return;}
  const st=[[x,y]];while(st.length){const [a,b]=st.pop();if(G.open[b][a]||G.flag[b][a])continue;G.open[b][a]=true;G.opened++;
    if(!G.num[b][a])nb(a,b).forEach(([c,d])=>{if(!G.open[d][c]&&!G.mine[d][c])st.push([c,d]);});}
}
function after(){
  if(G.lost){stopTimer();paint();SFX.miss();vibrate([60,40,60]);const r=cell(...G.boom).getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,30,true);
    L.lose(G.n,`<h2>¡Boom! 💣</h2><p>Pisaste una mina. Despejaste el ${Math.round(G.opened/(G.w*G.h-G.m)*100)}% del campo.</p>`);return;}
  SFX.pick();paint();
  if(G.opened===G.w*G.h-G.m)return win();
  const pct=G.opened/(G.w*G.h-G.m);if(pct>=.5&&!G.half){G.half=true;S.toast(cheer(),'¡mitad del campo!');}
}
function win(){
  G.over=true;stopTimer();for(let y=0;y<G.h;y++)for(let x=0;x<G.w;x++)if(G.mine[y][x])G.flag[y][x]=true;paint();
  const safe=G.w*G.h-G.m,t3=Math.round(safe*.55),t2=Math.round(safe*1.1),st=G.time<=t3?3:G.time<=t2?2:1,P=L.P();
  if(!P.best[G.n]||G.time<P.best[G.n])P.best[G.n]=G.time;
  L.win(G.n,st,`<div class="res"><div><b>${fmtSecs(G.time)}</b><small>tiempo</small></div><div><b>${G.m}</b><small>minas</small></div><div><b>${fmtSecs(P.best[G.n])}</b><small>tu mejor</small></div></div>`,
    `3 estrellas en menos de ${fmtSecs(t3)} · 2 en menos de ${fmtSecs(t2)}`);
}
function startTimer(){stopTimer();timer=setInterval(()=>{if(!G||G.over||document.hidden||$('#modal').classList.contains('show'))return;G.time++;paint();},1000);}
function stopTimer(){if(timer)clearInterval(timer);timer=null;}
$('#bmFlag').onclick=()=>{if(!G)return;G.flagMode=!G.flagMode;SFX.tick();paint();};
function start(n,md){
  const c=cfgFor(md,n),mk=v=>Array.from({length:c.h},()=>Array(c.w).fill(v));stopTimer();
  G={n,...c,seed:(md==='facil'?3:9)*100000+n*977,mine:mk(false),num:mk(0),open:mk(false),flag:mk(false),opened:0,planted:false,over:false,lost:false,time:0,flagMode:false};
  render();requestAnimationFrame(layout);
  L.tutorial(`<h2>Buscaminas</h2><p>Tocá una casilla para despejarla. Los números dicen cuántas minas hay alrededor.</p><p>Mantené apretado (o usá <b>🚩 Modo bandera</b>) para marcar una mina. Tocando un número con todas sus banderas puestas se abren los vecinos.</p><p>El primer toque nunca es una mina. Las estrellas dependen del tiempo.</p>`);
}
window.addEventListener('resize',()=>{if(G)layout();});

EXTRA_GAMES.push({id:'buscaminas',name:'Buscaminas',desc:'Esquivá las minas',mod:()=>Minas,
  art:()=>{return`<div class="art-bm"><div class="g">${['1','1','2','·','1','🚩','3','·','1','2','🚩','·','','1','1','·'].map(x=>x==='·'?'<i class="c"></i>':`<i class="o n${x}">${x}</i>`).join('')}</div></div>`;},
  sub:m=>doneSub(m,'campo despejado','campos despejados')});
return{home:L.home,leave:L.leave,start:L.start,stars:L.stars,maxStars:L.maxStars,next:L.next,summary:L.summary};
})();
