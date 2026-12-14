(() => {
  const $ = id => document.getElementById(id);
  const toast = msg => { const t=$("toast"); if(!t)return; t.textContent=msg; t.classList.add("show"); clearTimeout(toast.timer); toast.timer=setTimeout(()=>t.classList.remove("show"),2800); };
  const style = document.createElement("link"); style.rel="stylesheet"; style.href="./aurex-studio.css"; document.head.append(style);
  const dialog=document.createElement("dialog"); dialog.className="studio-dialog"; dialog.id="aurexStudio";
  dialog.innerHTML=`
    <div class="studio-head"><div><span class="studio-kicker">AUREX LAB</span><h2>Yaratım stüdyosu</h2></div><button type="button" class="icon-button" id="studioClose">×</button></div>
    <div class="studio-tabs"><button type="button" class="active" data-tab="screen">Canlı ekran</button><button type="button" data-tab="code">Kod laboratuvarı</button><button type="button" data-tab="music">Müzik & ses</button></div>
    <section class="studio-pane" data-pane="screen">
      <p class="studio-desc">Ekranını paylaş ve önizlemeyi burada izle. Bu sürümde canlı görüntü AUREX modeline henüz aktarılmıyor; görüntü analizi bağlantısı ayrıca kurulmalı.</p>
      <div class="screen-preview"><video id="aurexScreenVideo" autoplay muted playsinline></video><div id="screenPlaceholder">Ekran paylaşımı başlatılmadı</div></div>
      <div class="studio-actions"><button type="button" class="primary-button" id="startScreen">Ekranımı paylaş</button><button type="button" id="stopScreen" class="studio-secondary" disabled>Paylaşımı durdur</button></div>
      <p class="studio-note">Tarayıcı paylaşım izni ister. İstediğin pencereyi seç; paylaşımı istediğin an durdurabilirsin.</p>
    </section>
    <section class="studio-pane hidden" data-pane="code">
      <p class="studio-desc">HTML, CSS ve JavaScript kodlarını tarayıcı içinde izole önizlemede çalıştır. Çalışma alanı ağ erişimini ve üst pencereye erişimi kısıtlar.</p>
      <div class="code-fields"><label>HTML<textarea id="studioHtml" spellcheck="false"><main class="card"><h1>Merhaba AUREX!</h1><p>İlk önizlemeni oluşturdun.</p><button id="demo">Tıkla</button></main></textarea></label><label>CSS<textarea id="studioCss" spellcheck="false">body{font-family:system-ui;background:#10121b;color:#eee;padding:32px}.card{padding:24px;border:1px solid #7861b5;border-radius:16px}button{padding:10px 16px;border:0;border-radius:8px;background:#8b6be8;color:white;cursor:pointer}</textarea></label><label>JavaScript<textarea id="studioJs" spellcheck="false">document.querySelector("#demo").addEventListener("click",()=>console.log("Buton çalışıyor!"));</textarea></label></div>
      <div class="studio-actions"><button type="button" class="primary-button" id="runCode">▶ Kodu çalıştır</button><button type="button" class="studio-secondary" id="clearConsole">Çıktıyı temizle</button></div>
      <iframe id="codePreview" title="Kod önizlemesi" sandbox="allow-scripts"></iframe><pre id="codeConsole" class="code-console">Çıktılar burada görünecek.</pre>
    </section>
    <section class="studio-pane hidden" data-pane="music">
      <p class="studio-desc">AUREX’e beste fikrini, türü ve istediğin atmosferi tarif et. Mevcut AI ile söz, melodi taslağı ve üretim promptu hazırlayabiliriz.</p>
      <label class="music-label">Nasıl bir parça istiyorsun?<textarea id="musicBrief" placeholder="Örn. Gece yolculuğu hissi veren, elektronik ve sinematik bir parça..."></textarea></label>
      <div class="music-row"><label>Tür<select id="musicGenre"><option>Elektronik</option><option>Pop</option><option>Hip-hop</option><option>Rock</option><option>Lo-fi</option><option>Orkestral</option><option>Başka</option></select></label><label>Atmosfer<select id="musicMood"><option>Enerjik</option><option>Huzurlu</option><option>Melankolik</option><option>Epik</option><option>Karanlık</option></select></label></div>
      <button type="button" class="primary-button" id="composeMusic">AUREX ile beste fikri oluştur</button>
      <p class="studio-note">Bu aşamada ses dosyası üretimi ve ses klonlama etkin değil. Gerçek ses üretimi için ayrı bir ses sağlayıcısı gerekir. Yalnızca kendi sesin veya açık izinli sesler kullanılmalı.</p>
    </section>`;
  document.body.append(dialog);
  const studioBtn=document.createElement("button"); studioBtn.type="button"; studioBtn.className="tool-button studio-open"; studioBtn.textContent="✧ Studio"; studioBtn.addEventListener("click",()=>dialog.showModal());
  document.querySelector(".composer-tools")?.append(studioBtn);
  $("studioClose").addEventListener("click",()=>dialog.close());
  dialog.querySelectorAll("[data-tab]").forEach(btn=>btn.addEventListener("click",()=>{dialog.querySelectorAll("[data-tab]").forEach(x=>x.classList.toggle("active",x===btn));dialog.querySelectorAll("[data-pane]").forEach(x=>x.classList.toggle("hidden",x.dataset.pane!==btn.dataset.tab));}));
  let stream=null;
  $("startScreen").addEventListener("click",async()=>{
    if(!navigator.mediaDevices?.getDisplayMedia){toast("Bu tarayıcı ekran paylaşımını desteklemiyor veya güvenli bağlantı gerekli.");return;}
    try{stream=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:15},audio:false});const video=$("aurexScreenVideo");video.srcObject=stream;$("screenPlaceholder").hidden=true;$("startScreen").disabled=true;$("stopScreen").disabled=false;stream.getVideoTracks()[0].addEventListener("ended",stopScreen);toast("Ekran paylaşımı başladı.");}
    catch(e){toast(e.name==="NotAllowedError"?"Ekran paylaşımına izin verilmedi.":"Ekran paylaşımı başlatılamadı.");}
  });
  function stopScreen(){if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;$("aurexScreenVideo").srcObject=null;$("screenPlaceholder").hidden=false;$("startScreen").disabled=false;$("stopScreen").disabled=true;}
  $("stopScreen").addEventListener("click",stopScreen);dialog.addEventListener("close",stopScreen);
  window.addEventListener("message",event=>{if(event.source!==$("codePreview").contentWindow||event.data?.type!=="aurex-code-output")return;const out=$("codeConsole");out.textContent+=(out.textContent?"\n":"")+String(event.data.value).slice(0,1500);out.scrollTop=out.scrollHeight;});
  $("runCode").addEventListener("click",()=>{
    const html=$("studioHtml").value,css=$("studioCss").value,js=$("studioJs").value.replace(/<\/script/gi,"<\\/script");
    const bridge='<script>const send=(...v)=>parent.postMessage({type:"aurex-code-output",value:v.map(x=>typeof x==="object"?JSON.stringify(x):String(x)).join(" ")},"*");console.log=(...v)=>send(...v);console.error=(...v)=>send("HATA:",...v);window.onerror=(m)=>send("HATA:",m);</script>';
    const doc='<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data: blob:; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'"><meta charset="utf-8"><style>'+css+'</style></head><body>'+html+bridge+'<script>'+js+'</script></body></html>';
    $("codeConsole").textContent="Çalıştırıldı. console.log çıktıları burada görünür.";
    $("codePreview").srcdoc=doc;
  });
  $("clearConsole").addEventListener("click",()=>$("codeConsole").textContent="");
  $("composeMusic").addEventListener("click",()=>{
    const brief=$("musicBrief").value.trim();if(!brief){toast("Önce parça fikrini yaz.");return;}
    const prompt="Bir müzik bestecisi ve prodüksiyon danışmanı gibi çalış. Şu brief için özgün bir beste konsepti, bölüm yapısı, tempo aralığı, enstrümanlar, akor hissi ve istenirse özgün şarkı sözleri hazırla. Mevcut olmayan ses üretimini yaptığını iddia etme.\nTür: "+$("musicGenre").value+"\nAtmosfer: "+$("musicMood").value+"\nİstek: "+brief;
    const input=$("messageInput");input.value=prompt;input.dispatchEvent(new Event("input",{bubbles:true}));dialog.close();input.focus();toast("Beste brief'i sohbete aktarıldı. Gönderebilirsin.");
  });
})();