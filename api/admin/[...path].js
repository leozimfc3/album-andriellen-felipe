import { randomBytes } from "node:crypto";
import { zipSync } from "fflate";
import {
  db, BUCKET, send, method, requireAdmin, clean, uuid, item, safeName,
  passwordHash, equalHex, makeSession, setSession
} from "../_lib.js";

export default async function handler(req, res) {
  const queryParts = Array.isArray(req.query.path) ? req.query.path : String(req.query.path || "").split("/").filter(Boolean);   let pathnameParts = [];   try { pathnameParts = new URL(req.url, "https://album.local").pathname.split("/").filter(Boolean).slice(2).map((part) => decodeURIComponent(part)); } catch {}   if (pathnameParts[0] === "[...path]") pathnameParts = [];   const parts = pathnameParts.length ? pathnameParts : queryParts;
  const route = parts.join("/");
  try {
    if (route === "status") {
      if (!method(req,res,["GET"])) return;
      const {count,error}=await db().from("album_admin").select("id",{count:"exact",head:true});
      if(error) throw error;
      return send(res,200,{setupRequired:!count});
    }

    if (route === "setup") {
      if (!method(req,res,["POST"])) return;
      const s=db(), {count,error}=await s.from("album_admin").select("id",{count:"exact",head:true});
      if(error) throw error;
      if(count) return send(res,409,{error:"O acesso administrativo já foi configurado."});
      if(!process.env.ADMIN_SETUP_KEY||!process.env.SESSION_SECRET) return send(res,503,{error:"Configure ADMIN_SETUP_KEY e SESSION_SECRET na Vercel."});
      const b=req.body||{};
      if(String(b.setupKey||"")!==process.env.ADMIN_SETUP_KEY) return send(res,403,{error:"Chave de configuração incorreta."});
      const username=clean(b.username,40), password=String(b.password||"");
      if(!/^[a-zA-Z0-9_.-]{3,40}$/.test(username)) return send(res,400,{error:"Usuário inválido."});
      if(password.length<12||password.length>200) return send(res,400,{error:"A senha precisa ter entre 12 e 200 caracteres."});
      const salt=randomBytes(16).toString("hex"), hash=passwordHash(password,salt);
      const {error:insertError}=await s.from("album_admin").insert({username,password_hash:hash,password_salt:salt});
      if(insertError) throw insertError;
      setSession(res,makeSession(username));
      return send(res,200,{ok:true});
    }

    if (route === "login") {
      if (!method(req,res,["POST"])) return;
      const b=req.body||{}, s=db(), {data:row,error}=await s.from("album_admin").select("*").limit(1).maybeSingle();
      if(error) throw error;
      if(!row) return send(res,409,{error:"Configure o primeiro acesso."});
      const digest=passwordHash(String(b.password||""),row.password_salt);
      if(clean(b.username,40)!==row.username||!equalHex(digest,row.password_hash)) return send(res,401,{error:"Usuário ou senha incorretos."});
      setSession(res,makeSession(row.username));
      return send(res,200,{ok:true});
    }

    if (route === "logout") {
      if (!method(req,res,["POST"])) return;
      res.setHeader("Set-Cookie","album_session=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0");
      return send(res,200,{ok:true});
    }

    if (!await requireAdmin(req,res)) return;

    if (route === "password") {
      if (!method(req,res,["POST"])) return;
      const b=req.body||{}, s=db(), {data:row,error}=await s.from("album_admin").select("*").limit(1).maybeSingle();
      if(error) throw error;
      if(!row) return send(res,404,{error:"Administrador não encontrado."});
      if(!equalHex(passwordHash(String(b.oldPassword||""),row.password_salt),row.password_hash)) return send(res,401,{error:"Senha atual incorreta."});
      const password=String(b.newPassword||"");
      if(password.length<12||password.length>200) return send(res,400,{error:"A nova senha precisa ter entre 12 e 200 caracteres."});
      const salt=randomBytes(16).toString("hex"), hash=passwordHash(password,salt);
      const {error:updateError}=await s.from("album_admin").update({password_hash:hash,password_salt:salt,updated_at:new Date().toISOString()}).eq("id",row.id);
      if(updateError) throw updateError;
      return send(res,200,{ok:true});
    }

    if (route === "settings") {
      if (!["GET","PATCH"].includes(req.method)) { res.setHeader("Allow","GET, PATCH"); return send(res,405,{error:"Método não permitido."}); }
      const s=db();
      if(req.method==="GET") {
        const {data,error}=await s.from("album_settings").select("*").eq("id",1).maybeSingle();
        if(error) throw error;
        return send(res,200,{settings:data});
      }
      const b=req.body||{}, patch={};
      for(const [key,max] of Object.entries({couple_names:100,welcome_title:120,welcome_message:500,privacy_message:500})) if(b[key]!==undefined) patch[key]=clean(b[key],max);
      if(!Object.keys(patch).length) return send(res,400,{error:"Nenhuma configuração informada."});
      const {error}=await s.from("album_settings").update(patch).eq("id",1);
      if(error) throw error;
      return send(res,200,{ok:true});
    }

    if (route === "items" && req.method === "GET") {
      const s=db(), {data:rows,error}=await s.from("album_media").select("*").order("created_at",{ascending:false}).limit(500);
      if(error) throw error;
      const paths=(rows||[]).map(r=>r.storage_path); let map=new Map();
      if(paths.length) {
        const {data,error:e}=await s.storage.from(BUCKET).createSignedUrls(paths,3600);
        if(e) throw e;
        map=new Map((data||[]).map(x=>[x.path,x.signedUrl]));
      }
      return send(res,200,{items:(rows||[]).map(r=>item(r,map.get(r.storage_path)))});
    }

    if (route === "items" && req.method !== "GET") {
      res.setHeader("Allow","GET");
      return send(res,405,{error:"Método não permitido."});
    }

    if (route === "items/bulk") {
      if (!method(req,res,["POST"])) return;
      const b=req.body||{};
      const ids=[...new Set(Array.isArray(b.ids)?b.ids.map(String):[])];
      const action=String(b.action||"");
      if(!ids.length||ids.length>500||ids.some(id=>!uuid(id))) return send(res,400,{error:"Selecione ao menos um item válido."});
      if(!["show","hide","delete"].includes(action)) return send(res,400,{error:"Ação inválida."});
      const s=db();
      if(action==="delete") {
        const {data:rows,error}=await s.from("album_media").select("id,storage_path").in("id",ids);
        if(error) throw error;
        const paths=(rows||[]).map(r=>r.storage_path).filter(Boolean);
        if(paths.length) { const {error:storageError}=await s.storage.from(BUCKET).remove(paths); if(storageError) throw storageError; }
        const {data:deleted,error:deleteError}=await s.from("album_media").delete().in("id",ids).select("id");
        if(deleteError) throw deleteError;
        return send(res,200,{ok:true,affected:(deleted||[]).length});
      }
      const {data:updated,error:updateError}=await s.from("album_media").update({is_visible:action==="show"}).in("id",ids).select("id");
      if(updateError) throw updateError;
      return send(res,200,{ok:true,affected:(updated||[]).length});
    }

    if (parts[0] === "items" && parts.length === 2) {
      if (!["PATCH","DELETE"].includes(req.method)) { res.setHeader("Allow","PATCH, DELETE"); return send(res,405,{error:"Método não permitido."}); }
      const id=parts[1]; if(!uuid(id)) return send(res,400,{error:"Identificador inválido."});
      const s=db(), {data:row,error}=await s.from("album_media").select("*").eq("id",id).maybeSingle();
      if(error) throw error;
      if(!row) return send(res,404,{error:"Arquivo não encontrado."});
      if(req.method==="DELETE") {
        const {error:storageError}=await s.storage.from(BUCKET).remove([row.storage_path]);
        if(storageError) throw storageError;
        const {error:deleteError}=await s.from("album_media").delete().eq("id",id);
        if(deleteError) throw deleteError;
        return send(res,200,{ok:true});
      }
      const b=req.body||{}, patch={};
      if(typeof b.hidden==="boolean") patch.is_visible=!b.hidden;
      if(b.name!==undefined) patch.guest_name=clean(b.name,80)||null;
      if(b.message!==undefined) patch.message=clean(b.message,500)||null;
      if(!Object.keys(patch).length) return send(res,400,{error:"Nenhuma alteração informada."});
      const {error:updateError}=await s.from("album_media").update(patch).eq("id",id);
      if(updateError) throw updateError;
      return send(res,200,{ok:true});
    }

    if (route === "download-all") {
      if (!method(req,res,["GET"])) return;
      const s=db(), {data:rows,error}=await s.from("album_media").select("storage_path,original_name").order("created_at",{ascending:true}).limit(500);
      if(error) throw error;
      const files={};
      for(const row of rows||[]) {
        const {data,error:e}=await s.storage.from(BUCKET).download(row.storage_path);
        if(e) throw e;
        files[safeName(row.original_name)]=new Uint8Array(await data.arrayBuffer());
      }
      const zip=zipSync(files,{level:1});
      res.setHeader("Content-Type","application/zip");
      res.setHeader("Content-Disposition",'attachment; filename="album-andriellen-felipe.zip"');
      res.setHeader("Cache-Control","no-store");
      return res.status(200).send(Buffer.from(zip));
    }

    if (parts[0] === "download" && parts.length === 2) {
      if (!method(req,res,["GET"])) return;
      const id=parts[1]; if(!uuid(id)) return send(res,400,{error:"Identificador inválido."});
      const s=db(), {data:row,error}=await s.from("album_media").select("storage_path,original_name").eq("id",id).maybeSingle();
      if(error) throw error;
      if(!row) return send(res,404,{error:"Arquivo não encontrado."});
      const {data,error:e}=await s.storage.from(BUCKET).createSignedUrl(row.storage_path,60,{download:safeName(row.original_name)});
      if(e||!data?.signedUrl) throw e||new Error("URL indisponível");
      res.setHeader("Cache-Control","no-store");
      return res.redirect(302,data.signedUrl);
    }

    return send(res,404,{error:"Rota administrativa não encontrada."});
  } catch(e) {
    console.error(e);
    return send(res,500,{error:"Não foi possível concluir a operação administrativa."});
  }
}
