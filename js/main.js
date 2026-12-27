const SUPABASE_URL = "https://zgqclfbcswqsdavgizyk.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_rWGoDLQOk7xjgGnxCm3UlQ_yhe5RpWR";
const PORTAL_CHAT_URL = `${SUPABASE_URL}/functions/v1/portal-chat`;
const STORAGE_BUCKET = "translation-docs";
const DONE_PREFIX = "done-";
const CHAT_STORAGE_PREFIX = "tws_chat_v1_";
const MAX_BYTES = 25 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

const sb = window.supabase?.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

const authSection = document.querySelector("#auth-section");
const navPortalLink = document.querySelector("#nav-portal-link");
const navLogoutBtn = document.querySelector("#nav-logout-btn");
const translationCtaBtn = document.querySelector("#translation-cta-btn");
const translationLoginLink = document.querySelector("#translation-login-link");
const tabLogin = document.querySelector("#tab-login");
const tabSignup = document.querySelector("#tab-signup");
const loginPanel = document.querySelector("#login-panel");
const signupPanel = document.querySelector("#signup-panel");
const uploadPanel = document.querySelector("#upload-panel");
const loggedInUserEl = document.querySelector("#logged-in-user");

const portalTabUpload = document.querySelector("#portal-tab-upload");
const portalTabHistory = document.querySelector("#portal-tab-history");
const portalTabStatus = document.querySelector("#portal-tab-status");
const portalViewUpload = document.querySelector("#portal-view-upload");
const portalViewHistory = document.querySelector("#portal-view-history");
const portalViewStatus = document.querySelector("#portal-view-status");
const refreshFilesBtn = document.querySelector("#refresh-files-btn");
const uploadedFilesList = document.querySelector("#uploaded-files-list");
const historyStatus = document.querySelector("#history-status");
const statusList = document.querySelector("#status-list");
const statusEmpty = document.querySelector("#status-empty");

const loginForm = document.querySelector("#login-form");
const signupForm = document.querySelector("#signup-form");
const profileForm = document.querySelector("#profile-form");
const profileNameInput = document.querySelector("#profile-name");
const profileStatus = document.querySelector("#profile-status");
const logoutBtn = document.querySelector("#logout-btn");
const uploadForm = document.querySelector("#upload-form");
const fileInput = document.querySelector("#file-input");
const fileList = document.querySelector("#file-list");
const authStatus = document.querySelector("#auth-status");
const uploadStatus = document.querySelector("#upload-status");

const openChatBtn = document.querySelector("#open-chat-btn");
const closeChatBtn = document.querySelector("#close-chat-btn");
const chatDrawer = document.querySelector("#ai-chat-drawer");
const chatForm = document.querySelector("#chat-form");
const chatInput = document.querySelector("#chat-input");
const chatMessages = document.querySelector("#chat-messages");
const chatStatus = document.querySelector("#chat-status");

const initialWelcomeHtml = chatMessages?.innerHTML || "";
let currentUser = null;
let activePortalTab = null;
let activeChatScope = null;
const chatHistory = [];

function getChatStorageKey(userId) {
  return `${CHAT_STORAGE_PREFIX}${userId || "guest"}`;
}

function loadStoredChat(userId) {
  try {
    const raw = sessionStorage.getItem(getChatStorageKey(userId));
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (m) =>
          m &&
          (m.role === "user" || m.role === "assistant") &&
          typeof m.content === "string"
      )
      .slice(-20);
  } catch {
    return [];
  }
}

function saveStoredChat(userId, items) {
  try {
    sessionStorage.setItem(
      getChatStorageKey(userId),
      JSON.stringify(items.slice(-20))
    );
  } catch {}
}

function appendChatMessage(text, role) {
  if (!chatMessages) return null;
  const el = document.createElement("div");
  el.className = `chat-msg ${role}`;
  el.textContent = text;
  chatMessages.appendChild(el);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return el;
}

function syncChatForUser(userId, force = false) {
  const scope = userId || "guest";
  if (!force && activeChatScope === scope) return;
  activeChatScope = scope;

  const stored = loadStoredChat(userId);
  chatHistory.length = 0;
  chatHistory.push(...stored);

  if (chatMessages) {
    chatMessages.innerHTML = initialWelcomeHtml;
    for (const m of stored) {
      appendChatMessage(m.content, m.role === "assistant" ? "bot" : "user");
    }
  }
}

function setAuthMessage(msg) {
  if (authStatus) authStatus.textContent = msg;
}

function setUploadMessage(msg) {
  if (uploadStatus) uploadStatus.textContent = msg;
}

function setProfileMessage(msg) {
  if (profileStatus) profileStatus.textContent = msg;
}

function switchAuthTab(mode) {
  const isSignup = mode === "signup";
  if (loginPanel) loginPanel.hidden = isSignup;
  if (signupPanel) signupPanel.hidden = !isSignup;

  tabLogin?.setAttribute("aria-selected", String(!isSignup));
  tabSignup?.setAttribute("aria-selected", String(isSignup));

  tabLogin?.classList.toggle("btn-primary", !isSignup);
  tabLogin?.classList.toggle("btn-secondary", isSignup);
  tabSignup?.classList.toggle("btn-primary", isSignup);
  tabSignup?.classList.toggle("btn-secondary", !isSignup);
}

function togglePortalTab(tab, forceOpen = false) {
  const nextTab = !forceOpen && activePortalTab === tab ? null : tab;
  activePortalTab = nextTab;

  const isUpload = nextTab === "upload";
  const isHistory = nextTab === "history";
  const isStatus = nextTab === "status";

  if (portalViewUpload) {
    portalViewUpload.hidden = !isUpload;
    portalViewUpload.classList.toggle("portal-dropdown", isUpload);
  }
  if (portalViewHistory) {
    portalViewHistory.hidden = !isHistory;
    portalViewHistory.classList.toggle("portal-dropdown", isHistory);
  }
  if (portalViewStatus) {
    portalViewStatus.hidden = !isStatus;
    portalViewStatus.classList.toggle("portal-dropdown", isStatus);
  }

  const map = [
    [portalTabUpload, isUpload],
    [portalTabHistory, isHistory],
    [portalTabStatus, isStatus],
  ];
  for (const [btn, active] of map) {
    btn?.setAttribute("aria-selected", String(active));
    btn?.setAttribute("aria-expanded", String(active));
    btn?.classList.toggle("btn-primary", active);
    btn?.classList.toggle("btn-secondary", !active);
  }

  if ((isHistory || isStatus) && currentUser) {
    loadUserDocuments(currentUser.id);
  }
}

async function getSignedDownloadUrl(objectPath) {
  if (!sb) return null;
  const { data, error } = await sb.storage
    .from(STORAGE_BUCKET)
    .createSignedUrl(objectPath, 60 * 60, { download: true });
  return error ? null : data?.signedUrl || null;
}

async function loadUserDocuments(userId) {
  if (!sb || !userId) return;
  if (historyStatus) historyStatus.textContent = "Loading files...";
  if (statusEmpty) statusEmpty.textContent = "";

  const { data, error } = await sb.storage
    .from(STORAGE_BUCKET)
    .list(userId, { limit: 100, sortBy: { column: "created_at", order: "desc" } });

  if (error) {
    if (historyStatus) historyStatus.textContent = `Could not load files: ${error.message}`;
    return;
  }

  const allItems = (data || []).filter(
    (item) => item.name && item.name !== ".emptyFolderPlaceholder"
  );

  const doneByOriginal = new Map();
  const clientFiles = [];

  for (const item of allItems) {
    if (item.name.startsWith(DONE_PREFIX)) {
      const originalName = item.name.slice(DONE_PREFIX.length);
      doneByOriginal.set(originalName, item);
    } else {
      clientFiles.push(item);
    }
  }

  if (uploadedFilesList) {
    uploadedFilesList.innerHTML = "";
    for (const item of clientFiles) {
      const li = document.createElement("li");
      li.style.cssText =
        "display: flex; justify-content: space-between; align-items: center; gap: 0.75rem; flex-wrap: wrap; border: 1px solid var(--border); border-radius: 12px; padding: 0.85rem 1rem; background: rgba(14, 22, 36, 0.72);";
      const dateStr = item.created_at
        ? new Date(item.created_at).toLocaleDateString()
        : "Recent";

      const info = document.createElement("div");
      info.innerHTML = `<strong>${item.name}</strong><div class="muted" style="font-size: 0.85rem;">Uploaded ${dateStr}</div>`;
      li.appendChild(info);

      const doneItem = doneByOriginal.get(item.name);
      if (doneItem) {
        const url = await getSignedDownloadUrl(`${userId}/${doneItem.name}`);
        if (url) {
          const link = document.createElement("a");
          link.className = "download-btn";
          link.href = url;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.textContent = "Download Translated";
          li.appendChild(link);
        }
      }

      uploadedFilesList.appendChild(li);
    }
  }

  if (statusList) {
    statusList.innerHTML = "";
    for (const item of clientFiles) {
      const doneItem = doneByOriginal.get(item.name);
      const isDone = Boolean(doneItem);

      const li = document.createElement("li");
      li.style.cssText =
        "display: flex; justify-content: space-between; align-items: center; gap: 0.75rem; flex-wrap: wrap; border: 1px solid var(--border); border-radius: 12px; padding: 0.9rem 1.05rem; background: rgba(14, 22, 36, 0.72);";

      const nameEl = document.createElement("span");
      nameEl.textContent = item.name;
      li.appendChild(nameEl);

      const actions = document.createElement("div");
      actions.style.cssText = "display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap;";

      const badge = document.createElement("span");
      badge.className = `status-badge ${isDone ? "status-done" : "status-queue"}`;
      badge.textContent = isDone ? "Done — Ready to Download" : "Received — In Queue";
      actions.appendChild(badge);

      if (isDone) {
        const url = await getSignedDownloadUrl(`${userId}/${doneItem.name}`);
        if (url) {
          const link = document.createElement("a");
          link.className = "download-btn";
          link.href = url;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.textContent = "Download";
          actions.appendChild(link);
        }
      }

      li.appendChild(actions);
      statusList.appendChild(li);
    }
  }

  if (historyStatus) {
    historyStatus.textContent = clientFiles.length ? "" : "No uploaded documents yet.";
  }
  if (statusEmpty) {
    statusEmpty.textContent = clientFiles.length
      ? ""
      : "Upload a document to track its translation status.";
  }
}

function setLoggedInUI(user) {
  currentUser = user || null;
  const signedIn = Boolean(user);
  if (authSection) authSection.hidden = signedIn;
  if (uploadPanel) uploadPanel.hidden = !signedIn;
  if (navLogoutBtn) navLogoutBtn.hidden = !signedIn;
  if (navPortalLink) {
    navPortalLink.textContent = signedIn ? "Client Portal (Signed In)" : "Client Portal";
  }
  if (translationCtaBtn) {
    translationCtaBtn.textContent = signedIn
      ? "Go to Upload"
      : "Create Account & Upload";
    translationCtaBtn.href = signedIn
      ? "/login.html?next=upload"
      : "/login.html?mode=signup&next=upload";
  }
  if (translationLoginLink) {
    translationLoginLink.hidden = signedIn;
    translationLoginLink.style.display = signedIn ? "none" : "";
  }
  if (profileNameInput && signedIn) {
    profileNameInput.value = user.user_metadata?.full_name || "";
  }
  if (loggedInUserEl) {
    const displayName = user?.user_metadata?.full_name;
    loggedInUserEl.textContent = signedIn
      ? `Signed in as ${user.email || "client"}${displayName ? ` (${displayName})` : ""}`
      : "";
  }
  if (chatStatus) {
    chatStatus.textContent = signedIn ? "Signed-in context ready" : "Online";
  }
  syncChatForUser(user?.id || null);
  if (signedIn && activePortalTab === null) {
    togglePortalTab("upload", true);
  }
}

async function handleLogout() {
  if (sb) await sb.auth.signOut().catch(() => {});
  if (fileList) fileList.innerHTML = "";
  activePortalTab = null;
  setUploadMessage("");
  setProfileMessage("");
  setLoggedInUI(null);
  switchAuthTab("login");
  setAuthMessage("Signed out.");
}

function isAllowedFile(file) {
  return (
    ALLOWED_TYPES.has(file.type) ||
    /\.(pdf|jpe?g|png|docx?)$/i.test(file.name)
  );
}

function sanitizeFileName(name) {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_");
}

function setChatDrawerOpen(open) {
  if (!chatDrawer || !openChatBtn) return;
  chatDrawer.classList.toggle("open", open);
  chatDrawer.setAttribute("aria-hidden", String(!open));
  openChatBtn.setAttribute("aria-expanded", String(open));
  if (open) {
    chatInput?.focus();
    if (chatMessages) chatMessages.scrollTop = chatMessages.scrollHeight;
  }
}

openChatBtn?.addEventListener("click", () => {
  const isOpen = chatDrawer?.classList.contains("open");
  setChatDrawerOpen(!isOpen);
});

closeChatBtn?.addEventListener("click", () => setChatDrawerOpen(false));

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && chatDrawer?.classList.contains("open")) {
    setChatDrawerOpen(false);
  }
});

chatForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const prompt = chatInput?.value.trim();
  if (!prompt) return;

  const userId = currentUser?.id || null;
  appendChatMessage(prompt, "user");
  chatHistory.push({ role: "user", content: prompt });
  saveStoredChat(userId, chatHistory);
  chatInput.value = "";

  const thinkingEl = appendChatMessage("Thinking...", "bot");
  if (chatStatus) chatStatus.textContent = "Replying...";

  try {
    let token = null;
    if (sb?.auth?.getSession) {
      const { data } = await sb.auth.getSession();
      token = data?.session?.access_token || null;
    }

    const res = await fetch(PORTAL_CHAT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${token || SUPABASE_PUBLISHABLE_KEY}`,
      },
      body: JSON.stringify({
        prompt,
        history: chatHistory.slice(-8),
        page: window.location.pathname,
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Request failed");

    const reply = data.reply || "How can I help with your project?";
    if (thinkingEl) thinkingEl.textContent = reply;
    chatHistory.push({ role: "assistant", content: reply });
    saveStoredChat(currentUser?.id || null, chatHistory);
    if (chatStatus) {
      chatStatus.textContent = token ? "Signed-in context ready" : "Online";
    }
  } catch {
    if (thinkingEl) {
      thinkingEl.textContent =
        "AI chat isn't connected yet—deploy the portal-chat Edge Function in Supabase.";
    }
    if (chatStatus) chatStatus.textContent = "Offline";
  }
});

tabLogin?.addEventListener("click", () => switchAuthTab("login"));
tabSignup?.addEventListener("click", () => switchAuthTab("signup"));

portalTabUpload?.addEventListener("click", () => togglePortalTab("upload"));
portalTabHistory?.addEventListener("click", () => togglePortalTab("history"));
portalTabStatus?.addEventListener("click", () => togglePortalTab("status"));
refreshFilesBtn?.addEventListener("click", () => {
  if (currentUser) loadUserDocuments(currentUser.id);
});

loginForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!sb) return setAuthMessage("Supabase SDK failed to load.");

  const email = document.querySelector("#login-email")?.value?.trim() || "";
  const password = document.querySelector("#login-password")?.value || "";

  setAuthMessage("Signing in...");
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error) return setAuthMessage(error.message);

  setLoggedInUI(data.user);
  setAuthMessage(`Signed in as ${data.user?.email || email}.`);
});

signupForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!sb) return setAuthMessage("Supabase SDK failed to load.");

  const name = document.querySelector("#signup-name")?.value?.trim() || "";
  const email = document.querySelector("#signup-email")?.value?.trim() || "";
  const password = document.querySelector("#signup-password")?.value || "";

  setAuthMessage("Creating account...");
  const { data, error } = await sb.auth.signUp({
    email,
    password,
    options: { data: { full_name: name } },
  });
  if (error) return setAuthMessage(error.message);

  if (data.session) {
    setLoggedInUI(data.user);
    setAuthMessage(`Account created for ${data.user?.email || email}.`);
  } else {
    setAuthMessage("Check your email to confirm your account before logging in.");
  }
});

profileForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!sb) return setProfileMessage("Supabase SDK failed to load.");

  const fullName = profileNameInput?.value?.trim() || "";
  setProfileMessage("Saving name...");

  const { data, error } = await sb.auth.updateUser({
    data: { full_name: fullName },
  });
  if (error) return setProfileMessage(`Could not update name: ${error.message}`);

  setLoggedInUI(data.user);
  setProfileMessage("Display name updated.");
});

logoutBtn?.addEventListener("click", handleLogout);
navLogoutBtn?.addEventListener("click", handleLogout);

fileInput?.addEventListener("change", () => {
  if (!fileList) return;
  fileList.innerHTML = "";

  for (const file of Array.from(fileInput.files || [])) {
    const li = document.createElement("li");
    const sizeOk = file.size <= MAX_BYTES;
    const typeOk = isAllowedFile(file);
    const kb = Math.max(1, Math.round(file.size / 1024));
    const flag = !sizeOk
      ? " — too large"
      : !typeOk
      ? " — unsupported type"
      : "";
    li.textContent = `${file.name} (${kb} KB)${flag}`;
    fileList.appendChild(li);
  }
});

uploadForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!sb) return setUploadMessage("Supabase SDK failed to load.");

  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) return setUploadMessage("Please log in before uploading.");

  const files = Array.from(fileInput?.files || []);
  if (!files.length) return setUploadMessage("Select at least one file.");

  for (const file of files) {
    if (file.size > MAX_BYTES) {
      return setUploadMessage(`${file.name} exceeds the 25 MB limit.`);
    }
    if (!isAllowedFile(file)) {
      return setUploadMessage(`${file.name} is an unsupported file type.`);
    }
  }

  setUploadMessage("Uploading files...");
  for (const file of files) {
    const objectPath = `${user.id}/${Date.now()}-${sanitizeFileName(file.name)}`;
    const { error } = await sb.storage
      .from(STORAGE_BUCKET)
      .upload(objectPath, file, { upsert: false });

    if (error) return setUploadMessage(`Upload failed: ${error.message}`);
  }

  setUploadMessage(`Uploaded ${files.length} file(s) securely.`);
  await loadUserDocuments(user.id);
});

async function initSession() {
  syncChatForUser(null);

  const params = new URLSearchParams(window.location.search);
  if (params.get("mode") === "signup") {
    switchAuthTab("signup");
  }

  if (!sb) return;
  const {
    data: { session },
  } = await sb.auth.getSession();
  setLoggedInUI(session?.user || null);

  sb.auth.onAuthStateChange((_event, nextSession) => {
    setLoggedInUI(nextSession?.user || null);
  });
}

initSession();