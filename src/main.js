import heic2any from "heic2any";
import "./style.css";

const $ = (s, root=document) => root.querySelector(s);
const app = $("#app");
const state = { items: [], filter: "all", query: "", selected: 0, admin: false, adminItems: [], screen: false, slide: 0, slideTimer: null };
const dateLabel = "13 de fevereiro de 2027 • às 17h";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt = n => `${n} ${n === 1 ? "registro" : "registros"}`;

function floral(side) {
  return `<svg class="botanical ${side}" viewBox="0 0 150 330" aria-hidden="true">
    <g fill="none" stroke="#8b9b82" stroke-width="1.5" opacity=".72">
      <path d="M18 320 C45 260 28 205 72 150 S104 65 128 12"/>
      <path d="M46 254 C12 236 8 211 15 194 C43 198 54 220 46 254Z"/>
      <path d="M60 208 C91 196 111 171 105 151 C77 158 60 180 60 208Z"/>
      <path d="M79 145 C48 135 39 111 49 94 C75 106 86 124 79 145Z"/>
      <path d="M96 91 C121 82 137 59 129 41 C105 50 94 69 96 91Z"/>
      <path d="M27 293 C-1 285 -9 264 2 249 C25 261 34 277 27 293Z"/>
    </g>
    <g fill="#fffdf8" stroke="#c9c9b9" stroke-width="1" opacity=".95">
      <circle cx="112" cy="31" r="8"/><circle cx="125" cy="27" r="7"/><circle cx="119" cy="15" r="8"/>
      <circle cx="108" cy="18" r="7"/><circle cx="119" cy="25" r="4" fill="#d8c9a4"/>
      <circle cx="35" cy="165" r="6"/><circle cx="45" cy="158" r="7"/><circle cx="42" cy="173" r="7"/><circle cx="34" cy="174" r="6"/><circle cx="40" cy="167" r="3" fill="#d8c9a4"/>
    </g></svg>`;
}

function shell() {
 app.innerHTML = `
 ${floral("left")} ${floral("right")}
 <header class="hero">
   <div class="verse-lockup"><span></span><p class="verse">“E, acima de tudo, revistam-se do amor, que é o elo perfeito.”</p><span></span></div>
   <p class="reference">Colossenses 3:14</p>
   <div class="floral-emblem" aria-hidden="true">
    <svg viewBox="0 0 360 126" role="img">
     <g fill="none" stroke="#81917c" stroke-width="1.5" stroke-linecap="round">
      <path d="M12 112 C58 91 71 54 105 18 M22 105 C46 103 58 88 64 70 M44 87 C24 72 18 57 24 45 M67 63 C90 67 104 57 111 42 M246 18 C281 55 299 90 348 112 M296 87 C321 76 332 60 329 45 M278 64 C255 68 243 56 238 42"/>
      <path d="M43 91 C26 82 20 69 25 58 C42 65 49 77 43 91Z M63 73 C82 74 95 65 99 51 C80 50 67 59 63 73Z M82 43 C65 34 60 22 67 12 C83 20 89 31 82 43Z M317 91 C334 82 340 69 335 58 C318 65 311 77 317 91Z M297 73 C278 74 265 65 261 51 C280 50 293 59 297 73Z M278 43 C295 34 300 22 293 12 C277 20 271 31 278 43Z"/>
     </g>
     <g fill="#fffefa" stroke="#d8d5c9" stroke-width="1">
      <ellipse cx="142" cy="65" rx="12" ry="21"/><ellipse cx="158" cy="53" rx="12" ry="21" transform="rotate(48 158 53)"/><ellipse cx="177" cy="52" rx="12" ry="21" transform="rotate(88 177 52)"/><ellipse cx="194" cy="63" rx="12" ry="21" transform="rotate(132 194 63)"/><ellipse cx="177" cy="79" rx="12" ry="21" transform="rotate(180 177 79)"/><ellipse cx="157" cy="80" rx="12" ry="21" transform="rotate(220 157 80)"/>
     </g>
     <circle cx="173" cy="66" r="8" fill="#d7c69d"/>
     <g fill="none" stroke="#c7a96d" stroke-width="4"><circle cx="169" cy="57" r="22"/><circle cx="194" cy="57" r="22"/></g>
     <g fill="#fffefa" stroke="#d8d5c9" stroke-width="1"><circle cx="125" cy="92" r="7"/><circle cx="135" cy="88" r="8"/><circle cx="132" cy="99" r="7"/><circle cx="129" cy="93" r="3" fill="#d7c69d"/></g>
    </svg>
   </div>
   <div class="names">Andriellen <i>&</i> Felipe</div>
   <div class="green-swish"></div>
   <p class="intro">Registre e compartilhe os momentos especiais deste dia</p>
   <div class="date"><span></span><b>às 17h&nbsp; | &nbsp;13&nbsp; | &nbsp;de fevereiro de 2027</b><span></span></div>
   <p class="eyebrow album-label">ÁLBUM DO CASAMENTO</p>
   <div class="hero-actions"><a class="button primary hero-cta" href="#enviar">ENVIAR MINHAS FOTOS</a><a class="button" href="#galeria">Ver galeria</a></div>
 </header>
 <main>
  <section class="steps">
   <p class="eyebrow">FAÇA PARTE DAS NOSSAS MEMÓRIAS</p>
   <div class="step-grid">
    <article><b>01</b><h3>Registre</h3><p>Fotografe os momentos especiais da celebração.</p></article>
    <article><b>02</b><h3>Compartilhe</h3><p>Envie suas fotos e vídeos sem precisar criar uma conta.</p></article>
    <article><b>03</b><h3>Reviva</h3><p>Veja as lembranças reunidas em um só lugar.</p></article>
   </div>
  </section>
  <section id="enviar" class="section upload-section">
    <p class="eyebrow">SUAS LEMBRANÇAS TAMBÉM FAZEM PARTE</p><h2>Compartilhe seus registros</h2>
    <p class="section-copy">Selecione até 10 fotos ou vídeos. Nome e recado são opcionais.</p>
    <form id="uploadForm">
      <div class="fields"><label>Seu nome <span>(opcional)</span><input name="name" maxlength="80" placeholder="Como podemos identificar você?"></label>
      <label>Um recadinho <span>(opcional)</span><textarea name="message" maxlength="500" rows="2" placeholder="Deixe uma mensagem para os noivos..."></textarea></label></div>
      <label class="drop" for="files"><span class="upload-icon">＋</span><strong>Escolher fotos e vídeos</strong><small>JPG, PNG, HEIC, MP4 ou MOV • até 10 arquivos • 20 MB cada</small><input id="files" type="file" accept="image/jpeg,image/png,image/heic,image/heif,video/mp4,video/quicktime,.heic,.heif,.mov" multiple></label>
      <div id="previews" class="previews"></div><p id="uploadError" class="error" role="alert"></p>
      <p class="privacy">Suas fotos aparecerão nesta galeria para os noivos e convidados verem.</p>
      <button class="button primary" id="sendButton" disabled>Enviar lembranças</button>
      <p id="uploadStatus" class="status" role="status"></p>
    </form>
  </section>
  <section id="galeria" class="section gallery-section">
    <p class="eyebrow">CADA OLHAR, UMA LEMBRANÇA</p><h2>Nossa galeria</h2>
    <div class="gallery-tools"><strong id="counter">0 registros</strong><input id="search" type="search" placeholder="Buscar por nome ou recado..." aria-label="Buscar por nome ou recado"><div class="filters"><button data-filter="all" class="filter active">Tudo</button><button data-filter="photo" class="filter">Fotos</button><button data-filter="video" class="filter">Vídeos</button></div></div>
    <div id="galleryGrid" class="gallery-grid"></div>
  </section>
 </main>
 <footer><p>Com carinho, <strong>Andriellen & Felipe</strong> • 13.02.2027</p><nav><a href="#telão" id="screenLink">Modo telão</a><span>·</span><a href="#admin" id="adminLink">Administração</a></nav></footer>
 <div id="lightbox" class="lightbox" hidden><button class="close" aria-label="Fechar">×</button><button class="prev" aria-label="Anterior">‹</button><div class="lightbox-content"></div><button class="next" aria-label="Próxima">›</button><div class="lightbox-caption"></div></div>
 <div id="screenView" class="screen-view" hidden><button class="screen-close">Sair do telão ×</button><div class="screen-media"></div><div class="screen-caption">Andriellen & Felipe <span>13.02.2027</span></div></div>
 <dialog id="adminDialog"><div id="adminContent"></div></dialog>`;
 bind();
 loadGallery();
 loadSettings();
}

function fileKind(f) { return f.type.startsWith("video/") || /\.(mp4|mov)$/i.test(f.name) ? "video" : "photo"; }
function previewUrl(item) { return item.url || ""; }

function bind() {
 const input=$("#files"), previews=$("#previews"), send=$("#sendButton"), err=$("#uploadError");
 let chosen=[];
 input.addEventListener("change", () => {
   chosen=[...input.files]; err.textContent="";
   if(chosen.length>10) { err.textContent="Escolha no máximo 10 arquivos por envio."; chosen=[]; }
   const tooBig=chosen.find(f=>f.size>20*1024*1024);
   if(tooBig) { err.textContent=`“${tooBig.name}” ultrapassa o limite de 20 MB.`; chosen=[]; }
   previews.innerHTML=chosen.map((f,i)=>`<div class="preview-chip"><span>${fileKind(f)==="video"?"▶":"▧"}</span><span>${esc(f.name)}</span><small>${(f.size/1048576).toFixed(1)} MB</small><button type="button" data-remove="${i}" aria-label="Remover">×</button></div>`).join("");
   send.disabled=!chosen.length;
 });
 previews.addEventListener("click",e=>{const b=e.target.closest("[data-remove]");if(!b)return;chosen.splice(+b.dataset.remove,1);const dt=new DataTransfer();chosen.forEach(f=>dt.items.add(f));input.files=dt.files;input.dispatchEvent(new Event("change"));});
 $("#uploadForm").addEventListener("submit",async e=>{
  e.preventDefault(); if(!chosen.length)return; send.disabled=true; send.textContent="Enviando…"; err.textContent=""; $("#uploadStatus").textContent="";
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
    sent++;$("#uploadStatus").textContent=`Enviando… ${sent} de ${chosen.length}`;
   }
   form.reset();chosen=[];previews.innerHTML="";$("#uploadStatus").textContent="Foto enviada! Obrigado por compartilhar este momento com a gente.";await loadGallery();
  }catch(ex){err.textContent=ex.message;}finally{send.disabled=!chosen.length;send.textContent="Enviar lembranças";}
 });
 $("#search").addEventListener("input",e=>{state.query=e.target.value.toLocaleLowerCase("pt-BR");renderGallery();});
 document.querySelectorAll(".filter").forEach(b=>b.addEventListener("click",()=>{state.filter=b.dataset.filter;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));renderGallery();}));
 $("#galleryGrid").addEventListener("click",e=>{const card=e.target.closest("[data-id]");if(card)openLightbox(+card.dataset.index);});
 $("#lightbox .close").onclick=()=>$("#lightbox").hidden=true;
 $("#lightbox .prev").onclick=()=>openLightbox((state.selected-1+state.items.length)%state.items.length);
 $("#lightbox .next").onclick=()=>openLightbox((state.selected+1)%state.items.length);
 $("#screenLink").onclick=e=>{e.preventDefault();startSlideshow();};
 $("#screenView .screen-close").onclick=stopSlideshow;
 $("#adminLink").onclick=e=>{e.preventDefault();openAdmin();};
}

async function loadSettings(){
 try{
  const r=await fetch("/api/settings"),d=await r.json();if(!r.ok||!d.settings)return;
  const s=d.settings;
  if(s.couple_names){$(".names").textContent=s.couple_names;document.querySelectorAll("footer strong").forEach(x=>x.textContent=s.couple_names);}
  if(s.welcome_title){const title=$(".hero .eyebrow");if(title)title.textContent=s.welcome_title.toLocaleUpperCase("pt-BR");}
  if(s.welcome_message){const intro=$(".intro");if(intro)intro.textContent=s.welcome_message;}
  if(s.privacy_message){const privacy=$(".privacy");if(privacy)privacy.textContent=s.privacy_message;}
 }catch{/* O site mantém os textos padrão se a API estiver indisponível. */}
}

async function loadGallery() {
 try {const r=await fetch("/api/gallery");const d=await r.json();state.items=d.items||[];}
 catch {state.items=[];}
 renderGallery();
}
function visibleItems() {
 return state.items.filter(x=>(state.filter==="all" || x.kind===state.filter) && (!state.query || `${x.name||""} ${x.message||""}`.toLocaleLowerCase("pt-BR").includes(state.query)));
}
function renderGallery() {
 const items=visibleItems(); $("#counter").textContent=fmt(state.items.length);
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
function startSlideshow() {
 if(!state.items.length){alert("Ainda não há registros visíveis para o telão.");return;}
 state.screen=true;state.slide=0;$("#screenView").hidden=false;showSlide();
 state.slideTimer=setInterval(()=>{state.slide=(state.slide+1)%state.items.length;showSlide();},6500);
}
function showSlide(){const item=state.items[state.slide%state.items.length];$("#screenView .screen-media").innerHTML=mediaMarkup(item);$("#screenView .screen-caption").innerHTML=`Andriellen & Felipe <span>13.02.2027</span><small>${esc(item.name||"")}</small>`;}
function stopSlideshow(){clearInterval(state.slideTimer);state.screen=false;$("#screenView").hidden=true;$("#screenView .screen-media").innerHTML="";}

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
 box.innerHTML=`<div class="admin-head"><div><p class="eyebrow">PAINEL DO CASAL</p><h2>Gerenciar lembranças</h2></div><button class="text-button" id="logout">Sair</button></div><p class="admin-note">Itens ocultos não aparecem para convidados nem no telão.</p><div class="admin-list">${state.adminItems.map(x=>`<article class="admin-item" data-admin-id="${esc(x.id)}"><div class="admin-thumb">${x.kind==="video"?"▶":"▧"}</div><div class="admin-fields"><input class="edit-name" maxlength="80" value="${esc(x.name||"")}" placeholder="Nome"><textarea class="edit-message" maxlength="500" placeholder="Recado">${esc(x.message||"")}</textarea><small>${esc(x.filename)} · ${x.hidden?"Oculta":"Visível"}</small><div class="admin-actions"><button data-action="save">Salvar</button><button data-action="toggle">${x.hidden?"Mostrar":"Ocultar"}</button><a href="/api/admin/download/${encodeURIComponent(x.id)}">Baixar</a><button class="danger" data-action="delete">Excluir</button></div></div></article>`).join("")||"<p>Nenhum envio recebido ainda.</p>"}</div><div class="admin-bottom"><button class="button" id="downloadAll">Baixar todas as mídias (.zip)</button><button class="text-button" id="editSettings">Textos do site</button><button class="text-button" id="changePass">Trocar senha</button></div><p class="error" id="adminError"></p><button class="text-button" id="closeAdmin">Fechar painel</button>`;
 $("#logout").onclick=async()=>{await fetch("/api/admin/logout",{method:"POST"});renderLogin(box);};
 $("#closeAdmin").onclick=()=>$("#adminDialog").close();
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