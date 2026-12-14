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
    if (!display_name) { notify("Görünen ad boş olamaz."); return; }
    const { error } = await client.auth.updateUser({ data: { display_name } });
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