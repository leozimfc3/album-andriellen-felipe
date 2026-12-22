import { db, BUCKET, MAX_VIDEO_SIZE, fileInfo, safeName, clean, send, method } from "./_lib.js";
import { randomUUID } from "node:crypto";
let bucketReady=false;
export default async function handler(req,res){
 if(!method(req,res,["POST"]))return;
 try{
  const b=req.body||{},name=safeName(b.filename),size=Number(b.size),mime=clean(b.mimeType,100).toLowerCase();
  const f=fileInfo(name,mime,size);if(f.error)return send(res,400,{error:f.error});
  const id=randomUUID(),path=`uploads/${id}.${f.ext}`,s=db();
  if(!bucketReady){const {data:bucket}=await s.storage.getBucket(BUCKET);const {error:bucketError}=await s.storage.updateBucket(BUCKET,{public:bucket?.public??false,allowedMimeTypes:bucket?.allowed_mime_types??undefined,fileSizeLimit:MAX_VIDEO_SIZE});if(bucketError)console.error("bucket limit",bucketError);else bucketReady=true;}
  const {data:signed,error}=await s.storage.from(BUCKET).createSignedUploadUrl(path,{upsert:false});
  if(error||!signed){console.error(error);return send(res,502,{error:"Não foi possível preparar o envio."});}
  const {error:insertError}=await s.from("album_media").insert({id,storage_path:path,original_name:name,mime_type:f.mime,size_bytes:size,media_type:f.kind,guest_name:clean(b.name,80)||null,message:clean(b.message,500)||null,status:"pending",is_visible:true});
  if(insertError){await s.storage.from(BUCKET).remove([path]);console.error(insertError);return send(res,500,{error:"Não foi possível registrar o envio."});}
  return send(res,200,{ok:true,id,path:signed.path,token:signed.token,signedUrl:signed.signedUrl});
 }catch(e){console.error(e);return send(res,500,{error:"Erro ao preparar o envio."});}
}
