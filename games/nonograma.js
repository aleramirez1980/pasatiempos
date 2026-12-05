/* =========================================================
   Pasatiempos · Nonogramas
   Los números dicen cuántas casillas seguidas se pintan en cada fila y columna.
   ========================================================= */
const Nono=(()=>{
const HUES=['#ff7a59','#4cc9f0','#80ed99','#ffd166','#c77dff','#f72585','#06d6a0','#ff9f1c','#4895ef','#f15bb5'];
let G=null,timer=null;
const L=makeLevelGame({key:'ng',store:'pt_nono',name:'los Nonogramas',logo:['NONO','GRAMAS'],
  sub:'Pintá las casillas según los números y descubrí el dibujo',
  modes:{facil:{name:'Fácil',desc:'5×5 a 10×10 · marca errores'},dificil:{name:'Difícil',desc:'10×10 a 15×15'}},
  tools:`<button class="tool on" id="ngFill"><span>⬛</span>Pintar</button><button class="tool" id="ngX"><span>✖️</span>Marcar</button><button class="tool" id="ngHint"><span>💡</span>Pista</button>`,
  levelInfo:(md,n)=>{const l=NONO_DATA[md][n-1];return l[0]+'×'+l[1];},
  onStart:start,onLeave(){persist();stopTimer();G=null;}});
const S=L.scr;
S.body.insertAdjacentHTML('beforeend',`<div id="ngBoard"></div>`);
const board=$('#ngBoard');

function clues(line){const o=[];let c=0;for(const v of line){if(v)c++;else if(c){o.push(c);c=0;}}if(c)o.push(c);return o.length?o:[0];}
function layout(){if(!G)return;const W=S.body.clientWidth-12,H=S.body.clientHeight-12,mr=Math.max(...G.rc.map(c=>c.length)),mc=Math.max(...G.cc.map(c=>c.length));
  const s=Math.max(14,Math.min(44,Math.floor(Math.min((W-8)/(G.w+.62*mr),(H-6)/(G.h+.62*mc)))));board.style.setProperty('--s',s+'px');
  board.style.gridTemplateColumns=`auto repeat(${G.w},${s}px)`;}
function render(){
  let h='<div class="ngcorner"></div>';
  for(let x=0;x<G.w;x++)h+=`<div class="ngcc${x%5===4&&x<G.w-1?' r5':''}" data-x="${x}">${G.cc[x].map(n=>`<i>${n}</i>`).join('')}</div>`;
  for(let y=0;y<G.h;y++){h+=`<div class="ngrc${y%5===4&&y<G.h-1?' b5':''}" data-y="${y}">${G.rc[y].map(n=>`<i>${n}</i>`).join('')}</div>`;
    for(let x=0;x<G.w;x++)h+=`<div class="ngc${x%5===4&&x<G.w-1?' r5':''}${y%5===4&&y<G.h-1?' b5':''}" data-x="${x}" data-y="${y}"></div>`;}
  board.innerHTML=h;G.cells=[...board.querySelectorAll('.ngc')];paint();layout();
}
const C=(x,y)=>G.cells[y*G.w+x];
function lineDone(arr,sol){return arr.every((v,i)=>(v===1)===!!sol[i]);}
function paint(){
  for(let y=0;y<G.h;y++)for(let x=0;x<G.w;x++){const v=G.st[y][x],d=C(x,y);d.className='ngc'+(x%5===4&&x<G.w-1?' r5':'')+(y%5===4&&y<G.h-1?' b5':'')+(v===1?' f':v===2?' x':'')+(G.errs.has(y*100+x)?' err':'')+(G.rv.has(y*100+x)?' rv':'');}
  for(let y=0;y<G.h;y++)board.querySelector(`.ngrc[data-y="${y}"]`).classList.toggle('done',lineDone(G.st[y],G.sol[y]));
  for(let x=0;x<G.w;x++)board.querySelector(`.ngcc[data-x="${x}"]`).classList.toggle('done',lineDone(G.st.map(r=>r[x]),G.sol.map(r=>r[x])));
  const tot=G.sol.flat().filter(Boolean).length,ok=G.st.flat().filter((v,i)=>v===1&&G.sol.flat()[i]).length;
  S.bar.style.width=(ok/tot*100)+'%';
  S.sub.textContent=`${G.w}×${G.h} · ${L.mode==='facil'?`${G.mist} ${G.mist===1?'error':'errores'} · `:''}${fmtSecs(G.time)}`;
  $('#ngFill').classList.toggle('on',G.mode===1);$('#ngX').classList.toggle('on',G.mode===2);
  $('#ngHint').innerHTML=`<span>💡</span>Pista (${G.hintsLeft})`;$('#ngHint').disabled=!G.hintsLeft||G.done;
}
/* pintar arrastrando: se fija la fila o columna del primer movimiento */
let drag=null;
function cellFrom(e){const t=document.elementFromPoint(e.clientX,e.clientY);return t&&t.classList&&t.classList.contains('ngc')?[+t.dataset.x,+t.dataset.y]:null;}
board.addEventListener('pointerdown',e=>{if(!G||G.done)return;const c=cellFrom(e);if(!c)return;e.preventDefault();board.setPointerCapture(e.pointerId);
  const [x,y]=c,cur=G.st[y][x];const target=cur===G.mode?0:G.mode;drag={x0:x,y0:y,axis:null,target,last:null};apply(x,y);});
board.addEventListener('pointermove',e=>{if(!drag)return;const c=cellFrom(e);if(!c)return;let [x,y]=c;
  if(!drag.axis&&(x!==drag.x0||y!==drag.y0))drag.axis=Math.abs(x-drag.x0)>=Math.abs(y-drag.y0)?'x':'y';
  if(drag.axis==='x')y=drag.y0;else if(drag.axis==='y')x=drag.x0;apply(x,y);});
const endDrag=()=>{if(!drag)return;drag=null;persist();check();};
board.addEventListener('pointerup',endDrag);board.addEventListener('pointercancel',endDrag);
function apply(x,y){
  if(drag.last===x+','+y)return;drag.last=x+','+y;const k=y*100+x;if(G.rv.has(k)||G.errs.has(k))return;
  const cur=G.st[y][x],t=drag.target;if(cur===t)return;
  if(L.mode==='facil'&&t!==0){const should=G.sol[y][x]?1:2;
    if(t!==should){G.mist++;G.errs.add(k);G.st[y][x]=should;SFX.miss();vibrate(30);const d=C(x,y);d.classList.remove('shk');void d.offsetWidth;d.classList.add('shk');paint();drag.target=-1;return;}}
  if(t<0)return;G.st[y][x]=t;t===1?SFX.pick():SFX.tick();
  paint();lineCheer(x,y);
}
function lineCheer(x,y){
  const rDone=lineDone(G.st[y],G.sol[y])&&G.st[y].some(v=>v===1),cDone=lineDone(G.st.map(r=>r[x]),G.sol.map(r=>r[x]))&&G.st.some(r=>r[x]===1);
  if((rDone&&!G.dr.has('r'+y))||(cDone&&!G.dc.has('c'+x))){if(rDone)G.dr.add('r'+y);if(cDone)G.dc.add('c'+x);SFX.place(Math.min(6,G.dr.size%6+1),1);}
}
function check(){if(!G||G.done)return;for(let y=0;y<G.h;y++)for(let x=0;x<G.w;x++)if((G.st[y][x]===1)!==!!G.sol[y][x])return;win();}
function hint(){if(!G||G.done||!G.hintsLeft)return;const cand=[];
  for(let y=0;y<G.h;y++)for(let x=0;x<G.w;x++){const want=G.sol[y][x]?1:2;if(G.sol[y][x]&&G.st[y][x]!==1||!G.sol[y][x]&&G.st[y][x]===1)cand.push([x,y,want]);}
  if(!cand.length)return;const [x,y,w]=cand[Math.floor(Math.random()*cand.length)];G.st[y][x]=w;G.rv.add(y*100+x);G.hintsLeft--;G.hints++;SFX.hint();paint();persist();check();}
$('#ngFill').onclick=()=>{if(G){G.mode=1;SFX.tick();paint();}};$('#ngX').onclick=()=>{if(G){G.mode=2;SFX.tick();paint();}};$('#ngHint').onclick=hint;
function startTimer(){stopTimer();timer=setInterval(()=>{if(!G||G.done||document.hidden||$('#modal').classList.contains('show'))return;G.time++;paint();if(G.time%10===0)persist();},1000);}
function stopTimer(){if(timer)clearInterval(timer);timer=null;}
function persist(){if(!G||G.done)return;L.setCur(G.n,{s:G.st.map(r=>r.join('')).join(''),e:[...G.errs],r:[...G.rv],m:G.mist,h:G.hints,hl:G.hintsLeft,t:G.time});}
function start(n,md){
  const [w,h,bits,name]=NONO_DATA[md][n-1],sol=[...Array(h)].map((_,y)=>[...bits.slice(y*w,y*w+w)].map(Number)),sv=L.getCur(n);
  G={n,w,h,sol,name,rc:sol.map(clues),cc:[...Array(w)].map((_,x)=>clues(sol.map(r=>r[x]))),st:sv?[...Array(h)].map((_,y)=>[...sv.s.slice(y*w,y*w+w)].map(Number)):[...Array(h)].map(()=>Array(w).fill(0)),
    errs:new Set(sv?sv.e:[]),rv:new Set(sv?sv.r:[]),mist:sv?sv.m:0,hints:sv?sv.h:0,hintsLeft:sv?sv.hl:(md==='facil'?3:2),time:sv?sv.t:0,mode:1,done:false,dr:new Set(),dc:new Set(),hue:HUES[n%HUES.length]};
  board.style.setProperty('--hue',G.hue);board.classList.remove('won');render();startTimer();requestAnimationFrame(layout);
  L.tutorial(`<h2>Nonogramas</h2><p>Cada número indica un grupo de casillas pintadas seguidas en esa fila o columna, en ese orden y con al menos un espacio entre grupos.</p><p>Tocá o arrastrá para pintar. Con <b>✖️ Marcar</b> anotás las casillas que seguro van vacías.</p><p>En <b>Fácil</b> los errores se corrigen solos pero cuentan. Al terminar aparece el dibujo.</p>`);
}
function win(){
  G.done=true;stopTimer();board.classList.add('won');paint();const bad=G.mist+G.hints,st=bad===0?3:bad<=2?2:1;
  const r=board.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,40,true);
  if(G.name)S.toast('¡Lo descubriste!',G.name.toUpperCase());
  L.win(G.n,st,`${G.name?`<p style="font-size:16px">Dibujo: <b>${G.name}</b></p>`:''}<div class="res"><div><b>${G.w}×${G.h}</b><small>grilla</small></div><div><b>${fmtSecs(G.time)}</b><small>tiempo</small></div><div><b>${bad}</b><small>${L.mode==='facil'?'errores + pistas':'pistas'}</small></div></div>`,'3 estrellas sin errores ni pistas · 2 con hasta dos');
}
window.addEventListener('resize',()=>{if(G)layout();});
EXTRA_GAMES.push({id:'nonogramas',name:'Nonogramas',desc:'Pintá y descubrí el dibujo',mod:()=>Nono,
  art:()=>{const p=['.#.#.','#####','#####','.###.','..#..'];return`<div class="art-ng"><div class="g">${p.join('').split('').map(c=>`<i class="${c==='#'?'f':''}"></i>`).join('')}</div></div>`;},
  sub:m=>doneSub(m,'dibujo descubierto','dibujos descubiertos')});
return{home:L.home,leave:L.leave,start:L.start,stars:L.stars,maxStars:L.maxStars,next:L.next,summary:L.summary};
})();
