/* =========================================================
   Pasatiempos · Juego 5: 2048 (juntá fichas iguales hasta llegar a 2048)
   ========================================================= */
const N2=(()=>{
const MODES=['facil','dificil'],MODE_NAME={facil:'Fácil',dificil:'Difícil'},SIZE={facil:5,dificil:4},UNDOS={facil:3,dificil:0};
const MILES=[128,256,512,1024,2048,4096,8192];
const blankMode=()=>({best:0,maxTile:0,games:0});
let ST=store.get('pt_2048',null)||{mode:'facil',m:{facil:blankMode(),dificil:blankMode()},cur:{},tut:false};
const save=()=>store.set('pt_2048',ST);
let Gm=null,busy=false,nextId=1;
const boardEl=$('#n2Board'),wrap=$('#n2Wrap');
const VEC=[[-1,0],[0,1],[1,0],[0,-1]];

/* ---------- partida ---------- */
function newState(mode){const n=SIZE[mode];return{vals:Array.from({length:n},()=>Array(n).fill(0)),score:0,undos:UNDOS[mode],over:false,won2048:false};}
function load(){
  const mode=ST.mode,n=SIZE[mode];let s=ST.cur[mode];
  if(!s||!Array.isArray(s.vals)||s.vals.length!==n){s=newState(mode);ST.cur[mode]=s;addRandom(s.vals);addRandom(s.vals);ST.m[mode].games++;save();}
  Gm={mode,n,score:s.score,undos:s.undos,over:s.over,won2048:!!s.won2048,hist:null,cells:null};
  build(s.vals);hud();
}
function addRandom(vals){const n=vals.length,e=[];for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(!vals[r][c])e.push([r,c]);if(!e.length)return null;
  const[r,c]=e[Math.floor(Math.random()*e.length)];vals[r][c]=Math.random()<.9?2:4;return[r,c];}
const valsOf=()=>Gm.cells.map(row=>row.map(t=>t?t.v:0));
function persist(){ST.cur[Gm.mode]={vals:valsOf(),score:Gm.score,undos:Gm.undos,over:Gm.over,won2048:Gm.won2048};
  const M=ST.m[Gm.mode];if(Gm.score>M.best)M.best=Gm.score;save();}

/* ---------- dibujo ---------- */
function geom(){const W=wrap.clientWidth-12,H=wrap.clientHeight-12,B=Math.floor(Math.min(W,H,500)),g=Gm.n===5?7:9,T=(B-g*(Gm.n+1))/Gm.n;return{B,g,T};}
function build(vals){
  const{B,g,T}=geom(),n=Gm.n;boardEl.innerHTML='';boardEl.style.width=boardEl.style.height=B+'px';
  for(let r=0;r<n;r++)for(let c=0;c<n;c++){const e=document.createElement('div');e.className='n2c';e.style.cssText=`width:${T}px;height:${T}px;transform:translate(${g+c*(T+g)}px,${g+r*(T+g)}px)`;boardEl.appendChild(e);}
  Gm.cells=vals.map((row,r)=>row.map((v,c)=>v?mkTile(v,r,c,false):null));
}
function mkTile(v,r,c,isNew){
  const{g,T}=geom(),el=document.createElement('div');el.className='n2t';el.style.width=el.style.height=T+'px';
  const t={id:nextId++,v,r,c,el};paint(t);el.style.transform=`translate(${g+c*(T+g)}px,${g+r*(T+g)}px)`;
  if(isNew)el.classList.add('new');boardEl.appendChild(el);return t;
}
function paint(t){const{T}=geom(),d=String(t.v).length;t.el.textContent=t.v;t.el.dataset.v=Math.min(t.v,8192);
  t.el.style.fontSize=Math.round(T*(d<=2?.46:d===3?.38:d===4?.3:.25))+'px';}
function moveEl(t){const{g,T}=geom();t.el.style.transform=`translate(${g+t.c*(T+g)}px,${g+t.r*(T+g)}px)`;}

/* ---------- jugada ---------- */
function move(dir){
  if(!Gm||busy||Gm.over||modalOpen())return;
  const n=Gm.n,[dr,dc]=VEC[dir],cells=Gm.cells,before={vals:valsOf(),score:Gm.score};
  const rows=[...Array(n).keys()],cols=[...Array(n).keys()];if(dr===1)rows.reverse();if(dc===1)cols.reverse();
  const merged=new Set(),dying=[];let moved=false,gained=0,newMax=0;
  for(const r of rows)for(const c of cols){const t=cells[r][c];if(!t)continue;
    let nr=r,nc=c,into=null;
    while(true){const rr=nr+dr,cc=nc+dc;if(rr<0||rr>=n||cc<0||cc>=n)break;const o=cells[rr][cc];
      if(!o){nr=rr;nc=cc;continue;}
      if(o.v===t.v&&!merged.has(o))into=o;break;}
    if(into){cells[r][c]=null;t.r=into.r;t.c=into.c;into.v*=2;merged.add(into);dying.push([t,into]);gained+=into.v;newMax=Math.max(newMax,into.v);moved=true;}
    else if(nr!==r||nc!==c){cells[r][c]=null;cells[nr][nc]=t;t.r=nr;t.c=nc;moved=true;}
  }
  if(!moved){boardEl.classList.remove('bump');void boardEl.offsetWidth;boardEl.classList.add('bump');return;}
  Gm.hist=before;busy=true;
  cells.forEach(row=>row.forEach(t=>t&&moveEl(t)));dying.forEach(([t])=>moveEl(t));SFX.pick();
  setTimeout(()=>{
    dying.forEach(([t,into])=>{t.el.remove();paint(into);into.el.classList.remove('merge');void into.el.offsetWidth;into.el.classList.add('merge');});
    if(gained){Gm.score+=gained;floatScore(gained);SFX.place(Math.min(8,Math.log2(newMax)-2),1);}
    const vals=valsOf(),pos=addRandom(vals);if(pos){const[r,c]=pos;cells[r][c]=mkTile(vals[r][c],r,c,true);}
    milestone(newMax);
    if(!canMove()){Gm.over=true;setTimeout(gameOver,500);}
    persist();hud();busy=false;
  },115);
}
function canMove(){const n=Gm.n,c=Gm.cells;for(let r=0;r<n;r++)for(let k=0;k<n;k++){const t=c[r][k];if(!t)return true;
  if(k<n-1&&c[r][k+1]&&c[r][k+1].v===t.v)return true;if(r<n-1&&c[r+1][k]&&c[r+1][k].v===t.v)return true;}return false;}
function milestone(v){
  if(!v)return;const M=ST.m[Gm.mode];
  if(v>M.maxTile){M.maxTile=v;save();
    if(MILES.includes(v)){const t=Gm.cells.flat().find(x=>x&&x.v===v);if(t)burstEl(t.el,v>=1024);vibrate(20);
      msg(`¡Llegaste a ${v}!`,v<2048?`★ ganaste una estrella`:'');
      if(v===2048&&!Gm.won2048){Gm.won2048=true;SFX.win();confetti();
        setTimeout(()=>modal(`<h2>¡2048!</h2><div class="stars">${starsHtml(3)}</div><p>Lo lograste${Gm.mode==='dificil'?' en el modo difícil':''}. Podés seguir jugando para llegar a 4096.</p>`,[{label:'Seguir jugando',cls:'pri'},{label:'Nueva partida',fn:()=>newGame(true)}]),900);}}}
}
function floatScore(n){const f=document.createElement('div');f.className='n2float';f.textContent='+'+n;$('#n2ScoreChip').appendChild(f);setTimeout(()=>f.remove(),800);}
function msg(m,sub){const wr=wrap.getBoundingClientRect(),r=boardEl.getBoundingClientRect();toast($('#n2Toast'),wrap,m,sub,wr.width/2,r.top-wr.top+r.height*.35);}
function hud(){if(!Gm)return;const M=ST.m[Gm.mode];$('#n2Score').textContent=Gm.score;$('#n2Best').textContent=Math.max(M.best,Gm.score);
  $('#n2Sub').textContent=`${MODE_NAME[Gm.mode]} · ${Gm.n}×${Gm.n}${M.maxTile?' · ficha máx. '+M.maxTile:''}`;
  const u=$('#n2Undo');u.classList.toggle('hidden',UNDOS[Gm.mode]===0);u.innerHTML=`<span>↶</span>Deshacer (${Gm.undos})`;u.disabled=!Gm.undos;}
function gameOver(){
  const M=ST.m[Gm.mode],rec=Gm.score>=M.best&&Gm.score>0;SFX.miss();
  modal(`<h2>${rec?'¡Nuevo récord!':'Fin de la partida'}</h2><div class="res"><div><b>${Gm.score}</b><small>puntos</small></div><div><b>${Math.max(...valsOf().flat())}</b><small>ficha más alta</small></div><div><b>${M.best}</b><small>récord</small></div></div>
    <p style="color:var(--mute);font-size:12px">No quedan movimientos posibles.</p>`,
    [{label:'Nueva partida',cls:'pri',fn:()=>newGame(true)},...(Gm.undos&&Gm.hist?[{label:`Deshacer el último (${Gm.undos})`,fn:undo}]:[]),{label:'Cerrar',cls:'ghost'}]);
}
function undo(){if(!Gm||busy||!Gm.undos||!Gm.hist)return;Gm.undos--;Gm.score=Gm.hist.score;Gm.over=false;build(Gm.hist.vals);Gm.hist=null;persist();hud();SFX.rotate();}
function newGame(force){const mode=ST.mode;ST.cur[mode]=null;save();load();if(force)SFX.select();}

/* ---------- controles ---------- */
let sw=null;
wrap.addEventListener('pointerdown',e=>{if(!Gm)return;sw={x:e.clientX,y:e.clientY,id:e.pointerId};});
wrap.addEventListener('pointerup',e=>{if(!sw||e.pointerId!==sw.id)return;const dx=e.clientX-sw.x,dy=e.clientY-sw.y;sw=null;
  if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;move(Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0));});
wrap.addEventListener('pointercancel',()=>sw=null);
document.addEventListener('keydown',e=>{
  if($('#n2-game').classList.contains('hidden'))return;
  const m={ArrowUp:0,ArrowRight:1,ArrowDown:2,ArrowLeft:3,w:0,d:1,s:2,a:3,W:0,D:1,S:2,A:3}[e.key];
  if(m!==undefined){e.preventDefault();move(m);}
});
function setMode(md){ST.mode=md;save();document.querySelectorAll('#n2Seg button').forEach(b=>b.classList.toggle('on',b.dataset.m===md));load();}
document.querySelectorAll('#n2Seg button').forEach(b=>b.addEventListener('click',()=>{SFX.select();setMode(b.dataset.m);}));
$('#n2Undo').onclick=undo;
$('#n2New').onclick=()=>modal('<h2>¿Nueva partida?</h2><p>Se pierde la partida actual (tu récord queda guardado).</p>',[{label:'Sí, empezar de nuevo',cls:'pri',fn:()=>newGame(true)},{label:'Cancelar',cls:'ghost'}]);
$('#n2Help').onclick=help;
function help(){modal(`<h2>Cómo se juega</h2><p>Deslizá el dedo (o usá las flechas) para mover <b>todas</b> las fichas. Cuando dos fichas iguales se tocan, se <b>juntan</b> en una que vale el doble.</p>
  <p>Después de cada jugada aparece una ficha nueva. ¡Llegá a <b>2048</b> antes de que se llene el tablero!</p>
  <p><b>Fácil:</b> tablero de 5×5 y 3 "deshacer" por partida. <b>Difícil:</b> el clásico 4×4, sin ayudas.</p>
  <p>Ganás una estrella la primera vez que llegás a 128, 256, 512, 1024, 2048, 4096 y 8192 en cada modo.</p>`,[{label:'¡A jugar!',cls:'pri'}]);}
window.addEventListener('resize',()=>{if(Gm&&!$('#n2-game').classList.contains('hidden'))build(valsOf());});

const starsOf=md=>MILES.filter(v=>ST.m[md].maxTile>=v).length;
return{
  home(){showScreen('n2-game');document.querySelectorAll('#n2Seg button').forEach(b=>b.classList.toggle('on',b.dataset.m===ST.mode));load();if(!ST.tut){ST.tut=true;save();help();}},
  leave(){if(Gm)persist();Gm=null;},
  stars(){return MODES.reduce((a,md)=>a+starsOf(md),0);},maxStars:()=>MODES.length*MILES.length,
  next(){return null;},
  summary(){return MODES.map(md=>({label:`${MODE_NAME[md]} ${SIZE[md]}×${SIZE[md]}`,best:ST.m[md].best,maxTile:ST.m[md].maxTile,stars:starsOf(md)}));}
};
})();
