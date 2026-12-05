/* =========================================================
   Pasatiempos · portada y navegación entre juegos
   Para sumar un juego: agregarlo a GAMES, crear su archivo en games/
   y sus pantallas en index.html.
   ========================================================= */
const pos=p=>`${(p%10)/9*100}% ${Math.floor(p/10)/9*100}%`;
const GAMES=[
  {id:'puzzle',name:'Puzzle',desc:'Armá fotos pieza a pieza',mod:()=>Puzzle,
   art:()=>`<div class="art-pz" style="background-position:${pos(17)}"><svg class="pzpiece" viewBox="-30 -30 160 160"><defs><pattern id="pzimg" patternUnits="userSpaceOnUse" x="-30" y="-30" width="160" height="160"><image href="photos/p063.jpg" x="-30" y="-30" width="160" height="160" preserveAspectRatio="xMidYMid slice"/></pattern></defs><path d="M0 0 L37 0 C41 0 44 -6 40 -11 C34 -19 39 -28 50 -28 C61 -28 66 -19 60 -11 C56 -6 59 0 63 0 L100 0 L100 37 C100 41 106 44 111 40 C119 34 128 39 128 50 C128 61 119 66 111 60 C106 56 100 59 100 63 L100 100 L63 100 C59 100 56 94 60 89 C66 81 61 72 50 72 C39 72 34 81 40 89 C44 94 41 100 37 100 L0 100 L0 63 C0 59 6 56 11 60 C19 66 28 61 28 50 C28 39 19 34 11 40 C6 44 0 41 0 37 Z" fill="url(#pzimg)" stroke="#e63946" stroke-width="5"/></svg></div>`,
   sub:m=>{const n=m.summary().map(s=>s.done).reduce((a,b)=>a+b,0);return n===1?'1 nivel completo':`${n} niveles completos`;}},
  {id:'memotest',name:'Memotest',desc:'Encontrá las parejas',mod:()=>Memo,
   art:()=>`<div class="art-mm"><div class="c b"></div><div class="c f f1"><i style="background-position:${pos(8)}"></i></div><div class="c f f2"><i style="background-position:${pos(8)}"></i></div></div>`,
   sub:m=>{const n=m.summary().map(s=>s.done).reduce((a,b)=>a+b,0);return n===1?'1 nivel completo':`${n} niveles completos`;}},
  {id:'palabra',name:'Palabra del día',desc:'Adiviná en 6 intentos',mod:()=>Palabra,
   art:()=>{const w=[['p','n'],['a','y'],['l','g'],['m','n'],['a','g']],w2=[['c','g'],['l','g'],['a','g'],['r','g'],['o','g']];
     return`<div class="art-pw"><div class="g5">${w.map(([c,s])=>`<i class="${s}">${c.toUpperCase()}</i>`).join('')}${w2.map(([c,s])=>`<i class="${s}">${c.toUpperCase()}</i>`).join('')}</div></div>`;},
   sub:m=>{const s=m.summary();return s.today==='pending'?'¡Palabra nueva disponible!':s.today==='won'?'Hoy: ¡resuelta! ✓':'Hoy: mañana hay otra';},
   badge:m=>{const s=m.summary();return s.streak?`🔥 ${s.streak}`:`★ ${m.stars()}`;}},
  {id:'deslizante',name:'Deslizante',desc:'Rearmá la foto',mod:()=>Desliz,
   art:()=>{const order=[0,1,2,3,7,5,6,4,8];return`<div class="art-sl"><div class="g3">${order.map((k,i)=>k===8?'<i class="e"></i>':`<i class="${k===i?'ok':''}" style="background-image:url(photos/p045.jpg);background-size:300% 300%;background-position:${(k%3)*50}% ${Math.floor(k/3)*50}%"></i>`).join('')}</div></div>`;},
   sub:m=>{const n=m.summary().map(s=>s.done).reduce((a,b)=>a+b,0);return n===1?'1 nivel completo':`${n} niveles completos`;}},
  {id:'2048',name:'2048',desc:'Juntá fichas iguales',mod:()=>N2,
   art:()=>{const v=[[2,'#eee4da','#5d5348'],[4,'#ede0c8','#5d5348'],[8,'#f2b179'],[16,'#f59563'],[32,'#f67c5f'],[64,'#e8553c'],[128,'#edcf72'],[512,'#edc850'],[2048,'#e63946']];
     return`<div class="art-n2"><div class="g4">${v.map(([n,bg,fg])=>`<i style="background:${bg};color:${fg||'#fff'};font-size:${n>=1000?11:n>=100?13:16}px">${n}</i>`).join('')}</div></div>`;},
   sub:m=>{const b=Math.max(...m.summary().map(s=>s.best));return b?`Récord: ${b} puntos`:'¡Llegá a 2048!';}},
  {id:'trivia',name:'Trivia',desc:'Preguntas y respuestas',mod:()=>Trivia,
   art:()=>`<div class="art-tv"><span class="qq">¿?</span><span class="ch" style="left:16%;top:18%">🌍</span><span class="ch" style="right:14%;top:22%">🎨</span><span class="ch" style="left:20%;bottom:16%">⚽</span><span class="ch" style="right:18%;bottom:14%">🔬</span></div>`,
   sub:m=>{const n=m.summary().map(s=>s.done).reduce((a,b)=>a+b,0);return n===1?'1 nivel superado':`${n} niveles superados`;}},
  {id:'crucigramas',name:'Crucigramas',desc:'Completá la grilla',mod:()=>Cruci,
   art:()=>{const cells='S O L · · · · U · · M A N O · · · A · ·'.split(' ');
     return`<div class="art-cw"><div class="g">${cells.map((ch,i)=>ch==='·'?'<i class="e"></i>':`<i class="${i<3?'k':''}">${ch}</i>`).join('')}</div></div>`;},
   sub:m=>{const n=m.summary().map(s=>s.done).reduce((a,b)=>a+b,0);return n===1?'1 crucigrama completo':`${n} crucigramas completos`;}},
];
GAMES.push(...EXTRA_GAMES);
const SOON=[];
const RANKS=[[0,'Principiante','🌱'],[30,'Aficionado','🎯'],[100,'Jugador','🎮'],[250,'Experto','🏅'],[500,'Maestro','🏆'],[1000,'Leyenda','👑'],[2000,'Gran Leyenda','💎'],[4000,'Inmortal','🌟']];

function go(id){if(location.hash.slice(1)===id)route();else location.hash=id;}
function bar(p){return`<div class="mbar"><i style="width:${Math.round(p*100)}%"></i></div>`;}
function buildHub(){
  let tot=0;GAMES.forEach(g=>tot+=g.mod().stars());
  let ri=0;RANKS.forEach((r,i)=>{if(tot>=r[0])ri=i;});const R=RANKS[ri],N=RANKS[ri+1];
  $('#hProf').innerHTML=`<div class="medal">${R[2]}</div><div class="pi"><b>${R[1]}</b><small>${N?`${N[0]-tot} estrellas para ${N[1]} ${N[2]}`:'¡Llegaste al rango máximo!'}</small>${bar(N?(tot-R[0])/(N[0]-R[0]):1)}</div><div class="ps"><b>★ ${tot}</b><small>estrellas</small></div>`;
  const grid=$('#hGamesGrid');grid.innerHTML='';
  GAMES.forEach(g=>{const m=g.mod(),b=document.createElement('button');b.className='gcard';
    b.innerHTML=`<div class="art">${g.art()}</div><span class="badge">${g.badge?g.badge(m):'★ '+m.stars()}</span><div class="info"><b>${g.name}</b><small>${g.sub(m)}</small></div>`;
    b.onclick=()=>{SFX.select();go(g.id);};grid.appendChild(b);});
  SOON.forEach(s=>{const b=document.createElement('div');b.className='gcard soon';
    b.innerHTML=`<div class="art">${s.e}</div><span class="badge">Próximamente</span><div class="info"><b>${s.name}</b><small>En camino</small></div>`;grid.appendChild(b);});
  // avance detallado por juego
  const pg=$('#hProg');pg.innerHTML='';
  GAMES.forEach(g=>{const m=g.mod(),d=document.createElement('div');d.className='pgame';
    if(g.id==='2048'){
      d.innerHTML=`<div class="ph"><b>${g.name}</b><span>★ ${m.stars()} de ${m.maxStars()}</span></div><div class="pchips">`+
        m.summary().map(s=>`<div class="pchip">${s.label}: récord <b>${s.best}</b> · máx. <b>${s.maxTile||'—'}</b></div>`).join('')+`</div>`;}
    else if(g.id==='palabra'){const s=m.summary(),today={pending:'pendiente',won:'resuelta ✓',lost:'no salió'}[s.today];
      d.innerHTML=`<div class="ph"><b>${g.name}</b><span>★ ${m.stars()}</span></div><div class="pchips">
        <div class="pchip">🔥 Racha <b>${s.streak}</b></div><div class="pchip">Mejor <b>${s.best}</b></div>
        <div class="pchip">Ganadas <b>${s.wins}/${s.played}</b></div><div class="pchip">Hoy <b>${today}</b></div></div>`;}
    else if(g.prog)d.innerHTML=`<div class="ph"><b>${g.name}</b><span>★ ${m.stars()} de ${m.maxStars()}</span></div>`+g.prog(m);
    else d.innerHTML=`<div class="ph"><b>${g.name}</b><span>★ ${m.stars()} de ${m.maxStars()}</span></div>`+
      m.summary().map(s=>`<div class="prow"><span class="pl">${s.label}</span>${bar(s.done/s.total)}<span class="pv">${s.done}/${s.total}</span></div>`).join('');
    d.onclick=()=>go(g.id);pg.appendChild(d);});
  // escalera de rangos
  $('#hRanks').innerHTML=RANKS.map((r,i)=>{const got=tot>=r[0],cur=i===ri;
    return`<div class="rk${got?' got':''}${cur?' cur':''}"><i>${r[2]}</i><div><b>${r[1]}</b><small>${r[0]?`${r[0]} estrellas`:'Para empezar'}</small></div><span>${cur?'Tu rango':got?'✓':`faltan ${r[0]-tot}`}</span></div>`;}).join('');
  // resumen general
  let max=0,done=0,total=0,played=0;
  GAMES.forEach(g=>{const m=g.mod();if(m.maxStars)max+=m.maxStars();const st=m.stars();if(st>0)played++;
    try{m.summary().forEach(x=>{if(typeof x.done==='number'&&typeof x.total==='number'){done+=x.done;total+=x.total;}});}catch(e){}});
  $('#hTotals').innerHTML=`<div class="tt"><b>★ ${tot}</b><small>estrellas de ${max}</small></div><div class="tt"><b>${done}</b><small>niveles completos de ${total}</small></div><div class="tt"><b>${played}</b><small>juegos con estrellas de ${GAMES.length}</small></div>`;
  const logged=window.Sync&&Sync.session;
  $('#hNote').innerHTML=logged?'Tu avance está guardado en tu cuenta de Google.':'Tu avance se guarda en este navegador. Entrá con Google desde la portada para tenerlo en todos tus dispositivos.';
}
function hubTab(t){
  const prog=t==='progreso';$('#hTabGames').hidden=prog;$('#hTabProg').hidden=!prog;
  document.querySelectorAll('.htabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===(prog?'progreso':'')));
  $('#hub').scrollTop=0;
}
document.querySelectorAll('.htabs button').forEach(b=>b.onclick=()=>{SFX.select();go(b.dataset.t);});
$('#hProf').onclick=()=>{SFX.select();go('progreso');};
let current='';
function route(){
  resetBackGuard();const id=location.hash.slice(1);
  if(current&&current!==id){const g=GAMES.find(x=>x.id===current);g&&g.mod().leave();}
  closeModal();const g=GAMES.find(x=>x.id===id);
  if(g){current=id;g.mod().home();}else{current='';showScreen('hub');buildHub();hubTab(id);}
  syncSndBtns();
}
window.addEventListener('hashchange',route);
route();
