const json=(data,status=200,headers={})=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8",...headers}});
const fail=(message,status=400)=>json({error:message},status);
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");
const fromHex=s=>new Uint8Array(s.match(/.{2}/g).map(x=>parseInt(x,16)));
const random=n=>{const b=new Uint8Array(n);crypto.getRandomValues(b);return hex(b);};
const enc=s=>new TextEncoder().encode(s);
async function hashPassword(password,salt){const key=await crypto.subtle.importKey("raw",enc(password),"PBKDF2",false,["deriveBits"]);return hex(await crypto.subtle.deriveBits({name:"PBKDF2",salt:fromHex(salt),iterations:310000,hash:"SHA-256"},key,256));}
async function sign(value,secret){const key=await crypto.subtle.importKey("raw",enc(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);return hex(await crypto.subtle.sign("HMAC",key,enc(value)));}
async function sessionToken(env){const payload=btoa(JSON.stringify({exp:Date.now()+8*60*60*1000,nonce:random(12)}));return `${payload}.${await sign(payload,env.SESSION_SECRET)}`;}
async function isAdmin(req,env){const cookie=req.headers.get("Cookie")||"",m=cookie.match(/album_session=([^;]+)/);if(!m||!env.SESSION_SECRET)return false;const [payload,sig]=m[1].split(".");if(!payload||!sig)return false;const expected=await sign(payload,env.SESSION_SECRET);if(expected!==sig)return false;try{return JSON.parse(atob(payload)).exp>Date.now();}catch{return false;}}
const cookie=(value,maxAge=28800)=>`album_session=${value}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${maxAge}`;
const safeFileName=n=>n.replace(/[^\p{L}\p{N}._-]+/gu,"_").slice(0,120)||"arquivo";
async function adminRequired(req,env){return await isAdmin(req,env);}
async function getItems(env,all=false){const q=all?"SELECT * FROM media ORDER BY created_at DESC":"SELECT * FROM media WHERE hidden=0 ORDER BY created_at DESC";const {results}=await env.DB.prepare(q).all();return results||[];}
function itemShape(row,base){return {id:row.id,filename:row.filename,mime:row.mime,kind:row.kind,size:row.size,name:row.name,message:row.message,hidden:!!row.hidden,createdAt:row.created_at,url:`/media/${encodeURIComponent(row.id)}`,previewUrl:row.preview_key?`/media/${encodeURIComponent(row.id)}?preview=1`:null};}
export async function onRequest(context){
 const {request,env}=context,url=new URL(request.url),path=url.pathname.replace(/^\/api\/?/,"");
 try {
  if(path==="gallery"&&request.method==="GET"){const rows=await getItems(env);return json({items:rows.map(r=>itemShape(r))});}
  if(path==="upload"&&request.method==="POST"){
   const fd=await request.formData(),files=fd.getAll("files").filter(x=>x instanceof File),name=String(fd.get("name")||"").trim().slice(0,80),message=String(fd.get("message")||"").trim().slice(0,500);
   if(!files.length)return fail("Selecione ao menos um arquivo.");
   if(files.length>10)return fail("Envie no máximo 10 arquivos por vez.");
   const allowed=/\.(jpe?g|png|heic|heif|mp4|mov)$/i;
   for(const f of files){if(f.size>20*1024*1024)return fail(`O arquivo ${f.name} ultrapassa 20 MB.`);if(!allowed.test(f.name))return fail(`Formato não permitido: ${f.name}.`);}
   const saved=[];
   for(const f of files){
    const id=random(16),kind=/\.(mp4|mov)$/i.test(f.name)?"video":"photo",ext=(f.name.split(".").pop()||"bin").toLowerCase(),key=`uploads/${id}.${ext}`;
    await env.PHOTOS.put(key,f.stream(),{httpMetadata:{contentType:f.type||"application/octet-stream",cacheControl:"public, max-age=31536000, immutable"},customMetadata:{filename:safeFileName(f.name)}});
    let previewKey=null;
    if(kind==="photo"&&!/\.(heic|heif)$/i.test(f.name)&&f.type!=="image/heic"&&f.type!=="image/heif")previewKey=key;
    const preview=fd.get("preview");
    if(kind==="photo"&&preview instanceof File&&preview.size>0){previewKey=`previews/${id}.jpg`;await env.PHOTOS.put(previewKey,preview.stream(),{httpMetadata:{contentType:"image/jpeg",cacheControl:"public, max-age=31536000, immutable"}});}
    await env.DB.prepare("INSERT INTO media (id,filename,object_key,preview_key,mime,kind,size,name,message) VALUES (?,?,?,?,?,?,?,?,?)").bind(id,safeFileName(f.name),key,previewKey,f.type||"application/octet-stream",kind,f.size,name,message).run();
    saved.push(id);
   }
   return json({ok:true,count:saved.length});
  }
  if(path.startsWith("admin/")){
   const sub=path.slice(6);
   if(sub==="status"&&request.method==="GET"){const row=await env.DB.prepare("SELECT COUNT(*) AS n FROM admins").first();return json({setupRequired:!row?.n});}
   if(sub==="setup"&&request.method==="POST"){
    const existing=await env.DB.prepare("SELECT COUNT(*) AS n FROM admins").first();if(existing?.n)return fail("O acesso administrativo já foi configurado.",409);
    if(!env.ADMIN_SETUP_KEY||!env.SESSION_SECRET)return fail("Configure ADMIN_SETUP_KEY e SESSION_SECRET nas variáveis secretas da Cloudflare.",503);
    const b=await request.json();if(b.setupKey!==env.ADMIN_SETUP_KEY)return fail("Chave de configuração incorreta.",403);
    const username=String(b.username||"").trim(),password=String(b.password||"");
    if(!/^[a-zA-Z0-9_.-]{3,40}$/.test(username))return fail("Use um usuário de 3 a 40 caracteres (letras, números, ponto, hífen ou sublinhado).");
    if(password.length<12)return fail("A senha precisa ter pelo menos 12 caracteres.");
    const salt=random(16),digest=await hashPassword(password,salt);
    await env.DB.prepare("INSERT INTO admins (id,username,password_hash,password_salt) VALUES (1,?,?,?)").bind(username,digest,salt).run();
    const token=await sessionToken(env);return json({ok:true},200,{"Set-Cookie":cookie(token)});
   }
   if(sub==="login"&&request.method==="POST"){
    const b=await request.json(),row=await env.DB.prepare("SELECT * FROM admins WHERE id=1").first();if(!row)return fail("Configure o primeiro acesso.",409);
    const digest=await hashPassword(String(b.password||""),row.password_salt);if(String(b.username||"")!==row.username||digest!==row.password_hash)return fail("Usuário ou senha incorretos.",401);
    const token=await sessionToken(env);return json({ok:true},200,{"Set-Cookie":cookie(token)});
   }
   if(sub==="logout"&&request.method==="POST")return json({ok:true},200,{"Set-Cookie":cookie("",0)});
   if(sub==="items"&&request.method==="GET"){if(!await adminRequired(request,env))return fail("Não autorizado.",401);const rows=await getItems(env,true);return json({items:rows.map(r=>itemShape(r))});}
   if(sub==="password"&&request.method==="POST"){if(!await adminRequired(request,env))return fail("Não autorizado.",401);const b=await request.json(),row=await env.DB.prepare("SELECT * FROM admins WHERE id=1").first();if(await hashPassword(String(b.oldPassword||""),row.password_salt)!==row.password_hash)return fail("Senha atual incorreta.",401);if(String(b.newPassword||"").length<12)return fail("A nova senha precisa ter pelo menos 12 caracteres.");const salt=random(16),digest=await hashPassword(b.newPassword,salt);await env.DB.prepare("UPDATE admins SET password_hash=?,password_salt=? WHERE id=1").bind(digest,salt).run();return json({ok:true});}
   if(sub==="download-all"&&request.method==="GET"){if(!await adminRequired(request,env))return fail("Não autorizado.",401);const rows=await getItems(env,true),parts={};for(const row of rows){const obj=await env.PHOTOS.get(row.object_key);if(obj)parts[safeFileName(row.filename)]=new Uint8Array(await obj.arrayBuffer());}const {zipSync}=await import("fflate");const zipped=zipSync(parts,{level:1});return new Response(zipped,{headers:{"Content-Type":"application/zip","Content-Disposition":'attachment; filename="album-andriellen-felipe.zip"',"Cache-Control":"no-store"}});}
   if(sub.startsWith("download/")&&request.method==="GET"){if(!await adminRequired(request,env))return fail("Não autorizado.",401);const id=decodeURIComponent(sub.slice(9)),row=await env.DB.prepare("SELECT * FROM media WHERE id=?").bind(id).first();if(!row)return fail("Arquivo não encontrado.",404);const obj=await env.PHOTOS.get(row.object_key);if(!obj)return fail("Arquivo não encontrado.",404);const headers=new Headers();obj.writeHttpMetadata(headers);headers.set("Content-Disposition",`attachment; filename="${safeFileName(row.filename)}"`);headers.set("Cache-Control","no-store");return new Response(obj.body,{headers});}
   if(sub.startsWith("items/")&&(request.method==="PATCH"||request.method==="DELETE")){
    if(!await adminRequired(request,env))return fail("Não autorizado.",401);const id=decodeURIComponent(sub.slice(6)),row=await env.DB.prepare("SELECT * FROM media WHERE id=?").bind(id).first();if(!row)return fail("Arquivo não encontrado.",404);
    if(request.method==="DELETE"){await env.PHOTOS.delete(row.object_key);if(row.preview_key&&row.preview_key!==row.object_key)await env.PHOTOS.delete(row.preview_key);await env.DB.prepare("DELETE FROM media WHERE id=?").bind(id).run();return json({ok:true});}
    const b=await request.json();if(typeof b.hidden==="boolean")await env.DB.prepare("UPDATE media SET hidden=? WHERE id=?").bind(b.hidden?1:0,id).run();if(b.name!==undefined||b.message!==undefined)await env.DB.prepare("UPDATE media SET name=?,message=? WHERE id=?").bind(String(b.name??row.name).slice(0,80),String(b.message??row.message).slice(0,500),id).run();return json({ok:true});
   }
  }
  return fail("Rota não encontrada.",404);
 }catch(e){return fail("Erro interno ao processar a solicitação.",500);}
}