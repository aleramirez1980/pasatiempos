/* =========================================================
   Pasatiempos · Juego 2: Memotest (encontrar las parejas)
   ========================================================= */
const Memo=(()=>{
const LEVELS=100,MODES=['facil','dificil'],MODE_NAME={facil:'Fácil',dificil:'Difícil'};
// [hasta nivel, pares, columnas, filas] para cada modo
const TIERS={facil:[[20,6,3,4],[45,8,4,4],[75,10,4,5],[100,12,4,6]],
             dificil:[[20,10,4,5],[45,12,4,6],[75,15,5,6],[100,18,6,6]]};
const cfg=(n,mode)=>{for(const[u,p,c,r]of TIERS[mode||MP.mode])if(n<=u)return{pairs:p,cols:c,rows:r};return{pairs:18,cols:6,rows:6};};
const SUITS=['♥','♦','♣','♠'];
const blankMode=()=>({unlocked:1,stars:{},best:{}});
let MP=store.get('pt_memo2',null)||{mode:'facil',m:{facil:blankMode(),dificil:blankMode()},tut:false};
(()=>{const old=store.get('pt_memo',null);if(old&&old.stars&&!store.get('pt_memo2',null)){MP.m.facil={unlocked:old.unlocked,stars:old.stars,best:old.best};MP.tut=old.tut;}})();
const MM=()=>MP.m[MP.mode];
const save=()=>store.set('pt_memo2',MP);
let M=null;
const boardEl=$('#mmBoard'),wrap=$('#mmWrap');

function photosFor(n,k,mode){return shuffle([...Array(PHOTOS).keys()],mulberry32(n*104729+(mode==='dificil'?99991:7))).slice(0,k);}
function spritePos(p){return`${(p%10)/9*100}% ${Math.floor(p/10)/9*100}%`;}

function start(n){
  const mode=MP.mode,c=cfg(n,mode),ph=photosFor(n,c.pairs,mode);
  const deck=shuffle(ph.flatMap((p,i)=>[{p,s:SUITS[i%4]},{p,s:SUITS[i%4]}]));
  M={n,mode,...c,deck,first:null,lock:false,tries:0,found:0,time:0,started:false,won:false,hints:0,streak:0};
  showScreen('mm-game');$('#mmTitle').textContent='Nivel '+n;$('#mmSub').textContent=`${MODE_NAME[mode]} · ${c.pairs} parejas`;
  $('#mmHint').textContent='Dá vuelta dos cartas y encontrá las parejas';
  render();hud();
  if(!MP.tut){MP.tut=true;save();modal(`<h2>Memotest</h2><p>Tocá una carta para darla vuelta y después otra. Si muestran la <b>misma foto</b>, formaste una pareja y quedan a la vista.</p><p>Si no coinciden, se vuelven a tapar: ¡tratá de recordar dónde estaba cada una!</p>`,[{label:'¡Dale!',cls:'pri'}]);}
}
function render(){
  boardEl.innerHTML='';
  M.deck.forEach((d,i)=>{const b=document.createElement('button');b.className='mcd';b.setAttribute('aria-label','Carta');
    b.innerHTML=`<div class="mi"><div class="mback"><span>✦</span></div><div class="mface"><div class="mph" style="background-position:${spritePos(d.p)}"></div><span class="msuit${d.s==='♣'||d.s==='♠'?' blk':''}">${d.s}</span></div></div>`;
    b.addEventListener('click',()=>tap(i));d.el=b;d.up=false;d.done=false;boardEl.appendChild(b);});
  layout();
}
function layout(){
  if(!M)return;const W=wrap.clientWidth-12,H=wrap.clientHeight-12;let cols=M.cols,rows=M.rows;if(W>H*1.15)[cols,rows]=[rows,cols];
  const g=cols>=6?6:8,w=Math.max(30,Math.floor(Math.min((W-g*(cols-1))/cols,((H-g*(rows-1))/rows)/1.25,150)));
  boardEl.style.setProperty('--w',w+'px');boardEl.style.setProperty('--g',g+'px');boardEl.style.gridTemplateColumns=`repeat(${cols},${w}px)`;
}
function tap(i){
  const m=M;if(!m||m.won||m.lock)return;const d=m.deck[i];if(d.up||d.done)return;
  d.up=true;d.el.classList.add('up');SFX.flip();m.started=true;
  if(m.first===null){m.first=i;return;}
  const a=m.deck[m.first];m.first=null;m.tries++;
  if(a.p===d.p){
    a.done=d.done=true;m.found++;m.streak++;
    setTimeout(()=>{if(M!==m)return;
      a.el.classList.add('done');d.el.classList.add('done');SFX.place(m.streak,1);vibrate(18);
      burstEl(a.el,m.streak>=3);burstEl(d.el,m.streak>=3);
      if(m.found<m.pairs){let sub='';if(m.streak>=3)sub=`racha ×${m.streak}`;else if(m.found===Math.ceil(m.pairs/2))sub='¡ya vas por la mitad!';
        const r=d.el.getBoundingClientRect(),wr=wrap.getBoundingClientRect();
        toast($('#mmToast'),wrap,m.streak>=2?cheer():'¡Pareja!',sub,r.left-wr.left+r.width/2,r.top-wr.top);}
      hud();if(m.found===m.pairs)win();},380);
  }else{
    m.streak=0;m.lock=true;
    setTimeout(()=>{if(M!==m)return;a.el.classList.add('bad');d.el.classList.add('bad');SFX.miss();
      setTimeout(()=>{if(M!==m)return;a.up=d.up=false;a.el.classList.remove('up','bad');d.el.classList.remove('up','bad');m.lock=false;},430);},650);
  }
  hud();
}
function peek(){
  const m=M;if(!m||m.won||m.lock)return;m.hints++;m.lock=true;m.started=true;SFX.hint();
  const shown=m.deck.filter(d=>!d.up&&!d.done);shown.forEach(d=>d.el.classList.add('up'));
  setTimeout(()=>{if(M!==m)return;shown.forEach(d=>d.el.classList.remove('up'));setTimeout(()=>{if(M===m)m.lock=false;},380);},1300);hud();
}
function hud(){if(!M)return;$('#mmTries').textContent=M.tries;$('#mmTime').textContent=fmtTime(M.time);
  $('#mmPairs').textContent=`${M.found}/${M.pairs}`;$('#mmBar').style.width=(M.found/M.pairs*100)+'%';
  $('#mmPeek').innerHTML=`<span>👁</span>Espiar${M.hints?' ('+M.hints+')':''}`;}
setInterval(()=>{if(M&&M.started&&!M.won&&!document.hidden&&!$('#mm-game').classList.contains('hidden')&&!modalOpen()){M.time++;$('#mmTime').textContent=fmtTime(M.time);}},1000);

function calcStars(){const p=M.pairs;if(M.hints===0&&M.tries<=Math.ceil(p*1.75))return 3;if(M.hints<=1&&M.tries<=Math.ceil(p*2.6))return 2;return 1;}
function win(){
  const m=M;m.won=true;const st=calcStars(),n=m.n,P=MP.m[m.mode];
  P.stars[n]=Math.max(P.stars[n]||0,st);const b=P.best[n];
  if(!b||m.tries<b.tries||(m.tries===b.tries&&m.time<b.time))P.best[n]={tries:m.tries,time:m.time};
  P.unlocked=Math.max(P.unlocked,Math.min(LEVELS,n+1));save();
  setTimeout(()=>{if(M!==m)return;SFX.win();confetti();},250);
  setTimeout(()=>{if(M!==m)return;const bb=P.best[n],last=n===LEVELS;
    modal(`<h2>${last?'¡Completaste los 100!':'¡Nivel '+n+' completo!'}</h2><div class="stars">${starsHtml(st)}</div>
      <div class="res"><div><b>${m.tries}</b><small>intentos</small></div><div><b>${fmtTime(m.time)}</b><small>tiempo</small></div><div><b>${m.hints}</b><small>espiadas</small></div></div>
      <p style="color:var(--mute);font-size:12px">Para 3 estrellas: ${Math.ceil(m.pairs*1.75)} intentos o menos, sin espiar</p>
      <p style="color:var(--mute);font-size:12px">Mejor marca: ${bb.tries} intentos · ${fmtTime(bb.time)}</p>`,
      [...(last?[]:[{label:'Siguiente nivel →',cls:'pri',fn:()=>start(n+1)}]),{label:'Jugar de nuevo',cls:'ghost',fn:()=>start(n)},{label:'Volver al menú',fn:home}]);},1100);
}

/* ---------- menú de niveles ---------- */
function buildMenu(){
  const seg=$('#mmSeg');seg.innerHTML='';
  MODES.forEach(md=>{const b=document.createElement('button'),d=Object.keys(MP.m[md].stars).length,t=TIERS[md];b.className=md===MP.mode?'on':'';
    b.innerHTML=`${MODE_NAME[md]}<small>${t[0][1]} a ${t[t.length-1][1]} parejas${d?' · '+d+'✓':''}</small>`;b.onclick=()=>{MP.mode=md;save();buildMenu();};seg.appendChild(b);});
  const P=MM();let done=0,stars=0;for(let n=1;n<=LEVELS;n++)if(P.stars[n]){done++;stars+=P.stars[n];}
  $('#mmDone').textContent=done;$('#mmStars').textContent=stars;$('#mmSBar').style.width=(done/LEVELS*100)+'%';
  const next=(()=>{for(let n=1;n<=P.unlocked;n++)if(!P.stars[n])return n;return -1;})();
  const grid=$('#mmGrid');grid.innerHTML='';
  for(let n=1;n<=LEVELS;n++){const b=document.createElement('button'),c=cfg(n);b.className='mlv';
    if(n>P.unlocked){b.classList.add('locked');b.innerHTML=`<span class="num">${n}</span><span class="lk">🔒</span>`;
      b.onclick=()=>modal(`<h2>Nivel ${n} bloqueado</h2><p>Completá el nivel ${P.unlocked} en ${MODE_NAME[MP.mode]} para seguir avanzando.</p>`,[{label:'Ok',cls:'pri'}]);}
    else{const st=P.stars[n]||0;if(n===next)b.classList.add('cur');
      b.innerHTML=(st?`<span class="mth" style="background-position:${spritePos(photosFor(n,1,MP.mode)[0])}"></span>`:`<span class="mbk"></span>`)+
        `<span class="num">${n}</span><span class="pp">${c.pairs} pares</span>${st?`<span class="st">${'★'.repeat(st)}${'☆'.repeat(3-st)}</span>`:''}`;
      b.onclick=()=>start(n);}
    grid.appendChild(b);}
  if(next>8){const el=grid.children[next-1];setTimeout(()=>el&&el.scrollIntoView({block:'center'}),30);}
}
function home(){M=null;closeModal();showScreen('mm-menu');buildMenu();}

$('#mmBack').onclick=home;
$('#mmPeek').onclick=peek;
$('#mmRestart').onclick=()=>{if(!M)return;modal('<h2>¿Reiniciar?</h2><p>Se mezclan de nuevo todas las cartas.</p>',[{label:'Sí, reiniciar',cls:'pri',fn:()=>start(M.n)},{label:'Cancelar',cls:'ghost'}]);};
$('#mmUnlock').onclick=()=>modal('<h2>¿Desbloquear todo?</h2><p>Vas a poder jugar cualquiera de los 100 niveles de este modo sin seguir el orden.</p>',[{label:'Desbloquear',cls:'pri',fn:()=>{MM().unlocked=LEVELS;save();buildMenu();}},{label:'Cancelar',cls:'ghost'}]);
$('#mmReset').onclick=()=>modal('<h2>¿Borrar progreso?</h2><p>Se pierden las estrellas y marcas del Memotest.</p>',[{label:'Borrar',cls:'pri',fn:()=>{MP.m={facil:blankMode(),dificil:blankMode()};save();buildMenu();}},{label:'Cancelar',cls:'ghost'}]);
window.addEventListener('resize',()=>{if(M&&!$('#mm-game').classList.contains('hidden'))layout();});

return{home,leave(){M=null;},start,
  stars(){let t=0;MODES.forEach(md=>{const s=MP.m[md].stars;for(const k in s)t+=s[k];});return t;},maxStars:()=>MODES.length*LEVELS*3,
  next(){const P=MM();for(let n=1;n<=P.unlocked;n++)if(!P.stars[n])return n;return LEVELS;},
  summary(){return MODES.map(md=>{const st=MP.m[md].stars;let d=0,t=0;for(const k in st){d++;t+=st[k];}return{label:MODE_NAME[md],done:d,total:LEVELS,stars:t};});}};
})();
