import { db, BUCKET, MAX_SIZE, clean, send, method, uuid } from "./_lib.js";

// Confirmação com anti-spam (23/12/2026): envio pendente expirado é
// removido e o limite de 2 vídeos por pessoa é reconferido aqui, fechando
// a janela de corrida de envios simultâneos do mesmo nome.
const MAX_VIDEOS_PER_PERSON = 2;
const PENDING_EXPIRES_MS = 2 * 60 * 60 * 1000;
const normalizeName = v => clean(v, 80).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR").replace(/\s+/g, " ").trim();

export default async function handler(req, res) {
  if (!method(req, res, ["POST"])) return;
  try {
    const id = String(req.body?.id || ""); if (!uuid(id)) return send(res, 400, { error: "Identificador inválido." });
    const s = db(), { data: row, error } = await s.from("album_media").select("*").eq("id", id).maybeSingle();
    if (error) throw error; if (!row) return send(res, 404, { error: "Envio não encontrado." });
    if (row.status === "ready") return send(res, 200, { ok: true, id, status: "ready" });
    if (Date.now() - new Date(row.created_at).getTime() > PENDING_EXPIRES_MS) {
      await s.storage.from(BUCKET).remove([row.storage_path]);
      await s.from("album_media").delete().eq("id", id);
      return send(res, 400, { error: "Esse envio expirou. Selecione o arquivo e envie novamente." });
    }
    const { data: info, error: infoError } = await s.storage.from(BUCKET).info(row.storage_path);
    if (infoError || !info) return send(res, 409, { error: "O arquivo ainda não chegou ao armazenamento." });
    const size = Number(info.metadata?.size ?? info.size ?? 0);
    if (!size || size > MAX_SIZE || size !== Number(row.size_bytes)) {
      await s.storage.from(BUCKET).remove([row.storage_path]); await s.from("album_media").delete().eq("id", id);
      return send(res, 400, { error: "O tamanho do arquivo enviado não corresponde ao autorizado." });
    }
    const { error: updateError } = await s.from("album_media").update({ status: "ready", updated_at: new Date().toISOString() }).eq("id", id).eq("status", "pending");
    if (updateError) throw updateError;
    if (row.media_type === "video" && row.guest_name) {
      try {
        const { data: videos } = await s.from("album_media")
          .select("id,guest_name,created_at").eq("media_type", "video").eq("status", "ready")
          .not("guest_name", "is", null).order("created_at", { ascending: true });
        const mine = (videos || []).filter(r => normalizeName(r.guest_name) === normalizeName(row.guest_name));
        if (mine.findIndex(r => r.id === id) >= MAX_VIDEOS_PER_PERSON) {
          await s.storage.from(BUCKET).remove([row.storage_path]);
          await s.from("album_media").delete().eq("id", id);
          return send(res, 400, { error: "Você já enviou 2 vídeos, que é o limite por pessoa. Fotos você pode continuar enviando." });
        }
      } catch (e) { console.error("video limit recheck", e); }
    }
    return send(res, 200, { ok: true, id, status: "ready" });
  } catch (e) { console.error(e); return send(res, 500, { error: "Erro ao confirmar o envio." }); }
}
