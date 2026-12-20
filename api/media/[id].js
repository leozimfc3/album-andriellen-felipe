import { db, BUCKET, uuid, send, method } from "../_lib.js";
export default async function handler(req,res){
 if(!method(req,res,["GET"]))return;
 try{
  const id=String(req.query.id||"");if(!uuid(id))return send(res,400,{error:"Identificador inválido."});
  const s=db(),{data:row,error}=await s.from("album_media").select("storage_path").eq("id",id).eq("status","ready").eq("is_visible",true).maybeSingle();
  if(error)throw error;if(!row)return send(res,404,{error:"Mídia não encontrada."});
  const {data,error:urlError}=await s.storage.from(BUCKET).createSignedUrl(row.storage_path,3600);
  if(urlError||!data?.signedUrl)throw urlError||new Error("URL temporária indisponível");
  res.setHeader("Cache-Control","no-store");return res.redirect(302,data.signedUrl);
 }catch(e){console.error(e);return send(res,500,{error:"Não foi possível abrir a mídia."});}
}
