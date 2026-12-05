/* =========================================================
   Pasatiempos · Solitario (Klondike)
   Fácil: se roba de a 1 carta · Difícil: de a 3.
   ========================================================= */
const Solitario=(()=>{
const SUITS=['♠','♥','♦','♣'],RANKS=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'],MODES=['facil','dificil'],MODE_NAME={facil:'Fácil',dificil:'Difícil'};
const MILES=[1,3,5,10,20,35,50];
let ST=store.get('pt_solitario',null)||{mode:'facil',m:{facil:{wins:0,played:0,best:0,streak:0},dificil:{wins:0,played:0,best:0,streak:0}},cur:null,tut:false};
const save=()=>store.set('pt_solitario',ST);
const red=c=>c.s===1||c.s===2;
let G=null,timer=null,els=[],geo=null,drag=null,autoT=null;
const S=makeScreen('so',{tools:`<button class="tool" id="soUndo"><span>↩️</span>Deshacer</button><button class="tool" id="soHint"><span>💡</span>Pista</button><button class="tool" id="soNew"><span>🃏</span>Nueva</button>`});
S.back.onclick=()=>go('');
S.body.insertAdjacentHTML('beforeend',`<div id="soTable"></div><button class="btn pri hidden" id="soAuto">Terminar automáticamente ✨</button>`);
const table=$('#soTable');

/* ---------- reparto ---------- */
function deal(mode){
  const deck=shuffle([...Array(52).keys()].map(i=>({s:Math.floor(i/13),r:i%13+1,up:false,id:i})),Math.random);
  const t=[...Array(7)].map(()=>[]);for(let i=0;i<7;i++)for(let j=i;j<7;j++){const c=deck.pop();c.up=j===i;t[j].push(c);}
  return{mode,stock:deck,waste:[],f:[[],[],[],[]],t,moves:0,time:0,hist:[],won:false,counted:false};
}
const snap=()=>JSON.stringify({stock:G.stock,waste:G.waste,f:G.f,t:G.t,moves:G.moves});
function pushHist(){G.hist.push(snap());if(G.hist.length>200)G.hist.shift();}
function persist(){if(!G||G.won){ST.cur=null;save();return;}const {hist,...rest}=G;ST.cur={...rest,hist:hist.slice(-30)};save();}

/* ---------- medidas y dibujo ---------- */
function measure(){
  const W=Math.min(S.body.clientWidth-8,560),gap=Math.max(4,Math.floor(W*.018)),cw=Math.floor((W-gap*8)/7),ch=Math.round(cw*1.42);
  table.style.width=W+'px';const x=i=>gap+i*(cw+gap);
  geo={W,gap,cw,ch,x,top:gap,tabY:gap*2+ch,H:S.body.clientHeight-(G&&$('#soAuto').classList.contains('hidden')?0:52)};
  table.style.height=geo.H+'px';table.style.setProperty('--cw',cw+'px');table.style.setProperty('--ch',ch+'px');
}
function cardEl(c){let e=els[c.id];if(!e){e=document.createElement('div');e.className='soc';e.dataset.id=c.id;
  e.innerHTML=`<div class="fc ${red(c)?'r':''}"><span class="tl">${RANKS[c.r]}<br>${SUITS[c.s]}</span><span class="mid">${c.r>10?['J','Q','K'][c.r-11]:SUITS[c.s]}</span><span class="br">${RANKS[c.r]}<br>${SUITS[c.s]}</span></div><div class="bk"></div>`;
  e.addEventListener('pointerdown',ev=>down(ev,c.id));table.appendChild(e);els[c.id]=e;}return e;}
function slots(){table.querySelectorAll('.sos').forEach(e=>e.remove());const mk=(x,y,lbl,cls)=>{const d=document.createElement('div');d.className='sos '+(cls||'');d.style.left=x+'px';d.style.top=y+'px';d.innerHTML=lbl;table.appendChild(d);return d;};
  const st=mk(geo.x(0),geo.top,G.stock.length?'':'↻','stk');st.addEventListener('pointerdown',e=>{e.preventDefault();drawCard();});
  for(let i=0;i<4;i++)mk(geo.x(3+i),geo.top,SUITS[i],'fnd'+(i===1||i===2?' r':''));for(let i=0;i<7;i++)mk(geo.x(i),geo.tabY,'K','tab');}
function tabOffsets(col){const up=geo.cw*.5,dn=geo.cw*.2;let need=0;col.forEach((c,i)=>{if(i)need+=col[i-1].up?up:dn;});
  const avail=geo.H-geo.tabY-geo.ch-4,k=need>avail?avail/need:1;const out=[0];for(let i=1;i<col.length;i++)out.push(out[i-1]+(col[i-1].up?up:dn)*k);return out;}
function render(){
  if(!G)return;measure();slots();
  const place=(c,x,y,z)=>{const e=cardEl(c);e.classList.toggle('up',c.up);e.style.transform=`translate(${x}px,${y}px)`;e.style.zIndex=z;e.classList.remove('drag','hl');};
  G.stock.forEach((c,i)=>place(c,geo.x(0),geo.top,10+i));
  const wv=G.mode==='dificil'?3:1,wl=G.waste.length;G.waste.forEach((c,i)=>{const k=Math.max(0,i-(wl-wv));place(c,geo.x(1)+(i>=wl-wv?k*geo.cw*.28:0),geo.top,100+i);});
  G.f.forEach((p,fi)=>p.forEach((c,i)=>place(c,geo.x(3+fi),geo.top,200+i)));
  G.t.forEach((col,ci)=>{const off=tabOffsets(col);col.forEach((c,i)=>place(c,geo.x(ci),geo.tabY+off[i],300+i));});
  const found=G.f.reduce((a,p)=>a+p.length,0);S.bar.style.width=(found/52*100)+'%';
  S.title.textContent='Solitario';S.sub.textContent=`${MODE_NAME[G.mode]} · ${G.moves} mov. · ${fmtSecs(G.time)}`;
  $('#soUndo').disabled=!G.hist.length||G.won;
  const canAuto=!G.won&&!G.stock.length&&!G.waste.length&&G.t.every(col=>col.every(c=>c.up));$('#soAuto').classList.toggle('hidden',!canAuto);
}
/* ---------- reglas ---------- */
const top=p=>p[p.length-1];
function canTab(c,col){const t=top(col);return t?(t.up&&red(t)!==red(c)&&t.r===c.r+1):c.r===13;}
function canFnd(c,fi){const p=G.f[fi],t=top(p);return c.s===fi&&(t?t.r===c.r-1:c.r===1);}
function locate(id){if(top(G.waste)&&top(G.waste).id===id)return{pile:'w',i:G.waste.length-1};
  for(let fi=0;fi<4;fi++){const t=top(G.f[fi]);if(t&&t.id===id)return{pile:'f',fi,i:G.f[fi].length-1};}
  for(let ci=0;ci<7;ci++){const i=G.t[ci].findIndex(c=>c.id===id);if(i>=0)return{pile:'t',ci,i};}return null;}
function cardsAt(loc){return loc.pile==='w'?[top(G.waste)]:loc.pile==='f'?[top(G.f[loc.fi])]:G.t[loc.ci].slice(loc.i);}
function removeFrom(loc){if(loc.pile==='w')G.waste.pop();else if(loc.pile==='f')G.f[loc.fi].pop();else G.t[loc.ci].splice(loc.i);}
function flipTops(){G.t.forEach(col=>{const t=top(col);if(t&&!t.up)t.up=true;});}
function moveTo(loc,dest){
  const cards=cardsAt(loc);pushHist();removeFrom(loc);
  if(dest.pile==='f')G.f[dest.fi].push(cards[0]);else G.t[dest.ci].push(...cards);
  G.moves++;flipTops();if(!timer)startTimer();
  if(dest.pile==='f'){SFX.place(Math.min(6,G.f[dest.fi].length%7+1),1);const e=els[cards[0].id];setTimeout(()=>burstEl(e,cards[0].r===13),180);}else SFX.drop();
  render();persist();checkWin();
}
function bestDest(loc){const cards=cardsAt(loc),c=cards[0];
  if(cards.length===1)for(let fi=0;fi<4;fi++)if(canFnd(c,fi))return{pile:'f',fi};
  const order=[...Array(7).keys()].filter(ci=>!(loc.pile==='t'&&loc.ci===ci));
  for(const ci of order)if(G.t[ci].length&&canTab(c,G.t[ci]))return{pile:'t',ci};
  // a una columna vacía solo si sirve (rey que no está ya en la base de una columna)
  if(c.r===13&&!(loc.pile==='t'&&loc.i===0))for(const ci of order)if(!G.t[ci].length)return{pile:'t',ci};
  return null;}
function drawCard(){
  if(!G||G.won)return;pushHist();
  if(G.stock.length){const n=G.mode==='dificil'?3:1;for(let k=0;k<n&&G.stock.length;k++){const c=G.stock.pop();c.up=true;G.waste.push(c);}SFX.flip();}
  else if(G.waste.length){G.stock=G.waste.reverse().map(c=>({...c,up:false}));G.waste=[];SFX.rotate();}
  else{G.hist.pop();return;}
  G.moves++;if(!timer)startTimer();render();persist();
}
/* ---------- tocar y arrastrar ---------- */
function down(ev,id){
  if(!G||G.won)return;ev.preventDefault();ev.stopPropagation();
  const c=[...G.stock].find(x=>x.id===id);if(c){drawCard();return;}
  const loc=locate(id);if(!loc)return;const cards=cardsAt(loc);if(!cards[0].up)return;
  const start={x:ev.clientX,y:ev.clientY},base=cards.map(k=>{const m=/translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(els[k.id].style.transform);return[+m[1],+m[2]];});
  drag={loc,cards,start,base,moved:false};
  const mv=e=>{if(!drag)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;if(!drag.moved&&Math.hypot(dx,dy)<7)return;
    if(!drag.moved){drag.moved=true;SFX.pick();}cards.forEach((k,i)=>{const el=els[k.id];el.classList.add('drag');el.style.zIndex=1000+i;el.style.transform=`translate(${base[i][0]+dx}px,${base[i][1]+dy}px)`;});};
  const up=e=>{window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);
    const d=drag;drag=null;if(!d)return;
    if(!d.moved){const dest=bestDest(d.loc);if(dest)moveTo(d.loc,dest);else{SFX.miss();const el=els[d.cards[0].id];el.classList.remove('nope');void el.offsetWidth;el.classList.add('nope');}return;}
    const dest=dropTarget(e,d);if(dest)moveTo(d.loc,dest);else{SFX.drop();render();}};
  window.addEventListener('pointermove',mv);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);
}
function dropTarget(e,d){
  const c=d.cards[0];
  // usar el centro de la carta arrastrada
  const cx=d.base[0][0]+(e.clientX-d.start.x)+geo.cw/2,cy=d.base[0][1]+(e.clientY-d.start.y)+geo.ch/2;
  const col=Math.max(0,Math.min(6,Math.floor((cx-geo.gap/2)/(geo.cw+geo.gap))));
  if(cy<geo.tabY-geo.gap/2){if(col>=3&&d.cards.length===1&&canFnd(c,col-3))return{pile:'f',fi:col-3};
    for(let fi=0;fi<4;fi++)if(d.cards.length===1&&canFnd(c,fi)&&col>=3)return{pile:'f',fi};return null;}
  if(!(d.loc.pile==='t'&&d.loc.ci===col)&&canTab(c,G.t[col]))return{pile:'t',ci:col};return null;
}
function hint(){
  if(!G||G.won)return;const tryLoc=loc=>{const dst=bestDest(loc);return dst?loc:null;};
  let found=null;if(top(G.waste))found=tryLoc({pile:'w',i:G.waste.length-1});
  if(!found)for(let ci=0;ci<7&&!found;ci++){const col=G.t[ci];for(let i=0;i<col.length;i++)if(col[i].up){if(i===0&&col[i].r===13)continue;// mover un rey desde la base no ayuda
      const l=tryLoc({pile:'t',ci,i});if(l){found=l;break;}}}
  SFX.hint();
  if(found){cardsAt(found).forEach(c=>{const e=els[c.id];e.classList.remove('hl');void e.offsetWidth;e.classList.add('hl');});}
  else if(G.stock.length||G.waste.length){S.toast('Robá del mazo','');const s=table.querySelector('.stk');s&&s.classList.add('hl');setTimeout(()=>s&&s.classList.remove('hl'),1200);}
  else S.toast('No hay jugadas','probá deshacer');
}
function undo(){if(!G||!G.hist.length||G.won)return;const p=JSON.parse(G.hist.pop());Object.assign(G,p);SFX.drop();render();persist();}
function auto(){if(autoT)return;autoT=setInterval(()=>{if(!G||G.won){clearInterval(autoT);autoT=null;return;}
  let moved=false;for(let ci=0;ci<7&&!moved;ci++){const t=top(G.t[ci]);if(t)for(let fi=0;fi<4;fi++)if(canFnd(t,fi)){moveTo({pile:'t',ci,i:G.t[ci].length-1},{pile:'f',fi});moved=true;break;}}
  if(!moved){clearInterval(autoT);autoT=null;}},110);}
function checkWin(){if(G.f.every(p=>p.length===13)&&!G.won){G.won=true;stopTimer();const M=ST.m[G.mode],before=MILES.filter(v=>M.wins>=v).length;
  M.wins++;M.streak++;if(!G.counted){M.played++;G.counted=true;}if(!M.best||G.time<M.best)M.best=G.time;ST.cur=null;save();SFX.win();confetti();render();
  const now=MILES.filter(v=>M.wins>=v).length;
  setTimeout(()=>modal(`<h2>¡Ganaste!</h2>${now>before?`<div class="stars">${'★'.repeat(now-before)}</div><p>¡Nueva estrella por ${M.wins} ${M.wins===1?'partida ganada':'partidas ganadas'}!</p>`:''}
    <div class="res"><div><b>${fmtSecs(G.time)}</b><small>tiempo</small></div><div><b>${G.moves}</b><small>movimientos</small></div><div><b>${M.wins}</b><small>ganadas</small></div></div>
    <p style="color:var(--mute);font-size:12px">Estrellas al ganar ${MILES.join(', ')} partidas en cada modo</p>`,
    [{label:'Otra partida',cls:'pri',fn:()=>newGame(G.mode)},{label:'Volver a la portada',cls:'ghost',fn:()=>go('')}]),1200);}}
function newGame(mode){closeModal();if(G&&!G.won&&G.moves>0){const M=ST.m[G.mode];if(!G.counted){M.played++;}M.streak=0;}stopTimer();
  els.forEach(e=>e&&e.remove());els=[];ST.mode=mode;G=deal(mode);save();render();persist();}
function askNew(){modal(`<h2>Nueva partida</h2><p>Elegí cómo querés robar del mazo.</p>`,[{label:'Fácil · de a 1 carta',cls:'pri',fn:()=>newGame('facil')},{label:'Difícil · de a 3 cartas',cls:'',fn:()=>newGame('dificil')},{label:'Cancelar',cls:'ghost'}]);}
function startTimer(){stopTimer();timer=setInterval(()=>{if(!G||G.won||document.hidden||$('#modal').classList.contains('show')||$('#so-game').classList.contains('hidden'))return;G.time++;S.sub.textContent=`${MODE_NAME[G.mode]} · ${G.moves} mov. · ${fmtSecs(G.time)}`;if(G.time%15===0)persist();},1000);}
function stopTimer(){if(timer)clearInterval(timer);timer=null;}
$('#soUndo').onclick=undo;$('#soHint').onclick=hint;$('#soNew').onclick=askNew;$('#soAuto').onclick=auto;
window.addEventListener('resize',()=>{if(G&&!$('#so-game').classList.contains('hidden'))render();});
const starsOf=md=>MILES.filter(v=>ST.m[md].wins>=v).length;
const api={
  home(){showScreen('so-game');if(!G){if(ST.cur){G={...ST.cur,hist:ST.cur.hist||[]};}else G=deal(ST.mode);}els.forEach(e=>e&&e.remove());els=[];requestAnimationFrame(()=>{render();if(G.moves>0&&!G.won)startTimer();});
    if(!ST.tut){ST.tut=true;save();modal(`<h2>Solitario</h2><p>Ordená todas las cartas en las 4 pilas de arriba, del As al Rey y por palo.</p><p>En las columnas, apilá cartas en orden descendente alternando rojo y negro. Solo un Rey puede ir a una columna vacía.</p><p><b>Tocá</b> una carta para moverla sola al mejor lugar, o <b>arrastrala</b>. Tocá el mazo para robar.</p>`,[{label:'¡A jugar!',cls:'pri'}]);}},
  leave(){persist();stopTimer();},
  stars(){return MODES.reduce((a,md)=>a+starsOf(md),0);},maxStars:()=>MODES.length*MILES.length,
  summary(){return MODES.map(md=>({label:MODE_NAME[md],...ST.m[md],stars:starsOf(md)}));}};
EXTRA_GAMES.push({id:'solitario',name:'Solitario',desc:'El clásico de cartas',mod:()=>api,
  art:()=>`<div class="art-so"><div class="c" style="transform:rotate(-14deg) translate(-26px,6px)"><b>K</b>♠</div><div class="c r" style="transform:rotate(-2deg)"><b>Q</b>♥</div><div class="c" style="transform:rotate(12deg) translate(26px,6px)"><b>A</b>♣</div></div>`,
  sub:m=>{const w=m.summary().reduce((a,s)=>a+s.wins,0);return w?`${w} ${w===1?'partida ganada':'partidas ganadas'}`:'¡Ganá tu primera partida!';},
  prog:m=>`<div class="pchips">${m.summary().map(s=>`<div class="pchip">${s.label}: <b>${s.wins}</b> ganadas · ★ ${s.stars}</div>`).join('')}</div>`});
return api;
})();
