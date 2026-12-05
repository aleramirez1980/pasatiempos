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
  if(typeof music!=='undefined'){if(id==='hub')music.pause();else musicPlay();}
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
function closeModal(){$('#modal').classList.remove('show');}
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

/* ---------- música ambiente (piano en dominio público) ---------- */
const TRACKS=['music/gymnopedie-no1.mp3','music/nocturne-op15-no1.mp3'];
const music=new Audio();music.preload='none';music.volume=.35;let trk=0,gestured=false;
music.addEventListener('ended',()=>{trk=(trk+1)%TRACKS.length;music.src=TRACKS[trk];music.play().catch(()=>{});});
const onHub=()=>{const h=document.getElementById('hub');return !h||!h.classList.contains('hidden');};
function musicPlay(){if(!PREF.music||!gestured||document.hidden||onHub())return;if(!music.src)music.src=TRACKS[trk];music.play().catch(()=>{});}
function syncSndBtns(){document.querySelectorAll('.musBtn').forEach(b=>b.classList.toggle('off',!PREF.music));
  document.querySelectorAll('.sfxBtn').forEach(b=>{b.classList.toggle('off',!PREF.sfx);b.textContent=PREF.sfx?'🔊':'🔈';});}
document.addEventListener('click',e=>{
  if(e.target.closest('.musBtn')){PREF.music=!PREF.music;savePref();syncSndBtns();gestured=true;if(PREF.music)musicPlay();else music.pause();}
  else if(e.target.closest('.sfxBtn')){PREF.sfx=!PREF.sfx;savePref();syncSndBtns();if(PREF.sfx)SFX.select();}
});
document.addEventListener('pointerdown',e=>{audioInit();if(!gestured){gestured=true;if(!e.target.closest('.musBtn'))musicPlay();}},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)music.pause();else if(PREF.music&&gestured)musicPlay();});
