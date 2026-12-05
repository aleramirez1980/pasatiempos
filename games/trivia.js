/* =========================================================
   Pasatiempos · Juego 6: Trivia (preguntas y respuestas)
   ========================================================= */
const Trivia=(()=>{
const PER=10,MODES=['facil','dificil'],MODE_NAME={facil:'Fácil',dificil:'Difícil'};
const CFG={facil:{opts:3,secs:20,helps:2},dificil:{opts:4,secs:15,helps:0}};
const CAT={geo:['🌍','Geografía','#3fa3d8'],his:['📜','Historia','#c48a3a'],cie:['🔬','Ciencia','#3a9d4f'],
           dep:['⚽','Deportes','#e8553c'],art:['🎨','Arte y cultura','#a463f2'],var:['🎲','Variedades','#d0a227'],
           gas:['🍽️','Comidas','#e07b39']};
// banderas simplificadas en SVG (los emojis de banderas no se ven en Windows)
const FLAG=(()=>{const b3=(a,b,c,v)=>v?`<rect width="10" height="20" fill="${a}"/><rect x="10" width="10" height="20" fill="${b}"/><rect x="20" width="10" height="20" fill="${c}"/>`
    :`<rect width="30" height="6.67" fill="${a}"/><rect y="6.67" width="30" height="6.67" fill="${b}"/><rect y="13.33" width="30" height="6.67" fill="${c}"/>`;
  const ve=Array.from({length:8},(_,i)=>{const a=Math.PI*(1.13+i*.105);return`<circle cx="${(15+5*Math.cos(a)).toFixed(2)}" cy="${(14.6+5*Math.sin(a)).toFixed(2)}" r=".55" fill="#fff"/>`;}).join('');
  const uy=Array.from({length:9},(_,i)=>`<rect y="${(i*20/9).toFixed(2)}" width="30" height="${(20/9).toFixed(2)}" fill="${i%2?'#0038a8':'#fff'}"/>`).join('');
  const f={ar:b3('#74acdf','#fff','#74acdf')+'<circle cx="15" cy="10" r="2.2" fill="#f6b40e"/>',
    ve:b3('#ffcc00','#00247d','#cf142b')+ve,
    cl:'<rect width="30" height="10" fill="#fff"/><rect y="10" width="30" height="10" fill="#d52b1e"/><rect width="10" height="10" fill="#0039a6"/><polygon fill="#fff" points="5.00,2.00 5.71,4.03 7.85,4.07 6.14,5.37 6.76,7.43 5.00,6.20 3.24,7.43 3.86,5.37 2.15,4.07 4.29,4.03"/>',
    pe:b3('#d91023','#fff','#d91023',1),
    co:'<rect width="30" height="10" fill="#fcd116"/><rect y="10" width="30" height="5" fill="#003893"/><rect y="15" width="30" height="5" fill="#ce1126"/>',
    bo:b3('#d52b1e','#f9e300','#007934'),
    ec:'<rect width="30" height="10" fill="#ffdd00"/><rect y="10" width="30" height="5" fill="#034ea2"/><rect y="15" width="30" height="5" fill="#ed1c24"/><circle cx="15" cy="10" r="2.6" fill="#8a5a2b"/>',
    py:b3('#d52b1e','#fff','#0038a8')+'<circle cx="15" cy="10" r="2" fill="none" stroke="#1a6b2f" stroke-width=".8"/>',
    br:'<rect width="30" height="20" fill="#009c3b"/><polygon points="15,2.2 27.5,10 15,17.8 2.5,10" fill="#ffdf00"/><circle cx="15" cy="10" r="4.4" fill="#002776"/>',
    uy:uy+'<rect width="11.5" height="11.1" fill="#fff"/><circle cx="5.75" cy="5.55" r="2.6" fill="#fcd116"/>',
    mx:b3('#006847','#fff','#ce1126',1)+'<circle cx="15" cy="10" r="2" fill="#8a5a2b"/>'};
  return k=>f[k]?`<svg class="flag" viewBox="0 0 30 20">${f[k]}</svg>`:'';})();
const TOPICS=[['gen','General'],['ar','Argentina'],['ve','Venezuela'],['cl','Chile'],['pe','Perú'],['co','Colombia'],
  ['bo','Bolivia'],['ec','Ecuador'],['py','Paraguay'],['br','Brasil'],['uy','Uruguay'],['mx','México']];
const TNAME=Object.fromEntries(TOPICS);
const ticon=t=>t==='gen'?'<span class="globe">🌎</span>':FLAG(t);
// arma los niveles: mezcla cada categoría y las intercala para que cada nivel sea variado
const parse=txt=>(txt||'').trim().split('\n').filter(Boolean).map(l=>{const p=l.split('|');return{cat:p[0],q:p[1],ok:p[2],bad:p.slice(3)};});
function deal(rows,seed){const r=mulberry32(seed),by={};rows.forEach(x=>(by[x.cat]=by[x.cat]||[]).push(x));
  const cats=shuffle(Object.keys(by),r);cats.forEach(c=>shuffle(by[c],r));
  const out=[];while(cats.some(c=>by[c].length))for(const c of cats)if(by[c].length)out.push(by[c].shift());return out;}
const BANK={};
// General: los niveles 1–20 quedan como estaban; del 21 en adelante salen del banco nuevo
MODES.forEach(md=>{const ex=typeof TRIVIA_Q2!=='undefined'?parse(TRIVIA_Q2[md]):[];
  BANK['gen_'+md]=deal(parse(TRIVIA_Q[md]),md==='facil'?1234:5678).concat(deal(ex,md==='facil'?4321:8765));});
// Países: las mismas preguntas en los dos modos (en Fácil se muestran 3 opciones)
TOPICS.slice(1).forEach(([t],i)=>{BANK[t]=deal(parse(typeof TRIVIA_PAIS!=='undefined'?TRIVIA_PAIS[t]:''),900+i*37).slice(0,100);});
const bankOf=(t,md)=>t==='gen'?BANK['gen_'+md]:BANK[t];
const levelsOf=t=>Math.floor(bankOf(t,'facil').length/PER);
const blankMode=()=>({unlocked:1,stars:{},best:{}});
let TP=store.get('pt_trivia',null)||{mode:'facil',m:{facil:blankMode(),dificil:blankMode()},tut:false};
if(!TP.topic||!TNAME[TP.topic]||!levelsOf(TP.topic))TP.topic='gen';
const save=()=>store.set('pt_trivia',TP);
const pk=(t,md)=>t==='gen'?md:t+'_'+md;
const PM=(t,md)=>TP.m[pk(t,md)]||(TP.m[pk(t,md)]=blankMode());
const MD=()=>PM(TP.topic,TP.mode);
const LV=()=>levelsOf(TP.topic);
let T=null,timer=null;

/* ---------- partida ---------- */
function start(n){
  const mode=TP.mode,topic=TP.topic,c=CFG[mode],qs=bankOf(topic,mode).slice((n-1)*PER,n*PER);
  T={n,mode,topic,qs,i:0,hits:0,score:0,streak:0,helps:c.helps,answered:false,left:c.secs,results:[]};
  showScreen('tv-game');$('#tvTitle').innerHTML=(topic==='gen'?'':FLAG(topic)+' ')+'Nivel '+n;$('#tvHelp').classList.toggle('hidden',!c.helps);
  if(!TP.tut){TP.tut=true;save();modal(`<h2>Trivia</h2><p>Respondé <b>10 preguntas</b> antes de que se termine el tiempo. Cuanto más rápido acertás, más puntos sumás.</p>
    <p><b>Fácil:</b> 3 opciones, 20 segundos y 2 ayudas que quitan una opción incorrecta.<br><b>Difícil:</b> 4 opciones, 15 segundos y sin ayudas.</p><p>Con 5 aciertos o más pasás al nivel siguiente.</p>`,[{label:'¡Empezar!',cls:'pri',fn:()=>ask()}]);}
  else ask();
}
function ask(){
  clearInterval(timer);const q=T.qs[T.i],c=CFG[T.mode],cat=CAT[q.cat];
  T.answered=false;T.left=c.secs;T.cur=shuffle([q.ok,...q.bad.slice(0,c.opts-1)]);
  $('#tvSub').textContent=`${T.topic==='gen'?'':TNAME[T.topic]+' · '}${MODE_NAME[T.mode]} · pregunta ${T.i+1} de ${PER}`;
  $('#tvCat').innerHTML=`<span style="background:${cat[2]}">${cat[0]} ${cat[1]}</span>`;
  const qe=$('#tvQ');qe.textContent=q.q;qe.classList.remove('in');void qe.offsetWidth;qe.classList.add('in');
  const box=$('#tvOpts');box.innerHTML='';
  T.cur.forEach((o,k)=>{const b=document.createElement('button');b.className='tvo';b.innerHTML=`<i>${'ABCD'[k]}</i><span>${o}</span>`;
    b.style.animationDelay=(k*60)+'ms';b.addEventListener('click',()=>answer(k));box.appendChild(b);});
  hud();tick();
  timer=setInterval(()=>{if(document.hidden||modalOpen()||$('#tv-game').classList.contains('hidden'))return;T.left=Math.max(0,T.left-.1);tick();
    if(T.left<=5&&Math.abs(T.left-Math.round(T.left))<.05&&T.left>0)SFX.tick();
    if(T.left<=0)answer(-1);},100);
}
function tick(){const c=CFG[T.mode],p=T.left/c.secs,bar=$('#tvTime');bar.style.width=(p*100)+'%';bar.classList.toggle('low',T.left<=5);$('#tvSecs').textContent=Math.ceil(T.left);}
function answer(k){
  if(!T||T.answered)return;T.answered=true;clearInterval(timer);
  const q=T.qs[T.i],okIdx=T.cur.indexOf(q.ok),btns=[...$('#tvOpts').children],right=k===okIdx;
  btns.forEach((b,j)=>{b.disabled=true;if(j===okIdx)b.classList.add('ok');else if(j===k)b.classList.add('bad');else b.classList.add('dim');});
  const wr=$('#tvWrap').getBoundingClientRect();
  if(right){
    T.hits++;T.streak++;const pts=100+Math.round(T.left*10)+(T.streak>=3?50:0);T.score+=pts;
    SFX.place(T.streak,1);burstEl(btns[k],T.streak>=3);vibrate(18);
    const r=btns[k].getBoundingClientRect();
    toast($('#tvToast'),$('#tvWrap'),T.streak>=3?cheer():'¡Correcto!',T.streak>=3?`racha ×${T.streak} · +${pts}`:`+${pts} puntos`,wr.width/2,r.top-wr.top-10);
  }else{
    T.streak=0;SFX.miss();if(k>=0){btns[k].classList.add('shake');}
    toast($('#tvToast'),$('#tvWrap'),k<0?'¡Se acabó el tiempo!':'¡Uy, no!',`era: ${q.ok}`,wr.width/2,wr.height*.25);
  }
  T.results.push(right);hud();
  setTimeout(()=>{if(!T)return;T.i++;if(T.i<PER)ask();else finish();},right?1300:2100);
}
function useHelp(){
  if(!T||T.answered||!T.helps)return;const q=T.qs[T.i],btns=[...$('#tvOpts').children];
  const wrong=btns.filter(b=>!b.disabled&&b.querySelector('span').textContent!==q.ok);if(wrong.length<=1)return;
  const b=wrong[Math.floor(Math.random()*wrong.length)];b.disabled=true;b.classList.add('gone');T.helps--;SFX.hint();hud();
}
function hud(){if(!T)return;$('#tvHits').textContent=T.hits;$('#tvScore').textContent=T.score;
  $('#tvDots').innerHTML=Array.from({length:PER},(_,j)=>`<i class="${j<T.results.length?(T.results[j]?'g':'r'):j===T.i?'c':''}"></i>`).join('');
  $('#tvHelp').innerHTML=`<span>🪄</span>Quitar una (${T.helps})`;$('#tvHelp').disabled=!T.helps;}
function calcStars(h){return h>=9?3:h>=7?2:h>=5?1:0;}
function finish(){
  const t=T,st=calcStars(t.hits),P=PM(t.topic,t.mode),pass=st>0,LEVELS=levelsOf(t.topic);
  if(pass){P.stars[t.n]=Math.max(P.stars[t.n]||0,st);P.unlocked=Math.max(P.unlocked,Math.min(LEVELS,t.n+1));}
  const b=P.best[t.n];if(!b||t.score>b.score)P.best[t.n]={score:t.score,hits:t.hits};save();
  if(pass){SFX.win();confetti();}else SFX.miss();
  setTimeout(()=>{if(T!==t)return;const bb=P.best[t.n],last=t.n===LEVELS;
    modal(`<h2>${pass?(t.hits===PER?'¡Perfecto! 10 de 10':'¡Nivel '+t.n+' superado!'):'¡Casi!'}</h2>${pass?`<div class="stars">${starsHtml(st)}</div>`:'<p>Necesitás al menos 5 aciertos para pasar al nivel siguiente.</p>'}
      <div class="res"><div><b>${t.hits}/${PER}</b><small>aciertos</small></div><div><b>${t.score}</b><small>puntos</small></div><div><b>${bb.score}</b><small>récord</small></div></div>
      <p style="color:var(--mute);font-size:12px">3 estrellas con 9 aciertos o más · 2 con 7 · 1 con 5</p>`,
      [...(pass&&!last?[{label:'Siguiente nivel →',cls:'pri',fn:()=>start(t.n+1)}]:[]),{label:'Jugar de nuevo',cls:pass?'ghost':'pri',fn:()=>start(t.n)},{label:'Volver al menú',fn:home}]);},pass?900:500);
}

/* ---------- menú de niveles ---------- */
function buildMenu(){
  const tb=$('#tvTopics');tb.innerHTML='';
  TOPICS.filter(([t])=>levelsOf(t)>0).forEach(([t,name])=>{const b=document.createElement('button'),d=MODES.reduce((a,md)=>a+Object.keys(PM(t,md).stars).length,0);
    b.className='tvt'+(t===TP.topic?' on':'');b.innerHTML=`${ticon(t)}<span>${name}</span>${d?`<small>${d}✓</small>`:''}`;
    b.onclick=()=>{if(TP.topic===t)return;TP.topic=t;save();SFX.select();buildMenu();};tb.appendChild(b);});
  const on=tb.querySelector('.on');if(on)on.scrollIntoView({block:'nearest',inline:'center'});
  const LEVELS=LV();
  $('#tvMsub').textContent=TP.topic==='gen'?`Cultura general · 6 categorías · ${LEVELS} niveles de 10 preguntas`:`Trivia de ${TNAME[TP.topic]} · ${LEVELS} niveles de 10 preguntas`;
  const seg=$('#tvSeg');seg.innerHTML='';
  MODES.forEach(md=>{const b=document.createElement('button'),d=Object.keys(PM(TP.topic,md).stars).length,c=CFG[md];b.className=md===TP.mode?'on':'';
    b.innerHTML=`${MODE_NAME[md]}<small>${c.opts} opciones · ${c.secs} s${d?' · '+d+'✓':''}</small>`;b.onclick=()=>{TP.mode=md;save();buildMenu();};seg.appendChild(b);});
  const P=MD();let done=0,stars=0;for(let n=1;n<=LEVELS;n++)if(P.stars[n]){done++;stars+=P.stars[n];}
  $('#tvDone').textContent=done;$('#tvStars').textContent=stars;$('#tvStarsMax').textContent=`estrellas de ${LEVELS*3}`;$('#tvSBar').style.width=(done/LEVELS*100)+'%';
  const next=(()=>{for(let n=1;n<=P.unlocked;n++)if(!P.stars[n])return n;return -1;})();
  const grid=$('#tvGrid');grid.innerHTML='';
  for(let n=1;n<=LEVELS;n++){const b=document.createElement('button');b.className='mlv sq tvl';
    const cats=[...new Set(bankOf(TP.topic,TP.mode).slice((n-1)*PER,n*PER).map(q=>q.cat))].slice(0,3).map(c=>CAT[c][0]).join('');
    if(n>P.unlocked){b.classList.add('locked');b.innerHTML=`<span class="num">${n}</span><span class="lk">🔒</span>`;
      b.onclick=()=>modal(`<h2>Nivel ${n} bloqueado</h2><p>Superá el nivel ${P.unlocked} en ${MODE_NAME[TP.mode]} para seguir avanzando.</p>`,[{label:'Ok',cls:'pri'}]);}
    else{const st=P.stars[n]||0;if(n===next)b.classList.add('cur');
      b.innerHTML=`<span class="tvbg"></span><span class="num">${n}</span><span class="tvc">${cats}</span>${st?`<span class="st">${'★'.repeat(st)}${'☆'.repeat(3-st)}</span>`:''}`;
      b.onclick=()=>start(n);}
    grid.appendChild(b);}
}
function home(){clearInterval(timer);T=null;closeModal();showScreen('tv-menu');buildMenu();}
$('#tvBack').onclick=()=>{if(T&&T.i>0&&T.i<PER)modal('<h2>¿Salir del nivel?</h2><p>Vas a perder las respuestas de esta partida.</p>',[{label:'Salir',cls:'pri',fn:home},{label:'Seguir jugando',cls:'ghost'}]);else home();};
$('#tvHelp').onclick=useHelp;
document.addEventListener('keydown',e=>{if(!T||$('#tv-game').classList.contains('hidden')||modalOpen())return;const k='1234abcd'.indexOf(e.key.toLowerCase());if(k>=0&&k%4<T.cur.length)answer(k%4);});
$('#tvUnlock').onclick=()=>modal(`<h2>¿Desbloquear todo?</h2><p>Vas a poder jugar cualquiera de los ${LV()} niveles de este modo sin seguir el orden.</p>`,[{label:'Desbloquear',cls:'pri',fn:()=>{MD().unlocked=LV();save();buildMenu();}},{label:'Cancelar',cls:'ghost'}]);
$('#tvReset').onclick=()=>modal(`<h2>¿Borrar progreso?</h2><p>Se pierden las estrellas y récords de la Trivia ${TP.topic==='gen'?'General':'de '+TNAME[TP.topic]}.</p>`,[{label:'Borrar',cls:'pri',fn:()=>{MODES.forEach(md=>TP.m[pk(TP.topic,md)]=blankMode());save();buildMenu();}},{label:'Cancelar',cls:'ghost'}]);

return{home,leave(){clearInterval(timer);T=null;},start,
  stars(){let t=0;TOPICS.forEach(([tp])=>MODES.forEach(md=>{const s=PM(tp,md).stars;for(const k in s)t+=s[k];}));return t;},
  maxStars:()=>TOPICS.reduce((a,[tp])=>a+MODES.length*levelsOf(tp)*3,0),
  next(){const P=MD();for(let n=1;n<=P.unlocked;n++)if(!P.stars[n])return n;return LV();},
  summary(){const cnt=(tp,md)=>Object.keys(PM(tp,md).stars).length;
    const rows=MODES.map(md=>({label:'General · '+MODE_NAME[md],done:cnt('gen',md),total:levelsOf('gen')}));
    const ps=TOPICS.slice(1).filter(([tp])=>levelsOf(tp)>0);if(ps.length)rows.push({label:'Países',done:ps.reduce((a,[tp])=>a+MODES.reduce((b,md)=>b+cnt(tp,md),0),0),total:ps.reduce((a,[tp])=>a+MODES.length*levelsOf(tp),0)});
    return rows;}};
})();
