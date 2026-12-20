import { db, BUCKET, item, send, method } from "./_lib.js";
export default async function handler(req,res){
 if(!method(req,res,["GET"]))return;
 try{
  const q=String(req.query.q||"").trim().slice(0,100),type=String(req.query.type||"all").toLowerCase();
  if(!["all","photo","video"].includes(type))return send(res,400,{error:"Filtro inválido."});
  const s=db();let query=s.from("album_media").select("*",{count:"exact"}).eq("status","ready").eq("is_visible",true).order("created_at",{ascending:false}).limit(500);
  if(type!=="all")query=query.eq("media_type",type);
  if(q){const safe=q.replace(/[,%()]/g," ");query=query.or(`guest_name.ilike.%${safe}%,message.ilike.%${safe}%`);}
  const {data:rows,error,count}=await query;if(error)throw error;
  const paths=(rows||[]).map(x=>x.storage_path);let map=new Map();
  if(paths.length){const {data:urls,error:urlError}=await s.storage.from(BUCKET).createSignedUrls(paths,3600);if(urlError)throw urlError;map=new Map((urls||[]).map(x=>[x.path,x.signedUrl]));}
  const items=(rows||[]).map(r=>item(r,map.get(r.storage_path))).filter(x=>x.url);
  return send(res,200,{items,count:count??items.length,filteredCount:items.length,totalVisible:count??items.length});
 }catch(e){console.error(e);return send(res,500,{error:"Não foi possível carregar a galeria."});}
}
