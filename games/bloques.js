/* =========================================================
   Pasatiempos · Bloques
   Encajá piezas en un tablero de 8×8; las filas y columnas completas se borran.
   ========================================================= */
const Bloques=(()=>{
const N=8,MILES=[300,700,1500,3000,5000,8000,12000],MODES=['facil','dificil'],MODE_NAME={facil:'Fácil',dificil:'Difícil'};
const COLORS=['#ff7a59','#4cc9f0','#80ed99','#ffd166','#c77dff','#f72585','#06d6a0','#4895ef'];
const P=s=>s.split('|').map((r,y)=>[...r].map((c,x)=>c==='#'?[x,y]:null)).flat().filter(Boolean);
const EASY=['#','##','#|#','###','#|#|#','##|##','##|#.','##|.#','#.|##','.#|##','###|.#.','####','#|#|#|#'].map(P);
const HARD=EASY.concat(['#####','#|#|#|#|#','###|###|###','###|#..|#..','###|..#|..#','#..|#..|###','..#|..#|###','##.|.##','.##|##.','#.|##|.#','.#|##|#.','###|#..','###|..#','#..|###','..#|###','#.#|###'].map(P));
let ST=store.get('pt_bloques',null)||{mode:'facil',m:{facil:{best:0,games:0},dificil:{best:0,games:0}},cur:{},tut:false};
const save=()=>store.set('pt_bloques',ST);
let G=null,dragInfo=null;
const S=makeScreen('bq',{tools:`<button class="tool" id="bqUndo"><span>↩️</span>Deshacer</button><button class="tool" id="bqNew"><span>🔄</span>Nueva partida</button>`});
S.back.onclick=()=>go('');
S.body.insertAdjacentHTML('beforeend',`<div class="seg bqseg" id="bqSeg"></div><div id="bqScore"><div><small>Puntos</small><b id="bqPts">0</b></div><div><small>Récord</small><b id="bqBest">0</b></div></div><div id="bqBoard"></div><div id="bqTray"></div>`);
const boardEl=$('#bqBoard'),tray=$('#bqTray');

function rnd(){return Math.random();}
function newPieces(){const set=ST.mode==='facil'?EASY:HARD;G.tray=[0,1,2].map(()=>{const i=Math.floor(rnd()*set.length);return{cells:set[i],c:Math.floor(rnd()*COLORS.length)};});
  // en Fácil, si ninguna entra, se cambia una por un cuadradito
  if(ST.mode==='facil'&&!G.tray.some(p=>fitsAnywhere(p.cells)))G.tray[0]={cells:EASY[0],c:0};}
function fits(cells,ox,oy){return cells.every(([x,y])=>{const a=ox+x,b=oy+y;return a>=0&&b>=0&&a<N&&b<N&&G.b[b][a]<0;});}
function fitsAnywhere(cells){for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(fits(cells,x,y))return true;return false;}
function layout(){const W=S.body.clientWidth-16,H=S.body.clientHeight-$('#bqScore').offsetHeight-$('#bqSeg').offsetHeight-30;
  const s=Math.max(26,Math.min(50,Math.floor(Math.min((W-8-2*(N-1))/N,(H-8-2*(N-1))/(N+3.1)))));G.s=s;boardEl.style.setProperty('--s',s+'px');tray.style.setProperty('--ps',Math.floor(s*.55)+'px');tray.style.height=(s*2.9)+'px';}
function render(){
  boardEl.innerHTML='';for(let i=0;i<N*N;i++){const d=document.createElement('div');d.className='bqc';boardEl.appendChild(d);}
  paint();renderTray();
}
function paint(){
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const d=boardEl.children[y*N+x],v=G.b[y][x];d.style.background=v>=0?COLORS[v]:'';d.classList.toggle('on',v>=0);}
  $('#bqPts').textContent=G.score;$('#bqBest').textContent=Math.max(ST.m[ST.mode].best,G.score);
  S.title.textContent='Bloques';S.sub.textContent=`${MODE_NAME[ST.mode]} · ★ ${starsOf(ST.mode)} de ${MILES.length}`;
  const next=MILES.find(v=>v>Math.max(ST.m[ST.mode].best,G.score));S.bar.style.width=(next?Math.min(1,G.score/next):1)*100+'%';
  const ub=$('#bqUndo');ub.classList.toggle('hidden',ST.mode!=='facil');ub.innerHTML=`<span>↩️</span>Deshacer (${G.undos})`;ub.disabled=!G.undos||!G.prev;
  const seg=$('#bqSeg');seg.innerHTML='';MODES.forEach(md=>{const b=document.createElement('button');b.className=md===ST.mode?'on':'';b.innerHTML=`${MODE_NAME[md]}<small>${md==='facil'?'piezas chicas · deshacer':'todas las piezas'}</small>`;b.onclick=()=>switchMode(md);seg.appendChild(b);});
}
function renderTray(){
  tray.innerHTML='';G.tray.forEach((p,i)=>{const slot=document.createElement('div');slot.className='bqslot';
    if(p){const w=Math.max(...p.cells.map(c=>c[0]))+1,h=Math.max(...p.cells.map(c=>c[1]))+1,pc=document.createElement('div');pc.className='bqp'+(fitsAnywhere(p.cells)?'':' no');
      pc.style.gridTemplateColumns=`repeat(${w},var(--ps))`;pc.style.gridTemplateRows=`repeat(${h},var(--ps))`;
      p.cells.forEach(([x,y])=>{const c=document.createElement('i');c.style.gridColumn=x+1;c.style.gridRow=y+1;c.style.background=COLORS[p.c];pc.appendChild(c);});
      slot.appendChild(pc);slot.addEventListener('pointerdown',e=>startDrag(e,i));}
    tray.appendChild(slot);});
}
/* ---------- arrastrar piezas ---------- */
function startDrag(e,i){
  if(!G||G.over)return;e.preventDefault();const p=G.tray[i];if(!p)return;const s=G.s;
  const w=Math.max(...p.cells.map(c=>c[0]))+1,h=Math.max(...p.cells.map(c=>c[1]))+1;
  const fl=document.createElement('div');fl.className='bqfloat';fl.style.gridTemplateColumns=`repeat(${w},${s}px)`;fl.style.gridTemplateRows=`repeat(${h},${s}px)`;
  p.cells.forEach(([x,y])=>{const c=document.createElement('i');c.style.gridColumn=x+1;c.style.gridRow=y+1;c.style.background=COLORS[p.c];fl.appendChild(c);});
  document.body.appendChild(fl);tray.children[i].classList.add('drag');
  dragInfo={i,p,fl,w,h,ox:null,oy:null};moveDrag(e);SFX.pick();
  const mv=ev=>moveDrag(ev),up=ev=>{window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);endDrag(ev);};
  window.addEventListener('pointermove',mv);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);
}
function moveDrag(e){if(!dragInfo)return;const s=G.s,{fl,w,h}=dragInfo;
  // la pieza se ve por encima del dedo para que no la tape
  const left=e.clientX-w*s/2,top=e.clientY-h*s-s*1.2;fl.style.left=left+'px';fl.style.top=top+'px';
  const r=boardEl.getBoundingClientRect(),ox=Math.round((left-r.left)/s),oy=Math.round((top-r.top)/s);
  const ok=fits(dragInfo.p.cells,ox,oy);dragInfo.ox=ok?ox:null;dragInfo.oy=ok?oy:null;
  [...boardEl.children].forEach(c=>c.classList.remove('ghost','clr'));
  if(ok){dragInfo.p.cells.forEach(([x,y])=>{const c=boardEl.children[(oy+y)*N+ox+x];c.classList.add('ghost');c.style.setProperty('--g',COLORS[dragInfo.p.c]);});
    // marcar las líneas que se borrarían
    const tmp=G.b.map(r=>r.slice());dragInfo.p.cells.forEach(([x,y])=>tmp[oy+y][ox+x]=1);
    for(let y=0;y<N;y++)if(tmp[y].every(v=>v>=0))for(let x=0;x<N;x++)boardEl.children[y*N+x].classList.add('clr');
    for(let x=0;x<N;x++)if(tmp.every(r=>r[x]>=0))for(let y=0;y<N;y++)boardEl.children[y*N+x].classList.add('clr');}
}
function endDrag(){if(!dragInfo)return;const {i,p,fl,ox,oy}=dragInfo;fl.remove();[...boardEl.children].forEach(c=>c.classList.remove('ghost','clr'));
  tray.children[i]&&tray.children[i].classList.remove('drag');dragInfo=null;
  if(ox===null){SFX.drop();return;}place(i,p,ox,oy);}
function place(i,p,ox,oy){
  G.prev=JSON.stringify({b:G.b,tray:G.tray,score:G.score,combo:G.combo});
  p.cells.forEach(([x,y])=>G.b[oy+y][ox+x]=p.c);G.tray[i]=null;G.score+=p.cells.length;SFX.place(1,1);
  const rows=[],cols=[];for(let y=0;y<N;y++)if(G.b[y].every(v=>v>=0))rows.push(y);for(let x=0;x<N;x++)if(G.b.every(r=>r[x]>=0))cols.push(x);
  const lines=rows.length+cols.length;
  if(lines){G.combo++;const pts=Math.round(lines*N*10*(1+(lines-1)*.5)*(1+(G.combo-1)*.25));G.score+=pts;
    const cells=new Set();rows.forEach(y=>{for(let x=0;x<N;x++)cells.add(y*N+x);});cols.forEach(x=>{for(let y=0;y<N;y++)cells.add(y*N+x);});
    paint();// mostrar la pieza puesta antes de borrar
    cells.forEach(k=>{const d=boardEl.children[k];d.classList.remove('pop');void d.offsetWidth;d.classList.add('pop');G.b[Math.floor(k/N)][k%N]=-1;});
    setTimeout(()=>{if(G)paint();},230);
    const br=boardEl.getBoundingClientRect();burst(br.left+br.width/2,br.top+br.height/2,lines*14,lines>=2);SFX.place(Math.min(6,lines+G.combo),1);vibrate(20);
    S.toast(lines>=3?'¡Increíble!':lines===2?'¡Doble!':cheer(),`+${pts}${G.combo>1?` · combo ×${G.combo}`:''}`);}
  else G.combo=0;
  if(G.tray.every(x=>!x))newPieces();
  if(!lines)paint();renderTray();checkMiles();
  setTimeout(()=>{if(!G||G.over)return;const live=G.tray.filter(Boolean);if(live.length&&!live.some(q=>fitsAnywhere(q.cells)))gameOver();else persist();},lines?260:40);
}
function checkMiles(){const M=ST.m[ST.mode],before=M.best;if(G.score>M.best){const passed=MILES.filter(v=>v>before&&v<=G.score);M.best=G.score;save();
  if(passed.length){SFX.win();confetti();S.toast('¡Nueva estrella!',`${passed[passed.length-1]} puntos`);}}}
function gameOver(){G.over=true;const M=ST.m[ST.mode];M.games++;delete ST.cur[ST.mode];save();SFX.miss();renderTray();
  setTimeout(()=>modal(`<h2>No entran más piezas</h2><div class="res"><div><b>${G.score}</b><small>puntos</small></div><div><b>${M.best}</b><small>récord</small></div><div><b>${starsOf(ST.mode)}★</b><small>de ${MILES.length}</small></div></div><p style="color:var(--mute);font-size:12px">Estrellas al llegar a ${MILES.join(', ')} puntos</p>`,
    [{label:'Jugar otra vez',cls:'pri',fn:newGame},{label:'Volver a la portada',cls:'ghost',fn:()=>go('')}]),600);}
function persist(){if(!G||G.over)return;ST.cur[ST.mode]={b:G.b,tray:G.tray,score:G.score,combo:G.combo,undos:G.undos};save();}
function newGame(){closeModal();G={b:[...Array(N)].map(()=>Array(N).fill(-1)),tray:[],score:0,combo:0,undos:ST.mode==='facil'?3:0,prev:null,over:false,s:G?G.s:40};newPieces();render();layout();persist();}
function load(){const c=ST.cur[ST.mode];if(c){G={...c,prev:null,over:false,s:40};render();layout();}else newGame();}
function switchMode(md){if(md===ST.mode)return;persist();ST.mode=md;save();SFX.select();load();}
const starsOf=md=>MILES.filter(v=>ST.m[md].best>=v).length;
$('#bqNew').onclick=()=>modal('<h2>¿Nueva partida?</h2><p>Se pierde la partida actual.</p>',[{label:'Empezar de nuevo',cls:'pri',fn:newGame},{label:'Cancelar',cls:'ghost'}]);
$('#bqUndo').onclick=()=>{if(!G||!G.prev||!G.undos)return;const p=JSON.parse(G.prev);Object.assign(G,p);G.prev=null;G.undos--;SFX.drop();paint();renderTray();persist();};
window.addEventListener('resize',()=>{if(G&&!$('#bq-game').classList.contains('hidden')){layout();}});
const api={
  home(){showScreen('bq-game');if(!G)load();else{render();}requestAnimationFrame(()=>{layout();});
    if(!ST.tut){ST.tut=true;save();modal(`<h2>Bloques</h2><p>Arrastrá las piezas de abajo al tablero. Cuando completás una fila o una columna, se borra y sumás puntos.</p><p>Borrar varias juntas o en jugadas seguidas da combos. El juego termina cuando ninguna pieza entra.</p><p>Ganás estrellas al llegar a ${MILES[0]}, ${MILES[1]}, ${MILES[2]}… puntos.</p>`,[{label:'¡A jugar!',cls:'pri'}]);}},
  leave(){persist();},
  stars(){return MODES.reduce((a,md)=>a+starsOf(md),0);},maxStars:()=>MODES.length*MILES.length,
  summary(){return MODES.map(md=>({label:MODE_NAME[md],best:ST.m[md].best,stars:starsOf(md)}));}};
EXTRA_GAMES.push({id:'bloques',name:'Bloques',desc:'Encajá y borrá líneas',mod:()=>api,
  art:()=>{const m='..##....|..##..#.|######.#|.#....##|##.###..'.split('|');const cs=['#ff7a59','#4cc9f0','#80ed99','#ffd166','#c77dff'];
    return`<div class="art-bq"><div class="g">${m.map((r,y)=>[...r].map((c,x)=>`<i style="${c==='#'?'background:'+cs[(x+y*3)%5]:''}"></i>`).join('')).join('')}</div></div>`;},
  sub:m=>{const b=Math.max(...m.summary().map(s=>s.best));return b?`Récord: ${b} puntos`:'¡Encajá las piezas!';},
  prog:m=>`<div class="pchips">${m.summary().map(s=>`<div class="pchip">${s.label}: récord <b>${s.best}</b> · ★ ${s.stars}</div>`).join('')}</div>`});
return api;
})();
