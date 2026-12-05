/* =========================================================
   Pasatiempos · Simón
   Mirá y escuchá la secuencia, después repetila.
   ========================================================= */
const Simon=(()=>{
let G=null;
const COL=['#2fd15b','#ff3b3b','#ffd43b','#2f80ff','#c04bff','#ff8a1f','#ff4fb5','#20d4d4'];
const FRQ=[329.63,392,440,523.25,587.33,659.25,698.46,783.99];
// vueltas de tuerca que aparecen a medida que se avanza
const MODS={clk:{i:'⏱️',n:'Contra reloj',t:'Tenés poco tiempo para cada toque. Si dudás, perdés una vida.'},
  rev:{i:'🔁',n:'Al revés',t:'Repetí la secuencia de atrás para adelante.'},
  rot:{i:'🔄',n:'Ruleta',t:'El tablero gira antes de cada vuelta: guiate por el color, no por el lugar.'},
  nue:{i:'🎲',n:'Siempre nueva',t:'Cada vuelta es una secuencia distinta: no se va sumando de a una nota.'},
  mute:{i:'🔇',n:'En silencio',t:'Simón no hace ruido: solo te muestra las luces.'},
  col:{i:'🌈',n:'Más colores',t:'Se suman colores al tablero.'}};
const L=makeLevelGame({key:'si',store:'pt_simon',name:'Simón',logo:['SI','MÓN'],
  sub:'Mirá la secuencia y repetila sin equivocarte',
  modes:{facil:{name:'Fácil',desc:'4 a 6 colores'},dificil:{name:'Difícil',desc:'6 a 8 colores · muy rápido'}},
  tools:`<button class="tool" id="siGo"><span>▶️</span>Empezar</button>`,
  levelInfo:(md,n)=>{const c=cfgFor(md,n);return c.len+' notas '+c.mods.filter(m=>m!=='clk'&&m!=='col').map(m=>MODS[m].i).join('');},
  onStart:start,onLeave(){if(G){G.dead=true;clearTimeout(G.ct);}G=null;}});
const S=L.scr;
S.body.insertAdjacentHTML('beforeend',`<div id="siWrap"><svg id="siPad" viewBox="0 0 200 200"></svg><div id="siMid"><b id="siMsg"></b><small id="siRound"></small></div></div><div id="siTime"><i></i></div><div id="siInfo"></div>`);
const pad=$('#siPad'),msg=$('#siMsg'),rnd=$('#siRound'),info=$('#siInfo'),goBtn=$('#siGo'),tbar=$('#siTime i');
function cfgFor(md,n){let c;
  if(md==='facil')c={k:n<=40?4:n<=75?5:6,len:4+Math.floor((n-1)/6),ms:Math.max(250,540-n*3),lives:n<=30?3:n<=70?2:1,clk:n>15?Math.max(1.4,3.2-n*.018):0,
    rev:n>35&&n%3===0,rot:n>55&&n%4===1,nue:n>70&&n%5===2,mute:n>85&&n%2===0};
  else c={k:n<=50?6:8,len:6+Math.floor((n-1)/5),ms:Math.max(170,420-n*2.5),lives:n<=40?2:1,clk:Math.max(1,2.4-n*.013),
    rev:n>15&&n%3===0,rot:n>30&&n%3===1,nue:n>45&&n%4===2,mute:n>60&&n%5===0};
  c.mods=['clk','rev','rot','nue','mute'].filter(m=>c[m]);if(c.k>(md==='facil'?4:6))c.mods.push('col');return c;}
/* ---------- tablero en forma de anillo ---------- */
function seg(i,k){const g=.06,a0=-Math.PI/2+i*2*Math.PI/k+g/2,a1=a0+2*Math.PI/k-g,R=96,r=46;
  const P=(rr,a)=>(100+rr*Math.cos(a)).toFixed(2)+' '+(100+rr*Math.sin(a)).toFixed(2),big=a1-a0>Math.PI?1:0;
  return`M${P(R,a0)} A${R} ${R} 0 ${big} 1 ${P(R,a1)} L${P(r,a1)} A${r} ${r} 0 ${big} 0 ${P(r,a0)}Z`;}
function build(){pad.innerHTML=Array.from({length:G.k},(_,i)=>`<path class="sip" data-i="${i}" d="${seg(i,G.k)}" fill="${COL[i]}"/>`).join('');}
function paintInfo(){const tags=G.mods.filter(m=>m!=='col').map(m=>`<em title="${MODS[m].n}">${MODS[m].i} ${MODS[m].n}</em>`).join('');
  info.innerHTML=`<div><span>Vidas <b>${'❤️'.repeat(G.lives)}${'🖤'.repeat(G.maxLives-G.lives)}</b></span><span>Meta <b>${G.len} notas</b></span></div>${tags?`<div class="tags">${tags}</div>`:''}`;
  rnd.textContent=!G.cur?'':G.busy?`${G.cur} notas`:`${G.pos}/${G.cur}`;S.bar.style.width=(Math.max(0,G.cur-G.startLen)/(G.len-G.startLen+1)*100)+'%';}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function light(i,ms,snd=true){const p=pad.children[i];if(!p)return;p.classList.add('lit');
  if(snd&&PREF.sfx&&audioInit()&&A.ctx.state!=='closed')bell(FRQ[i],A.ctx.currentTime,.16,Math.max(.3,ms/700));
  setTimeout(()=>p.classList.remove('lit'),ms*.75);}
// arma la secuencia de la vuelta actual
function roundSeq(){const g=G;
  if(g.nue){const r=mulberry32(g.seed+g.cur*97),q=[];for(let k=0;k<g.cur;k++){let x;do x=Math.floor(r()*g.k);while(k>=2&&x===q[k-1]&&x===q[k-2]);q.push(x);}return q;}
  return g.seq.slice(0,g.cur);}
async function show(newRound){if(!G)return;const g=G;g.busy=true;clearTimeout(g.ct);tbar.style.transition='none';tbar.style.width='0';
  pad.classList.add('lock');g.pos=0;
  if(newRound){g.rs=roundSeq();g.exp=g.rev?g.rs.slice().reverse():g.rs;
    if(g.rot&&g.cur>g.startLen){g.off+=1+Math.floor(g.rr()*(g.k-1));pad.style.transform=`rotate(${g.off*360/g.k}deg)`;msg.textContent='¡Gira!';await wait(800);if(g.dead)return;}}
  msg.textContent='Mirá';paintInfo();await wait(550);
  for(let k=0;k<g.rs.length;k++){if(g.dead)return;light(g.rs[k],g.ms,!g.mute);await wait(g.ms);}
  if(g.dead)return;g.busy=false;pad.classList.remove('lock');msg.textContent=g.rev?'¡Al revés!':'¡Tu turno!';paintInfo();armClock();}
function armClock(){const g=G;if(!g.clk)return;clearTimeout(g.ct);
  tbar.style.transition='none';tbar.style.width='100%';void tbar.offsetWidth;tbar.style.transition=`width ${g.clk}s linear`;tbar.style.width='0';
  g.ct=setTimeout(()=>{if(G===g&&!g.busy&&!g.over)miss('¡Tiempo!');},g.clk*1000);}
function press(i){if(!G||G.busy||G.over||!G.cur)return;const g=G;
  if(g.exp[g.pos]===i){light(i,260);g.pos++;paintInfo();
    if(g.pos===g.cur){g.busy=true;clearTimeout(g.ct);tbar.style.transition='none';tbar.style.width='0';pad.classList.add('lock');
      if(g.cur===g.len){win();return;}
      msg.textContent='¡Bien!';g.cur++;setTimeout(()=>{if(G===g&&!g.dead)show(true);},650);}
    else armClock();}
  else miss('¡Ups!');}
function miss(txt){const g=G;g.lives--;g.busy=true;clearTimeout(g.ct);tbar.style.transition='none';tbar.style.width='0';
  pad.classList.add('lock','err');setTimeout(()=>pad.classList.remove('err'),400);SFX.miss();paintInfo();
  if(g.lives<=0){g.over=true;msg.textContent=txt;const p=pad.children[g.exp[g.pos]];p&&p.classList.add('hint');
    L.lose(g.n,`<h2>Se terminaron las vidas</h2><p>Llegaste a ${g.cur-1} de ${g.len} notas.</p>`);return;}
  msg.textContent=txt+' Otra vez';setTimeout(()=>{if(G===g&&!g.dead)show(false);},1000);}
pad.addEventListener('pointerdown',e=>{const p=e.target.closest('.sip');if(!p)return;e.preventDefault();press(+p.dataset.i);});
document.addEventListener('keydown',e=>{if(!G||S.screen.classList.contains('hidden')||$('#modal').classList.contains('show'))return;
  const d=+e.key;if(d>=1&&d<=G.k)press(d-1);else if((e.key===' '||e.key==='Enter')&&!G.cur){e.preventDefault();begin();}});
function begin(){if(!G||G.cur)return;G.cur=G.startLen;goBtn.disabled=true;show(true);}
goBtn.onclick=begin;
function start(n,md){
  if(G){G.dead=true;clearTimeout(G.ct);}const c=cfgFor(md,n),seed=(md==='facil'?21:23)*100000+n*811,r=mulberry32(seed),seq=[];
  for(let k=0;k<c.len;k++){let x;do x=Math.floor(r()*c.k);while(k>=2&&x===seq[k-1]&&x===seq[k-2]);seq.push(x);}
  G={n,md,...c,seq,seed,rr:mulberry32(seed+5),off:0,maxLives:c.lives,startLen:Math.max(3,c.len-3),cur:0,pos:0,busy:false,over:false,dead:false,rs:[],exp:[]};
  build();pad.setAttribute('class','');pad.style.transition='none';pad.style.transform='';void pad.getBoundingClientRect();pad.style.transition='';
  tbar.style.transition='none';tbar.style.width='0';$('#siTime').style.visibility=c.clk?'visible':'hidden';
  msg.textContent='¿Listo?';goBtn.disabled=false;goBtn.innerHTML='<span>▶️</span>Empezar';paintInfo();
  S.sub.textContent=`${G.k} colores · ${G.len} notas`;
  if(!L.S.tut){L.tutorial(`<h2>Simón</h2><p>Simón toca una secuencia de colores. Cuando termina, repetila tocando los mismos colores en el mismo orden.</p><p>Cada vuelta suma una nota más, hasta llegar a la meta del nivel. Si te equivocás perdés una vida y se repite.</p><p>Con los niveles se pone más rápido y aparecen sorpresas. 3 estrellas sin perder ninguna vida. ¡Subí el volumen!</p>`);return;}
  // explicar las novedades la primera vez que aparecen
  const seen=L.S.siSeen||(L.S.siSeen=[]),nuevos=c.mods.filter(m=>!seen.includes(m));
  if(nuevos.length){seen.push(...nuevos);L.save();
    modal(`<h2>${nuevos.length>1?'Novedades':'Novedad'}</h2>${nuevos.map(m=>`<p><b>${MODS[m].i} ${MODS[m].n}:</b> ${MODS[m].t}</p>`).join('')}`,[{label:'¡Dale!',cls:'pri'}]);}
}
function win(){G.over=true;msg.textContent='¡Genial!';const lost=G.maxLives-G.lives,st=lost===0?3:lost===1?2:1;
  pad.classList.add('won');
  L.win(G.n,st,`<div class="res"><div><b>${G.len}</b><small>notas</small></div><div><b>${G.lives}</b><small>vidas</small></div></div>`,'3 estrellas sin perder vidas');}
EXTRA_GAMES.push({id:'simon',name:'Simón',desc:'Memoria de colores',mod:()=>Simon,
  art:()=>`<div class="art-si"><svg viewBox="0 0 200 200">${[0,1,2,3].map(i=>{const g=.08,a0=-Math.PI/2+i*Math.PI/2+g/2,a1=a0+Math.PI/2-g,P=(rr,a)=>(100+rr*Math.cos(a)).toFixed(1)+' '+(100+rr*Math.sin(a)).toFixed(1);
    return`<path d="M${P(92,a0)} A92 92 0 0 1 ${P(92,a1)} L${P(40,a1)} A40 40 0 0 0 ${P(40,a0)}Z" fill="${COL[i]}" opacity="${i===1?1:.55}"/>`;}).join('')}</svg></div>`,
  sub:m=>doneSub(m,'nivel completo','niveles completos')});
return{home:L.home,leave:L.leave,start:L.start,stars:L.stars,maxStars:L.maxStars,next:L.next,summary:L.summary};
})();
