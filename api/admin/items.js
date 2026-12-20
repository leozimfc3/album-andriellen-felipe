import {db,BUCKET,item,send,method,requireAdmin} from "../_lib.js";
export default async function handler(req,res){if(!method(req,res,["GET"]))return;if(!await requireAdmin(req,res))return;try{
 const s=db(),{data:rows,error}=await s.from("album_media").select("*").order("created_at",{ascending:false}).limit(500);if(error)throw error;
 const paths=(rows||[]).map(r=>r.storage_path);let map=new Map();if(paths.length){const {data,error:e}=await s.storage.from(BUCKET).createSignedUrls(paths,3600);if(e)throw e;map=new Map((data||[]).map(x=>[x.path,x.signedUrl]));}
 return send(res,200,{items:(rows||[]).map(r=>item(r,map.get(r.storage_path)))});
}catch(e){console.error(e);return send(res,500,{error:"Não foi possível carregar os arquivos."});}}