/* =========================================================
   Pasatiempos · Conexiones
   16 palabras en 4 grupos secretos. Niveles + desafío del día.
   ========================================================= */
const Conexiones=(()=>{
const GCOL=['#f2c94c','#6fcf97','#56ccf2','#bb6bd9'];
const ALL=CX_DATA.facil.concat(CX_DATA.dificil);
const dayNum=()=>{const d=new Date();return Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(2026,10,19))/864e5);};
let G=null;
const L=makeLevelGame({key:'cx',store:'pt_conexiones',name:'Conexiones',logo:['CONE','XIONES'],levels:50,
  sub:'Encontrá los 4 grupos de 4 palabras · 50 tableros por modo',
  modes:{facil:{name:'Fácil',desc:'grupos claros · 5 errores'},dificil:{name:'Difícil',desc:'con trampas · 4 errores'}},
  menuExtra:`<button class="cxday" id="cxDay"></button>`,
  tools:`<button class="tool" id="cxShuf"><span>🔀</span>Mezclar</button><button class="tool" id="cxClear"><span>✖️</span>Deseleccionar</button><button class="tool cxgo" id="cxGo"><span>✔️</span>Enviar</button>`,
  levelInfo:(md,n)=>'',onStart:(n,md)=>start(n,md,false),onLeave(){persist();G=null;},
  onMenu(){const D=daily(),today=dayNum(),done=D.done===today;
    $('#cxDay').innerHTML=`<b>🗓️ Conexión del día</b><small>${done?'¡Resuelta! Volvé mañana':'Un tablero nuevo cada día'}${D.streak?` · 🔥 racha ${D.streak}`:''}</small>`;$('#cxDay').classList.toggle('done',done);}});
const S=L.scr;
S.body.insertAdjacentHTML('beforeend',`<div id="cxFound"></div><div id="cxGrid"></div><div id="cxLives"></div>`);
const gridEl=$('#cxGrid'),doneEl=$('#cxFound'),livesEl=$('#cxLives');
function daily(){if(!L.S.daily)L.S.daily={done:-1,streak:0,best:0,last:-1,played:0};return L.S.daily;}
$('#cxDay').onclick=()=>{const D=daily();if(D.done===dayNum()){modal(`<h2>Conexión del día</h2><p>Ya la resolviste hoy. 🔥 Racha: <b>${D.streak}</b> · mejor: <b>${D.best}</b></p><p>Mañana hay otra.</p>`,[{label:'Ok',cls:'pri'}]);return;}
  L.level=-1;S.title.textContent='Conexión del día';showScreen('cx-game');start(-1,null,true);};

function board(n,md,isDaily){return isDaily?ALL[((dayNum()%ALL.length)+ALL.length)%ALL.length]:CX_DATA[md][n-1];}
function render(){
  doneEl.innerHTML=G.found.map(gi=>{const [name,ws]=G.groups[gi];return`<div class="cxrow" style="background:${GCOL[G.order[gi]]}"><b>${name}</b><span>${ws.join(', ')}</span></div>`;}).join('');
  gridEl.innerHTML='';G.tiles.forEach(w=>{const b=document.createElement('button');b.className='cxt'+(G.sel.includes(w)?' on':'');b.textContent=w;
    if(w.length>11)b.classList.add('long');b.onclick=()=>toggle(w);gridEl.appendChild(b);});
  livesEl.innerHTML=`Errores restantes: ${'●'.repeat(G.lives-G.mist)}<i>${'●'.repeat(G.mist)}</i>`;
  $('#cxGo').disabled=G.sel.length!==4||G.over;$('#cxClear').disabled=!G.sel.length||G.over;
  S.sub.textContent=G.daily?`Desafío del día · ${G.found.length}/4 grupos`:`${L.mode==='facil'?'Fácil':'Difícil'} · ${G.found.length}/4 grupos`;
  S.bar.style.width=(G.found.length/4*100)+'%';
}
function toggle(w){if(!G||G.over)return;if(G.sel.includes(w))G.sel=G.sel.filter(x=>x!==w);else if(G.sel.length<4)G.sel.push(w);else return;SFX.tick();render();}
function submit(){
  if(!G||G.over||G.sel.length!==4)return;const key=G.sel.slice().sort().join('|');
  if(G.tried.includes(key)){S.toast('Ya probaste esa','');return;}G.tried.push(key);
  const gi=G.groups.findIndex((g,i)=>!G.found.includes(i)&&G.sel.every(w=>g[1].includes(w)));
  if(gi>=0){G.found.push(gi);G.tiles=G.tiles.filter(w=>!G.groups[gi][1].includes(w));G.sel=[];SFX.place(G.found.length+1,1);vibrate(15);
    render();const r=doneEl.lastElementChild.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,24,G.order[gi]>=2);
    if(G.found.length===4)return win();S.toast(cheer(),G.groups[gi][0]);persist();return;}
  const near=G.groups.some((g,i)=>!G.found.includes(i)&&G.sel.filter(w=>g[1].includes(w)).length===3);
  G.mist++;SFX.miss();vibrate([30,30,30]);[...gridEl.children].forEach(b=>{if(G.sel.includes(b.textContent)){b.classList.remove('shk');void b.offsetWidth;b.classList.add('shk');}});
  if(near)S.toast('¡Te faltó una!','tres son del mismo grupo');
  if(G.mist>=G.lives){G.over=true;// mostrar lo que faltaba
    setTimeout(()=>{G.groups.forEach((g,i)=>{if(!G.found.includes(i))G.found.push(i);});G.tiles=[];G.sel=[];render();},700);
    if(G.daily){const D=daily();D.streak=0;D.played++;L.save();}
    persist(true);setTimeout(()=>modal(`<h2>Se terminaron los intentos</h2><p>Mirá cuáles eran los grupos.</p>`,G.daily?[{label:'Volver al menú',cls:'pri',fn:L.home}]:[{label:'Reintentar',cls:'pri',fn:()=>L.start(G.n)},{label:'Volver al menú',cls:'ghost',fn:L.home}]),1800);
    render();return;}
  render();persist();
}
function win(){
  G.over=true;const st=G.mist===0?3:G.mist===1?2:1;persist(true);
  if(G.daily){const D=daily(),t=dayNum();D.streak=D.last===t-1?D.streak+1:1;D.last=t;D.done=t;D.best=Math.max(D.best,D.streak);D.played++;L.save();SFX.win();confetti();
    setTimeout(()=>modal(`<h2>¡Conexión del día resuelta!</h2><div class="stars">${starsHtml(st)}</div><div class="res"><div><b>${G.mist}</b><small>errores</small></div><div><b>🔥 ${D.streak}</b><small>racha</small></div><div><b>${D.best}</b><small>mejor racha</small></div></div>`,[{label:'Volver al menú',cls:'pri',fn:L.home}]),1100);return;}
  L.win(G.n,st,`<div class="res"><div><b>4</b><small>grupos</small></div><div><b>${G.mist}</b><small>errores</small></div><div><b>${G.groups.map((g,i)=>`<i style="color:${GCOL[G.order[i]]}">■</i>`).join('')}</b><small>colores</small></div></div>`,'3 estrellas sin errores · 2 con un error');
}
function persist(clear){if(!G)return;if(G.daily){L.S.dcur=clear||G.over?null:{d:dayNum(),f:G.found,m:G.mist,t:G.tried,tiles:G.tiles};L.save();return;}if(clear||G.over){L.clearCur(G.n);return;}L.setCur(G.n,{f:G.found,m:G.mist,t:G.tried,tiles:G.tiles});}
$('#cxShuf').onclick=()=>{if(!G||G.over)return;shuffle(G.tiles,Math.random);SFX.rotate();render();};
$('#cxClear').onclick=()=>{if(!G)return;G.sel=[];SFX.tick();render();};$('#cxGo').onclick=submit;
function start(n,md,isDaily){
  const groups=board(n,md,isDaily),dc=L.S.dcur,sv=isDaily?(dc&&dc.d===dayNum()?dc:null):L.getCur(n);
  G={n,daily:isDaily,groups,order:[0,1,2,3],found:sv?sv.f:[],mist:sv?sv.m:0,tried:sv?sv.t:[],sel:[],lives:isDaily?4:(md==='facil'?5:4),over:false,
    tiles:sv?sv.tiles:shuffle(groups.flatMap(g=>g[1]),mulberry32((isDaily?dayNum():n)*7717+(md==='dificil'?3:1)))};
  render();
  L.tutorial(`<h2>Conexiones</h2><p>Hay 16 palabras que forman <b>4 grupos de 4</b> con algo en común. Elegí 4 y tocá <b>Enviar</b>.</p><p>Ojo con las trampas: algunas palabras parecen ir en dos grupos. Si te avisa "¡Te faltó una!", tres eran del mismo grupo.</p><p>Los grupos van del más fácil (amarillo) al más difícil (violeta).</p>`);
}
EXTRA_GAMES.push({id:'conexiones',name:'Conexiones',desc:'Agrupá de a cuatro',mod:()=>Conexiones,
  art:()=>`<div class="art-cx"><div class="r" style="background:${GCOL[0]}">FRUTAS</div><div class="g">${['MATE','RÍO','SOL','PAN','LUNA','TÉ','MAR','OSO'].map((w,i)=>`<i class="${i===1||i===4?'on':''}">${w}</i>`).join('')}</div></div>`,
  sub:m=>{const D=L.S.daily,today=dayNum();return D&&D.done===today?`Hoy: ¡resuelta! 🔥 ${D.streak}`:'¡Conexión del día disponible!';},
  badge:m=>{const D=L.S.daily;return D&&D.streak?`🔥 ${D.streak}`:`★ ${m.stars()}`;}});
return{home:L.home,leave:L.leave,start:L.start,stars:L.stars,maxStars:L.maxStars,next:L.next,summary:L.summary};
})();
