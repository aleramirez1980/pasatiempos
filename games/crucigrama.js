/* =========================================================
   Pasatiempos · Juego 7: Crucigramas
   Los tableros vienen armados en crucigramas_data.js (CW_DATA).
   ========================================================= */
const Cruci=(()=>{
const MODES=['facil','dificil'],MODE_NAME={facil:'Fácil',dificil:'Difícil'};
const LEVELS=100,HELPS={facil:5,dificil:3};
const blankMode=()=>({unlocked:1,stars:{},best:{}});
let CP=store.get('pt_cruci',null)||{mode:'facil',m:{facil:blankMode(),dificil:blankMode()},cur:{},tut:false};
const save=()=>store.set('pt_cruci',CP);
const MD=()=>CP.m[CP.mode];
let G=null;
const wrap=$('#cwWrap'),gridEl=$('#cwGrid'),keysEl=$('#cwKeys');

/* ---------- armado del tablero ---------- */
function load(mode,n){
  const D=CW_DATA[mode],[w,h,list]=D.levels[n-1];
  const cell=Array.from({length:h},()=>Array(w).fill(null));
  const words=list.map(([r,c,d,i],k)=>{const [ans,clue]=D.words[i];const cells=[];
    for(let j=0;j<ans.length;j++){const rr=r+(d?j:0),cc=c+(d?0:j);cells.push([rr,cc]);
      if(!cell[rr][cc])cell[rr][cc]={ch:ans[j],w:[null,null],num:0};cell[rr][cc].w[d]=k;}
    return{k,r,c,d,ans,clue,cells,num:0};});
  // numeración clásica: de arriba abajo y de izquierda a derecha
  let num=0;const starts=new Map();
  for(let r=0;r<h;r++)for(let c=0;c<w;c++){const ws=words.filter(x=>x.r===r&&x.c===c);if(ws.length){num++;cell[r][c].num=num;ws.forEach(x=>x.num=num);}}
  const key=mode+n,saved=CP.cur[key];
  const fill=Array.from({length:h},(_,r)=>Array.from({length:w},(_,c)=>{const ch=saved&&saved.f[r]?saved.f[r][c]:'';return ch&&ch!==' '?ch:'';}));
  const rev=new Set(saved?saved.rv:[]);
  return{mode,n,w,h,cell,words,fill,rev,helps:saved?saved.h:HELPS[mode],checks:saved?saved.ck||0:0,sel:null,dir:0,done:false,solved:new Set()};
}
function persist(){if(!G||G.done)return;
  // cada fila se guarda como texto, con un espacio en las casillas vacías
  CP.cur[G.mode+G.n]={f:G.fill.map(r=>r.map(x=>x||' ').join('')),rv:[...G.rev],h:G.helps,ck:G.checks};
  const ks=Object.keys(CP.cur);while(ks.length>30)delete CP.cur[ks.shift()];save();}

/* ---------- dibujo ---------- */
function layout(){
  if(!G)return;const ww=wrap.clientWidth-8,hh=wrap.clientHeight-8;
  const s=Math.max(18,Math.min(46,Math.floor(Math.min(ww/G.w,hh/G.h))));
  gridEl.style.setProperty('--s',s+'px');gridEl.style.gridTemplateColumns=`repeat(${G.w},${s}px)`;
}
function render(){
  gridEl.innerHTML='';
  for(let r=0;r<G.h;r++)for(let c=0;c<G.w;c++){const x=G.cell[r][c],d=document.createElement('div');
    if(!x){d.className='cwc blk';gridEl.appendChild(d);continue;}
    d.className='cwc';d.dataset.r=r;d.dataset.c=c;
    d.innerHTML=(x.num?`<i>${x.num}</i>`:'')+`<b></b>`;
    d.addEventListener('pointerdown',e=>{e.preventDefault();tap(r,c);});
    gridEl.appendChild(d);}
  layout();paint();
}
const cellEl=(r,c)=>gridEl.children[r*G.w+c];
function curWord(){if(!G.sel)return null;const x=G.cell[G.sel[0]][G.sel[1]];let k=x.w[G.dir];if(k==null){G.dir=1-G.dir;k=x.w[G.dir];}return G.words[k];}
function wordOk(wd){return wd.cells.every(([r,c],j)=>G.fill[r][c]===wd.ans[j]);}
function wordFull(wd){return wd.cells.every(([r,c])=>G.fill[r][c]);}
function paint(){
  const wd=curWord(),inW=new Set(wd?wd.cells.map(([r,c])=>r*100+c):[]);
  const okCells=new Set();G.words.forEach(x=>{if(G.solved.has(x.k))x.cells.forEach(([r,c])=>okCells.add(r*100+c));});
  for(let r=0;r<G.h;r++)for(let c=0;c<G.w;c++){const x=G.cell[r][c];if(!x)continue;const e=cellEl(r,c),v=G.fill[r][c];
    e.querySelector('b').textContent=v;
    e.classList.toggle('word',inW.has(r*100+c));
    e.classList.toggle('sel',!!G.sel&&G.sel[0]===r&&G.sel[1]===c);
    e.classList.toggle('ok',okCells.has(r*100+c));
    e.classList.toggle('rv',G.rev.has(r*100+c));
    // en Fácil se marcan en rojo las letras equivocadas de una palabra completa
    let bad=false;if(v&&v!==x.ch){if(G.mode==='facil')bad=[0,1].some(d=>x.w[d]!=null&&wordFull(G.words[x.w[d]]));else bad=e.classList.contains('bad');}
    e.classList.toggle('bad',bad);}
  const clue=$('#cwClue');
  if(wd){clue.innerHTML=`<b>${wd.num} ${wd.d?'↓':'→'}</b><span>${wd.clue}</span><small>${wd.ans.length} letras</small>`;}
  else clue.innerHTML='<span>Tocá una casilla para empezar</span>';
  const done=G.solved.size;$('#cwSub').textContent=`${MODE_NAME[G.mode]} · ${done} de ${G.words.length} palabras`;
  $('#cwBar').style.width=(done/G.words.length*100)+'%';
  $('#cwHelp').innerHTML=`<span>💡</span>Revelar letra (${G.helps})`;$('#cwHelp').disabled=!G.helps||G.done;
  const ck=$('#cwCheck');ck.classList.toggle('hidden',G.mode!=='dificil');ck.disabled=!G.helps||G.done;
}

/* ---------- interacción ---------- */
function tap(r,c){
  if(G.done)return;const x=G.cell[r][c];
  if(G.sel&&G.sel[0]===r&&G.sel[1]===c){if(x.w[1-G.dir]!=null)G.dir=1-G.dir;}
  else{G.sel=[r,c];if(x.w[G.dir]==null)G.dir=1-G.dir;}
  SFX.tick();paint();
}
function selectWord(k){const wd=G.words[k];G.dir=wd.d;const free=wd.cells.find(([r,c])=>!G.fill[r][c])||wd.cells[0];G.sel=free.slice();paint();}
function step(delta,skipFilled){
  const wd=curWord();if(!wd)return;const i=wd.cells.findIndex(([r,c])=>r===G.sel[0]&&c===G.sel[1]);
  if(skipFilled){
    // avanzar a la casilla siguiente (las fijas se "consumen" al escribir encima la misma letra)
    if(i+1<wd.cells.length){G.sel=wd.cells[i+1].slice();return;}
    const empty=wd.cells.find(([r,c])=>!G.fill[r][c]);if(empty){G.sel=empty.slice();return;}
    // palabra completa pero con errores: quedarse para corregirla
    if(!G.solved.has(wd.k)&&wordFull(wd))return;
    nextWord(1);return;}
  const j=i+delta;if(j>=0&&j<wd.cells.length)G.sel=wd.cells[j].slice();
}
function nextWord(dir){const order=G.words.slice().sort((a,b)=>a.d-b.d||a.num-b.num);const wd=curWord();
  let i=wd?order.indexOf(wd):-1;for(let t=0;t<order.length;t++){i=(i+dir+order.length)%order.length;if(!G.solved.has(order[i].k)){selectWord(order[i].k);return;}}
  if(order.length)selectWord(order[(i+dir+order.length)%order.length].k);}
function type(ch){
  if(!G||G.done)return;if(!G.sel){nextWord(1);}
  let [r,c]=G.sel;
  // casilla fija (ya resuelta o revelada): si escribió esa misma letra, solo avanzar; si no, escribir en la siguiente libre
  if(G.rev.has(r*100+c)||isLocked(r,c)){const same=G.fill[r][c]===ch;step(1,true);paint();if(same)return;
    [r,c]=G.sel;if(G.rev.has(r*100+c)||isLocked(r,c))return;}
  G.fill[r][c]=ch;cellEl(r,c).classList.remove('bad');
  const e=cellEl(r,c);e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop');SFX.pick();
  const was=G.solved.size;check();
  if(!G.done){if(G.solved.size>was){const wd=curWord();if(wd&&G.solved.has(wd.k))nextWord(1);else step(1,true);}else step(1,true);}
  paint();persist();
}
function back(){
  if(!G||G.done||!G.sel)return;const [r,c]=G.sel;
  if(G.fill[r][c]&&!G.rev.has(r*100+c)&&!isLocked(r,c)){G.fill[r][c]='';}
  else{step(-1);const [r2,c2]=G.sel;if(!G.rev.has(r2*100+c2)&&!isLocked(r2,c2))G.fill[r2][c2]='';}
  SFX.drop();check();paint();persist();
}
// las letras de palabras ya resueltas quedan fijas
function isLocked(r,c){const x=G.cell[r][c];return[0,1].some(d=>x.w[d]!=null&&G.solved.has(x.w[d]));}
function check(){
  const newly=[];G.words.forEach(wd=>{const ok=wordOk(wd);if(ok&&!G.solved.has(wd.k)){G.solved.add(wd.k);newly.push(wd);}else if(!ok)G.solved.delete(wd.k);});
  newly.forEach((wd,i)=>celebrate(wd,i));
  if(G.solved.size===G.words.length)setTimeout(win,500);
  else if(G.mode==='dificil'&&G.words.every(wordFull)&&!newly.length)toastMsg('Hay letras incorrectas','usá Comprobar si te trabás');
}
let streak=0;
function celebrate(wd,i){
  streak++;wd.cells.forEach(([r,c],j)=>{const e=cellEl(r,c);setTimeout(()=>{e.classList.remove('flash');void e.offsetWidth;e.classList.add('flash');},j*45);});
  SFX.place(Math.min(streak,6),1);vibrate(15);
  const last=wd.cells[wd.cells.length-1];setTimeout(()=>burstEl(cellEl(last[0],last[1]),wd.ans.length>=7),wd.cells.length*45);
  if(G.solved.size<G.words.length&&(wd.ans.length>=7||streak%3===0))toastMsg(cheer(),wd.ans);
}
function toastMsg(a,b){const wr=wrap.getBoundingClientRect();toast($('#cwToast'),wrap,a,b,wr.width/2,wr.height*.35);}
function reveal(){
  if(!G||G.done||!G.helps)return;let wd=curWord();
  if(!wd||G.solved.has(wd.k)){nextWord(1);wd=curWord();}if(!wd)return;
  let t=wd.cells.find(([r,c])=>G.sel&&r===G.sel[0]&&c===G.sel[1]&&G.fill[r][c]!==G.cell[r][c].ch);
  if(!t)t=wd.cells.find(([r,c])=>G.fill[r][c]!==G.cell[r][c].ch);if(!t)return;
  const [r,c]=t;G.fill[r][c]=G.cell[r][c].ch;G.rev.add(r*100+c);G.helps--;G.sel=[r,c];SFX.hint();
  check();if(!G.done)step(1,true);paint();persist();
}
function checkAll(){
  if(!G||G.done||!G.helps)return;let bad=0;
  for(let r=0;r<G.h;r++)for(let c=0;c<G.w;c++){const x=G.cell[r][c];if(!x)continue;const v=G.fill[r][c];const e=cellEl(r,c);
    if(v&&v!==x.ch){e.classList.add('bad');bad++;}}
  G.helps--;G.checks++;SFX.hint();
  toastMsg(bad?`${bad} ${bad===1?'letra mal':'letras mal'}`:'¡Todo bien hasta ahora!',bad?'marcadas en rojo':'seguí así');
  $('#cwHelp').innerHTML=`<span>💡</span>Revelar letra (${G.helps})`;$('#cwHelp').disabled=!G.helps;$('#cwCheck').disabled=!G.helps;persist();
}
function used(){return HELPS[G.mode]-G.helps;}
function calcStars(u){return u===0?3:u<=2?2:1;}
function win(){
  if(!G||G.done)return;G.done=true;const t=G,u=used(),st=calcStars(u),P=CP.m[t.mode];
  P.stars[t.n]=Math.max(P.stars[t.n]||0,st);P.unlocked=Math.max(P.unlocked,Math.min(LEVELS,t.n+1));
  delete CP.cur[t.mode+t.n];save();SFX.win();confetti();paint();
  setTimeout(()=>{if(G!==t)return;const last=t.n===LEVELS;
    modal(`<h2>¡Crucigrama completo!</h2><div class="stars">${starsHtml(st)}</div>
      <div class="res"><div><b>${t.words.length}</b><small>palabras</small></div><div><b>${u}</b><small>${u===1?'ayuda':'ayudas'}</small></div><div><b>${P.stars[t.n]}★</b><small>tu mejor</small></div></div>
      <p style="color:var(--mute);font-size:12px">3 estrellas sin ayudas · 2 con hasta 2 ayudas</p>`,
      [...(!last?[{label:'Siguiente →',cls:'pri',fn:()=>start(t.n+1)}]:[]),{label:'Volver al menú',cls:last?'pri':'ghost',fn:home}]);},1100);
}
function cluesModal(){
  if(!G)return;const sec=d=>G.words.filter(x=>x.d===d).sort((a,b)=>a.num-b.num).map(x=>
    `<button class="cwli${G.solved.has(x.k)?' ok':''}" data-k="${x.k}"><b>${x.num}</b><span>${x.clue}</span><small>${x.ans.length}</small></button>`).join('');
  modal(`<h2>Definiciones</h2><div class="cwlist"><h3>→ Horizontales</h3>${sec(0)}<h3>↓ Verticales</h3>${sec(1)}</div>`,[{label:'Cerrar',cls:'ghost'}]);
  document.querySelectorAll('.cwli').forEach(b=>b.onclick=()=>{closeModal();selectWord(+b.dataset.k);});
}

/* ---------- teclado ---------- */
function buildKeys(){
  keysEl.innerHTML='';['QWERTYUIOP','ASDFGHJKLÑ','ZXCVBNM⌫'].forEach(row=>{const d=document.createElement('div');d.className='pwkr';
    [...row].forEach(k=>{const b=document.createElement('button');b.className='pwk'+(k==='⌫'?' wide':'');b.textContent=k;
      b.addEventListener('pointerdown',e=>{e.preventDefault();k==='⌫'?back():type(k);});d.appendChild(b);});keysEl.appendChild(d);});
}
document.addEventListener('keydown',e=>{
  if(!G||$('#cw-game').classList.contains('hidden')||modalOpen()||e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.key;
  if(/^[a-zñA-ZÑ]$/.test(k)){e.preventDefault();type(k.toUpperCase());}
  else if(k==='Backspace'){e.preventDefault();back();}
  else if(k==='Tab'||k==='Enter'){e.preventDefault();nextWord(e.shiftKey?-1:1);}
  else if(k.startsWith('Arrow')&&G.sel){e.preventDefault();const d=k==='ArrowRight'||k==='ArrowLeft'?0:1,s=k==='ArrowRight'||k==='ArrowDown'?1:-1;
    if(G.dir!==d&&G.cell[G.sel[0]][G.sel[1]].w[d]!=null){G.dir=d;paint();return;}
    let r=G.sel[0]+(d?s:0),c=G.sel[1]+(d?0:s);while(r>=0&&c>=0&&r<G.h&&c<G.w&&!G.cell[r][c]){r+=d?s:0;c+=d?0:s;}
    if(r>=0&&c>=0&&r<G.h&&c<G.w){G.sel=[r,c];if(G.cell[r][c].w[G.dir]==null)G.dir=1-G.dir;paint();}}
});
window.addEventListener('resize',()=>{if(G&&!$('#cw-game').classList.contains('hidden'))layout();});

/* ---------- partida ---------- */
function start(n){
  closeModal();G=load(CP.mode,n);streak=0;
  G.words.forEach(wd=>{if(wordOk(wd))G.solved.add(wd.k);});
  showScreen('cw-game');$('#cwTitle').textContent='Nivel '+n;buildKeys();render();
  requestAnimationFrame(()=>{layout();nextWord(1);});
  if(!CP.tut){CP.tut=true;save();modal(`<h2>Crucigramas</h2><p>Tocá una casilla y escribí la palabra con el teclado. Tocá la misma casilla otra vez para cambiar entre horizontal y vertical.</p>
    <p>Con <b>📋</b> ves todas las definiciones. Cada palabra correcta se pone verde.</p>
    <p><b>Fácil:</b> las letras equivocadas se marcan en rojo y tenés 5 ayudas.<br><b>Difícil:</b> no hay marcas; tenés 3 ayudas para revelar letras o comprobar todo.</p>
    <p>3 estrellas si lo terminás sin ayudas.</p>`,[{label:'¡A jugar!',cls:'pri'}]);}
}
function buildMenu(){
  const seg=$('#cwSeg');seg.innerHTML='';
  MODES.forEach(md=>{const b=document.createElement('button'),d=Object.keys(CP.m[md].stars).length;b.className=md===CP.mode?'on':'';
    b.innerHTML=`${MODE_NAME[md]}<small>${md==='facil'?'grillas chicas · 5 ayudas':'grillas grandes · 3 ayudas'}${d?' · '+d+'✓':''}</small>`;
    b.onclick=()=>{CP.mode=md;save();buildMenu();};seg.appendChild(b);});
  const P=MD();let done=0,stars=0;for(let n=1;n<=LEVELS;n++)if(P.stars[n]){done++;stars+=P.stars[n];}
  $('#cwDone').textContent=done;$('#cwStars').textContent=stars;$('#cwSBar').style.width=(done/LEVELS*100)+'%';
  const next=(()=>{for(let n=1;n<=P.unlocked;n++)if(!P.stars[n])return n;return -1;})();
  const grid=$('#cwLv');grid.innerHTML='';
  for(let n=1;n<=LEVELS;n++){const b=document.createElement('button');b.className='mlv sq cwl';const [w,h,ws]=CW_DATA[CP.mode].levels[n-1];
    if(n>P.unlocked){b.classList.add('locked');b.innerHTML=`<span class="num">${n}</span><span class="lk">🔒</span>`;
      b.onclick=()=>modal(`<h2>Nivel ${n} bloqueado</h2><p>Completá el nivel ${P.unlocked} en ${MODE_NAME[CP.mode]} para seguir.</p>`,[{label:'Ok',cls:'pri'}]);}
    else{const st=P.stars[n]||0,prog=CP.cur[CP.mode+n];if(n===next)b.classList.add('cur');
      b.innerHTML=`<span class="num">${n}</span><span class="cwm">${ws.length} palabras</span>${st?`<span class="st">${'★'.repeat(st)}${'☆'.repeat(3-st)}</span>`:prog?'<span class="st">en curso</span>':''}`;
      b.onclick=()=>start(n);}
    grid.appendChild(b);}
}
function home(){G=null;closeModal();showScreen('cw-menu');buildMenu();}
$('#cwBack').onclick=()=>{persist();home();};
$('#cwHelp').onclick=reveal;$('#cwCheck').onclick=checkAll;$('#cwList').onclick=cluesModal;
$('#cwPrev').onclick=()=>{if(G)nextWord(-1);};$('#cwNext').onclick=()=>{if(G)nextWord(1);};
$('#cwClue').onclick=()=>{if(!G||!G.sel)return;const x=G.cell[G.sel[0]][G.sel[1]];if(x.w[1-G.dir]!=null){G.dir=1-G.dir;SFX.tick();paint();}};
$('#cwUnlock').onclick=()=>modal(`<h2>¿Desbloquear todo?</h2><p>Vas a poder jugar cualquiera de los ${LEVELS} niveles de este modo.</p>`,[{label:'Desbloquear',cls:'pri',fn:()=>{MD().unlocked=LEVELS;save();buildMenu();}},{label:'Cancelar',cls:'ghost'}]);
$('#cwReset').onclick=()=>modal('<h2>¿Borrar progreso?</h2><p>Se pierden las estrellas y las partidas guardadas de los Crucigramas.</p>',[{label:'Borrar',cls:'pri',fn:()=>{CP.m={facil:blankMode(),dificil:blankMode()};CP.cur={};save();buildMenu();}},{label:'Cancelar',cls:'ghost'}]);

return{home,leave(){persist();G=null;},start,
  stars(){let t=0;MODES.forEach(md=>{const s=CP.m[md].stars;for(const k in s)t+=s[k];});return t;},maxStars:()=>MODES.length*LEVELS*3,
  next(){const P=MD();for(let n=1;n<=P.unlocked;n++)if(!P.stars[n])return n;return LEVELS;},
  summary(){return MODES.map(md=>{const st=CP.m[md].stars;let d=0,t=0;for(const k in st){d++;t+=st[k];}return{label:MODE_NAME[md],done:d,total:LEVELS,stars:t};});}};
})();
