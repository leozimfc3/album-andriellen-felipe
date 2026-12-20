import {db,send,method,requireAdmin,clean} from "../_lib.js";
export default async function handler(req,res){if(!["GET","PATCH"].includes(req.method)){res.setHeader("Allow","GET, PATCH");return send(res,405,{error:"Método não permitido."});}if(!await requireAdmin(req,res))return;try{
 const s=db();if(req.method==="GET"){const {data,error}=await s.from("album_settings").select("*").eq("id",1).maybeSingle();if(error)throw error;return send(res,200,{settings:data});}
 const b=req.body||{},patch={};for(const [key,max] of Object.entries({couple_names:100,welcome_title:120,welcome_message:500,privacy_message:500}))if(b[key]!==undefined)patch[key]=clean(b[key],max);
 if(!Object.keys(patch).length)return send(res,400,{error:"Nenhuma configuração informada."});
 const {error}=await s.from("album_settings").update(patch).eq("id",1);if(error)throw error;return send(res,200,{ok:true});
}catch(e){console.error(e);return send(res,500,{error:"Não foi possível salvar as configurações."});}}