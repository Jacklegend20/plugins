(function () {
  "use strict";

  const STORAGE_KEY = "jackcast-pcz.obs.state";
  const PRESET_KEY = "jackcast-pcz.obs.presets";
  const channel = "BroadcastChannel" in window ? new BroadcastChannel("jackcast-pcz-obs") : null;

  const bibleVersions = [
    { id: "kjv", label: "KJV - King James Version", fetchable: true },
    { id: "web", label: "WEB - World English Bible", fetchable: true },
    { id: "asv", label: "ASV - American Standard Version", fetchable: true },
    { id: "bbe", label: "BBE - Bible in Basic English", fetchable: true },
    { id: "darby", label: "Darby Bible", fetchable: true },
    { id: "ylt", label: "YLT - Young's Literal Translation", fetchable: true },
    { id: "wbt", label: "WBT - Webster Bible", fetchable: true },
    { id: "oeb", label: "OEB - Open English Bible", fetchable: true },
    { id: "niv", label: "NIV - New International Version", fetchable: false },
    { id: "nlt", label: "NLT - New Living Translation", fetchable: false },
    { id: "esv", label: "ESV - English Standard Version", fetchable: false },
    { id: "nkjv", label: "NKJV - New King James Version", fetchable: false },
    { id: "nrsvue", label: "NRSVue - Updated Edition", fetchable: false },
    { id: "nasb", label: "NASB - New American Standard Bible", fetchable: false },
    { id: "lsb", label: "LSB - Legacy Standard Bible", fetchable: false },
    { id: "csb", label: "CSB - Christian Standard Bible", fetchable: false },
    { id: "msg", label: "MSG - The Message", fetchable: false },
    { id: "amp", label: "AMP - Amplified Bible", fetchable: false },
    { id: "nrsv", label: "NRSV - New Revised Standard Version", fetchable: false },
    { id: "rsv", label: "RSV - Revised Standard Version", fetchable: false },
    { id: "ceb", label: "CEB - Common English Bible", fetchable: false },
    { id: "gnt", label: "GNT - Good News Translation", fetchable: false },
    { id: "cev", label: "CEV - Contemporary English Version", fetchable: false },
    { id: "tlb", label: "TLB - The Living Bible", fetchable: false },
    { id: "net", label: "NET - New English Translation", fetchable: false },
    { id: "leb", label: "LEB - Lexham English Bible", fetchable: false },
    { id: "nivuk", label: "NIVUK - New International Version UK", fetchable: false },
    { id: "akjv", label: "AKJV - Authorized King James Version", fetchable: false },
    { id: "af53", label: "Afrikaans 1953", fetchable: false },
    { id: "af83", label: "Afrikaans 1983", fetchable: false },
    { id: "nlv-afr", label: "NLV - Nuwe Lewende Vertaling", fetchable: false },
    { id: "zulu", label: "isiZulu Bible", fetchable: false },
    { id: "xhosa", label: "isiXhosa Bible", fetchable: false },
    { id: "sotho", label: "Sesotho Bible", fetchable: false },
    { id: "tswana", label: "Setswana Bible", fetchable: false },
    { id: "sepedi", label: "Sepedi Bible", fetchable: false },
    { id: "tsonga", label: "Tsonga Bible", fetchable: false },
    { id: "custom", label: "Custom licensed text", fetchable: false }
  ];

  const state = loadState();
  const isOutput = new URLSearchParams(window.location.search).get("view") === "output";

  const els = {
    controlApp: document.getElementById("controlApp"),
    outputApp: document.getElementById("outputApp"),
    previewMount: document.getElementById("previewMount"),
    outputMount: document.getElementById("outputMount"),
    connectionStatus: document.getElementById("connectionStatus"),
    activeSceneLabel: document.getElementById("activeSceneLabel"),
    presetRow: document.getElementById("presetRow"),
    openOutput: document.getElementById("openOutput"),
    showButton: document.getElementById("showButton"),
    hideButton: document.getElementById("hideButton"),
    savePreset: document.getElementById("savePreset"),
    fetchVerse: document.getElementById("fetchVerse"),
    clearVerse: document.getElementById("clearVerse"),
    lowerName: document.getElementById("lowerName"),
    lowerRole: document.getElementById("lowerRole"),
    lowerAccent: document.getElementById("lowerAccent"),
    lowerLayout: document.getElementById("lowerLayout"),
    bibleReference: document.getElementById("bibleReference"),
    bibleVersion: document.getElementById("bibleVersion"),
    bibleText: document.getElementById("bibleText"),
    bibleFooter: document.getElementById("bibleFooter"),
    messageTitle: document.getElementById("messageTitle"),
    messageBody: document.getElementById("messageBody"),
    messageTone: document.getElementById("messageTone")
  };

  if (isOutput) {
    document.body.classList.add("output-mode");
    render();
  } else {
    populateVersionSelect();
    bindControls();
    hydrateControls();
    renderPresets();
    render();
  }

  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY || !event.newValue) return;
    Object.assign(state, JSON.parse(event.newValue));
    if (!isOutput) hydrateControls(false);
    render();
  });

  if (channel) {
    channel.onmessage = (event) => {
      if (!event.data || event.data.type !== "state") return;
      Object.assign(state, event.data.state);
      if (!isOutput) hydrateControls(false);
      render();
    };
  }

  function defaultState() {
    return {
      scene: "lower",
      visible: true,
      lower: {
        name: "Pastor Daniel Mokoena",
        role: "Senior Pastor",
        accent: "gold",
        layout: "classic"
      },
      bible: {
        reference: "John 3:16",
        version: "kjv",
        text: "For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.",
        footer: "John 3:16 · KJV"
      },
      message: {
        title: "Welcome to Sunday Service",
        body: "We are glad you are here. Please silence your phones and prepare your heart for worship.",
        tone: "welcome"
      }
    };
  }

  function loadState() {
    try {
      return Object.assign(defaultState(), JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"));
    } catch (error) {
      return defaultState();
    }
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    if (channel) channel.postMessage({ type: "state", state });
    render();
  }

  function populateVersionSelect() {
    els.bibleVersion.innerHTML = bibleVersions
      .map((version) => `<option value="${version.id}">${escapeHtml(version.label)}</option>`)
      .join("");
  }

  function bindControls() {
    document.querySelectorAll("[data-tab], [data-scene]").forEach((button) => {
      button.addEventListener("click", () => setScene(button.dataset.tab || button.dataset.scene));
    });

    [
      "lowerName",
      "lowerRole",
      "lowerAccent",
      "lowerLayout",
      "bibleReference",
      "bibleVersion",
      "bibleText",
      "bibleFooter",
      "messageTitle",
      "messageBody",
      "messageTone"
    ].forEach((id) => {
      els[id].addEventListener("input", readControls);
      els[id].addEventListener("change", readControls);
    });

    els.showButton.addEventListener("click", () => {
      state.visible = true;
      saveState();
    });

    els.hideButton.addEventListener("click", () => {
      state.visible = false;
      saveState();
    });

    els.openOutput.addEventListener("click", () => {
      window.open(`${window.location.pathname}?view=output`, "jackcast-pcz-output", "width=1280,height=720");
    });

    els.clearVerse.addEventListener("click", () => {
      els.bibleText.value = "";
      readControls();
    });

    els.fetchVerse.addEventListener("click", fetchVerse);
    els.savePreset.addEventListener("click", savePreset);
  }

  function hydrateControls(updateScene = true) {
    if (updateScene) setScene(state.scene, false);
    els.lowerName.value = state.lower.name;
    els.lowerRole.value = state.lower.role;
    els.lowerAccent.value = state.lower.accent;
    els.lowerLayout.value = state.lower.layout;
    els.bibleReference.value = state.bible.reference;
    els.bibleVersion.value = state.bible.version;
    els.bibleText.value = state.bible.text;
    els.bibleFooter.value = state.bible.footer;
    els.messageTitle.value = state.message.title;
    els.messageBody.value = state.message.body;
    els.messageTone.value = state.message.tone;
  }

  function readControls() {
    state.lower = {
      name: els.lowerName.value.trim(),
      role: els.lowerRole.value.trim(),
      accent: els.lowerAccent.value,
      layout: els.lowerLayout.value
    };
    state.bible = {
      reference: els.bibleReference.value.trim(),
      version: els.bibleVersion.value,
      text: els.bibleText.value.trim(),
      footer: els.bibleFooter.value.trim()
    };
    state.message = {
      title: els.messageTitle.value.trim(),
      body: els.messageBody.value.trim(),
      tone: els.messageTone.value
    };
    saveState();
  }

  function setScene(scene, persist = true) {
    state.scene = scene;
    document.querySelectorAll("[data-tab]").forEach((button) => {
      const active = button.dataset.tab === scene;
      button.classList.toggle("active", active);
      button.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll("[data-scene]").forEach((button) => {
      button.classList.toggle("active", button.dataset.scene === scene);
    });
    document.querySelectorAll("[data-editor]").forEach((editor) => {
      editor.classList.toggle("active", editor.dataset.editor === scene);
    });
    els.activeSceneLabel.textContent = sceneLabel(scene);
    if (persist) saveState();
  }

  async function fetchVerse() {
    const selected = bibleVersions.find((version) => version.id === els.bibleVersion.value);
    if (!selected || !selected.fetchable) {
      setStatus("Paste licensed text");
      return;
    }

    const reference = els.bibleReference.value.trim();
    if (!reference) {
      setStatus("Enter a reference");
      return;
    }

    setStatus("Fetching...");
    try {
      const url = `https://bible-api.com/${encodeURIComponent(reference)}?translation=${encodeURIComponent(selected.id)}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Lookup failed: ${response.status}`);
      const data = await response.json();
      const text = (data.text || "").replace(/\s+/g, " ").trim();
      els.bibleText.value = text;
      els.bibleFooter.value = `${data.reference || reference} · ${selected.id.toUpperCase()}`;
      readControls();
      setStatus("Verse loaded");
    } catch (error) {
      setStatus("Lookup unavailable");
    }
  }

  function setStatus(message) {
    if (!els.connectionStatus) return;
    els.connectionStatus.textContent = message;
    window.clearTimeout(setStatus.timer);
    setStatus.timer = window.setTimeout(() => {
      els.connectionStatus.textContent = "Ready";
    }, 2600);
  }

  function savePreset() {
    const presets = getPresets();
    const label = `${sceneLabel(state.scene)} ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
    presets.unshift({ label, state: JSON.parse(JSON.stringify(state)) });
    localStorage.setItem(PRESET_KEY, JSON.stringify(presets.slice(0, 8)));
    renderPresets();
    setStatus("Preset saved");
  }

  function getPresets() {
    try {
      return JSON.parse(localStorage.getItem(PRESET_KEY) || "[]");
    } catch (error) {
      return [];
    }
  }

  function renderPresets() {
    const builtIns = [
      { label: "Speaker", state: mergeState({ scene: "lower", lower: { layout: "speaker", accent: "gold" } }) },
      { label: "Scripture", state: mergeState({ scene: "bible", bible: { reference: "Psalm 23:1", footer: "Psalm 23:1 · KJV" } }) },
      { label: "Welcome", state: mergeState({ scene: "message", message: { tone: "welcome" } }) }
    ];
    const presets = builtIns.concat(getPresets());
    els.presetRow.innerHTML = presets
      .map((preset, index) => `<button class="preset-button" type="button" data-preset="${index}">${escapeHtml(preset.label)}</button>`)
      .join("");
    els.presetRow.querySelectorAll("[data-preset]").forEach((button) => {
      button.addEventListener("click", () => {
        Object.assign(state, JSON.parse(JSON.stringify(presets[Number(button.dataset.preset)].state)));
        hydrateControls();
        saveState();
      });
    });
  }

  function mergeState(partial) {
    return {
      ...defaultState(),
      ...partial,
      lower: { ...defaultState().lower, ...(partial.lower || {}) },
      bible: { ...defaultState().bible, ...(partial.bible || {}) },
      message: { ...defaultState().message, ...(partial.message || {}) }
    };
  }

  function render() {
    const html = renderScene();
    const visible = state.visible ? "is-visible" : "";
    [els.previewMount, els.outputMount].filter(Boolean).forEach((mount) => {
      mount.className = `obs-canvas ${visible}`;
      mount.innerHTML = html;
    });
  }

  function renderScene() {
    const accent = accentColor(state.lower.accent);
    if (state.scene === "bible") {
      return `
        <section class="bible-card" style="--scene-accent:${accentColor("gold")}">
          <p class="verse-text">${escapeHtml(state.bible.text || "Paste or fetch a verse to show it here.")}</p>
          <div class="verse-footer">${escapeHtml(state.bible.footer || state.bible.reference)}</div>
        </section>
      `;
    }
    if (state.scene === "message") {
      return `
        <section class="message-card" style="--scene-accent:${toneColor(state.message.tone)}">
          <h2 class="message-title">${escapeHtml(state.message.title || "Announcement")}</h2>
          <p class="message-body">${escapeHtml(state.message.body || "")}</p>
        </section>
      `;
    }
    return `
      <section class="lower-third ${escapeHtml(state.lower.layout)}" style="--scene-accent:${accent}">
        <div class="lower-content">
          <h2 class="lower-name">${escapeHtml(state.lower.name || "Speaker name")}</h2>
          <p class="lower-role">${escapeHtml(state.lower.role || "Speaker role")}</p>
        </div>
      </section>
    `;
  }

  function accentColor(name) {
    return {
      gold: "#c9942f",
      blue: "#2f65c9",
      green: "#248f68",
      rose: "#c65a73"
    }[name] || "#c9942f";
  }

  function toneColor(name) {
    return {
      welcome: "#2f65c9",
      prayer: "#248f68",
      event: "#c9942f",
      urgent: "#c65a73"
    }[name] || "#2f65c9";
  }

  function sceneLabel(scene) {
    return {
      lower: "Lower third",
      bible: "Bible verse",
      message: "Announcement"
    }[scene] || "Lower third";
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }
})();
