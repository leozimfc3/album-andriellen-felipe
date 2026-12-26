import heic2any from "heic2any";
import "./style.css";

const $ = (s, root=document) => root.querySelector(s);
const app = $("#app");
const state = { items: [], filter: "all", query: "", selected: 0, admin: false, adminItems: [], screen: false, slide: 0, slideTimer: null };
const dateLabel = "13 de fevereiro de 2027 • às 17h";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt = n => `${n} ${n === 1 ? "registro" : "registros"}`; const MAX_VIDEOS_PER_PERSON = 2; const VIDEOS_SENT_KEY = "album-videos-enviados-v1"; const videosSent = () => { try { return Math.max(0, parseInt(localStorage.getItem(VIDEOS_SENT_KEY), 10) || 0); } catch { return 0; } }; const registerVideoSent = () => { try { localStorage.setItem(VIDEOS_SENT_KEY, String(videosSent() + 1)); } catch { /* sem armazenamento local, vale o limite por seleção e por nome */ } }; const videoLimitMessage = () => videosSent() >= MAX_VIDEOS_PER_PERSON   ? "Você já enviou 2 vídeos, que é o limite por pessoa. Fotos você pode continuar enviando."   : `Cada pessoa pode enviar no máximo 2 vídeos. Você já enviou ${videosSent()} e pode enviar mais ${MAX_VIDEOS_PER_PERSON - videosSent()}.`;

function shell() {
 app.innerHTML = `
 <header class="hero">
   <img class="botanical left" src="/floral-esquerda.jpg" alt="" aria-hidden="true"><img class="botanical right" src="/floral-direita.jpg" alt="" aria-hidden="true">
   <div class="verse-lockup"><span></span><p class="verse">“E, acima de tudo, revistam-se do amor, que é o elo perfeito.”</p><span></span></div>
   <p class="reference">Colossenses 3:14</p>
   <img class="hero-photo" src="/hero-aliancas.jpg" alt="Rosa branca, alianças douradas e folhagens de eucalipto">
   <div class="names"><span>Andriellen</span> <i>&</i> <span>Felipe</span></div>
   <div class="green-swish"></div>
   <p class="intro">Registre e compartilhe os momentos especiais deste dia</p>
   <div class="date"><span></span><b>às 17h&nbsp; | &nbsp;13&nbsp; | &nbsp;de fevereiro de 2027</b><span></span></div>
   <p class="eyebrow album-label">ÁLBUM DO CASAMENTO</p>
   <p class="topics-intro">Escolha o que você quer fazer. Sem cadastro, no seu ritmo.</p> <nav class="topics" aria-label="Áreas do álbum"> <a class="topic-card" href="#enviar"><span class="topic-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg></span><span class="topic-text"><strong>Enviar fotos e vídeos</strong><small>Compartilhe seus momentos, sem cadastro.</small></span><span class="topic-arrow" aria-hidden="true">→</span></a> <a class="topic-card" href="#galeria"><span class="topic-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m5 17 5-5 3 3 3-3 3 3"/></svg></span><span class="topic-text"><strong>Galeria da festa</strong><small>Veja as fotos e vídeos dos convidados.</small></span><span class="topic-arrow" aria-hidden="true">→</span></a> <a class="topic-card" href="#recados"><span class="topic-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M12 3v18"/></svg></span><span class="topic-text"><strong>Livro de recados</strong><small>Leia as mensagens deixadas para os noivos.</small></span><span class="topic-arrow" aria-hidden="true">→</span></a> <button type="button" class="topic-card" id="topicScreen"><span class="topic-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="12" rx="2"/><path d="m10 9 5 3-5 3z"/><path d="M9 21h6"/></svg></span><span class="topic-text"><strong>Modo telão</strong><small>As fotos ganham a tela durante a festa.</small></span><span class="topic-arrow" aria-hidden="true">→</span></button> </nav>
 </header>
 <main>
  
  <section id="enviar" class="section upload-section">
    <p class="eyebrow">SUAS LEMBRANÇAS TAMBÉM FAZEM PARTE</p><h2>Compartilhe seus registros</h2>
    <p class="section-copy">Selecione até 10 fotos ou vídeos. Nome e recado são opcionais.</p>
    <form id="uploadForm">
      <div class="fields"><label>Seu nome <span>(opcional)</span><input name="name" maxlength="80" placeholder="Como podemos identificar você?"></label>
      <label>Um recadinho <span>(opcional)</span><textarea name="message" maxlength="500" rows="2" placeholder="Deixe uma mensagem para os noivos..."></textarea></label></div>
      <label class="drop" for="files"><span class="upload-icon">＋</span><strong>Escolher fotos e vídeos</strong><small>JPG, PNG, HEIC, MP4 ou MOV • até 10 arquivos • fotos até 20 MB • vídeos até 50 MB • máximo de 2 vídeos por pessoa</small><input id="files" type="file" accept="image/jpeg,image/png,image/heic,image/heif,video/mp4,video/quicktime,.heic,.heif,.mov" multiple></label>
      <div id="previews" class="previews"></div><p id="uploadError" class="error" role="alert"></p>
      <p class="privacy">Suas fotos aparecerão nesta galeria para os noivos e convidados verem.</p>
      <button class="button primary" id="sendButton" aria-describedby="sendHelp" disabled>Enviar lembranças</button><p id="sendHelp" class="status">Escolha pelo menos uma foto ou vídeo acima para liberar o envio — nome e recado são opcionais.</p>
      <p id="uploadStatus" class="status" role="status"></p>
    </form>
  </section>
  <section id="galeria" class="section gallery-section">
    <p class="eyebrow">CADA OLHAR, UMA LEMBRANÇA</p><h2>Nossa galeria</h2>
    <div class="gallery-tools"><strong id="counter">0 registros</strong><input id="search" type="search" placeholder="Buscar por nome ou recado..." aria-label="Buscar por nome ou recado"><div class="filters"><button data-filter="all" class="filter active">Tudo</button><button data-filter="photo" class="filter">Fotos</button><button data-filter="video" class="filter">Vídeos</button></div></div>
    <div id="galleryGrid" class="gallery-grid"></div>
  </section>
 <section id="recados" class="section messages-section"><p class="eyebrow">PALAVRAS QUE FICAM</p><h2>Livro de recados</h2><p class="section-copy">As mensagens deixadas junto com as fotos e vídeos. Para escrever a sua, envie uma lembrança com um recadinho.</p><div id="messagesList" class="messages-list"></div><p class="back-top"><a href="#enviar">Enviar uma lembrança com recado ↑</a></p></section></main><footer><p>Com carinho, <strong>Andriellen & Felipe</strong> • 13.02.2027</p><nav><a href="#telão" id="screenLink">Modo telão</a><span>·</span><a href="#admin" id="adminLink">Administração</a></nav></footer>
 <div id="lightbox" class="lightbox" hidden><button class="close" aria-label="Fechar">×</button><button class="prev" aria-label="Anterior">‹</button><div class="lightbox-content"></div><button class="next" aria-label="Próxima">›</button><div class="lightbox-caption"></div></div>
 <div id="screenView" class="screen-view" hidden><button class="screen-sound" type="button" aria-label="Ligar o som do telão" aria-pressed="false">🔇</button><button class="screen-close">Sair do telão ×</button><div class="screen-media"></div><div class="screen-caption">Andriellen & Felipe <span>13.02.2027</span></div></div>
 <dialog id="adminDialog"><div id="adminContent"></div></dialog>`;
 bind();
 loadGallery();
 loadSettings();
}

function fileKind(f) { return f.type.startsWith("video/") || /\.(mp4|mov)$/i.test(f.name) ? "video" : "photo"; }
function previewUrl(item) { return item.url || ""; }

function bind() {
 const input=$("#files"), previews=$("#previews"), send=$("#sendButton"), help=$("#sendHelp"), err=$("#uploadError");
 let chosen=[];const syncSend=()=>{send.disabled=!chosen.length;help.hidden=!!chosen.length;};
 input.addEventListener("change", () => {
   chosen=[...input.files]; err.textContent="";
   if(chosen.length>10) { err.textContent="Escolha no máximo 10 arquivos por envio."; chosen=[]; }
   const tooBig=chosen.find(f=>f.size>(fileKind(f)==="video"?50:20)*1024*1024);
   if(tooBig) { err.textContent=`“${tooBig.name}” ultrapassa o limite de ${fileKind(tooBig)==="video"?50:20} MB.`; chosen=[]; } else { const allowedVideos=Math.max(0,MAX_VIDEOS_PER_PERSON-videosSent()); let keptVideos=0; const kept=chosen.filter(f=>fileKind(f)!=="video"||++keptVideos<=allowedVideos); if(kept.length<chosen.length){ err.textContent=videoLimitMessage()+" Os vídeos a mais foram retirados da seleção."; chosen=kept; } }
   previews.innerHTML=chosen.map((f,i)=>`<div class="preview-chip"><span>${fileKind(f)==="video"?"▶":"▧"}</span><span>${esc(f.name)}</span><small>${(f.size/1048576).toFixed(1)} MB</small><button type="button" data-remove="${i}" aria-label="Remover">×</button></div>`).join("");
   syncSend();
 });
 previews.addEventListener("click",e=>{const b=e.target.closest("[data-remove]");if(!b)return;chosen.splice(+b.dataset.remove,1);const dt=new DataTransfer();chosen.forEach(f=>dt.items.add(f));input.files=dt.files;input.dispatchEvent(new Event("change"));});
 $("#uploadForm").addEventListener("submit",async e=>{
  e.preventDefault(); if(!chosen.length) return; if(videosSent()+chosen.filter(f=>fileKind(f)==="video").length>MAX_VIDEOS_PER_PERSON){err.textContent=videoLimitMessage();return;} send.disabled=true; send.textContent="Enviando…"; err.textContent=""; $("#uploadStatus").textContent="";
  try {
   const form=e.currentTarget,name=form.elements.name.value,message=form.elements.message.value;
   let sent=0;
   for(const file of chosen){
    const prepared=await fetch("/api/upload-url",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({filename:file.name,mimeType:file.type,size:file.size,name,message})});
    const ticket=await prepared.json();if(!prepared.ok)throw new Error(ticket.error||`Não foi possível preparar ${file.name}.`);
    const uploaded=await fetch(ticket.signedUrl,{method:"PUT",headers:{"Content-Type":file.type||"application/octet-stream","x-upsert":"false"},body:file});
    if(!uploaded.ok)throw new Error(`Falha ao enviar ${file.name} para o armazenamento.`);
    const confirmed=await fetch("/api/upload-confirm",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:ticket.id})});
    const result=await confirmed.json();if(!confirmed.ok)throw new Error(result.error||`Não foi possível confirmar ${file.name}.`);
    if(fileKind(file)==="video")registerVideoSent();sent++;$("#uploadStatus").textContent=`Enviando… ${sent} de ${chosen.length}`;
   }
   form.reset();chosen=[];previews.innerHTML="";$("#uploadStatus").textContent="Foto enviada! Obrigado por compartilhar este momento com a gente.";await loadGallery();
  }catch(ex){err.textContent=ex.message;}finally{syncSend();send.textContent="Enviar lembranças";}
 });
 $("#search").addEventListener("input",e=>{state.query=e.target.value.toLocaleLowerCase("pt-BR");renderGallery();});
 document.querySelectorAll(".filter").forEach(b=>b.addEventListener("click",()=>{state.filter=b.dataset.filter;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));renderGallery();}));
 $("#galleryGrid").addEventListener("click",e=>{const card=e.target.closest("[data-id]");if(card)openLightbox(+card.dataset.index);});
 $("#lightbox .close").onclick=()=>$("#lightbox").hidden=true;
 $("#lightbox .prev").onclick=()=>openLightbox((state.selected-1+state.items.length)%state.items.length);
 $("#lightbox .next").onclick=()=>openLightbox((state.selected+1)%state.items.length);
 $("#screenLink").onclick=e=>{e.preventDefault();startSlideshow();}; const topicScreen=$("#topicScreen"); if(topicScreen)topicScreen.onclick=()=>startSlideshow();
 $("#screenView .screen-close").onclick=stopSlideshow; $("#screenView .screen-sound").onclick=toggleScreenSound; document.addEventListener("visibilitychange",handleScreenVisibility);
 $("#adminLink").onclick=e=>{e.preventDefault();openAdmin();};
}

async function loadSettings(){
 try{
  const r=await fetch("/api/settings"),d=await r.json();if(!r.ok||!d.settings)return;
  const s=d.settings;
  if(s.couple_names){const parts=String(s.couple_names).split("&");const names=$(".names");names.replaceChildren();if(parts.length>1){const a=document.createElement("span");a.textContent=parts[0].trim();const amp=document.createElement("i");amp.textContent="&";const b=document.createElement("span");b.textContent=parts.slice(1).join("&").trim();names.append(a,document.createTextNode(" "),amp,document.createTextNode(" "),b);}else names.textContent=s.couple_names;document.querySelectorAll("footer strong").forEach(x=>x.textContent=s.couple_names);}
  // Os textos editoriais da capa são fixos e não podem ser sobrescritos pelo banco.
  if(s.privacy_message){const privacy=$(".privacy");if(privacy)privacy.textContent=s.privacy_message;}
 }catch{/* O site mantém os textos padrão se a API estiver indisponível. */}
}

async function loadGallery() {
 try {const r=await fetch("/api/gallery");const d=await r.json();const prevId=screenCurrentId,hadItems=state.items.length>0;state.items=d.items||[];if(state.screen){const idx=state.items.findIndex(x=>x.id===prevId);if(idx>=0)state.slide=idx;else if(state.items.length&&(!hadItems||prevId))showSlide();else if(!state.items.length&&hadItems)showSlide();}}
 catch {state.items=[];}
 renderGallery();
}
function visibleItems() {
 return state.items.filter(x=>(state.filter==="all" || x.kind===state.filter) && (!state.query || `${x.name||""} ${x.message||""}`.toLocaleLowerCase("pt-BR").includes(state.query)));
}
function renderMessages() { const box=$("#messagesList"); if(!box)return; const msgs=state.items.filter(x=>String(x.message||"").trim()); box.innerHTML=msgs.length?msgs.map(x=>'<article class="message-card"><p>“'+esc(x.message)+'”</p><small>— '+esc(x.name||"Convidado")+'</small></article>').join(""):'<div class="empty"><span>♡</span><p>Ainda não há recados. Seja a primeira pessoa a deixar uma mensagem para os noivos.</p></div>'; } function renderGallery() { renderMessages(); const items = visibleItems(); $("#counter").textContent=fmt(state.items.length);
 $("#galleryGrid").innerHTML=items.length?items.map(x=>{
  const index=state.items.findIndex(y=>y.id===x.id);
  return `<button class="gallery-card" data-id="${esc(x.id)}" data-index="${index}">${x.kind==="video"?`<video src="${esc(x.url)}" muted preload="metadata"></video><span class="play">▶</span>`:`<img src="${esc(x.previewUrl||x.url)}" loading="lazy" alt="Foto compartilhada">`}<span class="card-caption">${esc(x.name||"Convidado")}</span></button>`;
 }).join(""):`<div class="empty"><span>♡</span><p>As primeiras fotos aparecerão aqui. Que tal inaugurar a nossa galeria?</p></div>`;
}
function mediaMarkup(item) {
 return item.kind==="video"?`<video controls autoplay playsinline src="${esc(item.url)}"></video>`:`<img src="${esc(item.previewUrl||item.url)}" alt="Registro do casamento">`;
}
function openLightbox(index) {
 if(!state.items.length)return;state.selected=index;const item=state.items[index];
 $("#lightbox .lightbox-content").innerHTML=mediaMarkup(item);
 $("#lightbox .lightbox-caption").textContent=[item.name,item.message].filter(Boolean).join(" — ");
 $("#lightbox").hidden=false;
}
let screenMuted=true,screenCurrentId=null,screenRefreshTimer=null,screenWatchdog=null,screenPreload=null,screenGeneration=0; function clearScreenTimers(){clearTimeout(state.slideTimer);clearTimeout(screenWatchdog);state.slideTimer=null;screenWatchdog=null;} function nextSlide(gen){if(!state.screen||gen!==screenGeneration)return;if(!state.items.length){showSlide();return;}state.slide=(state.slide+1)%state.items.length;showSlide();} function preloadNextSlide(){if(state.items.length<2)return;const next=state.items[(state.slide+1)%state.items.length];if(next.kind==="video"){screenPreload=document.createElement("video");screenPreload.muted=true;screenPreload.preload="metadata";screenPreload.src=next.url;}else{screenPreload=new Image();screenPreload.src=next.previewUrl||next.url;}} function updateScreenSoundButton(){const b=$("#screenView .screen-sound");if(!b)return;b.textContent=screenMuted?"🔇":"🔊";b.setAttribute("aria-pressed",String(!screenMuted));b.setAttribute("aria-label",screenMuted?"Ligar o som do telão":"Desligar o som do telão");} function toggleScreenSound(){screenMuted=!screenMuted;updateScreenSoundButton();const v=$("#screenView .screen-media video");if(v){v.muted=screenMuted;if(!screenMuted)v.play().catch(()=>{screenMuted=true;v.muted=true;updateScreenSoundButton();});}} function armVideoTimers(v,gen){clearTimeout(state.slideTimer);clearTimeout(screenWatchdog);state.slideTimer=setTimeout(()=>nextSlide(gen),Math.max(1000,(60-(v.currentTime||0))*1000));if(v.readyState<3)screenWatchdog=setTimeout(()=>nextSlide(gen),10000);} function handleScreenVisibility(){if(!state.screen)return;const v=$("#screenView .screen-media video");if(document.hidden){clearScreenTimers();if(v)v.pause();}else if(v){v.play().catch(()=>{});armVideoTimers(v,screenGeneration);}else if(state.items.length){clearTimeout(state.slideTimer);state.slideTimer=setTimeout(()=>nextSlide(screenGeneration),6000);}} function startSlideshow() {
 /* Sem registros, o telão mostra o convite e aguarda novos envios. */
 state.screen=true;state.slide=0;screenMuted=true;updateScreenSoundButton();$("#screenView").hidden=false;showSlide();clearInterval(screenRefreshTimer);screenRefreshTimer=setInterval(loadGallery,30000);
 /* O avanço é controlado por showSlide: foto por tempo, vídeo pelo fim. */
}
function showSlide(){clearScreenTimers();const gen=++screenGeneration;const media=$("#screenView .screen-media"),caption=$("#screenView .screen-caption");if(!state.items.length){screenCurrentId=null;media.innerHTML='<div class="screen-empty"><span>♡</span><p>Ainda não há registros visíveis.</p><small>Envie a primeira foto ou vídeo pelo álbum para aparecer aqui.</small></div>';caption.innerHTML='Andriellen & Felipe <span>13.02.2027</span>';return;}state.slide=((state.slide%state.items.length)+state.items.length)%state.items.length;const item=state.items[state.slide];screenCurrentId=item.id;caption.innerHTML='Andriellen & Felipe <span>13.02.2027</span><small>'+esc(item.name||"")+'</small>';preloadNextSlide();if(item.kind==="video"){media.innerHTML='<video autoplay muted playsinline preload="auto" src="'+esc(item.url)+'"></video>';const v=media.querySelector("video");v.muted=screenMuted;v.addEventListener("ended",()=>nextSlide(gen));v.addEventListener("error",()=>nextSlide(gen));const stall=()=>{clearTimeout(screenWatchdog);screenWatchdog=setTimeout(()=>nextSlide(gen),10000);};v.addEventListener("stalled",stall);v.addEventListener("waiting",stall);v.addEventListener("playing",()=>clearTimeout(screenWatchdog));armVideoTimers(v,gen);const p=v.play();if(p)p.catch(()=>{if(!screenMuted){screenMuted=true;v.muted=true;updateScreenSoundButton();v.play().catch(()=>{});}});}else{media.innerHTML='<img src="'+esc(item.previewUrl||item.url)+'" alt="Registro do casamento">';const img=media.querySelector("img");let done=false;const schedule=ms=>{if(done)return;done=true;clearTimeout(screenWatchdog);state.slideTimer=setTimeout(()=>nextSlide(gen),ms);};img.addEventListener("load",()=>schedule(6000));img.addEventListener("error",()=>schedule(1000));if(img.complete&&img.naturalWidth)schedule(6000);else screenWatchdog=setTimeout(()=>nextSlide(gen),10000);}}
function stopSlideshow(){clearScreenTimers();clearInterval(screenRefreshTimer);screenRefreshTimer=null;screenGeneration++;screenCurrentId=null;state.screen=false;$("#screenView").hidden=true;$("#screenView .screen-media").innerHTML="";}

async function openAdmin() {
 const dlg=$("#adminDialog"), box=$("#adminContent");
 box.innerHTML='<p class="eyebrow">ÁREA RESTRITA</p><h2>Administração</h2><p>Verificando acesso…</p>';dlg.showModal();
 try {
  const s=await fetch("/api/admin/status").then(r=>r.json());
  if(s.setupRequired) renderSetup(box); else renderLogin(box);
 } catch {box.innerHTML='<h2>Administração</h2><p class="error">Não foi possível conectar ao servidor.</p><button class="button" id="closeAdmin">Fechar</button>';$("#closeAdmin").onclick=()=>dlg.close();}
}
function renderSetup(box) {
 box.innerHTML=`<p class="eyebrow">PRIMEIRO ACESSO</p><h2>Crie o acesso do casal</h2><p>Use a chave de configuração ADMIN_SETUP_KEY cadastrada na Vercel.</p><form id="setupForm" class="admin-form"><label>Chave de configuração<input name="setupKey" type="password" required></label><label>Usuário<input name="username" minlength="3" maxlength="40" required></label><label>Senha<input name="password" type="password" minlength="12" required></label><label>Repita a senha<input name="confirm" type="password" minlength="12" required></label><p class="error" id="adminError"></p><button class="button primary">Criar acesso</button></form><button class="text-button" id="closeAdmin">Fechar</button>`;
 $("#closeAdmin").onclick=()=>$("#adminDialog").close();
 $("#setupForm").onsubmit=async e=>{e.preventDefault();const f=new FormData(e.currentTarget);if(f.get("password")!==f.get("confirm"))return $("#adminError").textContent="As senhas não conferem.";
  const r=await fetch("/api/admin/setup",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({setupKey:f.get("setupKey"),username:f.get("username"),password:f.get("password")})});const d=await r.json();if(!r.ok)return $("#adminError").textContent=d.error||"Erro ao criar acesso.";renderAdmin(box);
 };
}
function renderLogin(box) {
 box.innerHTML=`<p class="eyebrow">ÁREA RESTRITA</p><h2>Bem-vindos, noivos</h2><form id="loginForm" class="admin-form"><label>Usuário<input name="username" autocomplete="username" required></label><label>Senha<input name="password" type="password" autocomplete="current-password" required></label><p class="error" id="adminError"></p><button class="button primary">Entrar</button></form><button class="text-button" id="closeAdmin">Fechar</button>`;
 $("#closeAdmin").onclick=()=>$("#adminDialog").close();
 $("#loginForm").onsubmit=async e=>{e.preventDefault();const f=new FormData(e.currentTarget);const r=await fetch("/api/admin/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username:f.get("username"),password:f.get("password")})});const d=await r.json();if(!r.ok)return $("#adminError").textContent=d.error||"Acesso não autorizado.";renderAdmin(box);};
}
async function renderAdmin(box) {
 state.admin=true;const r=await fetch("/api/admin/items");if(!r.ok){renderLogin(box);return;}const d=await r.json();state.adminItems=d.items||[];
 box.innerHTML=`<div class="admin-head"><div><p class="eyebrow">PAINEL DO CASAL</p><h2>Gerenciar lembranças</h2></div><button class="text-button" id="logout">Sair</button></div><p class="admin-note">Itens ocultos não aparecem para convidados nem no telão.</p>${state.adminItems.length?'<div class="admin-bulk"><div class="admin-bulk-select"><button type="button" id="bulkAll">Selecionar todas</button><button type="button" id="bulkHidden">Selecionar ocultas</button><button type="button" id="bulkClear">Limpar</button><span id="bulkCount">0 selecionadas</span></div><div class="admin-bulk-actions"><button type="button" id="bulkShow" disabled>Mostrar selecionadas</button><button type="button" id="bulkHide" disabled>Ocultar selecionadas</button><button type="button" id="bulkDelete" class="danger" disabled>Excluir selecionadas</button></div></div>':""}<div class="admin-list">${state.adminItems.map(x=>`<article class="admin-item" data-admin-id="${esc(x.id)}"><label class="admin-check-wrap"><input type="checkbox" class="admin-check" value="${esc(x.id)}" data-hidden="${x.hidden?"1":"0"}" aria-label="Selecionar ${esc(x.filename)}"></label><div class="admin-thumb">${x.kind==="video"?"▶":"▧"}</div><div class="admin-fields"><input class="edit-name" maxlength="80" value="${esc(x.name||"")}" placeholder="Nome"><textarea class="edit-message" maxlength="500" placeholder="Recado">${esc(x.message||"")}</textarea><small>${esc(x.filename)} · ${x.hidden?"Oculta":"Visível"}</small><div class="admin-actions"><button data-action="save">Salvar</button><button data-action="toggle">${x.hidden?"Mostrar":"Ocultar"}</button><a href="/api/admin/download/${encodeURIComponent(x.id)}">Baixar</a><button class="danger" data-action="delete">Excluir</button></div></div></article>`).join("")||"<p>Nenhum envio recebido ainda.</p>"}</div><div class="admin-bottom"><button class="button" id="downloadAll">Baixar todas as mídias (.zip)</button><button class="text-button" id="editSettings">Textos do site</button><button class="text-button" id="changePass">Trocar senha</button></div><p class="error" id="adminError"></p><button class="text-button" id="closeAdmin">Fechar painel</button>`;
 $("#logout").onclick=async()=>{await fetch("/api/admin/logout",{method:"POST"});renderLogin(box);};
 $("#closeAdmin").onclick=()=>$("#adminDialog").close();
 const bulkChecks=()=>[...box.querySelectorAll(".admin-check")];
 const bulkSelected=()=>bulkChecks().filter(c=>c.checked).map(c=>c.value);
 const syncBulk=()=>{const n=bulkSelected().length;const count=$("#bulkCount",box);if(count)count.textContent=n===1?"1 selecionada":`${n} selecionadas`;for(const id of ["#bulkShow","#bulkHide","#bulkDelete"]){const b=$(id,box);if(b)b.disabled=!n;}};
 if($("#bulkAll",box)){
  $(".admin-list",box).addEventListener("change",e=>{if(e.target.classList.contains("admin-check"))syncBulk();});
  $("#bulkAll",box).onclick=()=>{bulkChecks().forEach(c=>c.checked=true);syncBulk();};
  $("#bulkHidden",box).onclick=()=>{bulkChecks().forEach(c=>c.checked=c.dataset.hidden==="1");syncBulk();};
  $("#bulkClear",box).onclick=()=>{bulkChecks().forEach(c=>c.checked=false);syncBulk();};
  const runBulk=async action=>{const ids=bulkSelected();if(!ids.length)return;if(action==="delete"&&!confirm(`Excluir ${ids.length} ${ids.length===1?"arquivo":"arquivos"} permanentemente? Esta ação não pode ser desfeita.`))return;for(const id of ["#bulkShow","#bulkHide","#bulkDelete"]){const b=$(id,box);if(b)b.disabled=true;}try{const rr=await fetch("/api/admin/items/bulk",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({ids,action})});const dd=await rr.json().catch(()=>({}));if(!rr.ok){$("#adminError",box).textContent=dd.error||"Não foi possível concluir a ação em lote.";syncBulk();return;}await renderAdmin(box);const done={show:"mostrada(s)",hide:"ocultada(s)",delete:"excluída(s)"}[action];$("#adminError",box).textContent=`${dd.affected??ids.length} lembrança(s) ${done}.`;}catch{$("#adminError",box).textContent="Não foi possível concluir a ação em lote.";syncBulk();}};
  $("#bulkShow",box).onclick=()=>runBulk("show");
  $("#bulkHide",box).onclick=()=>runBulk("hide");
  $("#bulkDelete",box).onclick=()=>runBulk("delete");
  syncBulk();
 }
 $(".admin-list",box).addEventListener("click",async e=>{const b=e.target.closest("[data-action]");if(!b)return;const card=b.closest("[data-admin-id]"),id=card.dataset.adminId,action=b.dataset.action;
  let payload={};if(action==="save")payload={name:$(".edit-name",card).value,message:$(".edit-message",card).value};
  if(action==="delete"&&!confirm("Excluir este arquivo permanentemente? Esta ação não pode ser desfeita."))return;
  const rr=await fetch(`/api/admin/items/${encodeURIComponent(id)}`,{method:action==="delete"?"DELETE":"PATCH",headers:{"Content-Type":"application/json"},body:action==="delete"?undefined:JSON.stringify(action==="toggle"?{hidden:!state.adminItems.find(x=>x.id===id).hidden}:payload)});
  const dd=await rr.json();if(!rr.ok){$("#adminError").textContent=dd.error||"Não foi possível atualizar.";return;}renderAdmin(box);
 });
 $("#downloadAll").onclick=async()=>{const rr=await fetch("/api/admin/download-all");if(!rr.ok){$("#adminError").textContent="Falha ao preparar o arquivo ZIP.";return;}const blob=await rr.blob(),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="album-andriellen-felipe.zip";a.click();URL.revokeObjectURL(a.href);};
 $("#editSettings").onclick=async()=>{const rr=await fetch("/api/admin/settings");const dd=await rr.json();if(!rr.ok){$("#adminError").textContent=dd.error||"Não foi possível carregar os textos.";return;}const s=dd.settings||{};box.insertAdjacentHTML("afterbegin",`<form id="settingsForm" class="admin-form"><h3>Textos do site</h3><label>Nomes do casal<input name="couple_names" maxlength="100" value="${esc(s.couple_names||"Andriellen & Felipe")}"></label><label>Título de boas-vindas<input name="welcome_title" maxlength="120" value="${esc(s.welcome_title||"Nosso álbum de casamento")}"></label><label>Mensagem de boas-vindas<textarea name="welcome_message" maxlength="500">${esc(s.welcome_message||"")}</textarea></label><label>Aviso de privacidade<textarea name="privacy_message" maxlength="500">${esc(s.privacy_message||"")}</textarea></label><button class="button primary">Salvar textos</button><button type="button" class="text-button" id="cancelSettings">Cancelar</button></form>`);$("#cancelSettings").onclick=()=>$("#settingsForm").remove();$("#settingsForm").onsubmit=async e=>{e.preventDefault();const form=new FormData(e.currentTarget),body=Object.fromEntries(form.entries());const save=await fetch("/api/admin/settings",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});const result=await save.json();$("#adminError").textContent=save.ok?"Textos salvos.":result.error||"Erro ao salvar.";if(save.ok)$("#settingsForm").remove();};};
 $("#changePass").onclick=()=>{box.insertAdjacentHTML("afterbegin",`<form id="passForm" class="admin-form"><h3>Trocar senha</h3><label>Senha atual<input name="oldPassword" type="password" required></label><label>Nova senha (mínimo 12 caracteres)<input name="newPassword" type="password" minlength="12" required></label><button class="button primary">Atualizar senha</button><button type="button" class="text-button" id="cancelPass">Cancelar</button></form>`);$("#cancelPass").onclick=()=>$("#passForm").remove();$("#passForm").onsubmit=async e=>{e.preventDefault();const f=new FormData(e.currentTarget);const rr=await fetch("/api/admin/password",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({oldPassword:f.get("oldPassword"),newPassword:f.get("newPassword")})});const dd=await rr.json();$("#adminError").textContent=rr.ok?"Senha atualizada.":dd.error; if(rr.ok)$("#passForm").remove();};};
}

shell();
if (location.hash === "#admin") openAdmin();


/* Retrospectiva automática (rota discreta #retrospectiva, fora do menu dos convidados).
   Usa somente os itens visíveis já retornados pela API pública da galeria (state.items). */
const retro = { open: false, loading: false, slides: [], index: 0, paused: false, timer: null, stallTimer: null, video: null, videoElapsed: 0, videoStarted: 0 };
let retroEl = null;

function retroBuildSlides() {
  const seen = new Set();
  const moments = (state.items || []).filter(item => {
    if (!item || !item.url || item.hidden) return false;
    const key = item.id || item.url;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).sort((a, b) => {
    const ta = Date.parse(a.createdAt || ""), tb = Date.parse(b.createdAt || "");
    if (!Number.isNaN(ta) && !Number.isNaN(tb)) return ta - tb;
    return 0;
  });
  let selected = moments;
  if (moments.length > 60) {
    selected = [];
    for (let i = 0; i < 60; i++) selected.push(moments[Math.round(i * (moments.length - 1) / 59)]);
    selected = [...new Set(selected)];
  }
  if (!selected.length) return [{ type: "empty" }];
  return [{ type: "intro" }, ...selected.map(item => ({ type: item.kind === "video" ? "video" : "photo", item })), { type: "closing" }];
}

function retroEnsure() {
  if (retroEl) return retroEl;
  retroEl = document.createElement("div");
  retroEl.className = "retro";
  retroEl.setAttribute("role", "dialog");
  retroEl.setAttribute("aria-modal", "true");
  retroEl.setAttribute("aria-label", "Retrospectiva do casamento");
  retroEl.hidden = true;
  retroEl.innerHTML = `
    <div class="retro-progress" aria-hidden="true"><span></span></div>
    <button type="button" class="retro-close" aria-label="Fechar retrospectiva">&times;</button>
    <div class="retro-stage" aria-live="polite"></div>
    <div class="retro-controls">
      <button type="button" data-retro="prev" aria-label="Momento anterior">&#8249; Anterior</button>
      <button type="button" data-retro="pause" aria-pressed="false">Pausar</button>
      <span class="retro-counter" aria-label="Progresso da retrospectiva"></span>
      <button type="button" data-retro="sound" aria-pressed="false" hidden>Ativar som</button>
      <button type="button" data-retro="next" aria-label="Próximo momento">Próximo &#8250;</button>
    </div>`;
  document.body.appendChild(retroEl);
  $(".retro-close", retroEl).onclick = retroClose;
  $("[data-retro=prev]", retroEl).onclick = () => retroGo(retro.index - 1);
  $("[data-retro=next]", retroEl).onclick = () => retroGo(retro.index + 1);
  $("[data-retro=pause]", retroEl).onclick = retroTogglePause;
  $("[data-retro=sound]", retroEl).onclick = retroToggleSound;
  document.addEventListener("keydown", e => {
    if (!retro.open) return;
    if (e.key === "Escape") retroClose();
    else if (e.key === "ArrowRight") retroGo(retro.index + 1);
    else if (e.key === "ArrowLeft") retroGo(retro.index - 1);
    else if (e.key === " " && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); retroTogglePause(); }
  });
  return retroEl;
}

function retroClearTimers() {
  if (retro.timer) clearTimeout(retro.timer);
  if (retro.stallTimer) clearTimeout(retro.stallTimer);
  retro.timer = null;
  retro.stallTimer = null;
}

function retroStopVideo() {
  if (!retro.video) return;
  const video = retro.video;
  retro.video = null;
  video.onended = video.onerror = video.onwaiting = video.onstalled = video.onplaying = video.oncanplay = null;
  try { video.pause(); video.removeAttribute("src"); video.load(); } catch { /* vídeo já encerrado */ }
}

function retroSchedule() {
  retroClearTimers();
  if (!retro.open || retro.paused) return;
  const slide = retro.slides[retro.index];
  if (!slide || retro.index >= retro.slides.length - 1) return;
  if (slide.type === "video") {
    const remaining = Math.max(0, 60000 - retro.videoElapsed);
    retro.timer = setTimeout(() => retroGo(retro.index + 1), remaining);
  } else if (slide.type === "intro" || slide.type === "photo") {
    retro.timer = setTimeout(() => retroGo(retro.index + 1), slide.type === "intro" ? 4500 : 5000);
  }
}

function retroCaption(item) {
  const name = (item.name || "").trim();
  const message = (item.message || "").trim();
  const when = item.createdAt && !Number.isNaN(Date.parse(item.createdAt))
    ? new Date(item.createdAt).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "";
  if (!name && !message && !when) return "";
  return `<figcaption class="retro-caption">${message ? `<blockquote>&ldquo;${esc(message)}&rdquo;</blockquote>` : ""}${name || when ? `<p>${name ? esc(name) : ""}${name && when ? " &middot; " : ""}${esc(when)}</p>` : ""}</figcaption>`;
}

function retroRender() {
  const el = retroEnsure();
  const slide = retro.slides[retro.index] || { type: "empty" };
  const total = retro.slides.length;
  retroClearTimers();
  retroStopVideo();
  $(".retro-progress span", el).style.width = `${total ? ((retro.index + 1) / total) * 100 : 0}%`;
  $(".retro-counter", el).textContent = `${retro.index + 1} de ${total}`;
  $("[data-retro=prev]", el).disabled = retro.index <= 0;
  $("[data-retro=next]", el).disabled = retro.index >= total - 1;
  const pauseBtn = $("[data-retro=pause]", el);
  pauseBtn.disabled = slide.type === "empty" || slide.type === "loading" || slide.type === "closing";
  pauseBtn.textContent = retro.paused ? "Continuar" : "Pausar";
  pauseBtn.setAttribute("aria-pressed", String(retro.paused));
  const soundBtn = $("[data-retro=sound]", el);
  soundBtn.hidden = slide.type !== "video";
  soundBtn.textContent = "Ativar som";
  soundBtn.setAttribute("aria-pressed", "false");
  const stage = $(".retro-stage", el);
  if (slide.type === "loading") {
    stage.innerHTML = `<div class="retro-card"><p class="eyebrow">RETROSPECTIVA</p><h2>Preparando as lembranças&hellip;</h2></div>`;
  } else if (slide.type === "empty") {
    stage.innerHTML = `<div class="retro-card"><p class="eyebrow">RETROSPECTIVA</p><h2>Andriellen &amp; Felipe</h2><p class="retro-date">${esc(dateLabel)}</p><p>A retrospectiva está pronta para reunir as lembranças depois da festa. Quando as fotos, os vídeos e os recados chegarem à galeria, eles aparecerão aqui automaticamente, em ordem cronológica.</p></div>`;
  } else if (slide.type === "intro") {
    stage.innerHTML = `<div class="retro-card"><p class="eyebrow">RETROSPECTIVA</p><h2>Andriellen &amp; Felipe</h2><p class="retro-date">${esc(dateLabel)}</p><p>Uma sequência das lembranças compartilhadas por quem celebrou com a gente.</p></div>`;
  } else if (slide.type === "closing") {
    stage.innerHTML = `<div class="retro-card"><p class="eyebrow">OBRIGADO</p><h2>Que bom ter você com a gente</h2><p>Obrigado por fazer parte deste dia e por guardar estas lembranças conosco.</p><p class="retro-date">Com carinho, Andriellen &amp; Felipe</p></div>`;
  } else if (slide.type === "photo") {
    stage.innerHTML = `<figure class="retro-media"><img src="${esc(slide.item.url)}" alt="Foto compartilhada por ${esc(slide.item.name || "convidado")}">${retroCaption(slide.item)}</figure>`;
    const img = $("img", stage);
    const at = retro.index;
    img.onerror = () => { if (retro.open && retro.index === at && !retro.paused) retro.timer = setTimeout(() => retroGo(at + 1), 600); };
  } else if (slide.type === "video") {
    stage.innerHTML = `<figure class="retro-media"><video src="${esc(slide.item.url)}" muted playsinline preload="auto" aria-label="Vídeo compartilhado por ${esc(slide.item.name || "convidado")}"></video>${retroCaption(slide.item)}</figure>`;
    const video = $("video", stage);
    const at = retro.index;
    retro.video = video;
    retro.videoElapsed = 0;
    retro.videoStarted = Date.now();
    video.muted = true;
    const skip = delay => { if (retro.open && retro.index === at && !retro.paused) { retroClearTimers(); retro.timer = setTimeout(() => retroGo(at + 1), delay); } };
    video.onended = () => { if (retro.open && retro.index === at) retroGo(at + 1); };
    video.onerror = () => skip(600);
    const armStall = () => { if (retro.stallTimer) clearTimeout(retro.stallTimer); retro.stallTimer = setTimeout(() => skip(0), 12000); };
    video.onwaiting = armStall;
    video.onstalled = armStall;
    video.onplaying = () => { if (retro.stallTimer) clearTimeout(retro.stallTimer); retro.stallTimer = null; };
    video.oncanplay = video.onplaying;
    if (!retro.paused) video.play().catch(() => skip(3000));
  }
  retroSchedule();
}

function retroGo(index) {
  if (!retro.open || !retro.slides.length) return;
  const next = Math.min(Math.max(index, 0), retro.slides.length - 1);
  if (next === retro.index && retro.slides[retro.index]?.type !== "loading") { retroSchedule(); return; }
  retro.index = next;
  retroRender();
}

function retroTogglePause() {
  if (!retro.open) return;
  retro.paused = !retro.paused;
  if (retro.paused) {
    retroClearTimers();
    if (retro.video) { retro.videoElapsed += Date.now() - retro.videoStarted; retro.video.pause(); }
  } else if (retro.video) {
    retro.videoStarted = Date.now();
    retro.video.play().catch(() => {});
  }
  const pauseBtn = $("[data-retro=pause]", retroEl);
  pauseBtn.textContent = retro.paused ? "Continuar" : "Pausar";
  pauseBtn.setAttribute("aria-pressed", String(retro.paused));
  retroSchedule();
}

function retroToggleSound() {
  if (!retro.video) return;
  retro.video.muted = !retro.video.muted;
  const soundBtn = $("[data-retro=sound]", retroEl);
  soundBtn.textContent = retro.video.muted ? "Ativar som" : "Silenciar";
  soundBtn.setAttribute("aria-pressed", String(!retro.video.muted));
}

async function retroOpen() {
  if (retro.open || retro.loading) return;
  const el = retroEnsure();
  retro.open = true;
  retro.loading = true;
  retro.paused = false;
  retro.slides = [{ type: "loading" }];
  retro.index = 0;
  el.hidden = false;
  document.body.classList.add("retro-open");
  retroRender();
  $(".retro-close", el).focus();
  try { await loadGallery(); } catch { /* mantém os itens já carregados, se houver */ }
  retro.loading = false;
  if (!retro.open) return;
  retro.slides = retroBuildSlides();
  retro.index = 0;
  retroRender();
}

function retroClose() {
  if (!retro.open) return;
  retro.open = false;
  retroClearTimers();
  retroStopVideo();
  if (retroEl) retroEl.hidden = true;
  document.body.classList.remove("retro-open");
  if (location.hash === "#retrospectiva") history.pushState(null, "", location.pathname + location.search);
}

window.addEventListener("hashchange", () => {
  if (location.hash === "#retrospectiva") retroOpen();
  else retroClose();
});
if (location.hash === "#retrospectiva") retroOpen();
