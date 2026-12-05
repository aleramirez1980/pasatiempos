/* =========================================================
   Pasatiempos · núcleo compartido por todos los juegos
   (guardado, ventanas, efectos, sonido y música)
   ========================================================= */
"use strict";
const $=s=>document.querySelector(s);
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
function shuffle(a,r){r=r||Math.random;for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}},
  set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}},del(k){try{localStorage.removeItem(k);}catch(e){}}};
const easeOut=t=>1-Math.pow(1-t,3);
const fmtTime=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
const PHOTOS=100;

/* ---------- pantallas y ventanas ---------- */
function showScreen(id){document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('hidden',s.id!==id));window.scrollTo(0,0);
  // la música suena solo dentro de los juegos, nunca en la portada
  if(typeof Music!=='undefined'){if(id==='hub')Music.pause();else musicPlay();}
  if(/-game$/.test(id))armBackGuard();}
/* Gesto o botón "atrás" del celular: dentro de un juego no saca de la página,
   hace lo mismo que el botón ‹ del juego (o cierra la ventanita abierta). */
let backGuard=false;
function armBackGuard(){if(backGuard)return;try{history.pushState({ptGuard:1},'');backGuard=true;}catch(_){}}
function resetBackGuard(){backGuard=false;}
const visibleScreen=()=>[...document.querySelectorAll('.screen')].find(x=>!x.classList.contains('hidden'));
window.addEventListener('popstate',()=>{
  if(!backGuard)return;backGuard=false;
  const scr=visibleScreen(),inGame=scr&&/-game$/.test(scr.id);
  if(!inGame){history.back();return;}
  if(modalOpen())closeModal();
  else{const b=scr.querySelector('.ghead .iconBtn');if(b)b.click();}
  setTimeout(()=>{const s2=visibleScreen();if(s2&&/-game$/.test(s2.id))armBackGuard();},60);
});
function modal(html,btns){$('#modalBody').innerHTML=html;const bb=$('#modalBtns');bb.innerHTML='';
  btns.forEach(b=>{const el=document.createElement('button');el.className='btn '+(b.cls||'');el.textContent=b.label;el.onclick=()=>{closeModal();b.fn&&b.fn();};bb.appendChild(el);});
  $('#modal').classList.add('show');}
function closeModal(){$('#modal').classList.remove('show');if(window._onModalClose){const f=window._onModalClose;window._onModalClose=null;f();}}
const modalOpen=()=>$('#modal').classList.contains('show');
function starsHtml(st){return[0,1,2].map(i=>`<span class="${i<st?'':'off'}">★</span>`).join('');}
// mensaje flotante de felicitación; x,y relativos al contenedor
function toast(el,wrap,msg,sub,x,y){
  const wr=wrap.getBoundingClientRect();x=Math.max(90,Math.min(wr.width-90,x));y=Math.max(50,Math.min(wr.height-30,y));
  el.style.left=x+'px';el.style.top=y+'px';el.innerHTML=msg+(sub?`<small>${sub}</small>`:'');el.classList.remove('go');void el.offsetWidth;el.classList.add('go');
}
const CHEERS=['¡Bien!','¡Genial!','¡Excelente!','¡Bravo!','¡Perfecto!','¡Así se hace!','¡Impecable!','¡Muy bien!','¡Buenísimo!'];
const cheer=()=>CHEERS[Math.floor(Math.random()*CHEERS.length)];
function vibrate(p){try{navigator.vibrate&&navigator.vibrate(p);}catch(_){}}

/* ---------- partículas (destellos y confeti) ---------- */
const FX={ps:[],run:false,cv:null,c:null,d:1};
function fxStart(){if(!FX.cv){FX.cv=$('#fx');FX.c=FX.cv.getContext('2d');}if(FX.run)return;FX.run=true;
  const d=Math.min(2,window.devicePixelRatio||1);FX.cv.width=innerWidth*d;FX.cv.height=innerHeight*d;FX.d=d;requestAnimationFrame(fxLoop);}
function fxLoop(now){
  const c=FX.c,d=FX.d;c.clearRect(0,0,FX.cv.width,FX.cv.height);
  FX.ps=FX.ps.filter(p=>{const t=(now-p.t0)/p.life;if(t>=1)return false;if(t<0)return true;
    if(p.type==='ring'){const r=p.r0+(p.r1-p.r0)*easeOut(t);c.strokeStyle=`rgba(255,209,102,${(1-t)*.9})`;c.lineWidth=(3*(1-t)+1)*d;c.beginPath();c.arc(p.x*d,p.y*d,r*d,0,7);c.stroke();return true;}
    p.vy+=p.g;p.vx*=p.fr;p.vy*=p.fr;p.x+=p.vx;p.y+=p.vy;
    if(p.type==='spark'){c.globalCompositeOperation='lighter';c.fillStyle=p.c;c.globalAlpha=1-t;const r=p.s*(1-t*.6)*d;
      c.beginPath();c.arc(p.x*d,p.y*d,r,0,7);c.fill();c.globalAlpha=(1-t)*.35;c.beginPath();c.arc(p.x*d,p.y*d,r*2.6,0,7);c.fill();
      if(p.star){c.globalAlpha=1-t;c.fillRect(p.x*d-r*3,p.y*d-d*.6,r*6,d*1.2);c.fillRect(p.x*d-d*.6,p.y*d-r*3,d*1.2,r*6);}
      c.globalAlpha=1;c.globalCompositeOperation='source-over';}
    else{p.r+=p.vr;c.save();c.translate(p.x*d,p.y*d);c.rotate(p.r);c.globalAlpha=Math.min(1,(1-t)*2);c.fillStyle=p.c;c.fillRect(-p.s/2*d,-p.s/4*d,p.s*d,p.s/2*d);c.restore();}
    return true;});
  if(FX.ps.length)requestAnimationFrame(fxLoop);else{FX.run=false;c.clearRect(0,0,FX.cv.width,FX.cv.height);}
}
// destello en coordenadas de pantalla
function burst(x,y,size,big){
  const now=performance.now(),cols=['#ffd166','#fff3c4','#ff9f43','#ffffff','#ffb3c6'];
  FX.ps.push({type:'ring',x,y,r0:size*.3,r1:size*(big?1.7:1.2),t0:now,life:550});
  if(big)FX.ps.push({type:'ring',x,y,r0:size*.2,r1:size*2.4,t0:now+120,life:650});
  const n=big?36:22;
  for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=1.5+Math.random()*(big?6:4);
    FX.ps.push({type:'spark',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,g:.06,fr:.96,s:1.5+Math.random()*2.5,c:cols[i%cols.length],star:Math.random()<.25,t0:now,life:550+Math.random()*450});}
  fxStart();
}
function burstEl(el,big){const r=el.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,Math.min(r.width,r.height),big);}
function confetti(){
  const W=innerWidth,H=innerHeight,now=performance.now(),cols=['#ff7a59','#ffd166','#4ade80','#60a5fa','#f472b6','#e63946','#fff'];
  for(let i=0;i<200;i++){const side=i%2;FX.ps.push({type:'conf',x:side?W+10:-10,y:H*(.55+Math.random()*.3),vx:(side?-1:1)*(4+Math.random()*9),vy:-(8+Math.random()*12),g:.32,fr:.99,s:5+Math.random()*7,r:Math.random()*6,vr:(Math.random()-.5)*.35,c:cols[i%cols.length],t0:now+Math.random()*250,life:2600+Math.random()*900});}
  fxStart();
}

/* ---------- efectos de sonido (generados, sin archivos) ---------- */
const PREF=Object.assign({music:true,sfx:true},store.get('pt_pref',{}));
const savePref=()=>store.set('pt_pref',PREF);
const A={ctx:null,out:null};
function audioInit(){
  if(A.ctx){if(A.ctx.state==='suspended')A.ctx.resume().catch(()=>{});return A.ctx;}
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
  try{A.ctx=new C();}catch(e){return null;}
  const c=A.ctx;A.out=c.createGain();A.out.gain.value=.55;A.out.connect(c.destination);
  const dl=c.createDelay(1),fb=c.createGain(),lp=c.createBiquadFilter(),wet=c.createGain();
  dl.delayTime.value=.17;fb.gain.value=.32;lp.type='lowpass';lp.frequency.value=2600;wet.gain.value=.35;
  A.out.connect(dl);dl.connect(lp);lp.connect(fb);fb.connect(dl);lp.connect(wet);wet.connect(c.destination);
  return c;
}
function tone(f,at,dur,vol,type='sine',to=0){
  const c=A.ctx,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,at);if(to)o.frequency.exponentialRampToValueAtTime(to,at+dur*.8);
  g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(vol,at+.006);g.gain.exponentialRampToValueAtTime(.0001,at+dur);
  o.connect(g);g.connect(A.out);o.start(at);o.stop(at+dur+.05);
}
function bell(f,at,vol=.14,dur=1.1){tone(f,at,dur,vol);tone(f*2,at,dur*.55,vol*.32);tone(f*3.01,at,dur*.3,vol*.12);tone(f*4.2,at,dur*.15,vol*.05);}
const NOTES=[523.25,587.33,659.25,783.99,880,1046.5,1174.66,1318.5,1567.98,1760];
const SFX={
  ok(){return PREF.sfx&&audioInit()&&A.ctx.state!=='closed';},
  tick(){if(!this.ok())return;tone(520,A.ctx.currentTime,.05,.05,'triangle');},
  pick(){if(!this.ok())return;const t=A.ctx.currentTime;tone(620,t,.06,.05,'triangle',760);},
  drop(){if(!this.ok())return;const t=A.ctx.currentTime;tone(240,t,.12,.08,'triangle',180);tone(480,t,.05,.02);},
  select(){if(!this.ok())return;const t=A.ctx.currentTime;tone(740,t,.08,.07,'triangle');tone(1480,t,.05,.02);},
  flip(){if(!this.ok())return;const t=A.ctx.currentTime;tone(900,t,.05,.035,'triangle',1300);tone(400,t+.01,.06,.03,'triangle',300);},
  miss(){if(!this.ok())return;const t=A.ctx.currentTime;tone(330,t,.18,.06,'sine',260);tone(262,t+.1,.25,.05,'sine',220);},
  rotate(){if(!this.ok())return;const t=A.ctx.currentTime;tone(620,t,.06,.06,'triangle',880);tone(1240,t+.04,.05,.025);},
  place(streak,count){if(!this.ok())return;const t=A.ctx.currentTime,i=Math.min(NOTES.length-3,Math.max(0,streak-1));
    bell(NOTES[i],t,.15);bell(NOTES[i+2],t+.08,.12);if(count>1||streak>=3)bell(NOTES[i+4]||NOTES[NOTES.length-1],t+.16,.1);},
  hint(){if(!this.ok())return;const t=A.ctx.currentTime;[1568,1976,2349].forEach((f,k)=>tone(f,t+k*.05,.25,.04));},
  win(){if(!this.ok())return;const t=A.ctx.currentTime;[523.25,659.25,783.99,1046.5,1318.5].forEach((f,k)=>bell(f,t+k*.12,.13,1.4));
    [523.25,659.25,783.99].forEach(f=>bell(f,t+.75,.08,2.2));},
};


/* ---------- música: se elige tocando 🎵 (suena solo dentro de los juegos) ---------- */
const STATIONS=[
  {id:'piano',icon:'🎹',name:'Piano clásico',desc:'Satie y Chopin, alternados',files:['music/gymnopedie-no1.mp3','music/nocturne-op15-no1.mp3']},
  {id:'satie',icon:'🎼',name:'Gymnopédie n.º 1',desc:'Erik Satie',files:['music/gymnopedie-no1.mp3']},
  {id:'chopin',icon:'🎼',name:'Nocturno op. 15 n.º 1',desc:'Frédéric Chopin',files:['music/nocturne-op15-no1.mp3']},
  {id:'calma',icon:'🌙',name:'Calma',desc:'Ambiente suave que nunca se repite',gen:'calma'},
  {id:'arcade',icon:'👾',name:'Arcade',desc:'Ritmo de 8 bits',gen:'arcade'},
  {id:'mia',icon:'📁',name:'Mi música',desc:'Canciones de tu celular o compu',mine:true},
];
if(!PREF.station||!STATIONS.some(s=>s.id===PREF.station))PREF.station='piano';
if(typeof PREF.mvol!=='number')PREF.mvol=.35;
let gestured=false;
const onHub=()=>{const h=document.getElementById('hub');return !h||!h.classList.contains('hidden');};

/* música generada en el momento con Web Audio */
const Gen=(()=>{
  let bus=null,timer=null,kind='',next=0,step=0,noise=null,r=Math.random;
  const ctx=()=>A.ctx;
  function ensure(){if(!audioInit())return false;if(!bus){bus=ctx().createGain();bus.connect(ctx().destination);}bus.gain.value=PREF.mvol*1.4;return true;}
  function note(f,at,dur,vol,type='sine',att=.01){const c=ctx(),o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,at);
    g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(vol,at+att);g.gain.exponentialRampToValueAtTime(.0001,at+dur);o.connect(g);g.connect(bus);o.start(at);o.stop(at+dur+.05);}
  function hit(at,dur,vol,hp){const c=ctx();if(!noise){noise=c.createBuffer(1,c.sampleRate*.5,c.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}
    const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=noise;f.type='highpass';f.frequency.value=hp;
    g.gain.setValueAtTime(vol,at);g.gain.exponentialRampToValueAtTime(.0001,at+dur);s.connect(f);f.connect(g);g.connect(bus);s.start(at);s.stop(at+dur+.02);}
  function kick(at){const c=ctx(),o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(140,at);o.frequency.exponentialRampToValueAtTime(45,at+.12);
    g.gain.setValueAtTime(.22,at);g.gain.exponentialRampToValueAtTime(.0001,at+.18);o.connect(g);g.connect(bus);o.start(at);o.stop(at+.2);}
  const hz=m=>440*Math.pow(2,(m-69)/12);
  // Calma: acordes suaves y una melodía pentatónica al azar
  const CH=[[48,55,64,71],[45,52,60,67],[41,48,57,64],[43,50,59,64]],PENTA=[72,74,76,79,81,84,86,88];let mel=3;
  function calma(t,i){const beat=.8;
    if(i%8===0){const ch=CH[(i/8|0)%4];note(hz(ch[0]-12),t,6.5,.07,'sine',.8);ch.forEach(m=>{note(hz(m),t,7,.022,'triangle',1.6);note(hz(m)*1.004,t,7,.014,'sine',2);});}
    if(r()<.42){mel=Math.max(0,Math.min(PENTA.length-1,mel+[-2,-1,-1,1,1,2][Math.floor(r()*6)]));const f=hz(PENTA[mel]);
      note(f,t,2.6,.05,'sine',.01);note(f*2,t,1.2,.012,'sine',.01);}
    return beat;}
  // Arcade: una canción propia en La menor (Am · F · C · G), 4 compases
  const ROOT=[45,41,48,43],CHD=[[57,60,64],[53,57,60],[55,60,64],[55,59,62]];
  const MEL=[76,-1,72,-1,74,76,-1,79, 77,-1,76,74,72,-1,69,-1, 72,-1,76,-1,79,-1,84,83, 81,-1,79,-1,76,-1,74,-1];
  function arcade(t,i){const s16=60/128/4,bar=(i>>4)%4,pos=i%16;
    if(pos%2===0)note(hz(ROOT[bar]+(pos%4?12:0)),t,s16*1.8,.07,'triangle');
    const ch=CHD[bar];note(hz(ch[pos%3]+12),t,s16*.9,.018,'square');
    const half=(i>>5)%4,m=MEL[(bar%2)*16+pos];if(m>0&&pos%2===0&&half!==3)note(hz(m+(half===2?12:0)),t,s16*3,.03,'square');
    if(pos===0||pos===8)kick(t);if(pos===4||pos===12)hit(t,.12,.06,1800);if(pos%2===0)hit(t,.03,.025,7000);
    return s16;}
  function tick(){const c=ctx();if(!c)return;while(next<c.currentTime+.5){next+=(kind==='calma'?calma:arcade)(next,step++);}}
  return{
    play(k){if(!ensure())return;if(timer&&kind===k)return;this.stop();kind=k;step=0;next=ctx().currentTime+.1;tick();timer=setInterval(tick,120);},
    stop(){clearInterval(timer);timer=null;},
    vol(){if(bus)bus.gain.value=PREF.mvol*1.4;},
    get on(){return!!timer;}};
})();

/* "Mi música": canciones elegidas por el usuario, guardadas en el dispositivo (IndexedDB) */
const MyMusic=(()=>{
  let db=null;
  const open=()=>db?Promise.resolve(db):new Promise((ok,ko)=>{const q=indexedDB.open('pasatiempos',1);
    q.onupgradeneeded=()=>q.result.createObjectStore('music',{keyPath:'id'});q.onsuccess=()=>{db=q.result;ok(db);};q.onerror=()=>ko(q.error);});
  const tx=(mode,fn)=>open().then(d=>new Promise((ok,ko)=>{const t=d.transaction('music',mode),st=t.objectStore('music');const res=fn(st);t.oncomplete=()=>ok(res&&res.result);t.onerror=()=>ko(t.error);}));
  return{
    list:()=>tx('readonly',st=>st.getAll()).then(a=>(a||[]).sort((x,y)=>x.id-y.id)),
    add:files=>tx('readwrite',st=>{[...files].forEach((f,k)=>st.put({id:Date.now()+k,name:f.name.replace(/\.[^.]+$/,''),blob:f}));}),
    del:id=>tx('readwrite',st=>st.delete(id))};
})();

const Music=(()=>{
  const el=new Audio();el.preload='none';el.volume=PREF.mvol;
  let queue=[],qi=0,urls=[],preview=false,curId='';
  const st=()=>STATIONS.find(s=>s.id===PREF.station);
  el.addEventListener('ended',()=>{if(!queue.length)return;qi=(qi+1)%queue.length;el.src=queue[qi];el.play().catch(()=>{});});
  async function load(){
    const s=st();curId=s.id;urls.forEach(u=>URL.revokeObjectURL(u));urls=[];
    if(s.mine){const songs=await MyMusic.list().catch(()=>[]);urls=songs.map(x=>URL.createObjectURL(x.blob));queue=urls.slice();}
    else queue=s.files?s.files.slice():[];
    qi=0;el.removeAttribute('src');
  }
  return{
    get preview(){return preview;},set preview(v){preview=v;},
    async play(){
      const s=st();if(s.gen){el.pause();Gen.play(s.gen);return;}
      Gen.stop();if(curId!==s.id||!queue.length)await load();
      if(!queue.length)return;if(!el.getAttribute('src'))el.src=queue[qi];el.play().catch(()=>{});},
    pause(){el.pause();Gen.stop();},
    async change(){this.pause();curId='';await load();},
    vol(){el.volume=PREF.mvol;Gen.vol();}};
})();
function musicPlay(){if(!PREF.music||!gestured||document.hidden||(onHub()&&!Music.preview))return;Music.play();}
function syncSndBtns(){document.querySelectorAll('.musBtn').forEach(b=>b.classList.toggle('off',!PREF.music));
  document.querySelectorAll('.sfxBtn').forEach(b=>{b.classList.toggle('off',!PREF.sfx);b.textContent=PREF.sfx?'🔊':'🔈';});}

/* ventana para elegir la música */
async function musicPicker(){
  Music.preview=true;
  const mine=await MyMusic.list().catch(()=>[]);
  const row=s=>`<button class="mrow${PREF.music&&PREF.station===s.id?' on':''}" data-s="${s.id}"><i>${s.icon}</i><span><b>${s.name}</b><small>${s.mine?(mine.length?`${mine.length} ${mine.length===1?'canción':'canciones'}`:'Elegí canciones de tu dispositivo'):s.desc}</small></span></button>`;
  modal(`<h2>Música</h2><div class="mlist">${STATIONS.map(row).join('')}
    <button class="mrow${PREF.music?'':' on'}" data-s="off"><i>🔇</i><span><b>Sin música</b><small>Solo los efectos de sonido</small></span></button></div>
    <div class="mmine"${PREF.station==='mia'&&PREF.music?'':' hidden'}>${mine.map(x=>`<div class="msong"><span>🎵 ${x.name.replace(/</g,'&lt;')}</span><button data-del="${x.id}" aria-label="Quitar">✕</button></div>`).join('')}
      <label class="madd">＋ Agregar canciones<input type="file" accept="audio/*" multiple hidden></label><small>Quedan guardadas solo en este dispositivo.</small></div>
    <label class="mvol">🔈<input type="range" min="0" max="1" step="0.05" value="${PREF.mvol}">🔊</label>`,[{label:'Listo',cls:'pri'}]);
  window._onModalClose=()=>{Music.preview=false;if(onHub())Music.pause();};
  const body=$('#modalBody');
  body.querySelectorAll('.mrow').forEach(b=>b.onclick=async()=>{
    const id=b.dataset.s;SFX.select();
    if(id==='off'){PREF.music=false;Music.pause();}
    else{PREF.music=true;if(PREF.station!==id){PREF.station=id;await Music.change();}musicPlay();}
    savePref();syncSndBtns();
    body.querySelectorAll('.mrow').forEach(x=>x.classList.toggle('on',x.dataset.s===(PREF.music?PREF.station:'off')));
    body.querySelector('.mmine').hidden=!(PREF.music&&PREF.station==='mia');});
  body.querySelector('.madd input').onchange=async e=>{const fs=[...e.target.files].filter(f=>f.type.startsWith('audio/')||/\.(mp3|m4a|ogg|wav|aac|flac)$/i.test(f.name));
    if(!fs.length)return;await MyMusic.add(fs).catch(()=>{});PREF.station='mia';PREF.music=true;savePref();syncSndBtns();await Music.change();musicPicker().then(()=>musicPlay());};
  body.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{await MyMusic.del(+b.dataset.del).catch(()=>{});await Music.change();musicPicker().then(()=>musicPlay());});
  body.querySelector('.mvol input').oninput=e=>{PREF.mvol=+e.target.value;Music.vol();savePref();};
}
document.addEventListener('click',e=>{
  if(e.target.closest('.musBtn')){gestured=true;audioInit();musicPicker().then(()=>musicPlay());}
  else if(e.target.closest('.sfxBtn')){PREF.sfx=!PREF.sfx;savePref();syncSndBtns();if(PREF.sfx)SFX.select();}
});
document.addEventListener('pointerdown',e=>{audioInit();if(!gestured){gestured=true;if(!e.target.closest('.musBtn'))musicPlay();}},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)Music.pause();else if(PREF.music&&gestured)musicPlay();});
