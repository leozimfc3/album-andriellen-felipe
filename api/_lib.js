import { createClient } from "@supabase/supabase-js";
import { randomBytes, createHash, createHmac, timingSafeEqual, pbkdf2Sync } from "node:crypto";

export const BUCKET = "album-casamento";
export const MAX_PHOTO_SIZE = 20 * 1024 * 1024;
export const MAX_VIDEO_SIZE = 50 * 1024 * 1024; // máximo por arquivo no Supabase Free
export const MAX_SIZE = MAX_VIDEO_SIZE;
export const TYPES = {
  jpg: ["image/jpeg", "photo"], jpeg: ["image/jpeg", "photo"],
  png: ["image/png", "photo"], heic: ["image/heic", "image/heif", "application/octet-stream", "photo"],
  heif: ["image/heif", "image/heic", "application/octet-stream", "photo"],
  mp4: ["video/mp4", "application/octet-stream", "video"],
  mov: ["video/quicktime", "application/octet-stream", "video"]
};
export function db() {
  const url=process.env.SUPABASE_URL, key=process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!url||!key) throw new Error("SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY não configuradas.");
  return createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
}
export function send(res,status,body) {
  res.setHeader("Cache-Control","no-store");
  return res.status(status).json(body);
}
export function method(req,res,allowed) {
  if(!allowed.includes(req.method)){res.setHeader("Allow",allowed.join(", "));send(res,405,{error:"Método não permitido."});return false;}return true;
}
export function clean(v,n){return String(v??"").trim().slice(0,n);}
export function uuid(v){return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(v||""));}
export function fileInfo(filename,mime,size){
 const ext=String(filename||"").split(".").pop().toLowerCase(), def=TYPES[ext];
 if(!def)return {error:"Formato não permitido. Use JPG, PNG, HEIC, HEIF, MP4 ou MOV."};
 const kind=def[def.length-1], limit=kind==="video"?MAX_VIDEO_SIZE:MAX_PHOTO_SIZE;
  if(!Number.isSafeInteger(size)||size<1||size>limit)return {error:kind==="video"?"Cada vídeo deve ter até 50 MB.":"Cada foto deve ter até 20 MB."};
 const allowed=def.slice(0,-1);
 if(mime&&!allowed.includes(String(mime).toLowerCase()))return {error:"O tipo do arquivo não corresponde à extensão."};
 return {ext,kind,mime:mime||allowed[0]};
}
export function safeName(v){return clean(v,180).normalize("NFC").replace(/[\\/\u0000-\u001f\u007f]/g,"_")||"arquivo";}
export function item(row,url){
 return {id:row.id,filename:row.original_name,mime:row.mime_type,kind:row.media_type,size:Number(row.size_bytes),name:row.guest_name||"",message:row.message||"",hidden:!row.is_visible,createdAt:row.created_at,url,previewUrl:url};
}
const hex=b=>Buffer.from(b).toString("hex");
const unhex=s=>Buffer.from(s,"hex");
export function passwordHash(password,salt){return hex(pbkdf2Sync(password,unhex(salt),310000,32,"sha256"));}
export function equalHex(a,b){try{const x=unhex(a),y=unhex(b);return x.length===y.length&&timingSafeEqual(x,y);}catch{return false;}}
function secret(){const s=process.env.SESSION_SECRET;if(!s||s.length<32)throw new Error("SESSION_SECRET deve ter pelo menos 32 caracteres.");return s;}
export function makeSession(username){
 const payload=Buffer.from(JSON.stringify({u:username,exp:Date.now()+8*60*60*1000,n:hex(randomBytes(12))})).toString("base64url");
 const sig=createHmac("sha256",secret()).update(payload).digest("base64url");
 return payload+"."+sig;
}
export function readSession(req){
 try{
  const token=(req.headers.cookie||"").split(";").map(x=>x.trim()).find(x=>x.startsWith("album_session="))?.slice(14);
  if(!token)return null;const [p,s]=token.split(".");if(!p||!s)return null;
  const expected=createHmac("sha256",secret()).update(p).digest();
  const got=Buffer.from(s,"base64url");if(got.length!==expected.length||!timingSafeEqual(got,expected))return null;
  const data=JSON.parse(Buffer.from(p,"base64url").toString());return data.exp>Date.now()?data.u:null;
 }catch{return null;}
}
export function setSession(res,token,maxAge=28800){
 res.setHeader("Set-Cookie",`album_session=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${maxAge}`);
}
export async function requireAdmin(req,res){
 const username=readSession(req);if(!username){send(res,401,{error:"Sessão expirada. Entre novamente."});return null;}return username;
}
