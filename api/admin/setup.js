import {db,send,method,clean,passwordHash,makeSession,setSession} from "../_lib.js";
import {randomBytes} from "node:crypto";
export default async function handler(req,res){if(!method(req,res,["POST"]))return;try{
 const s=db(),{count,error}=await s.from("album_admin").select("id",{count:"exact",head:true});if(error)throw error;if(count)return send(res,409,{error:"O acesso administrativo já foi configurado."});
 if(!process.env.ADMIN_SETUP_KEY||!process.env.SESSION_SECRET)return send(res,503,{error:"Configure ADMIN_SETUP_KEY e SESSION_SECRET na Vercel."});
 const b=req.body||{};if(String(b.setupKey||"")!==process.env.ADMIN_SETUP_KEY)return send(res,403,{error:"Chave de configuração incorreta."});
 const username=clean(b.username,40),password=String(b.password||"");if(!/^[a-zA-Z0-9_.-]{3,40}$/.test(username))return send(res,400,{error:"Usuário inválido."});if(password.length<12||password.length>200)return send(res,400,{error:"A senha precisa ter entre 12 e 200 caracteres."});
 const salt=randomBytes(16).toString("hex"),hash=passwordHash(password,salt);
 const {error:insertError}=await s.from("album_admin").insert({username,password_hash:hash,password_salt:salt});if(insertError)throw insertError;
 setSession(res,makeSession(username));return send(res,200,{ok:true});
}catch(e){console.error(e);return send(res,500,{error:"Não foi possível criar o acesso."});}}