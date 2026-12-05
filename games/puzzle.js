/* =========================================================
   Pasatiempos · Juego 1: Puzzle (rompecabezas con fotos)
   ========================================================= */
const Puzzle=(()=>{
const LEVELS=100, SIZES=[4,8];
const SIZE_NAME={4:'Fácil',8:'Difícil'};
const photoUrl=n=>'photos/p'+String(n).padStart(3,'0')+'.jpg';
/* ================= progreso ================= */
const blankSize=()=>({unlocked:1,stars:{},best:{}});
function freshProg(){const s={};SIZES.forEach(z=>s[z]=blankSize());return{size:4,s,tut:false,rotTip:false};}
let PROG=store.get('p100_prog2',null)||freshProg();
SIZES.forEach(z=>{if(!PROG.s[z])PROG.s[z]=blankSize();});delete PROG.s[10];delete PROG.s[6];if(!SIZES.includes(PROG.size))PROG.size=4;
const saveProg=()=>store.set('p100_prog2',PROG);
const SP=()=>PROG.s[PROG.size];
const curKey=(z,n)=>'p100_cur4_'+z+'_'+n;

function levelParams(n){return{rotFrac:n<=50?0:.1+.9*(n-51)/49};}

/* ================= imágenes ================= */
const imgCache=new Map();
function loadPhoto(n){
  if(imgCache.has(n))return imgCache.get(n);
  const p=new Promise((res,rej)=>{const im=new Image();im.decoding='async';im.onload=()=>res(im);im.onerror=()=>{imgCache.delete(n);rej();};im.src=photoUrl(n);});
  imgCache.set(n,p);return p;
}

/* ================= estado del juego (mesa libre con bloques) ================= */
let G=null, drag=null, raf=0, peek=false, dpr=1, token=0, streak=0;
const board=$('#board'), bctx=board.getContext('2d');
const COS=[1,0,-1,0], SIN=[0,1,0,-1], NB=[[1,0],[-1,0],[0,1],[0,-1]];
const ease=t=>1-Math.pow(1-t,3);
const col=id=>id%G.n, row=id=>Math.floor(id/G.n);
function toWorld(g,lx,ly){const c=COS[g.rot],s=SIN[g.rot];return[g.x+lx*c-ly*s,g.y+lx*s+ly*c];}
function toLocal(g,wx,wy){const dx=wx-g.x,dy=wy-g.y,c=COS[g.rot],s=SIN[g.rot];return[dx*c+dy*s,-dx*s+dy*c];}
function localCenter(g){let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const id of g.ids){const x=col(id)-g.c0,y=row(id)-g.r0;a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);d=Math.max(d,y);}
  return[(a+b+1)/2*G.S,(c+d+1)/2*G.S];}
function center(g){const l=localCenter(g);return toWorld(g,l[0],l[1]);}
function cellCenter(g,id){return toWorld(g,(col(id)-g.c0+.5)*G.S,(row(id)-g.r0+.5)*G.S);}
function bbox(g){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const id of g.ids){const[cx,cy]=cellCenter(g,id);x0=Math.min(x0,cx);x1=Math.max(x1,cx);y0=Math.min(y0,cy);y1=Math.max(y1,cy);}
  const h=G.S/2;return{x0:x0-h,y0:y0-h,x1:x1+h,y1:y1+h};}
function originFor(g,rot,cx,cy){const l=localCenter(g),c=COS[rot],s=SIN[rot];return[cx-(l[0]*c-l[1]*s),cy-(l[0]*s+l[1]*c)];}
// mueve/gira un bloque con animación (desde su pose actual a la nueva)
function poseTo(g,nx,ny,nr,dur){
  const b0=center(g),a0=g.rot;g.x=nx;g.y=ny;g.rot=nr;const b1=center(g);
  let da=((a0-nr)%4+4)%4;if(da===3)da=-1;if(da===2)da=2;
  g.anim={dx:b0[0]-b1[0],dy:b0[1]-b1[1],da:da*Math.PI/2,px:b1[0],py:b1[1],t0:performance.now(),dur};reqDraw();
}
function newGroup(id,rot){return{x:0,y:0,rot:rot||0,c0:id%G.n,r0:Math.floor(id/G.n),ids:[id],set:new Set([id]),anim:null,flash:0};}

function newGame(o){
  streak=0;
  G={n:o.n,N:o.n*o.n,level:o.level,custom:!o.level,img:o.img,params:o.params,rotLevel:o.params.rotFrac>0,
     groups:[],S:40,W:300,H:300,moves:0,time:0,hints:0,started:false,won:false,min:0,fresh:true,seed:(Math.random()*1e9)>>>0};
  makeEdges(G.seed);
  const r=mulberry32((Date.now()^((o.level||7)*977))>>>0),ids=shuffle([...Array(G.N).keys()],r);
  let taps=0;const nr=Math.round(G.N*o.params.rotFrac),rotSet=new Set(shuffle(ids.slice(),r).slice(0,nr));
  for(const id of ids){const rot=rotSet.has(id)?1+Math.floor(r()*3):0;taps+=(4-rot)%4;G.groups.push(newGroup(id,rot));}
  G.min=G.N-1+taps;
}
function scatter(){
  const ex=G.ex||0,W=G.W-2*ex,H=G.H,S=G.S,N=G.groups.length;let c=Math.max(1,Math.round(Math.sqrt(N*W/H)));let rws=Math.ceil(N/c);
  const cw=W/c,ch=H/rws,slots=shuffle([...Array(c*rws).keys()],Math.random).slice(0,N);
  G.groups.forEach((g,i)=>{const k=slots[i],jx=Math.max(0,(cw-S)/2)*.8,jy=Math.max(0,(ch-S)/2)*.8;
    const cx=ex+((k%c)+.5)*cw+(Math.random()*2-1)*jx,cy=(Math.floor(k/c)+.5)*ch+(Math.random()*2-1)*jy;
    const o=originFor(g,g.rot,cx,cy);g.x=o[0];g.y=o[1];clampGroup(g);});
}
function saveCur(){if(!G||G.custom||G.won)return;
  store.set(curKey(G.n,G.level),{v:4,seed:G.seed,S:G.S,groups:G.groups.map(g=>({x:g.x/G.S,y:g.y/G.S,rot:g.rot,c0:g.c0,r0:g.r0,ids:g.ids})),min:G.min,moves:G.moves,time:G.time,hints:G.hints});}
function loadCur(sv){
  if(!sv||sv.v!==4||!Array.isArray(sv.groups))return false;const all=new Set();sv.groups.forEach(g=>g.ids.forEach(i=>all.add(i)));if(all.size!==G.N)return false;
  G.groups=sv.groups.map(g=>({x:g.x,y:g.y,rot:g.rot,c0:g.c0,r0:g.r0,ids:g.ids.slice(),set:new Set(g.ids),anim:null,flash:0,norm:true}));
  Object.assign(G,{min:sv.min,moves:sv.moves,time:sv.time,hints:sv.hints,started:sv.moves>0,fresh:false,seed:sv.seed});makeEdges(sv.seed);return true;
}

function openLevel(lv){
  const n=PROG.size,pr=levelParams(lv),my=++token;
  showScreen('pz-game');$('#gTitle').textContent='Nivel '+lv;
  $('#gSub').textContent=`${n}×${n} · ${n*n} piezas`+(pr.rotFrac>0?' · con giros':'');
  prepBoard();
  loadPhoto(lv).then(img=>{
    if(my!==token)return;
    newGame({n,level:lv,img,params:pr});loadCur(store.get(curKey(n,lv),null));
    boardReady();
    if(lv<LEVELS)loadPhoto(lv+1).catch(()=>{});
    if(!PROG.tut3){PROG.tut3=true;saveProg();modal(`<h2>Cómo se juega</h2><p>Arrastrá las piezas por la mesa. Cuando acercás dos piezas que <b>encastran</b> (van juntas en la foto), se <b>unen</b> solas y forman un bloque.</p><p>Los bloques se mueven enteros y les podés seguir uniendo piezas, en cualquier lugar de la mesa.</p><p>Mantené apretado 👁 para ver la foto completa.</p>`,[{label:'¡Dale!',cls:'pri'}]);}
    else if(G.rotLevel&&!PROG.rotTip3){PROG.rotTip3=true;saveProg();modal(`<h2>¡Ahora con giros!</h2><p>Desde el nivel 51 algunas piezas vienen <b>rotadas</b>.</p><p><b>Tocá</b> una pieza o un bloque (sin arrastrar) para girarlo 90°. Solo se unen piezas que están giradas igual.</p>`,[{label:'Entendido',cls:'pri'}]);}
  }).catch(()=>{if(my!==token)return;$('#loading').textContent='No se pudo cargar la foto. Revisá la conexión y volvé a intentar.';});
}
function openCustom(img,n,params,label){
  ++token;showScreen('pz-game');$('#gTitle').textContent='Tu foto';$('#gSub').textContent=`${n}×${n} · ${label}`;prepBoard();
  setTimeout(()=>{newGame({n,level:null,img,params});boardReady();},20);
}
function prepBoard(){G=null;drag=null;const l=$('#loading');l.textContent='Cargando foto…';l.classList.remove('hidden');board.style.visibility='hidden';
  $('#gMoves').textContent='0';$('#gTime').textContent='0:00';$('#gPlaced').textContent='';$('#gBar').style.width='0';$('#gHint').textContent='';}
function boardReady(){$('#loading').classList.add('hidden');board.style.visibility='visible';layout();hud();
  $('#gHint').textContent=G.rotLevel?'Arrastrá para mover · tocá para girar':'Arrastrá las piezas y juntá las que van al lado';}

/* ================= layout ================= */
function layout(){
  if(!G)return;const w=$('#boardWrap'),W=Math.max(200,w.clientWidth-12),H=Math.max(200,w.clientHeight-12);
  dpr=Math.min(3,window.devicePixelRatio||1);board.style.width=W+'px';board.style.height=H+'px';board.width=Math.round(W*dpr);board.height=Math.round(H*dpr);
  const oldS=G.S,S=Math.max(24,Math.min(Math.floor(Math.min(W,H)*.92/G.n),Math.floor(Math.sqrt(W*H/(1.9*G.N)))));
  G.W=W;G.H=H;G.S=S;
  // en pantallas táctiles, dejar libre una franja junto a los bordes para que agarrar una pieza no active el gesto de "atrás"
  const touch=window.matchMedia&&matchMedia('(pointer:coarse)').matches,left=w.getBoundingClientRect().left+(w.clientWidth-W)/2;
  G.ex=touch?Math.max(0,32-left):0;
  if(G.fresh){G.fresh=false;scatter();}
  else G.groups.forEach(g=>{if(g.norm){g.x*=S;g.y*=S;g.norm=false;}else{g.x*=S/oldS;g.y*=S/oldS;}g.anim=null;clampGroup(g);});
  if(G.won)G.groups.forEach(g=>{const o=originFor(g,0,W/2,H/2);g.x=o[0];g.y=o[1];g.rot=0;});
  draw();
}
function clampGroup(g){const b=bbox(g),p=G.S*.3,px=Math.max(p,G.ex||0);let dx=0,dy=0; // mantiene el bloque entero dentro de la mesa (y lejos de los bordes táctiles)
  if(b.x1-b.x0>G.W-2*px)dx=(G.W-(b.x0+b.x1))/2;else if(b.x0<px)dx=px-b.x0;else if(b.x1>G.W-px)dx=G.W-px-b.x1;
  if(b.y1-b.y0>G.H-2*p)dy=(G.H-(b.y0+b.y1))/2;else if(b.y0<p)dy=p-b.y0;else if(b.y1>G.H-p)dy=G.H-p-b.y1;
  g.x+=dx;g.y+=dy;return Math.abs(dx)+Math.abs(dy)>.5?[dx,dy]:null;}

/* ================= dibujo ================= */
function rrPath(x,y,w,h,r){const[tl,tr,br,bl]=r;bctx.moveTo(x+tl,y);bctx.lineTo(x+w-tr,y);if(tr)bctx.arcTo(x+w,y,x+w,y+tr,tr);else bctx.lineTo(x+w,y);
  bctx.lineTo(x+w,y+h-br);if(br)bctx.arcTo(x+w,y+h,x+w-br,y+h,br);else bctx.lineTo(x+w,y+h);bctx.lineTo(x+bl,y+h);if(bl)bctx.arcTo(x,y+h,x,y+h-bl,bl);else bctx.lineTo(x,y+h);
  bctx.lineTo(x,y+tl);if(tl)bctx.arcTo(x,y,x+tl,y,tl);else bctx.lineTo(x,y);bctx.closePath();}
/* ---- forma clásica de las piezas: pestañas y huecos ---- */
const KNOB=[['L',.37,0],['C',.41,0,.44,.06,.40,.11],['C',.34,.19,.39,.28,.50,.28],['C',.61,.28,.66,.19,.60,.11],['C',.56,.06,.59,0,.63,0],['L',1,0]];
const NB4=[[0,-1],[1,0],[0,1],[-1,0]],CORN=[[0,0],[1,0],[1,1],[0,1]];
function makeEdges(seed){const r=mulberry32(seed),n=G.n;G.eh=[];G.ev=[];for(let i=0;i<n*n;i++){G.eh.push(r()<.5?1:-1);G.ev.push(r()<.5?1:-1);}}
// signo hacia afuera del lado k (0 arriba, 1 derecha, 2 abajo, 3 izquierda): 1 pestaña, -1 hueco, 0 borde recto
function sideSign(id,k){const n=G.n,c=id%n,r=Math.floor(id/n);
  if(k===0)return r===0?0:-G.eh[(r-1)*n+c];
  if(k===2)return r===n-1?0:G.eh[r*n+c];
  if(k===3)return c===0?0:-G.ev[r*n+c-1];
  return c===n-1?0:G.ev[r*n+c];}
function edgeTo(p,x,y,S,k,s){
  const T=k===0?(u,v)=>[x+u*S,y-v*S*s]:k===1?(u,v)=>[x+S+v*S*s,y+u*S]:k===2?(u,v)=>[x+S-u*S,y+S+v*S*s]:(u,v)=>[x-v*S*s,y+S-u*S];
  if(!s){const e=T(1,0);p.lineTo(e[0],e[1]);return;}
  for(const op of KNOB){if(op[0]==='L'){const e=T(op[1],op[2]);p.lineTo(e[0],e[1]);}
    else{const a=T(op[1],op[2]),b=T(op[3],op[4]),e=T(op[5],op[6]);p.bezierCurveTo(a[0],a[1],b[0],b[1],e[0],e[1]);}}
}
// contorno de todo el bloque (para recortar la foto) y solo sus bordes exteriores (para el borde rojo)
function groupPaths(g){
  const key=G.S+':'+g.ids.length;if(g._key===key)return;
  const S=G.S,fill=new Path2D(),border=new Path2D();
  for(const id of g.ids){const c=col(id),r=row(id),x=(c-g.c0)*S,y=(r-g.r0)*S;
    fill.moveTo(x,y);for(let k=0;k<4;k++)edgeTo(fill,x,y,S,k,sideSign(id,k));fill.closePath();
    for(let k=0;k<4;k++){const cc=c+NB4[k][0],rr=r+NB4[k][1];if(cc>=0&&cc<G.n&&rr>=0&&rr<G.n&&g.set.has(rr*G.n+cc))continue;
      border.moveTo(x+CORN[k][0]*S,y+CORN[k][1]*S);edgeTo(border,x,y,S,k,sideSign(id,k));}}
  g._fill=fill;g._border=border;g._key=key;}
function drawGroup(g,now,lifted){
  const S=G.S,img=G.img,src=(img.naturalWidth||img.width)/G.n,done=G.won;
  groupPaths(g);bctx.save();
  if(g.anim){let t=(now-g.anim.t0)/g.anim.dur;if(t>=1)g.anim=null;else{const k=1-ease(t),a=g.anim;bctx.translate(a.dx*k,a.dy*k);
    if(a.da){bctx.translate(a.px,a.py);bctx.rotate(a.da*k);bctx.translate(-a.px,-a.py);}}}
  bctx.translate(g.x,g.y);bctx.rotate(g.rot*Math.PI/2);
  // sombra
  bctx.save();bctx.shadowColor=lifted?'rgba(0,0,0,.6)':'rgba(0,0,0,.55)';bctx.shadowBlur=(lifted?20:7)*dpr;bctx.shadowOffsetY=(lifted?10:2)*dpr;
  bctx.fillStyle='#000';bctx.fill(g._fill);bctx.restore();
  // foto recortada con la forma del bloque (sin costuras entre piezas unidas)
  let c0=1e9,c1=-1e9,r0=1e9,r1=-1e9;for(const id of g.ids){const c=col(id),r=row(id);if(c<c0)c0=c;if(c>c1)c1=c;if(r<r0)r0=r;if(r>r1)r1=r;}
  const m=.32,a0=Math.max(0,c0-m),a1=Math.min(G.n,c1+1+m),b0=Math.max(0,r0-m),b1=Math.min(G.n,r1+1+m);
  bctx.save();bctx.clip(g._fill);
  bctx.drawImage(img,a0*src,b0*src,(a1-a0)*src,(b1-b0)*src,(a0-g.c0)*S,(b0-g.r0)*S,(a1-a0)*S,(b1-b0)*S);
  if(g.ids.length===1&&!done){const x=(c0-g.c0)*S,y=(r0-g.r0)*S,gl=bctx.createLinearGradient(0,y-S*.3,0,y+S);
    gl.addColorStop(0,'rgba(255,255,255,.2)');gl.addColorStop(.45,'rgba(255,255,255,0)');bctx.fillStyle=gl;bctx.fillRect(x-S*.3,y-S*.3,S*1.6,S*1.6);}
  bctx.restore();
  if(!done){
    const bw=Math.max(1.5,Math.min(2.6,S*.045));bctx.lineJoin='round';bctx.lineCap='round';
    bctx.lineWidth=bw;bctx.strokeStyle=lifted?'#ffd166':'#e63946';bctx.stroke(g._border);
    if(g.flash){const t=(now-g.flash)/800;if(t>=1)g.flash=0;else{bctx.save();bctx.shadowColor=`rgba(255,209,102,${1-t})`;bctx.shadowBlur=24*dpr*(1-t);bctx.lineWidth=bw*2.2;bctx.strokeStyle=`rgba(255,215,120,${1-t})`;bctx.stroke(g._border);bctx.restore();}}
  }
  bctx.restore();
  return !!(g.anim||g.flash);
}
function draw(){
  if(!G)return;const now=performance.now();bctx.setTransform(dpr,0,0,dpr,0,0);
  const bg=bctx.createRadialGradient(G.W/2,G.H*.45,0,G.W/2,G.H/2,Math.max(G.W,G.H)*.75);bg.addColorStop(0,'#1d3a34');bg.addColorStop(1,'#0c1716');
  bctx.fillStyle=bg;bctx.fillRect(0,0,G.W,G.H);
  if(peek){const s=Math.min(G.W,G.H)*.94,x=(G.W-s)/2,y=(G.H-s)/2;bctx.fillStyle='rgba(0,0,0,.5)';bctx.fillRect(0,0,G.W,G.H);
    bctx.drawImage(G.img,x,y,s,s);bctx.strokeStyle='#fff';bctx.lineWidth=2;bctx.strokeRect(x,y,s,s);return;}
  let busy=false;
  for(const g of G.groups)busy=drawGroup(g,now,drag&&drag.g===g&&drag.moved)||busy;
  if(busy)reqDraw();
}
function reqDraw(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;draw();});}

/* ================= interacción ================= */
function localXY(e){const b=board.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top];}
function hit(wx,wy){for(let i=G.groups.length-1;i>=0;i--){const g=G.groups[i],[lx,ly]=toLocal(g,wx,wy),c=Math.floor(lx/G.S)+g.c0,r=Math.floor(ly/G.S)+g.r0;
  if(c>=0&&c<G.n&&r>=0&&r<G.n&&g.set.has(r*G.n+c))return g;}return null;}
function toTop(g){const i=G.groups.indexOf(g);if(i>=0&&i<G.groups.length-1){G.groups.splice(i,1);G.groups.push(g);}}
board.addEventListener('pointerdown',e=>{
  if(G&&G.won&&G.showWin){G.showWin();return;}
  if(!G||G.won||peek||drag)return;const[x,y]=localXY(e),g=hit(x,y);if(!g)return;
  try{board.setPointerCapture(e.pointerId);}catch(_){}
  toTop(g);g.anim=null;drag={id:e.pointerId,g,x0:x,y0:y,ox:g.x,oy:g.y,moved:false};SFX.pick();draw();
});
board.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;let[x,y]=localXY(e);x=Math.max(0,Math.min(G.W,x));y=Math.max(0,Math.min(G.H,y));
  if(!drag.moved&&Math.hypot(x-drag.x0,y-drag.y0)>7)drag.moved=true;
  if(drag.moved){drag.g.x=drag.ox+x-drag.x0;drag.g.y=drag.oy+y-drag.y0;reqDraw();}
});
function endDrag(e,cancel){
  if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;const g=d.g;
  if(!d.moved){if(!cancel&&G.rotLevel){const c=center(g),nr=(g.rot+1)%4,o=originFor(g,nr,c[0],c[1]);poseTo(g,o[0],o[1],nr,180);const cr=clampGroup(g);if(cr&&g.anim){g.anim.dx-=cr[0];g.anim.dy-=cr[1];}G.moves++;G.started=true;SFX.rotate();afterMove(g,'rotate');}else draw();return;}
  const cd=clampGroup(g);if(cd)g.anim={dx:-cd[0],dy:-cd[1],da:0,px:0,py:0,t0:performance.now(),dur:160};G.moves++;G.started=true;afterMove(g,'drop');
}
board.addEventListener('pointerup',e=>endDrag(e,false));
board.addEventListener('pointercancel',e=>endDrag(e,true));

function adjacentPair(A,B){for(const a of A.ids){const c=col(a),r=row(a);for(const[dc,dr]of NB){const cc=c+dc,rr=r+dr;if(cc>=0&&cc<G.n&&rr>=0&&rr<G.n&&B.set.has(rr*G.n+cc))return[a,rr*G.n+cc];}}return null;}
// une el bloque D con cualquier bloque vecino que esté alineado; devuelve los puntos de unión
function trySnap(D){
  const joins=[];let again=true;
  while(again){again=false;
    for(const O of G.groups){if(O===D||O.rot!==D.rot)continue;const pair=adjacentPair(D,O);if(!pair)continue;
      const E=toWorld(O,(D.c0-O.c0)*G.S,(D.r0-O.r0)*G.S),dx=E[0]-D.x,dy=E[1]-D.y;if(Math.hypot(dx,dy)>G.S*.32)continue;
      if(Math.abs(dx)+Math.abs(dy)>.01){const keep=D.anim;D.x+=dx;D.y+=dy;D.anim={dx:-dx+(keep?keep.dx:0),dy:-dy+(keep?keep.dy:0),da:0,px:0,py:0,t0:performance.now(),dur:130};}
      for(const id of O.ids){D.ids.push(id);D.set.add(id);}G.groups.splice(G.groups.indexOf(O),1);
      joins.push(pair);again=true;break;}
  }
  return joins;
}
const MSGS=['¡Encajan!','¡Bien!','¡Genial!','¡Excelente!','¡Bravo!','¡Perfecto!','¡Así se hace!','¡Impecable!','¡Muy bien!','¡Buenísimo!'];
function progress(){return(G.N-G.groups.length)/(G.N-1);}
function afterMove(g,kind){
  const before=progress(),joins=trySnap(g),done=G.groups.length===1;
  if(joins.length){
    streak=kind==='hint'?0:streak+1;g.flash=performance.now();toTop(g);
    try{navigator.vibrate&&navigator.vibrate(joins.length>1?[15,40,15]:18);}catch(_){}
    SFX.place(streak,joins.length);
    for(const[a,b]of joins){const p=cellCenter(g,a),q=cellCenter(g,b);burstAt((p[0]+q[0])/2,(p[1]+q[1])/2,joins.length>1||streak>=3);}
    if(!done){const p=cellCenter(g,joins[0][0]),q=cellCenter(g,joins[0][1]);let m=MSGS[Math.floor(Math.random()*MSGS.length)],sub='';
      if(kind==='hint')m='¡Ahí va!';else if(joins.length>1){m=joins.length===2?'¡Doble!':'¡Triple!';sub=`${joins.length+1} bloques de una`;}
      else if(streak>=3)sub=`racha ×${streak}`;
      if(before<.5&&progress()>=.5&&!sub)sub='¡ya vas por la mitad!';
      toast(m,sub,(p[0]+q[0])/2,Math.min(p[1],q[1])-G.S*.3);}
  }else if(kind==='drop'){streak=0;SFX.drop();}
  hud();saveCur();reqDraw();
  if(done)win();
}
function toast(msg,sub,wx,wy){
  const t=$('#toast'),br=board.getBoundingClientRect(),wr=$('#boardWrap').getBoundingClientRect();
  let x=br.left-wr.left+wx,y=br.top-wr.top+wy;x=Math.max(90,Math.min(wr.width-90,x));y=Math.max(50,Math.min(wr.height-30,y));
  t.style.left=x+'px';t.style.top=y+'px';t.innerHTML=msg+(sub?`<small>${sub}</small>`:'');t.classList.remove('go');void t.offsetWidth;t.classList.add('go');
}
function useHint(){
  if(!G||G.won||G.groups.length<2)return;
  const order=G.groups.slice().sort((a,b)=>b.ids.length-a.ids.length);
  for(const A of order){for(const B of G.groups){if(B===A)continue;if(!adjacentPair(A,B))continue;
    const M=A.ids.length>=B.ids.length?B:A,T=M===A?B:A,E=toWorld({x:T.x,y:T.y,rot:T.rot},(M.c0-T.c0)*G.S,(M.r0-T.r0)*G.S);
    toTop(M);poseTo(M,E[0],E[1],T.rot,420);G.hints++;G.started=true;SFX.hint();
    setTimeout(()=>{if(G&&!G.won&&G.groups.includes(M))afterMove(M,'hint');},420);return;}}
}
const fmt=fmtTime;
function hud(){if(!G)return;const p=progress();$('#gMoves').textContent=G.moves;$('#gTime').textContent=fmt(G.time);
  $('#gPlaced').textContent=Math.round(p*100)+'%';$('#gBar').style.width=(p*100)+'%';$('#hintBtn').innerHTML=`<span>💡</span>Pista${G.hints?' ('+G.hints+')':''}`;}
setInterval(()=>{if(G&&G.started&&!G.won&&!document.hidden&&!$('#pz-game').classList.contains('hidden')&&!modalOpen()){G.time++;$('#gTime').textContent=fmt(G.time);if(G.time%5===0)saveCur();}},1000);

function calcStars(){const m=G.min||1;if(G.hints===0&&G.moves<=Math.ceil(m*1.8))return 3;if(G.hints<=Math.max(1,Math.round(G.N/16))&&G.moves<=Math.ceil(m*3))return 2;return 1;}
function win(){
  G.won=true;const st=calcStars(),g=G,F=G.groups[0];
  // centra la foto terminada y la endereza
  setTimeout(()=>{if(G!==g)return;const o=originFor(F,0,g.W/2,g.H/2);poseTo(F,o[0],o[1],0,700);},350);
  if(!g.custom){const P=PROG.s[g.n],n=g.level;store.del(curKey(g.n,n));
    P.stars[n]=Math.max(P.stars[n]||0,st);const b=P.best[n];
    if(!b||g.moves<b.moves||(g.moves===b.moves&&g.time<b.time))P.best[n]={moves:g.moves,time:g.time};
    P.unlocked=Math.max(P.unlocked,Math.min(LEVELS,n+1));saveProg();}
  g.showWin=()=>{
    const stars=[0,1,2].map(i=>`<span class="${i<st?'':'off'}">★</span>`).join('');
    const bb=!g.custom&&PROG.s[g.n].best[g.level],best=bb?`<p style="color:var(--mute);font-size:12px">Mejor marca: ${bb.moves} mov · ${fmt(bb.time)}</p>`:'';
    const last=g.level===LEVELS,see={label:'Ver la foto',cls:'ghost',fn:()=>{$('#gHint').textContent='Tocá la foto para continuar';}};
    modal(`<h2>${g.custom?'¡Foto armada!':last?'¡Completaste los 100!':'¡Nivel '+g.level+' completo!'}</h2><div class="stars">${stars}</div>
      <div class="res"><div><b>${g.moves}</b><small>movimientos</small></div><div><b>${fmt(g.time)}</b><small>tiempo</small></div><div><b>${g.hints}</b><small>pistas</small></div></div>
      <p style="color:var(--mute);font-size:12px">Referencia: ${g.min} movimientos como mínimo</p>${best}`,
      g.custom?[{label:'Otra foto',cls:'pri',fn:()=>$('#fileIn').click()},see,{label:'Volver al menú',fn:goMenu}]
      :[...(last?[]:[{label:'Siguiente nivel →',cls:'pri',fn:()=>openLevel(g.level+1)}]),see,{label:'Volver al menú',fn:goMenu}]);
  };
  setTimeout(()=>{if(G!==g)return;SFX.win();confetti();},300);
  setTimeout(()=>{if(G!==g)return;g.showWin();},1500);
}

/* peek y botones */
const peekBtn=$('#peekBtn');
const setPeek=v=>{if(!G)return;peek=v;peekBtn.classList.toggle('on',v);draw();};
peekBtn.addEventListener('pointerdown',e=>{e.preventDefault();setPeek(true);});
['pointerup','pointerleave','pointercancel'].forEach(ev=>peekBtn.addEventListener(ev,()=>setPeek(false)));
peekBtn.addEventListener('contextmenu',e=>e.preventDefault());
$('#hintBtn').onclick=useHint;
$('#restartBtn').onclick=()=>{if(!G)return;modal('<h2>¿Reiniciar?</h2><p>Se vuelven a desarmar y mezclar todas las piezas.</p>',[
  {label:'Sí, reiniciar',cls:'pri',fn:()=>{const{n,level,img,params}=G;if(level)store.del(curKey(n,level));newGame({n,level,img,params});layout();hud();}},{label:'Cancelar',cls:'ghost'}]);};
$('#backBtn').onclick=goMenu;
function goMenu(){if(G)saveCur();G=null;++token;closeModal();showScreen('pz-menu');buildMenu();}

/* ================= menú ================= */
function buildSeg(){const seg=$('#seg');seg.innerHTML='';
  SIZES.forEach(z=>{const b=document.createElement('button');b.className=z===PROG.size?'on':'';const d=Object.keys(PROG.s[z].stars).length;
    b.innerHTML=`${SIZE_NAME[z]}<small>${z}×${z} · ${z*z} piezas${d?' · '+d+'✓':''}</small>`;b.onclick=()=>{PROG.size=z;saveProg();buildMenu();};seg.appendChild(b);});}
function buildMenu(){
  buildSeg();const P=SP(),grid=$('#grid');grid.innerHTML='';let done=0,stars=0;
  for(let n=1;n<=LEVELS;n++)if(P.stars[n]){done++;stars+=P.stars[n];}
  $('#sDone').textContent=done;$('#sStars').textContent=stars;$('#sBar').style.width=done+'%';
  const next=(()=>{for(let n=1;n<=P.unlocked;n++)if(!P.stars[n])return n;return -1;})();
  for(let n=1;n<=LEVELS;n++){
    const b=document.createElement('button');b.className='lv';
    if(n>P.unlocked){b.classList.add('locked');b.innerHTML=`<span class="num">${n}</span><span class="lk">🔒</span>`;
      b.onclick=()=>modal(`<h2>Nivel ${n} bloqueado</h2><p>Completá el nivel ${P.unlocked} en ${PROG.size}×${PROG.size} para seguir avanzando.</p>`,[{label:'Ok',cls:'pri'}]);}
    else{const st=P.stars[n]||0,i=n-1;if(!st)b.classList.add('unplayed');if(n===next)b.classList.add('cur');
      b.innerHTML=`<span class="th" style="background-position:${(i%10)/9*100}% ${Math.floor(i/10)/9*100}%"></span><span class="num">${n}</span>${st?`<span class="st">${'★'.repeat(st)}${'☆'.repeat(3-st)}</span>`:''}`;
      b.onclick=()=>openLevel(n);}
    grid.appendChild(b);
  }
  if(next>3){const el=grid.children[next-1];setTimeout(()=>el&&el.scrollIntoView({block:'center'}),30);}
}
$('#unlockAll').onclick=()=>modal(`<h2>¿Desbloquear todo?</h2><p>Vas a poder jugar cualquiera de los 100 niveles en ${PROG.size}×${PROG.size} sin seguir el orden.</p>`,[{label:'Desbloquear',cls:'pri',fn:()=>{SP().unlocked=LEVELS;saveProg();buildMenu();}},{label:'Cancelar',cls:'ghost'}]);
$('#resetAll').onclick=()=>modal('<h2>¿Borrar progreso?</h2><p>Se pierden estrellas, marcas y partidas guardadas de todos los tamaños.</p>',[{label:'Borrar todo',cls:'pri',fn:()=>{
  SIZES.forEach(z=>{for(let n=1;n<=LEVELS;n++)store.del(curKey(z,n));});const sz=PROG.size;PROG=freshProg();PROG.size=sz;saveProg();buildMenu();}},{label:'Cancelar',cls:'ghost'}]);

/* foto propia */
$('#photoBtn').onclick=()=>$('#fileIn').click();
$('#fileIn').addEventListener('change',e=>{
  const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;
  const url=URL.createObjectURL(f),im=new Image();
  im.onload=()=>{const cv=document.createElement('canvas');cv.width=cv.height=960;const c=cv.getContext('2d'),m=Math.min(im.width,im.height);
    c.drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,960,960);URL.revokeObjectURL(url);
    const n=PROG.size;
    modal(`<h2>¿Qué dificultad?</h2><p>Tu foto se recorta al centro y se corta en ${n}×${n} (cambiá el tamaño arriba, en el menú).</p>`,[
      {label:'Normal · todo mezclado',cls:'pri',fn:()=>openCustom(cv,n,{rotFrac:0},'Normal')},
      {label:'Experto · mezclado y girado',fn:()=>openCustom(cv,n,{rotFrac:.6},'Experto')},
      {label:'Cancelar',cls:'ghost'}]);};
  im.onerror=()=>{URL.revokeObjectURL(url);modal('<h2>No se pudo abrir</h2><p>Probá con otra imagen (JPG o PNG).</p>',[{label:'Ok',cls:'pri'}]);};
  im.src=url;
});


function burstAt(wx,wy,big){const b=board.getBoundingClientRect();burst(b.left+wx,b.top+wy,G.S,big);}
window.addEventListener('resize',()=>{if(G&&!$('#pz-game').classList.contains('hidden'))layout();});
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveCur();});
function totalStars(){let t=0;SIZES.forEach(z=>{const s=PROG.s[z].stars;for(const k in s)t+=s[k];});return t;}
return{
  home(){if(G)saveCur();G=null;++token;closeModal();showScreen('pz-menu');buildMenu();},
  leave(){if(G)saveCur();G=null;++token;},
  stars:totalStars, maxStars:()=>SIZES.length*LEVELS*3,
  summary(){return SIZES.map(z=>{const st=PROG.s[z].stars;let d=0,t=0;for(const k in st){d++;t+=st[k];}return{label:`${SIZE_NAME[z]} ${z}×${z}`,done:d,total:LEVELS,stars:t};});},
  next(){const P=SP();for(let n=1;n<=P.unlocked;n++)if(!P.stars[n])return n;return LEVELS;}
};
})();
