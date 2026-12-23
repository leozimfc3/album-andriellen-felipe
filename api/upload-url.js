import { db, BUCKET, MAX_VIDEO_SIZE, fileInfo, safeName, clean, send, method } from "./_lib.js";
import { randomUUID } from "node:crypto";

// Proteção contra spam (23/12/2026), sem trava por IP (Wi-Fi da festa é
// compartilhado): limite de 2 vídeos/pessoa contando pendentes recentes,
// teto de vídeos anônimos por hora, anti-duplicado, anti-link, limite de
// rajada por nome e limpeza de envios pendentes expirados.
let bucketReady = false;
const MAX_VIDEOS_PER_PERSON = 2;
const MAX_ANON_VIDEOS_PER_HOUR = 6;
const MAX_UPLOADS_PER_NAME_10MIN = 30;
const PENDING_COUNTS_MS = 30 * 60 * 1000; // pendente recente conta no limite
const PENDING_EXPIRES_MS = 2 * 60 * 60 * 1000; // pendente velho é limpo
const normalizeName = v => clean(v, 80).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR").replace(/\s+/g, " ").trim();
const linkCount = v => (String(v || "").match(/(https?:\/\/|www\.)/gi) || []).length;

async function cleanupExpiredPending(s) {
  try {
    const cutoff = new Date(Date.now() - PENDING_EXPIRES_MS).toISOString();
    const { data: stale } = await s.from("album_media")
      .select("id,storage_path").eq("status", "pending").lt("created_at", cutoff).limit(50);
    if (!stale || !stale.length) return;
    await s.storage.from(BUCKET).remove(stale.map(r => r.storage_path));
    await s.from("album_media").delete().in("id", stale.map(r => r.id));
  } catch (e) { console.error("cleanup pending", e); }
}

export default async function handler(req, res) {
  if (!method(req, res, ["POST"])) return;
  try {
    const b = req.body || {}, name = safeName(b.filename), size = Number(b.size), mime = clean(b.mimeType, 100).toLowerCase();
    // Honeypot: campo invisível que só robô preenche.
    if (clean(b.website, 100)) return send(res, 400, { error: "Não foi possível enviar. Tente novamente." });
    const f = fileInfo(name, mime, size); if (f.error) return send(res, 400, { error: f.error });
    const guestName = clean(b.name, 80) || null;
    const message = clean(b.message, 500) || null;
    if (guestName && linkCount(guestName)) return send(res, 400, { error: "O nome não pode conter links." });
    if (message && linkCount(message) > 1) return send(res, 400, { error: "O recado pode ter no máximo um link." });

    const s = db();
    await cleanupExpiredPending(s);

    const { data: rows, error: rowsError } = await s.from("album_media")
      .select("guest_name,media_type,status,created_at,original_name,size_bytes")
      .order("created_at", { ascending: false }).limit(2000);
    if (rowsError) { console.error(rowsError); return send(res, 500, { error: "Não foi possível verificar os limites de envio." }); }
    const all = rows || [], now = Date.now();
    const age = r => now - new Date(r.created_at).getTime();
    const counted = r => r.status === "ready" || (r.status === "pending" && age(r) < PENDING_COUNTS_MS);

    if (guestName) {
      const mine = all.filter(r => r.guest_name && normalizeName(r.guest_name) === normalizeName(guestName));
      if (mine.filter(r => age(r) < 10 * 60 * 1000).length >= MAX_UPLOADS_PER_NAME_10MIN)
        return send(res, 429, { error: "Muitos envios seguidos. Aguarde alguns minutos e tente de novo." });
      if (f.kind === "video" && mine.filter(r => r.media_type === "video" && counted(r)).length >= MAX_VIDEOS_PER_PERSON)
        return send(res, 400, { error: "Você já enviou 2 vídeos, que é o limite por pessoa. Fotos você pode continuar enviando." });
    } else if (f.kind === "video") {
      const anonVideos = all.filter(r => !r.guest_name && r.media_type === "video" && counted(r) && age(r) < 60 * 60 * 1000).length;
      if (anonVideos >= MAX_ANON_VIDEOS_PER_HOUR)
        return send(res, 429, { error: "Muitos vídeos sem nome foram enviados agora há pouco. Coloque seu nome para enviar o seu (limite de 2 vídeos por pessoa)." });
    }

    const duplicate = all.some(r => r.status === "ready" && r.original_name === name
      && Number(r.size_bytes) === size
      && normalizeName(r.guest_name || "") === normalizeName(guestName || ""));
    if (duplicate) return send(res, 409, { error: "Esse arquivo já foi enviado. Obrigado por compartilhar!" });

    const id = randomUUID(), path = `uploads/${id}.${f.ext}`;
    if (!bucketReady) { const { data: bucket } = await s.storage.getBucket(BUCKET); const { error: bucketError } = await s.storage.updateBucket(BUCKET, { public: bucket?.public ?? false, allowedMimeTypes: bucket?.allowed_mime_types ?? undefined, fileSizeLimit: MAX_VIDEO_SIZE }); if (bucketError) console.error("bucket limit", bucketError); else bucketReady = true; }
    const { data: signed, error } = await s.storage.from(BUCKET).createSignedUploadUrl(path, { upsert: false });
    if (error || !signed) { console.error(error); return send(res, 502, { error: "Não foi possível preparar o envio." }); }
    const { error: insertError } = await s.from("album_media").insert({ id, storage_path: path, original_name: name, mime_type: f.mime, size_bytes: size, media_type: f.kind, guest_name: guestName, message, status: "pending", is_visible: true });
    if (insertError) { await s.storage.from(BUCKET).remove([path]); console.error(insertError); return send(res, 500, { error: "Não foi possível registrar o envio." }); }
    return send(res, 200, { ok: true, id, path: signed.path, token: signed.token, signedUrl: signed.signedUrl });
  } catch (e) { console.error(e); return send(res, 500, { error: "Erro ao preparar o envio." }); }
}
