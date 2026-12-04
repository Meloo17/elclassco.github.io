(() => {
  "use strict";
  const $ = (s, root = document) => root.querySelector(s);
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const style = document.createElement("style");
  style.textContent = ".ecx-shell{display:grid;gap:18px}.ecx-grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:14px}.ecx-card{grid-column:span 4;min-width:0;padding:18px;border:1px solid rgba(192,132,252,.2);border-radius:16px;background:linear-gradient(145deg,rgba(29,18,45,.96),rgba(13,9,22,.96));box-shadow:0 10px 28px #0002}.ecx-card.wide{grid-column:span 8}.ecx-card.full{grid-column:1/-1}.ecx-card h3{margin:0 0 7px;font-size:16px}.ecx-muted{color:#b8accb;font-size:11px;line-height:1.7}.ecx-row{display:flex;gap:9px;align-items:center;flex-wrap:wrap}.ecx-between{justify-content:space-between}.ecx-btn{border:1px solid #c084fc55;border-radius:10px;padding:10px 13px;background:#8b35cb22;color:#f5eaff;font:700 11px Inter,Arial;cursor:pointer}.ecx-btn.primary{background:linear-gradient(110deg,#9333ea,#c026d3);border:0}.ecx-btn:disabled{opacity:.5;cursor:not-allowed}.ecx-input,.ecx-select{width:100%;min-width:0;padding:11px 12px;border:1px solid rgba(192,132,252,.22);border-radius:10px;background:#0c0814;color:#fff;font:12px Inter,Arial;outline:none}.ecx-input:focus,.ecx-select:focus{border-color:#c084fc}.ecx-field{display:grid;gap:6px;flex:1;min-width:130px;color:#d8b4fe;font-size:10px;font-weight:800}.ecx-profile{display:flex;align-items:center;gap:12px;margin:10px 0 14px}.ecx-avatar{width:52px;height:52px;border-radius:15px;object-fit:cover;border:1px solid #c084fc66;background:#241337;display:grid;place-items:center;font-weight:900;font-size:19px;color:#e9d5ff}.ecx-stat{padding:10px 12px;border:1px solid #ffffff12;border-radius:11px;background:#ffffff06;min-width:88px}.ecx-stat b{display:block;font-size:18px}.ecx-stat small{font-size:9px;color:#b8accb}.ecx-progress{height:8px;border-radius:99px;background:#ffffff12;overflow:hidden;margin:12px 0 6px}.ecx-progress span{display:block;height:100%;background:linear-gradient(90deg,#9333ea,#e879f9);border-radius:99px}.ecx-list{display:grid;gap:8px;margin-top:12px}.ecx-item{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px;border:1px solid #ffffff12;border-radius:10px;background:#ffffff05}.ecx-item strong{font-size:11px}.ecx-item small{display:block;color:#b8accb;font-size:9px;margin-top:3px}.ecx-badge{display:inline-flex;padding:6px 9px;border-radius:99px;background:#a855f722;border:1px solid #c084fc44;color:#e9d5ff;font-size:9px;font-weight:800}.ecx-news{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:12px}.ecx-news article{padding:13px;border-radius:12px;border:1px solid #ffffff12;background:#ffffff05}.ecx-news h4{margin:0 0 7px;font-size:12px}.ecx-news p{margin:0;color:#b8accb;font-size:10px;line-height:1.65;white-space:pre-wrap}.ecx-game{display:flex;gap:12px;align-items:center;padding:11px;border-radius:12px;background:#ffffff06;border:1px solid #ffffff12;margin-top:12px}.ecx-game img{width:82px;height:54px;object-fit:cover;border-radius:8px;background:#100b1b}.ecx-game strong{font-size:12px}.ecx-rank{font-size:12px;color:#d8b4fe;font-weight:900;min-width:24px}.ecx-status{min-height:16px;margin-top:8px;color:#c4b5fd;font-size:10px}@media(max-width:800px){.ecx-card,.ecx-card.wide{grid-column:span 6}.ecx-news{grid-template-columns:1fr 1fr}}@media(max-width:560px){.ecx-card,.ecx-card.wide,.ecx-card.full{grid-column:1/-1}.ecx-news{grid-template-columns:1fr}.ecx-game img{width:70px}}";
  document.head.appendChild(style);

  const section = document.createElement("section");
  section.id = "ecx-universe";
  section.className = "section wrap";
  section.innerHTML = '<div class="kicker">THE EL CLASSCO UNIVERSE</div><h2>Oyuncu evreni</h2><p class="subtitle">Profilini oluştur, XP kazan, oyun koleksiyonunu yönet ve topluluğun parçası ol.</p><div class="ecx-shell"><div class="ecx-grid"><article class="ecx-card wide"><div class="ecx-row ecx-between"><div><h3>🎮 Oyuncu kartın</h3><p class="ecx-muted">Hesabınla giriş yaparak oyuncu profilini oluştur.</p></div><span class="ecx-badge" id="ecx-level">SEVİYE 1</span></div><div class="ecx-profile"><div class="ecx-avatar" id="ecx-avatar">EC</div><div><strong id="ecx-player-name">Misafir oyuncu</strong><div class="ecx-muted" id="ecx-player-sub">Giriş yapınca profilin burada görünecek.</div></div></div><div class="ecx-row"><div class="ecx-stat"><b id="ecx-xp">0</b><small>TOPLAM XP</small></div><div class="ecx-stat"><b id="ecx-games-count">0</b><small>KOLEKSİYON</small></div><div class="ecx-stat"><b id="ecx-checkins">0</b><small>GÜNLÜK GİRİŞ</small></div></div><div class="ecx-progress"><span id="ecx-xp-progress" style="width:0%"></span></div><div class="ecx-muted" id="ecx-next-level">Bir sonraki seviyeye ilerle.</div><div class="ecx-status" id="ecx-profile-status" role="status"></div></article><article class="ecx-card"><h3>✦ Profilini düzenle</h3><p class="ecx-muted">Herkese açık görünen oyuncu adını ve avatar bağlantını ayarla.</p><label class="ecx-field">OYUNCU ADI<input class="ecx-input" id="ecx-nickname" maxlength="24" placeholder="Örn. ShadowPlayer"></label><label class="ecx-field" style="margin-top:9px">AVATAR GÖRSEL URL\'Sİ<input class="ecx-input" id="ecx-avatar-url" type="url" maxlength="500" placeholder="https://..."></label><button class="ecx-btn primary" id="ecx-save-profile" style="margin-top:10px">Profili kaydet</button><button class="ecx-btn" id="ecx-daily-xp" style="margin:10px 0 0">Günlük giriş yap · +10 XP</button><div class="ecx-status" id="ecx-edit-status" role="status"></div></article><article class="ecx-card"><h3>🏅 Başarımlar</h3><p class="ecx-muted">EL CLASSCO yolculuğundaki kilometre taşların.</p><div class="ecx-list" id="ecx-achievements"><div class="ecx-muted">Profil yüklenince başarımların görünür.</div></div></article><article class="ecx-card wide"><div class="ecx-row ecx-between"><div><h3>📰 EL CLASSCO News</h3><p class="ecx-muted">Oyun dünyasından ve platformdan haberler.</p></div><span class="ecx-badge">GÜNCEL</span></div><div class="ecx-news" id="ecx-news"><div class="ecx-muted">Haberler yükleniyor…</div></div></article><article class="ecx-card"><h3>🎲 Ne oynasam?</h3><p class="ecx-muted">Tek dokunuşla kütüphaneden rastgele bir oyun keşfet.</p><div class="ecx-game" id="ecx-random-result"><div><strong>Şansını dene!</strong><div class="ecx-muted">Rastgele oyun burada belirecek.</div></div></div><button class="ecx-btn primary" id="ecx-random-btn" style="margin-top:10px">Bana oyun bul ↗</button></article><article class="ecx-card"><h3>🏆 Oyuncu sıralaması</h3><p class="ecx-muted">Günlük girişlerden kazanılan XP\'ye göre.</p><div class="ecx-list" id="ecx-leaderboard"><div class="ecx-muted">Sıralama yükleniyor…</div></div></article><article class="ecx-card wide"><div class="ecx-row ecx-between"><div><h3>🗂️ Oyun kütüphanem</h3><p class="ecx-muted">Oyunlarını istek listene, oynanıyor veya tamamlandı durumuna al.</p></div><span class="ecx-badge" id="ecx-library-total">0 OYUN</span></div><div class="ecx-row" style="margin-top:10px"><label class="ecx-field">OYUN<input class="ecx-input" id="ecx-library-game" list="ecx-game-options" placeholder="Oyun adı yaz veya seç"></label><datalist id="ecx-game-options"></datalist><label class="ecx-field" style="max-width:170px">DURUM<select class="ecx-select" id="ecx-library-status"><option value="wishlist">İstek listesi</option><option value="playing">Oynuyorum</option><option value="completed">Tamamlandı</option></select></label><button class="ecx-btn primary" id="ecx-library-add">Ekle</button></div><div class="ecx-list" id="ecx-library"><div class="ecx-muted">Kütüphaneni görmek için giriş yap.</div></div><div class="ecx-status" id="ecx-library-status-text" role="status"></div></article><article class="ecx-card full"><div class="ecx-row ecx-between"><div><h3>💜 Topluluk merkezi</h3><p class="ecx-muted">Oyuncularla buluş, fikir paylaş ve birlikte oyun keşfet.</p></div><span class="ecx-badge">COMMUNITY</span></div><div class="ecx-row" style="margin-top:12px"><a class="ecx-btn primary" href="#chat-toggle">Canlı sohbete katıl ↗</a><a class="ecx-btn" href="https://discord.gg/rJBhRxVuY" target="_blank" rel="noopener noreferrer">Discord topluluğu ↗</a><a class="ecx-btn" href="#trendingSection">Trend oyunları keşfet ↗</a></div></article></div></div>';
  const nav = document.querySelector(".links");
  if (nav && !nav.querySelector('a[href="#ecx-universe"]')) { const link = document.createElement("a"); link.href = "#ecx-universe"; link.textContent = "OYUNCU EVRENİ"; const discord = nav.querySelector(".discord"); nav.insertBefore(link, discord || null); }
  const about = $("#about");
  if (about) about.parentNode.insertBefore(section, about); else document.querySelector("main")?.appendChild(section);

  const status = (id, message, error = false) => { const el=$("#"+id); if(el){el.textContent=message;el.style.color=error?"#fda4af":"#c4b5fd";} };
  const ready = () => window.supabase && window.ELCLASSCO_SUPABASE_URL && window.ELCLASSCO_SUPABASE_ANON_KEY;
  const client = ready() ? window.supabase.createClient(window.ELCLASSCO_SUPABASE_URL,window.ELCLASSCO_SUPABASE_ANON_KEY) : null;
  let user=null, profile=null, library=[];
  const levelFor = xp => Math.max(1,Math.floor(Math.max(0,xp)/100)+1);
  function renderAchievements(xp,checkins,count){
    const rows=[["🌟","İlk adım","Oyuncu hesabını oluştur",!!user],["📅","Düzenli oyuncu","İlk günlük girişini yap",checkins>=1],["🔥","Sadık oyuncu","7 farklı günde giriş yap",checkins>=7],["🎒","Koleksiyoncu","5 oyunu kütüphanene ekle",count>=5],["💎","Oyun arşivcisi","10 oyunu kütüphanene ekle",count>=10],["⚡","Seviye atlayan","100 XP kazan",xp>=100]];
    $("#ecx-achievements").innerHTML=rows.map(r=>'<div class="ecx-item"><div><strong>'+r[0]+' '+esc(r[1])+'</strong><small>'+esc(r[2])+'</small></div><span class="ecx-badge">'+(r[3]?"KAZANILDI":"KİLİTLİ")+'</span></div>').join("");
  }
  function paintProfile(){
    const name=profile?.display_name||"Oyuncu",xp=Number(profile?.total_xp||0),checkins=Number(profile?.checkin_count||0),level=levelFor(xp),progress=xp%100;
    $("#ecx-player-name").textContent=user?name:"Misafir oyunc";
    $("#ecx-player-sub").textContent=user?"EL CLASSCO oyuncu hesabı":"Giriş yapınca profilin burada görünecek.";
    $("#ecx-avatar").innerHTML=profile?.avatar_url?'<img class="ecx-avatar" style="width:52px;height:52px" src="'+esc(profile.avatar_url)+'" alt="Oyuncu avatarı" referrerpolicy="no-referrer">':esc(name.slice(0,2).toUpperCase());
    $("#ecx-xp").textContent=xp;$("#ecx-games-count").textContent=library.length;$("#ecx-checkins").textContent=checkins;
    $("#ecx-level").textContent="SEVİYE "+level;$("#ecx-xp-progress").style.width=progress+"%";$("#ecx-next-level").textContent=(100-progress)+" XP sonra seviye "+(level+1)+".";
    $("#ecx-library-total").textContent=library.length+" OYUN";$("#ecx-nickname").value=user?(profile?.display_name||""):"";$("#ecx-avatar-url").value=profile?.avatar_url||"";
    renderAchievements(xp,checkins,library.length);
  }
  function renderLibrary(){
    const box=$("#ecx-library");if(!user){box.innerHTML='<div class="ecx-muted">Kişisel kütüphanen için giriş yap.</div>';return;}
    if(!library.length){box.innerHTML='<div class="ecx-muted">Henüz oyun eklemedin. İlk oyununu ekleyebilirsin.</div>';return;}
    const labels={wishlist:"İstek listesi",playing:"Oynuyorum",completed:"Tamamlandı"};
    box.innerHTML=library.map(item=>'<div class="ecx-item"><div><strong>'+esc(item.game_name)+'</strong><small>'+(labels[item.status]||"Kütüphanede")+'</small></div><div class="ecx-row"><select class="ecx-select" data-library-id="'+esc(item.id)+'" aria-label="'+esc(item.game_name)+' durumunu değiştir" style="width:auto;max-width:135px;padding:7px"><option value="wishlist" '+(item.status==="wishlist"?"selected":"")+'>İstek listesi</option><option value="playing" '+(item.status==="playing"?"selected":"")+'>Oynuyorum</option><option value="completed" '+(item.status==="completed"?"selected":"")+'>Tamamlandı</option></select><button class="ecx-btn" data-remove-library="'+esc(item.id)+'">Sil</button></div></div>').join("");
  }
  async function loadProfile(){
    if(!client||!user){profile=null;library=[];paintProfile();renderLibrary();return;}
    const [p,l]=await Promise.all([client.from("player_leaderboard").select("user_id,display_name,avatar_url,total_xp,checkin_count").eq("user_id",user.id).maybeSingle(),client.from("player_library").select("id,game_id,game_name,status,updated_at").eq("user_id",user.id).order("updated_at",{ascending:false}).limit(100)]);
    if(p.error)throw p.error;if(l.error)throw l.error;profile=p.data;library=l.data||[];paintProfile();renderLibrary();
  }
  async function loadNews(){
    if(!client){$("#ecx-news").innerHTML='<div class="ecx-muted">Haberleri etkinleştirmek için Supabase yapılandırması gerekli.</div>';return;}
    const {data,error}=await client.from("game_news").select("id,title,body,category,created_at,link_url").eq("is_published",true).order("created_at",{ascending:false}).limit(6);
    if(error){$("#ecx-news").innerHTML='<div class="ecx-muted">Haber tablosu henüz kurulmamış. SQL kurulum dosyasını çalıştır.</div>';return;}
    $("#ecx-news").innerHTML=data?.length?data.map(n=>'<article><span class="ecx-badge">'+esc(n.category||"DUYURU")+'</span><h4>'+esc(n.title)+'</h4><p>'+esc(n.body)+'</p>'+(n.link_url?'<p style="margin-top:8px"><a href="'+esc(n.link_url)+'" target="_blank" rel="noopener noreferrer">Devamını oku ↗</a></p>':"")+'<p style="margin-top:8px;font-size:9px">'+new Date(n.created_at).toLocaleDateString("tr-TR")+'</p></article>').join(""):'<div class="ecx-muted">Henüz haber yok. İlk duyuru yakında burada!</div>';
  }
  async function loadLeaderboard(){
    if(!client){$("#ecx-leaderboard").innerHTML='<div class="ecx-muted">Supabase bağlantısı gerekli.</div>';return;}
    const {data,error}=await client.from("player_leaderboard").select("display_name,total_xp,checkin_count").order("total_xp",{ascending:false}).limit(8);
    $("#ecx-leaderboard").innerHTML=error?'<div class="ecx-muted">Liderlik tablosu için SQL kurulumunu tamamla.</div>':(data?.length?data.map((p,i)=>'<div class="ecx-item"><div class="ecx-row"><span class="ecx-rank">#'+(i+1)+'</span><strong>'+esc(p.display_name)+'</strong></div><span class="ecx-badge">'+Number(p.total_xp)+' XP</span></div>').join(""):'<div class="ecx-muted">İlk sıraya yerleşmek için günlük giriş yap!</div>');
  }
  async function loadGames(){
    let games=[];
    if(client){const {data}=await client.from("games").select("id,name,category,cover_url,is_cheat").eq("is_cheat",false).order("name").limit(500);if(data)games=data;}
    if(!games.length)games=[...document.querySelectorAll("#grid .game")].map((card,i)=>({id:String(i),name:card.querySelector(".game-title")?.textContent||"Oyun",category:card.querySelector(".game-category")?.textContent||"Oyun",cover_url:card.querySelector(".cover img")?.src||""}));
    $("#ecx-game-options").innerHTML=games.map(g=>'<option value="'+esc(g.name)+'"></option>').join("");
    $("#ecx-random-btn").addEventListener("click",()=>{
      if(!games.length){status("ecx-profile-status","Oyun listesi yüklenemedi.",true);return;}
      const game=games[Math.floor(Math.random()*games.length)],img=game.cover_url?'<img src="'+esc(game.cover_url)+'" alt="" loading="lazy">':"";
      $("#ecx-random-result").innerHTML=img+'<div><strong>'+esc(game.name)+'</strong><div class="ecx-muted">'+esc(game.category||"Oyun")+'</div></div>';
      $("#ecx-library-game").value=game.name;
    });
    $("#ecx-library-add").dataset.games=JSON.stringify(games.map(g=>({id:String(g.id),name:g.name})));
  }
  async function refreshAll(){
    if(!client){status("ecx-profile-status","Supabase yapılandırması bulunamadı. Profil, XP ve kütüphane için admin-config.js ayarlarını kontrol et.",true);paintProfile();renderLibrary();return;}
    try{const {data,error}=await client.auth.getUser();if(error)throw error;user=data.user;await loadProfile();status("ecx-profile-status",user?"Profilin hazır. Günlük girişle XP kazanabilirsin.":"Profilini kullanmak için üst menüden giriş yap.");}
    catch(e){status("ecx-profile-status","Profil yüklenemedi: "+e.message,true);}
    loadLeaderboard();
  }
  $("#ecx-save-profile").addEventListener("click",async()=>{
    if(!user){$("#authAccountBtn")?.click();status("ecx-edit-status","Önce hesabına giriş yap.",true);return;}
    const display_name=$("#ecx-nickname").value.trim(),avatar_url=$("#ecx-avatar-url").value.trim();
    if(display_name.length<2||display_name.length>24){status("ecx-edit-status","Oyuncu adı 2-24 karakter olmalı.",true);return;}
    if(avatar_url&&!/^https:\/\/\S+$/i.test(avatar_url)){status("ecx-edit-status","Avatar bağlantısı https:// ile başlamalı.",true);return;}
    const {error}=await client.from("player_profiles").upsert({user_id:user.id,display_name,avatar_url:avatar_url||null,updated_at:new Date().toISOString()},{onConflict:"user_id"});
    if(error){status("ecx-edit-status",error.message,true);return;}await loadProfile();status("ecx-edit-status","Profil kaydedildi.");
  });
  $("#ecx-daily-xp").addEventListener("click",async()=>{
    if(!user){$("#authAccountBtn")?.click();status("ecx-edit-status","Günlük XP için giriş yap.",true);return;}
    const {data,error}=await client.rpc("claim_daily_xp");
    if(error){status("ecx-edit-status","Günlük XP alınamadı. SQL kurulumunu kontrol et.",true);return;}
    await loadProfile();await loadLeaderboard();status("ecx-edit-status",data===true?"Günlük giriş tamamlandı: +10 XP!":"Bugünkü giriş XP'sini zaten aldın.");
  });
  $("#ecx-library-add").addEventListener("click",async()=>{
    if(!user){$("#authAccountBtn")?.click();status("ecx-library-status-text","Kütüphanen için giriş yap.",true);return;}
    const name=$("#ecx-library-game").value.trim(),game=JSON.parse($("#ecx-library-add").dataset.games||"[]").find(g=>g.name.toLocaleLowerCase("tr-TR")===name.toLocaleLowerCase("tr-TR"));
    if(!game){status("ecx-library-status-text","Listeden geçerli bir oyun seç.",true);return;}
    const {error}=await client.from("player_library").upsert({user_id:user.id,game_id:game.id,game_name:game.name,status:$("#ecx-library-status").value,updated_at:new Date().toISOString()},{onConflict:"user_id,game_id"});
    if(error){status("ecx-library-status-text",error.message,true);return;}$("#ecx-library-game").value="";await loadProfile();status("ecx-library-status-text","Oyun kütüphanene eklendi.");
  });
  $("#ecx-library").addEventListener("change",async e=>{const id=e.target.dataset.libraryId;if(!id)return;const {error}=await client.from("player_library").update({status:e.target.value,updated_at:new Date().toISOString()}).eq("id",id);if(error){status("ecx-library-status-text",error.message,true);return;}await loadProfile();});
  $("#ecx-library").addEventListener("click",async e=>{const id=e.target.dataset.removeLibrary;if(!id)return;const {error}=await client.from("player_library").delete().eq("id",id);if(error){status("ecx-library-status-text",error.message,true);return;}await loadProfile();});
  if(client)client.auth.onAuthStateChange(()=>{Promise.resolve().then(refreshAll);});
  loadNews();loadGames();refreshAll();
})();

/* EL CLASSCO 2.0 — Storefront + personal library */
(() => {
  "use strict";
  const $ = (s, root=document) => root.querySelector(s);
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const gamesRoot = $("#games");
  if (!gamesRoot || $("#ecx-store")) return;

  const section = document.createElement("section");
  section.id = "ecx-store";
  section.className = "section wrap";
  section.innerHTML = `
    <div class="kicker">EL CLASSCO STORE</div>
    <h2>Oyun mağazası</h2>
    <p class="subtitle">Kataloğu keşfet, oyunlarını tek tıkla kişisel kütüphanene ekle. Kütüphanenden oyunun detaylarına ve mevcut indirme sayfasına ulaş.</p>
    <div class="ecx-store-tools"><input id="ecx-store-search" type="search" placeholder="Mağazada oyun ara..." aria-label="Mağazada oyun ara"><span id="ecx-store-count" class="ecx-badge">YÜKLENİYOR</span></div>
    <div id="ecx-store-grid" class="ecx-store-grid"><div class="ecx-muted">Oyun kataloğu yükleniyor…</div></div>
    <div class="ecx-library-head"><div><div class="kicker">YOUR COLLECTION</div><h2 style="margin-top:7px">Kütüphanem</h2><p class="subtitle">Mağazadan eklediğin oyunlar burada saklanır.</p></div><span id="ecx-store-library-count" class="ecx-badge">0 OYUN</span></div>
    <div id="ecx-store-library" class="ecx-store-library"><div class="ecx-muted">Kütüphanen yükleniyor…</div></div>
    <p id="ecx-store-status" class="ecx-status" role="status" aria-live="polite"></p>
  `;
  const css = document.createElement("style");
  css.textContent = `
    #ecx-store{scroll-margin-top:90px}
    .ecx-store-tools{display:flex;gap:12px;align-items:center;margin:20px 0}
    #ecx-store-search{flex:1;min-width:0;padding:13px 15px;border:1px solid rgba(192,132,252,.25);border-radius:11px;background:#100b1b;color:#fff;font:12px Inter,Arial;outline:none}
    #ecx-store-search:focus{border-color:#a855f7}
    .ecx-store-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:15px}
    .ecx-store-card{overflow:hidden;border:1px solid rgba(192,132,252,.2);border-radius:14px;background:linear-gradient(155deg,#211532,#100b19);min-width:0}
    .ecx-store-cover{width:100%;aspect-ratio:460/215;object-fit:cover;display:block;background:radial-gradient(circle at 70% 20%,#7134a3,#100b19)}
    .ecx-store-cover-fallback{aspect-ratio:460/215;display:grid;place-items:center;font-size:24px;font-weight:900;color:#e9d5ff;background:radial-gradient(circle at 70% 20%,#7134a3,#100b19)}
    .ecx-store-info{padding:12px}
    .ecx-store-info strong{display:block;font-size:12px;min-height:34px;line-height:1.45}
    .ecx-store-info small{display:block;color:#b8accb;font-size:10px;margin:5px 0 11px}
    .ecx-store-actions{display:flex;gap:7px}
    .ecx-store-actions button{flex:1;min-width:0}
    .ecx-store-library{display:grid;gap:9px;margin-top:15px}
    .ecx-store-library-item{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:11px;border:1px solid rgba(192,132,252,.18);border-radius:12px;background:#ffffff06}
    .ecx-store-library-item strong{font-size:11px}
    .ecx-store-library-item small{display:block;color:#b8accb;font-size:9px;margin-top:4px}
    .ecx-store-library-actions{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
    .ecx-store-library-actions select{width:auto;max-width:130px}
    .ecx-library-head{display:flex;justify-content:space-between;align-items:end;gap:12px;margin-top:50px}
    @media(max-width:900px){.ecx-store-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
    @media(max-width:620px){.ecx-store-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.ecx-store-info{padding:9px}.ecx-store-info strong{font-size:10px}.ecx-store-actions{flex-direction:column}.ecx-store-library-item{align-items:flex-start;flex-direction:column}.ecx-library-head{align-items:flex-start}}
  `;
  document.head.appendChild(css);
  gamesRoot.parentNode.insertBefore(section, gamesRoot);
  const nav = $(".links");
  if (nav) {
    const discord = nav.querySelector(".discord");
    [["#ecx-store","MAĞAZA"],["#ecx-store-library","KÜTÜPHANEM"]].forEach(([href,label]) => {
      if (!nav.querySelector('a[href="'+href+'"]')) {
        const a=document.createElement("a");a.href=href;a.textContent=label;nav.insertBefore(a,discord||null);
      }
    });
  }

  const ready = () => window.supabase && window.ELCLASSCO_SUPABASE_URL && window.ELCLASSCO_SUPABASE_ANON_KEY;
  const client = ready() ? window.supabase.createClient(window.ELCLASSCO_SUPABASE_URL,window.ELCLASSCO_SUPABASE_ANON_KEY) : null;
  let catalog=[], user=null, library=[];
  const status = (message,error=false) => {const el=$("#ecx-store-status");if(el){el.textContent=message;el.style.color=error?"#fda4af":"#c4b5fd";}};
  const fallbackCatalog = () => [...document.querySelectorAll("#grid .game")].map((card,index)=>({
    id:card.querySelector(".game-title")?.textContent.trim() || String(index),
    name:card.querySelector(".game-title")?.textContent.trim() || "Oyun",
    category:card.querySelector(".game-category")?.textContent.trim() || "PC Oyunu",
    cover_url:card.querySelector(".cover img")?.getAttribute("src") || ""
  })).filter(g=>g.name);

  function renderStore(){
    const query=$("#ecx-store-search").value.trim().toLocaleLowerCase("tr-TR");
    const visible=catalog.filter(g=>(g.name+" "+(g.category||"")).toLocaleLowerCase("tr-TR").includes(query));
    $("#ecx-store-count").textContent=visible.length+" OYUN";
    const grid=$("#ecx-store-grid");grid.replaceChildren();
    if(!visible.length){grid.innerHTML='<div class="ecx-muted">Aramana uygun oyun bulunamadı.</div>';return;}
    visible.forEach(game=>{
      const card=document.createElement("article");card.className="ecx-store-card";
      const cover=String(game.cover_url||"");
      if(/^https:\/\//i.test(cover)){const img=document.createElement("img");img.className="ecx-store-cover";img.loading="lazy";img.alt=game.name+" kapak görseli";img.src=cover;card.appendChild(img);}
      else{const fallback=document.createElement("div");fallback.className="ecx-store-cover-fallback";fallback.textContent=game.name.split(/\s+/).slice(0,2).map(x=>x[0]||"").join("").toUpperCase();card.appendChild(fallback);}
      const info=document.createElement("div");info.className="ecx-store-info";
      const title=document.createElement("strong");title.textContent=game.name;
      const category=document.createElement("small");category.textContent=game.category||"PC Oyunu";
      const actions=document.createElement("div");actions.className="ecx-store-actions";
      const add=document.createElement("button");add.className="ecx-btn primary";add.textContent=library.some(x=>String(x.game_id)===String(game.id))?"Kütüphanede ✓":"＋ Kütüphaneye ekle";add.disabled=library.some(x=>String(x.game_id)===String(game.id));add.addEventListener("click",()=>addGame(game));
      const details=document.createElement("button");details.className="ecx-btn";details.textContent="Detaylar";details.addEventListener("click",()=>openGame(game.name));
      actions.append(add,details);info.append(title,category,actions);card.appendChild(info);grid.appendChild(card);
    });
  }
  function openGame(name){
    const card=[...document.querySelectorAll("#grid .game")].find(el=>el.querySelector(".game-title")?.textContent.trim().toLocaleLowerCase("tr-TR")===String(name).trim().toLocaleLowerCase("tr-TR"));
    if(card){card.click();return;}
    status("Bu oyun kataloğun detay ekranında bulunamadı. Ana oyun kataloğunu kontrol et.",true);
  }
  async function loadLibrary(){
    if(!client||!user){library=[];renderStore();$("#ecx-store-library-count").textContent="0 OYUN";$("#ecx-store-library").innerHTML='<div class="ecx-muted">Kişisel kütüphaneni kullanmak için hesabına giriş yap.</div>';return;}
    const {data,error}=await client.from("player_library").select("id,game_id,game_name,status,updated_at").eq("user_id",user.id).order("updated_at",{ascending:false}).limit(300);
    if(error){status("Kütüphane yüklenemedi: "+error.message,true);return;}
    library=data||[];renderStore();renderLibrary();
  }
  function renderLibrary(){
    const box=$("#ecx-store-library");$("#ecx-store-library-count").textContent=library.length+" OYUN";box.replaceChildren();
    if(!library.length){box.innerHTML='<div class="ecx-muted">Kütüphanen henüz boş. Mağazadan ilk oyununu ekle!</div>';return;}
    const labels={wishlist:"İstek listesi",playing:"Oynuyorum",completed:"Tamamlandı"};
    library.forEach(item=>{
      const row=document.createElement("article");row.className="ecx-store-library-item";
      const details=document.createElement("div");const name=document.createElement("strong");name.textContent=item.game_name;const meta=document.createElement("small");meta.textContent=labels[item.status]||"Kütüphanede";details.append(name,meta);
      const actions=document.createElement("div");actions.className="ecx-store-library-actions";
      const open=document.createElement("button");open.className="ecx-btn primary";open.textContent="Oyunu aç / indir";open.addEventListener("click",()=>openGame(item.game_name));
      const select=document.createElement("select");select.className="ecx-select";select.setAttribute("aria-label",item.game_name+" durumu");select.innerHTML='<option value="wishlist">İstek listesi</option><option value="playing">Oynuyorum</option><option value="completed">Tamamlandı</option>';select.value=item.status;select.addEventListener("change",async()=>{const {error}=await client.from("player_library").update({status:select.value,updated_at:new Date().toISOString()}).eq("id",item.id);if(error){status("Durum güncellenemedi: "+error.message,true);return;}item.status=select.value;renderLibrary();});
      const remove=document.createElement("button");remove.className="ecx-btn";remove.textContent="Kaldır";remove.addEventListener("click",async()=>{const {error}=await client.from("player_library").delete().eq("id",item.id);if(error){status("Oyun kaldırılamadı: "+error.message,true);return;}library=library.filter(x=>x.id!==item.id);renderLibrary();renderStore();status("Oyun kütüphanenden kaldırıldı.");});
      actions.append(open,select,remove);row.append(details,actions);box.appendChild(row);
    });
  }
  async function addGame(game){
    if(!client){status("Kütüphane için Supabase bağlantısı gerekli.",true);return;}
    const {data,error}=await client.auth.getUser();user=data?.user||null;
    if(error||!user){$("#authAccountBtn")?.click();status("Oyunu eklemek için ücretsiz hesabına giriş yap.",true);return;}
    const {error:saveError}=await client.from("player_library").upsert({user_id:user.id,game_id:String(game.id),game_name:game.name,status:"wishlist",updated_at:new Date().toISOString()},{onConflict:"user_id,game_id"});
    if(saveError){status("Oyun eklenemedi: "+saveError.message,true);return;}
    await loadLibrary();status(game.name+" kütüphanene eklendi.");
  }
  async function loadCatalog(){
    if(client){
      const {data,error}=await client.from("games").select("id,name,category,cover_url,is_cheat").eq("is_cheat",false).order("name").limit(500);
      if(!error&&data?.length)catalog=data;
    }
    if(!catalog.length)catalog=fallbackCatalog();
    renderStore();
    if(!catalog.length)status("Oyun kataloğu yüklenemedi. Mevcut oyun listesi korunuyor.",true);
  }
  $("#ecx-store-search").addEventListener("input",renderStore);
  if(client){
    client.auth.getUser().then(({data})=>{user=data?.user||null;loadLibrary();});
    client.auth.onAuthStateChange((_event,session)=>{user=session?.user||null;loadLibrary();});
  }else{
    $("#ecx-store-library").innerHTML='<div class="ecx-muted">Kütüphane için giriş sistemi bağlantısı gerekli.</div>';
  }
  loadCatalog();
})();
