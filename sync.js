/* =========================================================
   Pasatiempos · guardar el progreso en la cuenta de Google
   Es opcional: sin iniciar sesión todo sigue guardándose en el navegador.
   ========================================================= */
const Sync=(()=>{
const CLIENT_ID='579794368700-6kh0hdp6n7md3nm6qgq2kvdp4b4hkgfb.apps.googleusercontent.com';
// direcciones registradas en Google (sumar acá el dominio propio cuando exista)
const HOSTS=['pasatiempos-juegos.pages.dev'];
const ON=HOSTS.includes(location.hostname);
const SKIP=k=>!k||k.startsWith('pt_sync');
let sess=store.get('pt_sync_sess',null);           // {token,user}
let meta=store.get('pt_sync_meta',{rev:0,dirty:false}); // rev = última versión de la nube que tiene este navegador
let timer=null,busy=false,status='';
const saveMeta=()=>{try{localStorage.setItem('pt_sync_meta',JSON.stringify(meta));}catch(e){}};
const totalStars=()=>{let t=0;try{GAMES.forEach(g=>t+=g.mod().stars());}catch(e){}return t;};
function snapshot(){const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!SKIP(k))o[k]=localStorage.getItem(k);}return o;}
function apply(data){
  for(let i=localStorage.length-1;i>=0;i--){const k=localStorage.key(i);if(!SKIP(k))localStorage.removeItem(k);}
  Object.entries(data).forEach(([k,v])=>{try{localStorage.setItem(k,v);}catch(e){}});
}
async function api(path,method='GET',body){
  const r=await fetch('/api/'+path,{method,headers:{'content-type':'application/json',...(sess?{authorization:'Bearer '+sess.token}:{})},body:body?JSON.stringify(body):undefined});
  const j=await r.json().catch(()=>({}));if(!r.ok){const e=new Error(j.error||('Error '+r.status));e.status=r.status;throw e;}return j;
}
function setStatus(s){status=s;const el=document.getElementById('acSt');if(el)el.textContent=s;}
/* ---------- subir los cambios ---------- */
function markDirty(){if(!meta.dirty){meta.dirty=true;saveMeta();}if(!sess)return;clearTimeout(timer);timer=setTimeout(push,4000);}
async function push(){
  if(!sess||busy)return;busy=true;clearTimeout(timer);setStatus('Guardando…');
  try{const r=await api('progress','PUT',{data:snapshot(),stars:totalStars()});meta={rev:r.updated,dirty:false};saveMeta();setStatus('Progreso guardado ✓');}
  catch(e){if(e.status===401)return dropSession('Tu sesión venció, volvé a entrar');setStatus('Sin conexión: se guarda cuando vuelva');}
  finally{busy=false;}
}
const origSet=store.set,origDel=store.del;
store.set=(k,v)=>{origSet.call(store,k,v);if(!SKIP(k))markDirty();};
store.del=k=>{origDel.call(store,k);if(!SKIP(k))markDirty();};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&sess&&meta.dirty)push();});
/* ---------- juntar lo de la nube con lo de este navegador ---------- */
async function resolve(cl){
  if(!cl||!cl.data){await push();return;}
  if(cl.updated===meta.rev){if(meta.dirty)await push();else setStatus('Progreso guardado ✓');return;}
  // la nube cambió desde otro lado
  const local=totalStars(),useCloud=(meta.rev&&!meta.dirty)||cl.stars>=local;
  if(useCloud){apply(cl.data);meta={rev:cl.updated,dirty:false};saveMeta();location.reload();}
  else await push();
}
function dropSession(msg){sess=null;try{localStorage.removeItem('pt_sync_sess');}catch(e){}meta={rev:0,dirty:meta.dirty};saveMeta();render();if(msg)toastMsg(msg);}
function toastMsg(m){try{modal(`<h2>Cuenta</h2><p>${m}</p>`,[{label:'Ok',cls:'pri'}]);}catch(e){}}
async function login(credential){
  setStatus('Entrando…');
  try{const r=await api('login','POST',{credential});sess={token:r.token,user:r.user};origSet.call(store,'pt_sync_sess',sess);
    meta.rev=0;saveMeta();render();await resolve(r.cloud);}
  catch(e){setStatus('');toastMsg('No se pudo iniciar sesión. Probá de nuevo en un rato.');}
}
async function logout(){
  if(sess){try{if(meta.dirty)await push();await api('logout','POST');}catch(e){}}
  dropSession();
}
/* ---------- botón en la portada ---------- */
let gisLoaded=false;
function loadGis(cb){
  if(window.google&&google.accounts){cb();return;}
  if(gisLoaded){setTimeout(()=>loadGis(cb),300);return;}gisLoaded=true;
  const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client?hl=es';s.async=true;s.onload=()=>cb();document.head.appendChild(s);
}
function render(){
  if(!ON)return;let box=document.getElementById('hAcct');
  if(!box){const prof=document.getElementById('hProf');if(!prof)return;box=document.createElement('div');box.id='hAcct';prof.parentNode.insertBefore(box,prof.nextSibling);}
  if(sess){const u=sess.user||{};
    box.innerHTML=`<div class="acc on">${u.picture?`<img src="${u.picture}" alt="" referrerpolicy="no-referrer">`:'<i>👤</i>'}<div class="ai"><b>${(u.name||u.email||'Tu cuenta').replace(/</g,'&lt;')}</b><small id="acSt">${status||'Progreso guardado en tu cuenta'}</small></div><button class="acout" id="acOut">Salir</button></div>`;
    $('#acOut').onclick=()=>modal('<h2>¿Salir de tu cuenta?</h2><p>Tu progreso queda guardado en la cuenta y también en este navegador.</p>',[{label:'Salir',cls:'pri',fn:logout},{label:'Cancelar',cls:'ghost'}]);}
  else{
    box.innerHTML=`<div class="acc"><div class="ai"><b>Guardá tu progreso</b><small>Entrá con Google y seguí desde cualquier dispositivo · <a href="privacidad.html">Privacidad</a></small></div><div id="acBtn"></div></div>`;
    loadGis(()=>{try{google.accounts.id.initialize({client_id:CLIENT_ID,callback:r=>login(r.credential),ux_mode:'popup',auto_select:false});
      google.accounts.id.renderButton(document.getElementById('acBtn'),{theme:'filled_black',size:'medium',shape:'pill',text:'signin',locale:'es'});}catch(e){}});}
}
// al abrir el sitio: traer lo último de la nube
if(ON&&sess)api('progress').then(r=>{sess.user=r.user;origSet.call(store,'pt_sync_sess',sess);render();return resolve(r.cloud);})
  .catch(e=>{if(e.status===401)dropSession();else setStatus('Sin conexión');});
render();
window.addEventListener('hashchange',()=>setTimeout(render,0));
return{render,push,get session(){return sess;}};
})();
