export async function onRequest({request,env,params}) {
 const id=String(params.id||"").replace(/[^a-f0-9]/g,"");if(!id)return new Response("Não encontrado",{status:404});
 const url=new URL(request.url),preview=url.searchParams.get("preview")==="1";
 const row=await env.DB.prepare("SELECT * FROM media WHERE id=?").bind(id).first();
 if(!row||row.hidden)return new Response("Não encontrado",{status:404});
 const key=preview?(row.preview_key||row.object_key):row.object_key;
 const obj=await env.PHOTOS.get(key);if(!obj)return new Response("Não encontrado",{status:404});
 const headers=new Headers();obj.writeHttpMetadata(headers);headers.set("ETag",obj.httpEtag);headers.set("Cache-Control","public, max-age=3600");headers.set("Content-Disposition",`inline; filename="${row.filename.replace(/["\\]/g,"_")}"`);
 return new Response(obj.body,{headers});
}