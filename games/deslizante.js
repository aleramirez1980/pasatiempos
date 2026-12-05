/* =========================================================
   Pasatiempos · Juego 4: Deslizante (fichas de una foto que se deslizan)
   ========================================================= */
const Desliz=(()=>{
const LEVELS=100,MODES=['facil','dificil'],MODE_NAME={facil:'Fácil',dificil:'Difícil'},SIZE={facil:3,dificil:4};
const blankMode=()=>({unlocked:1,stars:{},best:{}});
let SP=store.get('pt_desliz',null)||{mode:'facil',m:{facil:blankMode(),dificil:blankMode()},cur:null,tut:false,nums:true};
const save=()=>store.set('pt_desliz',SP);
const MD=()=>SP.m[SP.mode];
// fotos con buena luz y contraste (las muy oscuras o lisas son imposibles de rearmar)
const GOOD=[0,1,2,3,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,31,32,33,34,35,37,39,40,41,42,43,44,45,46,47,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,68,69,71,72,74,75,76,77,79,80,81,82,83,84,85,86,87,88,89,91,93,94,95,96,97,98,99];
const PERM={facil:shuffle(GOOD.slice(),mulberry32(4242)),dificil:shuffle(GOOD.slice(),mulberry32(31337))};
const photoOf=(n,mode)=>PERM[mode][(n-1)%GOOD.length];
const photoUrl=p=>'photos/p'+String(p+1).padStart(3,'0')+'.jpg';
const spritePos=p=>`${(p%10)/9*100}% ${Math.floor(p/10)/9*100}%`;
const shuffleMoves=(n,mode)=>mode==='facil'?Math.min(220,14+n*3):Math.min(600,40+n*6);
let D=null,token=0;
const boardEl=$('#slBoard'),wrap=$('#slWrap');

/* ---------- lógica ---------- */
function neighbors(p,sz){const r=Math.floor(p/sz),c=p%sz,o=[];if(r>0)o.push(p-sz);if(r<sz-1)o.push(p+sz);if(c>0)o.push(p-1);if(c<sz-1)o.push(p+1);return o;}
const isSolved=a=>a.every((v,i)=>v===i);
function manhattan(a,sz){let d=0;a.forEach((v,i)=>{if(v===a.length-1)return;d+=Math.abs(Math.floor(v/sz)-Math.floor(i/sz))+Math.abs(v%sz-i%sz);});return d;}
function scramble(n,mode,sz){
  const N=sz*sz,r=mulberry32((Date.now()^(n*131))>>>0),K=shuffleMoves(n,mode);let a;
  do{a=[...Array(N).keys()];let b=N-1,prev=-1;
    for(let i=0;i<K;i++){const nb=neighbors(b,sz).filter(p=>p!==prev),p=nb[Math.floor(r()*nb.length)];a[b]=a[p];a[p]=N-1;prev=b;b=p;}
  }while(isSolved(a)||manhattan(a,sz)<2);
  return a;
}

/* ---------- partida ---------- */
function start(n,fresh){
  const mode=SP.mode,sz=SIZE[mode],my=++token,photo=photoOf(n,mode);
  let st=null;const c=SP.cur;
  if(!fresh&&c&&c.mode===mode&&c.n===n&&Array.isArray(c.arr)&&c.arr.length===sz*sz)st=c;
  const arr=st?st.arr.slice():scramble(n,mode,sz);
  D={n,mode,sz,N:sz*sz,arr,moves:st?st.moves:0,time:st?st.time:0,ref:st?st.ref:manhattan(arr,sz),photo,started:!!(st&&st.moves),won:false,best:0,half:false};
  D.best=arr.filter((v,i)=>v===i&&v!==D.N-1).length;
  showScreen('sl-game');$('#slTitle').textContent='Nivel '+n;$('#slSub').textContent=`${MODE_NAME[mode]} · ${sz}×${sz} · ${D.N-1} fichas`;
  $('#slHint').textContent='Tocá una ficha al lado del hueco para moverla';
  boardEl.innerHTML='<div class="sl-load">Cargando foto…</div>';hud();
  const im=new Image();im.onload=()=>{if(my!==token)return;render();
    if(!SP.tut){SP.tut=true;save();modal(`<h2>Deslizante</h2><p>La foto está cortada en fichas y falta una. Tocá una ficha que esté en la misma fila o columna que el hueco para <b>deslizarla</b>.</p><p>Rearmá la foto con la menor cantidad de movimientos. Las fichas que quedan en su lugar se marcan en <b>dorado</b>.</p><p>Mantené apretado 👁 para ver la foto completa.</p>`,[{label:'¡Dale!',cls:'pri'}]);}};
  im.onerror=()=>{if(my===token)boardEl.innerHTML='<div class="sl-load">No se pudo cargar la foto.</div>';};im.src=photoUrl(photo);
  if(n<LEVELS){const pre=new Image();pre.src=photoUrl(photoOf(n+1,mode));}
}
function geom(){const W=wrap.clientWidth-12,H=wrap.clientHeight-12,B=Math.floor(Math.min(W,H,520)),g=D.won?0:(D.sz===3?6:5),T=(B-g*(D.sz+1))/D.sz;return{B,g,T};}
function render(){
  const{B,g,T}=geom();boardEl.innerHTML='';boardEl.style.width=boardEl.style.height=B+'px';boardEl.classList.toggle('nonums',!SP.nums);boardEl.classList.toggle('done',D.won);
  for(let id=0;id<D.N;id++){const t=document.createElement('div'),r=Math.floor(id/D.sz),c=id%D.sz;t.className='slt'+(id===D.N-1?' gap':'');t.dataset.id=id;
    t.style.width=t.style.height=T+'px';t.style.backgroundImage=`url(${photoUrl(D.photo)})`;t.style.backgroundSize=`${D.sz*T}px ${D.sz*T}px`;t.style.backgroundPosition=`${-c*T}px ${-r*T}px`;
    t.innerHTML=`<span>${id+1}</span>`;if(id!==D.N-1)t.addEventListener('click',()=>tap(id));boardEl.appendChild(t);}
  const pv=document.createElement('div');pv.className='sl-peek';pv.style.backgroundImage=`url(${photoUrl(D.photo)})`;boardEl.appendChild(pv);
  place(true);
}
function place(instant){
  const{g,T}=geom();
  [...boardEl.querySelectorAll('.slt')].forEach(t=>{const id=+t.dataset.id,p=D.arr.indexOf(id),r=Math.floor(p/D.sz),c=p%D.sz,hr=Math.floor(id/D.sz),hc=id%D.sz;
    if(instant)t.style.transition='none';t.style.transform=`translate(${g+c*(T+g)}px,${g+r*(T+g)}px)`;
    t.style.width=t.style.height=T+'px';t.style.backgroundSize=`${D.sz*T}px ${D.sz*T}px`;t.style.backgroundPosition=`${-hc*T}px ${-hr*T}px`;
    if(instant){void t.offsetWidth;t.style.transition='';}
    t.classList.toggle('ok',!D.won&&id!==D.N-1&&p===id);});
}
function tap(id){
  if(!D||D.won||modalOpen())return;const p=D.arr.indexOf(id),b=D.arr.indexOf(D.N-1),sz=D.sz;
  const sameRow=Math.floor(p/sz)===Math.floor(b/sz),sameCol=p%sz===b%sz;
  if(!sameRow&&!sameCol){const t=boardEl.querySelector(`.slt[data-id="${id}"]`);t.classList.remove('nope');void t.offsetWidth;t.classList.add('nope');SFX.tick();return;}
  const step=sameRow?Math.sign(p-b):Math.sign(p-b)*sz;let q=b,count=0;
  while(q!==p){D.arr[q]=D.arr[q+step];D.arr[q+step]=D.N-1;q+=step;count++;}
  D.moves+=count;D.started=true;place(false);SFX.pick();
  const ok=D.arr.filter((v,i)=>v===i&&v!==D.N-1).length;
  if(ok>D.best){setTimeout(()=>SFX.place(1,1),90);
    if(!D.half&&ok>=Math.ceil((D.N-1)/2)&&!isSolved(D.arr)){D.half=true;msg('¡Vas por la mitad!');}}
  D.best=Math.max(D.best,ok);
  hud();persist();
  if(isSolved(D.arr))win();
}
function msg(m,sub){const wr=wrap.getBoundingClientRect(),r=boardEl.getBoundingClientRect();toast($('#slToast'),wrap,m,sub,wr.width/2,r.top-wr.top+r.height*.4);}
function persist(){if(D&&!D.won){SP.cur={mode:D.mode,n:D.n,arr:D.arr,moves:D.moves,time:D.time,ref:D.ref};save();}}
function hud(){if(!D)return;const ok=D.arr.filter((v,i)=>v===i&&v!==D.N-1).length;
  $('#slMoves').textContent=D.moves;$('#slTime').textContent=fmtTime(D.time);$('#slPct').textContent=`${ok}/${D.N-1}`;$('#slBar').style.width=(ok/(D.N-1)*100)+'%';
  $('#slNums').classList.toggle('on',SP.nums);}
setInterval(()=>{if(D&&D.started&&!D.won&&!document.hidden&&!$('#sl-game').classList.contains('hidden')&&!modalOpen()){D.time++;$('#slTime').textContent=fmtTime(D.time);if(D.time%5===0)persist();}},1000);

function calcStars(){if(D.moves<=D.ref*2+8)return 3;if(D.moves<=D.ref*4+20)return 2;return 1;}
function win(){
  const d=D;d.won=true;SP.cur=null;const st=calcStars(),P=SP.m[d.mode];
  P.stars[d.n]=Math.max(P.stars[d.n]||0,st);const b=P.best[d.n];
  if(!b||d.moves<b.moves||(d.moves===b.moves&&d.time<b.time))P.best[d.n]={moves:d.moves,time:d.time};
  P.unlocked=Math.max(P.unlocked,Math.min(LEVELS,d.n+1));save();
  setTimeout(()=>{if(D!==d)return;boardEl.classList.add('done');place(false);boardEl.querySelectorAll('.slt').forEach(t=>t.classList.remove('ok'));
    burstEl(boardEl,true);SFX.win();confetti();vibrate([20,40,20]);},280);
  setTimeout(()=>{if(D!==d)return;const bb=P.best[d.n],last=d.n===LEVELS;
    modal(`<h2>${last?'¡Completaste los 100!':'¡Nivel '+d.n+' completo!'}</h2><div class="stars">${starsHtml(st)}</div>
      <div class="res"><div><b>${d.moves}</b><small>movimientos</small></div><div><b>${fmtTime(d.time)}</b><small>tiempo</small></div></div>
      <p style="color:var(--mute);font-size:12px">Para 3 estrellas: ${d.ref*2+8} movimientos o menos</p>
      <p style="color:var(--mute);font-size:12px">Mejor marca: ${bb.moves} mov · ${fmtTime(bb.time)}</p>`,
      [...(last?[]:[{label:'Siguiente nivel →',cls:'pri',fn:()=>start(d.n+1,true)}]),{label:'Ver la foto',cls:'ghost',fn:()=>{$('#slHint').textContent='Tocá la foto para continuar';}},{label:'Volver al menú',fn:home}]);
    d.showWin=true;},1500);
}
boardEl.addEventListener('click',()=>{if(D&&D.won&&D.showWin&&!modalOpen()){D.showWin=false;win2();}});
function win2(){const d=D,P=SP.m[d.mode],st=P.stars[d.n]||1;modal(`<h2>Nivel ${d.n} completo</h2><div class="stars">${starsHtml(st)}</div>`,[...(d.n<LEVELS?[{label:'Siguiente nivel →',cls:'pri',fn:()=>start(d.n+1,true)}]:[]),{label:'Volver al menú',fn:home}]);}

/* ---------- menú de niveles ---------- */
function buildMenu(){
  const seg=$('#slSeg');seg.innerHTML='';
  MODES.forEach(md=>{const b=document.createElement('button'),d=Object.keys(SP.m[md].stars).length,z=SIZE[md];b.className=md===SP.mode?'on':'';
    b.innerHTML=`${MODE_NAME[md]}<small>${z}×${z} · ${z*z-1} fichas${d?' · '+d+'✓':''}</small>`;b.onclick=()=>{SP.mode=md;save();buildMenu();};seg.appendChild(b);});
  const P=MD();let done=0,stars=0;for(let n=1;n<=LEVELS;n++)if(P.stars[n]){done++;stars+=P.stars[n];}
  $('#slDone').textContent=done;$('#slStars').textContent=stars;$('#slSBar').style.width=done+'%';
  const next=(()=>{for(let n=1;n<=P.unlocked;n++)if(!P.stars[n])return n;return -1;})();
  const grid=$('#slGrid');grid.innerHTML='';
  for(let n=1;n<=LEVELS;n++){const b=document.createElement('button');b.className='mlv sq';
    if(n>P.unlocked){b.classList.add('locked');b.innerHTML=`<span class="num">${n}</span><span class="lk">🔒</span>`;
      b.onclick=()=>modal(`<h2>Nivel ${n} bloqueado</h2><p>Completá el nivel ${P.unlocked} en ${MODE_NAME[SP.mode]} para seguir avanzando.</p>`,[{label:'Ok',cls:'pri'}]);}
    else{const st=P.stars[n]||0;if(n===next)b.classList.add('cur');
      b.innerHTML=(st?`<span class="mth" style="background-position:${spritePos(photoOf(n,SP.mode))}"></span>`:`<span class="mbk sl"></span>`)+
        `<span class="num">${n}</span>${st?`<span class="st">${'★'.repeat(st)}${'☆'.repeat(3-st)}</span>`:''}`;
      b.onclick=()=>start(n);}
    grid.appendChild(b);}
  if(next>8){const el=grid.children[next-1];setTimeout(()=>el&&el.scrollIntoView({block:'center'}),30);}
}
function home(){if(D)persist();D=null;++token;closeModal();showScreen('sl-menu');buildMenu();}

$('#slBack').onclick=home;
const peekBtn=$('#slPeek');
const setPeek=v=>{if(!D)return;peekBtn.classList.toggle('on',v);boardEl.classList.toggle('peek',v);};
peekBtn.addEventListener('pointerdown',e=>{e.preventDefault();setPeek(true);});
['pointerup','pointerleave','pointercancel'].forEach(ev=>peekBtn.addEventListener(ev,()=>setPeek(false)));
peekBtn.addEventListener('contextmenu',e=>e.preventDefault());
$('#slNums').onclick=()=>{SP.nums=!SP.nums;save();boardEl.classList.toggle('nonums',!SP.nums);hud();SFX.select();};
$('#slRestart').onclick=()=>{if(!D)return;modal('<h2>¿Reiniciar?</h2><p>Se vuelven a mezclar las fichas.</p>',[{label:'Sí, reiniciar',cls:'pri',fn:()=>{SP.cur=null;start(D.n,true);}},{label:'Cancelar',cls:'ghost'}]);};
$('#slUnlock').onclick=()=>modal('<h2>¿Desbloquear todo?</h2><p>Vas a poder jugar cualquiera de los 100 niveles de este modo sin seguir el orden.</p>',[{label:'Desbloquear',cls:'pri',fn:()=>{MD().unlocked=LEVELS;save();buildMenu();}},{label:'Cancelar',cls:'ghost'}]);
$('#slReset').onclick=()=>modal('<h2>¿Borrar progreso?</h2><p>Se pierden las estrellas y marcas del Deslizante.</p>',[{label:'Borrar',cls:'pri',fn:()=>{SP.m={facil:blankMode(),dificil:blankMode()};SP.cur=null;save();buildMenu();}},{label:'Cancelar',cls:'ghost'}]);
window.addEventListener('resize',()=>{if(D&&!$('#sl-game').classList.contains('hidden')&&boardEl.querySelector('.slt'))render();});

return{home,leave(){if(D)persist();D=null;++token;},start,
  stars(){let t=0;MODES.forEach(md=>{const s=SP.m[md].stars;for(const k in s)t+=s[k];});return t;},maxStars:()=>MODES.length*LEVELS*3,
  next(){const P=MD();for(let n=1;n<=P.unlocked;n++)if(!P.stars[n])return n;return LEVELS;},
  summary(){return MODES.map(md=>{const st=SP.m[md].stars;let d=0,t=0;for(const k in st){d++;t+=st[k];}return{label:`${MODE_NAME[md]} ${SIZE[md]}×${SIZE[md]}`,done:d,total:LEVELS,stars:t};});}};
})();
