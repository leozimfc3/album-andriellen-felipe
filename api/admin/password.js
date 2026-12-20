import {db,send,method,requireAdmin,passwordHash,equalHex} from "../_lib.js";
import {randomBytes} from "node:crypto";
export default async function handler(req,res){if(!method(req,res,["POST"]))return;if(!await requireAdmin(req,res))return;try{
 const b=req.body||{},s=db(),{data:row,error}=await s.from("album_admin").select("*").limit(1).maybeSingle();if(error)throw error;if(!row)return send(res,404,{error:"Administrador não encontrado."});
 if(!equalHex(passwordHash(String(b.oldPassword||""),row.password_salt),row.password_hash))return send(res,401,{error:"Senha atual incorreta."});
 const password=String(b.newPassword||"");if(password.length<12||password.length>200)return send(res,400,{error:"A nova senha precisa ter entre 12 e 200 caracteres."});
 const salt=randomBytes(16).toString("hex"),hash=passwordHash(password,salt);const {error:updateError}=await s.from("album_admin").update({password_hash:hash,password_salt:salt,updated_at:new Date().toISOString()}).eq("id",row.id);if(updateError)throw updateError;return send(res,200,{ok:true});
}catch(e){console.error(e);return send(res,500,{error:"Não foi possível trocar a senha."});}}