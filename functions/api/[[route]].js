/* Pasatiempos · API para guardar el progreso en la cuenta de Google (Cloudflare Pages Functions + D1) */
const CLIENT_ID='579794368700-6kh0hdp6n7md3nm6qgq2kvdp4b4hkgfb.apps.googleusercontent.com';
const MAX=900000; // tamaño máximo del progreso guardado (caracteres)
const json=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store'}});
const pub=u=>({name:u.name,email:u.email,picture:u.picture});
const cloud=u=>u.data?{data:JSON.parse(u.data),stars:u.stars,updated:u.updated}:null;
async function init(db){
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS users(sub TEXT PRIMARY KEY,email TEXT,name TEXT,picture TEXT,data TEXT,stars INTEGER DEFAULT 0,updated INTEGER DEFAULT 0,created INTEGER)'),
    db.prepare('CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,sub TEXT NOT NULL,created INTEGER)')]);
}
async function sessionUser(req,db){
  const a=req.headers.get('authorization')||'',t=a.startsWith('Bearer ')?a.slice(7):'';
  if(!/^[0-9a-f]{64}$/.test(t))return null;
  const u=await db.prepare('SELECT u.* FROM sessions s JOIN users u ON u.sub=s.sub WHERE s.token=?').bind(t).first();
  return u?{...u,token:t}:null;
}
export async function onRequest({request,env,params}){
  const db=env.DB;if(!db)return json({error:'Falta conectar la base de datos'},500);
  await init(db);
  const route=[].concat(params.route||[]).join('/'),m=request.method;
  if(route==='login'&&m==='POST'){
    const {credential}=await request.json().catch(()=>({}));
    if(!credential)return json({error:'Falta la credencial'},400);
    const r=await fetch('https://oauth2.googleapis.com/tokeninfo?id_token='+encodeURIComponent(credential));
    if(!r.ok)return json({error:'Credencial inválida'},401);
    const g=await r.json();
    if(g.aud!==CLIENT_ID||!['accounts.google.com','https://accounts.google.com'].includes(g.iss)||(+g.exp)*1000<Date.now())return json({error:'Credencial inválida'},401);
    await db.prepare('INSERT INTO users(sub,email,name,picture,created) VALUES(?,?,?,?,?) ON CONFLICT(sub) DO UPDATE SET email=excluded.email,name=excluded.name,picture=excluded.picture')
      .bind(g.sub,g.email||'',g.given_name||g.name||'',g.picture||'',Date.now()).run();
    const token=[...crypto.getRandomValues(new Uint8Array(32))].map(b=>b.toString(16).padStart(2,'0')).join('');
    await db.prepare('INSERT INTO sessions(token,sub,created) VALUES(?,?,?)').bind(token,g.sub,Date.now()).run();
    const u=await db.prepare('SELECT * FROM users WHERE sub=?').bind(g.sub).first();
    return json({token,user:pub(u),cloud:cloud(u)});
  }
  const u=await sessionUser(request,db);
  if(!u)return json({error:'Sesión vencida'},401);
  if(route==='progress'&&m==='GET')return json({user:pub(u),cloud:cloud(u)});
  if(route==='progress'&&m==='PUT'){
    const b=await request.json().catch(()=>null);
    if(!b||typeof b.data!=='object')return json({error:'Datos inválidos'},400);
    const s=JSON.stringify(b.data);if(s.length>MAX)return json({error:'Progreso demasiado grande'},413);
    const now=Date.now();
    await db.prepare('UPDATE users SET data=?,stars=?,updated=? WHERE sub=?').bind(s,Math.max(0,b.stars|0),now,u.sub).run();
    return json({updated:now});
  }
  if(route==='logout'&&m==='POST'){await db.prepare('DELETE FROM sessions WHERE token=?').bind(u.token).run();return json({ok:true});}
  return json({error:'No encontrado'},404);
}
