import { db, BUCKET, MAX_VIDEO_SIZE, fileInfo, safeName, clean, send, method } from "./_lib.js";
import { randomUUID } from "node:crypto";
let bucketReady=false;const MAX_VIDEOS_PER_PERSON=2;const normalizeName=v=>clean(v,80).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase("pt-BR").replace(/\s+/g," ").trim();
export default async function handler(req,res){
 if(!method(req,res,["POST"]))return;
 try{
  const b=req.body||{},name=safeName(b.filename),size=Number(b.size),mime=clean(b.mimeType,100).toLowerCase();
  const f=fileInfo(name,mime,size);if(f.error)return send(res,400,{error:f.error});
  const id=randomUUID(),path=`uploads/${id}.${f.ext}`,s=db();const guestName=clean(b.name,80)||null;if(f.kind==="video"&&guestName){const {data:existing,error:countError}=await s.from("album_media").select("guest_name").eq("media_type","video").eq("status","ready").not("guest_name","is",null);if(countError){console.error(countError);return send(res,500,{error:"Não foi possível verificar o limite de vídeos."});}const sent=(existing||[]).filter(row=>normalizeName(row.guest_name)===normalizeName(guestName)).length;if(sent>=MAX_VIDEOS_PER_PERSON)return send(res,400,{error:"Você já enviou 2 vídeos, que é o limite por pessoa. Fotos você pode continuar enviando."});}
  if(!bucketReady){const {data:bucket}=await s.storage.getBucket(BUCKET);const {error:bucketError}=await s.storage.updateBucket(BUCKET,{public:bucket?.public??false,allowedMimeTypes:bucket?.allowed_mime_types??undefined,fileSizeLimit:MAX_VIDEO_SIZE});if(bucketError)console.error("bucket limit",bucketError);else bucketReady=true;}
  const {data:signed,error}=await s.storage.from(BUCKET).createSignedUploadUrl(path,{upsert:false});
  if(error||!signed){console.error(error);return send(res,502,{error:"Não foi possível preparar o envio."});}
  const {error:insertError}=await s.from("album_media").insert({id,storage_path:path,original_name:name,mime_type:f.mime,size_bytes:size,media_type:f.kind,guest_name:guestName,message:clean(b.message,500)||null,status:"pending",is_visible:true});
  if(insertError){await s.storage.from(BUCKET).remove([path]);console.error(insertError);return send(res,500,{error:"Não foi possível registrar o envio."});}
  return send(res,200,{ok:true,id,path:signed.path,token:signed.token,signedUrl:signed.signedUrl});
 }catch(e){console.error(e);return send(res,500,{error:"Erro ao preparar o envio."});}
}
