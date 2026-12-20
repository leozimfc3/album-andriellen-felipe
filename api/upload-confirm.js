import { db, BUCKET, MAX_SIZE, uuid, send, method } from "./_lib.js";
export default async function handler(req,res){
 if(!method(req,res,["POST"]))return;
 try{
  const id=String(req.body?.id||"");if(!uuid(id))return send(res,400,{error:"Identificador inválido."});
  const s=db(),{data:row,error}=await s.from("album_media").select("*").eq("id",id).maybeSingle();
  if(error)throw error;if(!row)return send(res,404,{error:"Envio não encontrado."});
  if(row.status==="ready")return send(res,200,{ok:true,id,status:"ready"});
  const {data:info,error:infoError}=await s.storage.from(BUCKET).info(row.storage_path);
  if(infoError||!info)return send(res,409,{error:"O arquivo ainda não chegou ao armazenamento."});
  const size=Number(info.metadata?.size??info.size??0);
  if(!size||size>MAX_SIZE||size!==Number(row.size_bytes)){
   await s.storage.from(BUCKET).remove([row.storage_path]);await s.from("album_media").delete().eq("id",id);
   return send(res,400,{error:"O tamanho do arquivo enviado não corresponde ao autorizado."});
  }
  const {error:updateError}=await s.from("album_media").update({status:"ready",updated_at:new Date().toISOString()}).eq("id",id).eq("status","pending");
  if(updateError)throw updateError;
  return send(res,200,{ok:true,id,status:"ready"});
 }catch(e){console.error(e);return send(res,500,{error:"Erro ao confirmar o envio."});}
}
