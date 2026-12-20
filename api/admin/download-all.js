import {db,BUCKET,send,method,requireAdmin,safeName} from "../_lib.js";
import {zipSync} from "fflate";
export default async function handler(req,res){if(!method(req,res,["GET"]))return;if(!await requireAdmin(req,res))return;try{
 const s=db(),{data:rows,error}=await s.from("album_media").select("storage_path,original_name").order("created_at",{ascending:true}).limit(500);if(error)throw error;
 const files={};for(const row of rows||[]){const {data,error:e}=await s.storage.from(BUCKET).download(row.storage_path);if(e)throw e;const key=safeName(row.original_name);files[key]=new Uint8Array(await data.arrayBuffer());}
 const zip=zipSync(files,{level:1});res.setHeader("Content-Type","application/zip");res.setHeader("Content-Disposition",'attachment; filename="album-andriellen-felipe.zip"');res.setHeader("Cache-Control","no-store");return res.status(200).send(Buffer.from(zip));
}catch(e){console.error(e);return send(res,500,{error:"Não foi possível preparar o ZIP. Para álbuns grandes, baixe os arquivos individualmente."});}}