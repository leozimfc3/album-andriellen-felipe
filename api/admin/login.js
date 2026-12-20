import {db,send,method,clean,passwordHash,equalHex,makeSession,setSession} from "../_lib.js";
export default async function handler(req,res){if(!method(req,res,["POST"]))return;try{
 const b=req.body||{},s=db(),{data:row,error}=await s.from("album_admin").select("*").limit(1).maybeSingle();if(error)throw error;if(!row)return send(res,409,{error:"Configure o primeiro acesso."});
 const digest=passwordHash(String(b.password||""),row.password_salt);if(clean(b.username,40)!==row.username||!equalHex(digest,row.password_hash))return send(res,401,{error:"Usuário ou senha incorretos."});
 setSession(res,makeSession(row.username));return send(res,200,{ok:true});
}catch(e){console.error(e);return send(res,500,{error:"Não foi possível entrar."});}}