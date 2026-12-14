(() => {
  const $ = id => document.getElementById(id);
  const ARCHIVE_KEY = "aurex.archived-titles.v1";
  let showArchived = false;
  let archived = new Set();
  try { archived = new Set(JSON.parse(localStorage.getItem(ARCHIVE_KEY) || "[]")); } catch {}

  const saveArchived = () => localStorage.setItem(ARCHIVE_KEY, JSON.stringify([...archived]));
  const notify = message => {
    const toast = $("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(notify.timer);
    notify.timer = setTimeout(() => toast.classList.remove("show"), 2600);
  };

  // Search and archive the existing history list without changing its chat data.
  const search = $("historySearch");
  const historyList = $("historyList");
  const historyHead = document.querySelector(".history-head");
  if (historyHead && historyList) {
    const archiveToggle = document.createElement("button");
    archiveToggle.type = "button";
    archiveToggle.id = "archiveToggle";
    archiveToggle.className = "archive-toggle";
    archiveToggle.textContent = "Arşiv";
    archiveToggle.addEventListener("click", () => {
      showArchived = !showArchived;
      archiveToggle.classList.toggle("active", showArchived);
      archiveToggle.textContent = showArchived ? "Sohbetler" : "Arşiv";
      applyHistoryFilter();
    });
    historyHead.insertBefore(archiveToggle, historyHead.lastElementChild);

    function decorateHistory() {
      historyList.querySelectorAll(".history-item").forEach(item => {
        if (item.dataset.aurexDecorated) return;
        item.dataset.aurexDecorated = "1";
        const title = item.textContent.replace(/^◷\s*/, "").trim();
        item.dataset.historyTitle = title;
        const wrapper = document.createElement("div");
        wrapper.className = "history-row";
        item.parentNode.insertBefore(wrapper, item);
        wrapper.appendChild(item);
        const archiveBtn = document.createElement("button");
        archiveBtn.type = "button";
        archiveBtn.className = "history-archive";
        archiveBtn.title = "Arşivle / arşivden çıkar";
        archiveBtn.textContent = "↧";
        archiveBtn.addEventListener("click", event => {
          event.preventDefault();
          event.stopPropagation();
          if (archived.has(title)) archived.delete(title);
          else archived.add(title);
          saveArchived();
          applyHistoryFilter();
          notify(archived.has(title) ? "Sohbet arşivlendi." : "Sohbet arşivden çıkarıldı.");
        });
        wrapper.appendChild(archiveBtn);
      });
      applyHistoryFilter();
    }

    function applyHistoryFilter() {
      const query = (search?.value || "").trim().toLocaleLowerCase("tr");
      historyList.querySelectorAll(".history-row").forEach(row => {
        const item = row.querySelector(".history-item");
        const title = item?.dataset.historyTitle || "";
        const isArchived = archived.has(title);
        row.hidden = (showArchived ? !isArchived : isArchived) ||
          (query && !title.toLocaleLowerCase("tr").includes(query));
      });
    }
    search?.addEventListener("input", applyHistoryFilter);
    new MutationObserver(decorateHistory).observe(historyList, { childList: true, subtree: true });
    decorateHistory();
  }

  // Account panel: uses the already-authenticated Supabase session.
  const accountDialog = document.createElement("dialog");
  accountDialog.className = "profile-dialog";
  accountDialog.innerHTML = `
    <form method="dialog" class="profile-dialog-close"><strong>AUREX ACCOUNT</strong><button class="icon-button" aria-label="Kapat">×</button></form>
    <div class="profile-dialog-mark">A</div>
    <h2>Hesap ayarları</h2>
    <p class="profile-email" id="profileEmail">Hesap bilgileri yükleniyor...</p>
    <label>Görünen ad<input id="profileDisplayName" maxlength="40" placeholder="Adın"></label>
    <label>Yaş (isteğe bağlı)<input id="profileAge" type="number" min="13" max="99" placeholder="Örn. 17"></label>
    <label>İş / meslek<input id="profileOccupation" maxlength="60" placeholder="Örn. Öğrenci, yazılımcı..."></label>
    <label>Kendinden bahset<input id="profileAbout" maxlength="500" placeholder="İlgi alanların, hedeflerin, AUREX'in bilmesini istediklerin..."></label>
    <button class="primary-button full" id="profileSave" type="button">Profili kaydet</button>
    <button class="profile-signout" id="profileSignout" type="button">Oturumu kapat</button>
    <p class="profile-note">Profil bilgilerin hesabına bağlıdır.</p>`;
  document.body.appendChild(accountDialog);

  const getClient = () => {
    if (!window.supabase || !window.ELCLASSCO_SUPABASE_URL || !window.ELCLASSCO_SUPABASE_ANON_KEY) return null;
    if (!getClient.client) getClient.client = window.supabase.createClient(window.ELCLASSCO_SUPABASE_URL, window.ELCLASSCO_SUPABASE_ANON_KEY);
    return getClient.client;
  };

  async function openProfile(event) {
    event?.preventDefault();
    event?.stopImmediatePropagation();
    const client = getClient();
    if (!client) { notify("Hesap bağlantısı bulunamadı."); return; }
    const { data } = await client.auth.getUser();
    const user = data.user;
    if (!user) { $("authDialog")?.showModal(); return; }
    $("profileEmail").textContent = user.email || "E-posta bilgisi yok";
    $("profileDisplayName").value = user.user_metadata?.display_name || user.user_metadata?.name || "";
    $("profileAge").value = user.user_metadata?.aurex_age || "";
    $("profileOccupation").value = user.user_metadata?.aurex_occupation || "";
    $("profileAbout").value = user.user_metadata?.aurex_about || "";
    accountDialog.showModal();
  }
  $("accountBtn")?.addEventListener("click", openProfile, true);
  $("topAccountBtn")?.addEventListener("click", event => {
    if (getClient()) openProfile(event);
  }, true);

  $("profileSave").addEventListener("click", async () => {
    const client = getClient();
    if (!client) return;
    const display_name = $("profileDisplayName").value.trim();
    const ageRaw = $("profileAge").value.trim();
    const age = ageRaw ? Number(ageRaw) : null;
    if (ageRaw && (!Number.isInteger(age) || age < 13 || age > 99)) { notify("Yaş alanını kontrol et."); return; }
    const aurex_occupation = $("profileOccupation").value.trim();
    const aurex_about = $("profileAbout").value.trim();
    const { error } = await client.auth.updateUser({ data: { display_name, aurex_age: age, aurex_occupation, aurex_about } });
    if (error) { notify("Profil kaydedilemedi: " + error.message); return; }
    const name = $("accountName");
    if (name) name.textContent = display_name;
    accountDialog.close();
    notify("Profil güncellendi.");
  });
  $("profileSignout").addEventListener("click", async () => {
    const client = getClient();
    if (!client) return;
    const { error } = await client.auth.signOut();
    if (error) { notify("Oturum kapatılamadı."); return; }
    accountDialog.close();
    location.reload();
  });

  // Settings: local display preferences and optional private profile data.
  const settingsBtn = $("settingsBtn");
  if (settingsBtn) {
    const settings = document.createElement("dialog");
    settings.className = "profile-dialog settings-dialog";
    settings.innerHTML = `
      <form method="dialog" class="profile-dialog-close"><strong>AUREX SETTINGS</strong><button class="icon-button" aria-label="Kapat">×</button></form>
      <div class="profile-dialog-mark">⚙</div><h2>Görünüm ayarları</h2>
      <label>Yazı boyutu<select id="aurexFontSize"><option value="1">Normal</option><option value="1.12">Biraz büyük</option><option value="1.22">Büyük</option><option value="1.32">Çok büyük</option></select></label>
      <label>Görünüm<select id="aurexTheme"><option value="dark">Koyu</option><option value="light">Açık</option></select></label>
      <button class="primary-button full" id="saveAurexSettings" type="button">Ayarları kaydet</button>
      <p class="profile-note">Yazı ve görünüm tercihleri bu cihazda saklanır. Kişisel profil bilgilerini sol alttaki hesap bölümünden düzenleyebilirsin.</p>`;
    document.body.appendChild(settings);
    const prefs = (() => { try { return JSON.parse(localStorage.getItem("aurex.preferences.v1") || "{}"); } catch { return {}; } })();
    const applyPrefs = () => {
      const scale = Number(prefs.fontScale || 1.12);
      document.documentElement.style.setProperty("--aurex-font-scale", String(scale));
      document.body.classList.toggle("light-mode", prefs.theme === "light");
    };
    $("aurexFontSize").value = String(prefs.fontScale || 1.12);
    $("aurexTheme").value = prefs.theme || "dark";
    applyPrefs();
    settingsBtn.addEventListener("click", () => settings.showModal());
    $("saveAurexSettings").addEventListener("click", () => {
      prefs.fontScale = Number($("aurexFontSize").value);
      prefs.theme = $("aurexTheme").value;
      localStorage.setItem("aurex.preferences.v1", JSON.stringify(prefs));
      applyPrefs(); settings.close(); notify("Ayarların kaydedildi.");
    });
  }

  // Developer shortcut opens the existing assistant with a focused coding prompt.
  const modelMenu = $("modelMenu");
  if (modelMenu && !document.getElementById("developerShortcut")) {
    const dev = document.createElement("button");
    dev.type = "button"; dev.id = "developerShortcut"; dev.className = "tool-button";
    dev.textContent = "{ } Developer";
    dev.title = "AUREX Developer";
    dev.addEventListener("click", () => {
      const input = $("messageInput");
      input.value = "AUREX Developer modunda yardımcı ol. Kodumu incele, hataları açıkla ve güvenli, çalışan çözüm öner.\n\n";
      input.focus(); input.dispatchEvent(new Event("input", { bubbles: true }));
      notify("Developer çalışma alanı hazır. Kodunu mesaja ekleyebilirsin.");
    });
    document.querySelector(".composer-tools")?.appendChild(dev);
  }

  // Browser speech input and read-aloud. Audio stays on the device.
  const toolbar = document.querySelector(".composer-toolbar");
  if (toolbar && !$("voiceInputBtn")) {
    const mic = document.createElement("button");
    mic.type = "button";
    mic.id = "voiceInputBtn";
    mic.className = "tool-button voice-button";
    mic.title = "Sesle yaz";
    mic.textContent = "🎙 Sesle yaz";
    toolbar.querySelector(".composer-tools")?.appendChild(mic);
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      mic.addEventListener("click", () => notify("Tarayıcın sesle yazmayı desteklemiyor."));
    } else {
      mic.addEventListener("click", () => {
        const recognition = new SpeechRecognition();
        recognition.lang = "tr-TR";
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;
        mic.disabled = true;
        mic.textContent = "Dinleniyor…";
        recognition.onresult = event => {
          const transcript = event.results[0][0].transcript;
          const input = $("messageInput");
          input.value = (input.value ? input.value + " " : "") + transcript;
          input.dispatchEvent(new Event("input", { bubbles: true }));
          input.focus();
        };
        recognition.onerror = () => notify("Ses tanınamadı. Tekrar deneyebilirsin.");
        recognition.onend = () => { mic.disabled = false; mic.textContent = "🎙 Sesle yaz"; };
        recognition.start();
      });
    }
  }

  function addReadAloudButtons() {
    document.querySelectorAll(".message.assistant").forEach(row => {
      const body = row.querySelector(".message-body");
      const text = row.querySelector(".message-text");
      if (!body || !text || body.querySelector(".read-aloud")) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "read-aloud";
      btn.textContent = "▶ Yanıtı dinle";
      btn.addEventListener("click", () => {
        if (!("speechSynthesis" in window)) { notify("Tarayıcın sesli okumayı desteklemiyor."); return; }
        speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text.textContent);
        utterance.lang = "tr-TR";
        utterance.rate = 1;
        speechSynthesis.speak(utterance);
      });
      body.appendChild(btn);
    });
  }
  const messages = $("messages");
  if (messages) {
    new MutationObserver(addReadAloudButtons).observe(messages, { childList: true, subtree: true });
    addReadAloudButtons();
  }
})();