const SUPABASE_URL = "https://zgqclfbcswqsdavgizyk.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_rWGoDLQOk7xjgGnxCm3UlQ_yhe5RpWR";
const STORAGE_BUCKET = "translation-docs";
const DONE_PREFIX = "done-";
const CHAT_SESSION_KEY = "tws_chat_session_id";
const TRANSLATION_PRICE_PER_PAGE = 26.99;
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
const paymentBanner = document.querySelector("#payment-banner");

const portalTabUpload = document.querySelector("#portal-tab-upload");
const portalTabDocs = document.querySelector("#portal-tab-docs");
const portalTabPay = document.querySelector("#portal-tab-pay");
const portalViewUpload = document.querySelector("#portal-view-upload");
const portalViewDocs = document.querySelector("#portal-view-docs");
const portalViewPay = document.querySelector("#portal-view-pay");
const refreshFilesBtn = document.querySelector("#refresh-files-btn");
const refreshOrdersBtn = document.querySelector("#refresh-orders-btn");
const myDocsList = document.querySelector("#my-docs-list");
const docsStatus = document.querySelector("#docs-status");
const replaceFileInput = document.querySelector("#replace-file-input");

const ordersPayList = document.querySelector("#orders-pay-list");
const quotesPayList = document.querySelector("#quotes-pay-list");
const quotesStatus = document.querySelector("#quotes-status");
const checkoutStatus = document.querySelector("#checkout-status");

const loginForm = document.querySelector("#login-form");
const loginSubmitBtn = document.querySelector("#login-submit-btn");
const forgotPasswordBtn = document.querySelector("#forgot-password-btn");
const resetPasswordForm = document.querySelector("#reset-password-form");
const cancelResetBtn = document.querySelector("#cancel-reset-btn");
const resetSubmitBtn = document.querySelector("#reset-submit-btn");

const signupForm = document.querySelector("#signup-form");
const signupSubmitBtn = document.querySelector("#signup-submit-btn");
const profileForm = document.querySelector("#profile-form");
const profileNameInput = document.querySelector("#profile-name");
const profileStatus = document.querySelector("#profile-status");
const logoutBtn = document.querySelector("#logout-btn");
const uploadForm = document.querySelector("#upload-form");
const uploadSubmitBtn = document.querySelector("#upload-submit-btn");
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

let currentUser = null;
let activePortalTab = null;
let chatPollTimer = null;
let pendingReplaceTarget = null;
const renderedMessageIds = new Set();

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatCents(cents) {
  const value = (Number(cents) || 0) / 100;
  return `$${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function getCleanDisplayName(storageName) {
  return String(storageName || "").replace(/^\d{10,}-/, "");
}

function getOrCreateChatSessionId() {
  let id = localStorage.getItem(CHAT_SESSION_KEY);
  if (!id) {
    id = crypto.randomUUID
      ? crypto.randomUUID()
      : `sess_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(CHAT_SESSION_KEY, id);
  }
  return id;
}

const chatSessionId = getOrCreateChatSessionId();

function appendChatMessage(text, role) {
  if (!chatMessages) return null;
  const el = document.createElement("div");
  el.className = `chat-msg ${role}`;
  el.textContent = text;
  chatMessages.appendChild(el);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return el;
}

async function fetchChatMessages() {
  if (!sb || !chatMessages) return;
  const { data, error } = await sb
    .from("chat_messages")
    .select("id, sender, message, created_at")
    .eq("session_id", chatSessionId)
    .order("created_at", { ascending: true });

  if (error || !Array.isArray(data)) return;

  for (const row of data) {
    if (renderedMessageIds.has(row.id)) continue;
    renderedMessageIds.add(row.id);
    appendChatMessage(row.message, row.sender === "admin" ? "bot" : "user");
  }
}

function startChatPolling() {
  if (chatPollTimer) return;
  fetchChatMessages();
  chatPollTimer = setInterval(fetchChatMessages, 5000);
}

function stopChatPolling() {
  if (!chatPollTimer) return;
  clearInterval(chatPollTimer);
  chatPollTimer = null;
}

function setStatusStyle(el, tone = "neutral") {
  if (!el) return;
  el.classList.remove("status-error", "status-ok");
  if (tone === "error") el.classList.add("status-error");
  if (tone === "ok") el.classList.add("status-ok");
}

function setAuthMessage(msg, tone = "neutral") {
  if (!authStatus) return;
  authStatus.textContent = msg;
  setStatusStyle(authStatus, tone);
}

function setUploadMessage(msg, tone = "neutral") {
  if (!uploadStatus) return;
  uploadStatus.textContent = msg;
  setStatusStyle(uploadStatus, tone);
}

function setDocsMessage(msg, tone = "neutral") {
  if (!docsStatus) return;
  docsStatus.textContent = msg;
  setStatusStyle(docsStatus, tone);
}

function setProfileMessage(msg, tone = "neutral") {
  if (!profileStatus) return;
  profileStatus.textContent = msg;
  setStatusStyle(profileStatus, tone);
}

function setCheckoutMessage(msg, tone = "neutral") {
  if (!checkoutStatus) return;
  checkoutStatus.textContent = msg;
  setStatusStyle(checkoutStatus, tone);
}

function setQuotesMessage(msg, tone = "neutral") {
  if (!quotesStatus) return;
  quotesStatus.textContent = msg;
  setStatusStyle(quotesStatus, tone);
}

async function startStripeCheckout(orderId, triggerBtn = null) {
  if (!sb) return setCheckoutMessage("Supabase SDK failed to load.", "error");

  const {
    data: { session },
  } = await sb.auth.getSession();
  const accessToken = session?.access_token;
  if (!accessToken) {
    return setCheckoutMessage("Please sign in again before checking out.", "error");
  }

  setCheckoutMessage("Redirecting to secure Stripe checkout...");
  if (triggerBtn) triggerBtn.disabled = true;

  try {
    const res = await fetch("/api/create-checkout-session", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ type: "translation", orderId }),
    });

    const data = await res.json();
    if (!res.ok || !data.url) {
      setCheckoutMessage(data.error || "Could not start checkout. Please try again.", "error");
      if (triggerBtn) triggerBtn.disabled = false;
      return;
    }

    window.location.href = data.url;
  } catch {
    setCheckoutMessage("Network error starting checkout. Please try again.", "error");
    if (triggerBtn) triggerBtn.disabled = false;
  }
}

async function startCustomQuoteCheckout(quoteId, paymentOption, triggerBtn = null) {
  if (!sb) return setQuotesMessage("Supabase SDK failed to load.", "error");

  const {
    data: { session },
  } = await sb.auth.getSession();
  const accessToken = session?.access_token;
  if (!accessToken) {
    return setQuotesMessage("Please sign in again before checking out.", "error");
  }

  setQuotesMessage("Redirecting to secure Stripe checkout...");
  if (triggerBtn) triggerBtn.disabled = true;

  try {
    const res = await fetch("/api/create-checkout-session", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        type: "custom",
        quoteId,
        paymentOption,
      }),
    });

    const data = await res.json();
    if (!res.ok || !data.url) {
      setQuotesMessage(data.error || "Could not start checkout. Please try again.", "error");
      if (triggerBtn) triggerBtn.disabled = false;
      return;
    }

    window.location.href = data.url;
  } catch {
    setQuotesMessage("Network error starting checkout. Please try again.", "error");
    if (triggerBtn) triggerBtn.disabled = false;
  }
}

async function loadDocumentOrders(userId) {
  if (!sb || !userId || !ordersPayList) return;
  setCheckoutMessage("Loading orders...");
  ordersPayList.innerHTML = "";

  const { data, error } = await sb
    .from("document_orders")
    .select("id, file_name, pages, status, invoice_url, receipt_url, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    setCheckoutMessage(`Could not load orders: ${error.message}`, "error");
    return;
  }

  const orders = Array.isArray(data) ? data : [];
  if (!orders.length) {
    setCheckoutMessage("No document orders yet. Upload a document first for review.");
    return;
  }

  setCheckoutMessage("");

  for (const order of orders) {
    const li = document.createElement("li");
    li.style.cssText =
      "display: flex; justify-content: space-between; align-items: center; gap: 0.75rem; flex-wrap: wrap; border: 1px solid var(--border); border-radius: 10px; padding: 0.85rem 1rem; background: rgba(9, 13, 22, 0.72);";

    const pages = Number(order.pages) || 0;
    const total = pages > 0 ? (pages * TRANSLATION_PRICE_PER_PAGE).toFixed(2) : null;
    const status = String(order.status || "pending_review");

    const info = document.createElement("div");
    let detailText = "Pending page-count review";
    if (status === "awaiting_payment" && total) {
      detailText = `${pages} page(s) — $${total} USD (before tax)`;
    } else if (status === "paid") {
      detailText = pages > 0 ? `Paid (${pages} page(s))` : "Paid";
    } else if (status === "completed") {
      detailText = "Completed";
    }

    info.innerHTML = `<strong>${escapeHtml(order.file_name)}</strong><div class="muted" style="font-size: 0.85rem;">${escapeHtml(detailText)}</div>`;
    li.appendChild(info);

    const actions = document.createElement("div");
    actions.style.cssText = "display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap;";

    if (status === "awaiting_payment" && pages > 0) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-primary";
      btn.textContent = "Pay with Stripe";
      btn.addEventListener("click", () => startStripeCheckout(order.id, btn));
      actions.appendChild(btn);
    } else {
      const badge = document.createElement("span");
      badge.className = `status-badge ${status === "paid" || status === "completed" ? "status-done" : "status-queue"}`;
      badge.textContent =
        status === "paid"
          ? "Paid"
          : status === "completed"
          ? "Completed"
          : "Pending Review";
      actions.appendChild(badge);
    }

    const docUrl = order.invoice_url || order.receipt_url;
    if (docUrl) {
      const invLink = document.createElement("a");
      invLink.className = "download-btn";
      invLink.href = docUrl;
      invLink.target = "_blank";
      invLink.rel = "noopener noreferrer";
      invLink.textContent = "Invoice / Receipt";
      actions.appendChild(invLink);
    }

    li.appendChild(actions);
    ordersPayList.appendChild(li);
  }
}

async function loadProjectQuotes(userId) {
  if (!sb || !userId || !quotesPayList) return;
  setQuotesMessage("Loading custom quotes...");
  quotesPayList.innerHTML = "";

  const { data, error } = await sb
    .from("project_quotes")
    .select(
      "id, project_title, total_amount_cents, deposit_amount_cents, paid_amount_cents, payment_option, status, invoice_url, receipt_url, created_at"
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    setQuotesMessage(`Could not load quotes: ${error.message}`, "error");
    return;
  }

  const quotes = Array.isArray(data) ? data : [];
  if (!quotes.length) {
    setQuotesMessage("No custom website or app quotes yet.");
    return;
  }

  setQuotesMessage("");

  for (const quote of quotes) {
    const totalCents = Number(quote.total_amount_cents) || 0;
    const paidCents = Number(quote.paid_amount_cents) || 0;
    const depositCents =
      Number(quote.deposit_amount_cents) > 0
        ? Number(quote.deposit_amount_cents)
        : Math.round(totalCents * 0.5);
    const remainingCents = Math.max(0, totalCents - paidCents);
    const status = String(quote.status || "pending_approval");

    const li = document.createElement("li");
    li.style.cssText =
      "display: flex; justify-content: space-between; align-items: center; gap: 0.75rem; flex-wrap: wrap; border: 1px solid var(--border); border-radius: 10px; padding: 0.9rem 1rem; background: rgba(9, 13, 22, 0.72);";

    const info = document.createElement("div");
    let breakdown = `Total: ${formatCents(totalCents)}`;
    if (status === "deposit_paid") {
      breakdown = `Total: ${formatCents(totalCents)} • Paid: ${formatCents(paidCents)} • Remaining Balance: ${formatCents(remainingCents)}`;
    } else if (status === "awaiting_payment") {
      breakdown = `Total: ${formatCents(totalCents)} • 50% Deposit: ${formatCents(depositCents)}`;
    } else if (status === "paid" || status === "completed") {
      breakdown = `Total: ${formatCents(totalCents)} • Paid in Full`;
    }

    info.innerHTML = `<strong>${escapeHtml(quote.project_title || "Custom Project")}</strong><div class="muted" style="font-size: 0.85rem;">${escapeHtml(breakdown)}</div>`;
    li.appendChild(info);

    const actions = document.createElement("div");
    actions.style.cssText = "display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap;";

    if (status === "awaiting_payment" && totalCents > 0) {
      const depositBtn = document.createElement("button");
      depositBtn.type = "button";
      depositBtn.className = "btn btn-primary";
      depositBtn.textContent = `Pay 50% Deposit (${formatCents(depositCents)})`;
      depositBtn.addEventListener("click", () =>
        startCustomQuoteCheckout(quote.id, "deposit_50", depositBtn)
      );

      const fullBtn = document.createElement("button");
      fullBtn.type = "button";
      fullBtn.className = "btn btn-secondary";
      fullBtn.textContent = `Pay in Full (${formatCents(totalCents)})`;
      fullBtn.addEventListener("click", () =>
        startCustomQuoteCheckout(quote.id, "full_100", fullBtn)
      );

      actions.appendChild(depositBtn);
      actions.appendChild(fullBtn);
    } else if (status === "deposit_paid" && remainingCents > 0) {
      const balanceBtn = document.createElement("button");
      balanceBtn.type = "button";
      balanceBtn.className = "btn btn-primary";
      balanceBtn.textContent = `Pay Remaining (${formatCents(remainingCents)})`;
      balanceBtn.addEventListener("click", () =>
        startCustomQuoteCheckout(quote.id, "remaining_balance", balanceBtn)
      );
      actions.appendChild(balanceBtn);
    } else {
      const badge = document.createElement("span");
      const doneLike = status === "paid" || status === "completed";
      badge.className = `status-badge ${doneLike ? "status-done" : "status-queue"}`;
      const labels = {
        pending_approval: "Pending Approval",
        deposit_paid: "Deposit Paid",
        paid: "Paid in Full",
        in_progress: "In Progress",
        completed: "Completed",
      };
      badge.textContent = labels[status] || "Pending";
      actions.appendChild(badge);
    }

    const quoteDocUrl = quote.invoice_url || quote.receipt_url;
    if (quoteDocUrl) {
      const invLink = document.createElement("a");
      invLink.className = "download-btn";
      invLink.href = quoteDocUrl;
      invLink.target = "_blank";
      invLink.rel = "noopener noreferrer";
      invLink.textContent = "Invoice / Receipt";
      actions.appendChild(invLink);
    }

    li.appendChild(actions);
    quotesPayList.appendChild(li);
  }
}

function setResetFormOpen(isOpen) {
  if (!resetPasswordForm) return;
  resetPasswordForm.hidden = !isOpen;
  resetPasswordForm.setAttribute("aria-hidden", String(!isOpen));
  forgotPasswordBtn?.setAttribute("aria-expanded", String(isOpen));

  if (isOpen) {
    const loginEmail = document.querySelector("#login-email")?.value?.trim() || "";
    const resetEmailInput = document.querySelector("#reset-email");
    if (resetEmailInput && loginEmail && !resetEmailInput.value) {
      resetEmailInput.value = loginEmail;
    }
    resetEmailInput?.focus();
  }
}

function switchAuthTab(mode) {
  const isSignup = mode === "signup";
  if (loginPanel) loginPanel.hidden = isSignup;
  if (signupPanel) signupPanel.hidden = !isSignup;
  setResetFormOpen(false);

  tabLogin?.setAttribute("aria-selected", String(!isSignup));
  tabSignup?.setAttribute("aria-selected", String(isSignup));

  tabLogin?.classList.toggle("btn-primary", !isSignup);
  tabLogin?.classList.toggle("btn-secondary", isSignup);
  tabSignup?.classList.toggle("btn-primary", isSignup);
  tabSignup?.classList.toggle("btn-secondary", !isSignup);
  setAuthMessage("");
}

function togglePortalTab(tab, forceOpen = false) {
  const nextTab = !forceOpen && activePortalTab === tab ? null : tab;
  activePortalTab = nextTab;

  const isUpload = nextTab === "upload";
  const isDocs = nextTab === "docs";
  const isPay = nextTab === "pay";

  if (portalViewUpload) {
    portalViewUpload.hidden = !isUpload;
    portalViewUpload.classList.toggle("portal-dropdown", isUpload);
  }
  if (portalViewDocs) {
    portalViewDocs.hidden = !isDocs;
    portalViewDocs.classList.toggle("portal-dropdown", isDocs);
  }
  if (portalViewPay) {
    portalViewPay.hidden = !isPay;
    portalViewPay.classList.toggle("portal-dropdown", isPay);
  }

  const map = [
    [portalTabUpload, isUpload],
    [portalTabDocs, isDocs],
    [portalTabPay, isPay],
  ];
  for (const [btn, active] of map) {
    btn?.setAttribute("aria-selected", String(active));
    btn?.setAttribute("aria-expanded", String(active));
    btn?.classList.toggle("btn-primary", active);
    btn?.classList.toggle("btn-secondary", !active);
  }

  if (isDocs && currentUser) {
    loadUserDocuments(currentUser.id);
  }
  if (isPay && currentUser) {
    loadDocumentOrders(currentUser.id);
    loadProjectQuotes(currentUser.id);
  }
}

async function getSignedUrl(objectPath, download = false) {
  if (!sb) return null;
  const opts = download ? { download: true } : undefined;
  const { data, error } = await sb.storage
    .from(STORAGE_BUCKET)
    .createSignedUrl(objectPath, 60 * 60, opts);
  return error ? null : data?.signedUrl || null;
}

async function handleRemoveDocument(item, order, triggerBtn) {
  if (!sb || !currentUser) return;
  const displayName = order?.file_name || getCleanDisplayName(item.name);
  const confirmed = window.confirm(
    `Remove "${displayName}"? This will delete the uploaded file so you can submit the correct one.`
  );
  if (!confirmed) return;

  if (triggerBtn) triggerBtn.disabled = true;
  setDocsMessage(`Removing ${displayName}...`);

  const filePath = order?.file_path || `${currentUser.id}/${item.name}`;
  const { error: storageErr } = await sb.storage
    .from(STORAGE_BUCKET)
    .remove([filePath]);

  if (storageErr) {
    if (triggerBtn) triggerBtn.disabled = false;
    return setDocsMessage(`Could not remove file: ${storageErr.message}`, "error");
  }

  if (order?.id) {
    const { error: dbErr } = await sb
      .from("document_orders")
      .delete()
      .eq("id", order.id)
      .eq("user_id", currentUser.id);

    if (dbErr) {
      if (triggerBtn) triggerBtn.disabled = false;
      return setDocsMessage(`File removed, but could not delete order: ${dbErr.message}`, "error");
    }
  }

  setDocsMessage(`Removed "${displayName}".`, "ok");
  await loadUserDocuments(currentUser.id);
  await loadDocumentOrders(currentUser.id);
}

async function loadUserDocuments(userId) {
  if (!sb || !userId) return;
  if (myDocsList) myDocsList.innerHTML = "";
  setDocsMessage("Loading documents...");

  const [storageRes, ordersRes] = await Promise.all([
    sb.storage
      .from(STORAGE_BUCKET)
      .list(userId, { limit: 100, sortBy: { column: "created_at", order: "desc" } }),
    sb
      .from("document_orders")
      .select("id, file_path, file_name, pages, status, created_at")
      .eq("user_id", userId),
  ]);

  if (storageRes.error) {
    setDocsMessage(`Could not load files: ${storageRes.error.message}`, "error");
    return;
  }

  const allItems = (storageRes.data || []).filter(
    (item) => item.name && item.name !== ".emptyFolderPlaceholder"
  );

  const ordersByPath = new Map();
  for (const order of ordersRes.data || []) {
    if (order.file_path) ordersByPath.set(order.file_path, order);
  }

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

  if (!clientFiles.length) {
    setDocsMessage("No uploaded documents yet. Use Upload a New Document to get started.");
    return;
  }

  setDocsMessage("");

  if (myDocsList) {
    for (const item of clientFiles) {
      const objectPath = `${userId}/${item.name}`;
      const order = ordersByPath.get(objectPath) || null;
      const doneItem = doneByOriginal.get(item.name);
      const isDone = Boolean(doneItem);
      const orderStatus = String(order?.status || "pending_review");
      const canModify =
        !isDone && (orderStatus === "pending_review" || orderStatus === "awaiting_payment");

      const displayName = order?.file_name || getCleanDisplayName(item.name);
      const dateStr = item.created_at
        ? new Date(item.created_at).toLocaleDateString()
        : "Recent";

      const li = document.createElement("li");
      li.style.cssText =
        "display: flex; justify-content: space-between; align-items: center; gap: 0.75rem; flex-wrap: wrap; border: 1px solid var(--border); border-radius: 12px; padding: 0.9rem 1.05rem; background: rgba(14, 22, 36, 0.72);";

      const left = document.createElement("div");
      left.style.cssText = "display: grid; gap: 0.3rem;";

      const title = document.createElement("strong");
      title.textContent = displayName;
      left.appendChild(title);

      const metaRow = document.createElement("div");
      metaRow.style.cssText =
        "display: flex; align-items: center; gap: 0.65rem; flex-wrap: wrap; font-size: 0.85rem;";

      const dateSpan = document.createElement("span");
      dateSpan.className = "muted";
      dateSpan.textContent = `Uploaded ${dateStr}`;
      metaRow.appendChild(dateSpan);

      const viewBtn = document.createElement("button");
      viewBtn.type = "button";
      viewBtn.className = "link-btn";
      viewBtn.style.fontSize = "0.85rem";
      viewBtn.textContent = "View";
      viewBtn.addEventListener("click", async () => {
        const url = await getSignedUrl(objectPath, false);
        if (url) {
          window.open(url, "_blank", "noopener,noreferrer");
        } else {
          setDocsMessage("Could not open preview link.", "error");
        }
      });
      metaRow.appendChild(viewBtn);

      if (canModify) {
        const replaceBtn = document.createElement("button");
        replaceBtn.type = "button";
        replaceBtn.className = "link-btn";
        replaceBtn.style.fontSize = "0.85rem";
        replaceBtn.textContent = "Replace";
        replaceBtn.addEventListener("click", () => {
          pendingReplaceTarget = { item, order, oldPath: objectPath, displayName };
          if (replaceFileInput) {
            replaceFileInput.value = "";
            replaceFileInput.click();
          }
        });
        metaRow.appendChild(replaceBtn);

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "link-btn";
        removeBtn.style.cssText = "font-size: 0.85rem; color: #f87171;";
        removeBtn.textContent = "Remove";
        removeBtn.addEventListener("click", () => handleRemoveDocument(item, order, removeBtn));
        metaRow.appendChild(removeBtn);
      }

      left.appendChild(metaRow);
      li.appendChild(left);

      const right = document.createElement("div");
      right.style.cssText = "display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap;";

      const badge = document.createElement("span");
      if (isDone) {
        badge.className = "status-badge status-done";
        badge.textContent = "Done — Ready to Download";
      } else if (orderStatus === "paid") {
        badge.className = "status-badge status-done";
        badge.textContent = "Paid — In Progress";
      } else if (orderStatus === "awaiting_payment") {
        badge.className = "status-badge status-queue";
        badge.textContent = "Awaiting Payment";
      } else {
        badge.className = "status-badge status-queue";
        badge.textContent = "Received — In Queue";
      }
      right.appendChild(badge);

      if (isDone) {
        const url = await getSignedUrl(`${userId}/${doneItem.name}`, true);
        if (url) {
          const link = document.createElement("a");
          link.className = "download-btn";
          link.href = url;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.textContent = "Download";
          right.appendChild(link);
        }
      }

      li.appendChild(right);
      myDocsList.appendChild(li);
    }
  }
}

replaceFileInput?.addEventListener("change", async () => {
  const file = replaceFileInput.files?.[0];
  const target = pendingReplaceTarget;
  pendingReplaceTarget = null;

  if (!file || !target || !sb || !currentUser) return;

  if (file.size > MAX_BYTES) {
    return setDocsMessage(`${file.name} exceeds the 25 MB limit.`, "error");
  }
  if (!isAllowedFile(file)) {
    return setDocsMessage(`${file.name} is an unsupported file type.`, "error");
  }

  setDocsMessage(`Replacing "${target.displayName}" with "${file.name}"...`);

  const newPath = `${currentUser.id}/${Date.now()}-${sanitizeFileName(file.name)}`;
  const { error: uploadErr } = await sb.storage
    .from(STORAGE_BUCKET)
    .upload(newPath, file, { upsert: false });

  if (uploadErr) {
    return setDocsMessage(`Replacement upload failed: ${uploadErr.message}`, "error");
  }

  if (target.order?.id) {
    const { error: updateErr } = await sb
      .from("document_orders")
      .update({
        file_path: newPath,
        file_name: file.name,
        pages: null,
        status: "pending_review",
      })
      .eq("id", target.order.id)
      .eq("user_id", currentUser.id);

    if (updateErr) {
      await sb.storage.from(STORAGE_BUCKET).remove([newPath]).catch(() => {});
      return setDocsMessage(`Could not update order: ${updateErr.message}`, "error");
    }
  } else {
    await sb.from("document_orders").insert({
      user_id: currentUser.id,
      user_email: currentUser.email || null,
      file_path: newPath,
      file_name: file.name,
      status: "pending_review",
    });
  }

  await sb.storage.from(STORAGE_BUCKET).remove([target.oldPath]).catch(() => {});

  setDocsMessage(`Replaced with "${file.name}". It is back in queue for page-count review.`, "ok");
  await loadUserDocuments(currentUser.id);
  await loadDocumentOrders(currentUser.id);
});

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
    chatStatus.textContent = signedIn ? "Live support ready" : "Online";
  }
  if (signedIn && activePortalTab === null) {
    togglePortalTab("upload", true);
  }
}

async function handleLogout() {
  if (sb) await sb.auth.signOut().catch(() => {});
  if (fileList) fileList.innerHTML = "";
  if (ordersPayList) ordersPayList.innerHTML = "";
  if (quotesPayList) quotesPayList.innerHTML = "";
  if (myDocsList) myDocsList.innerHTML = "";
  activePortalTab = null;
  setUploadMessage("");
  setDocsMessage("");
  setProfileMessage("");
  setCheckoutMessage("");
  setQuotesMessage("");
  setLoggedInUI(null);
  switchAuthTab("login");
  setAuthMessage("Signed out.", "ok");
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
    startChatPolling();
  } else {
    stopChatPolling();
  }
}

document.querySelectorAll(".toggle-pw-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const targetId = btn.getAttribute("data-target");
    const input = targetId ? document.getElementById(targetId) : null;
    if (!input) return;
    const nextVisible = input.type === "password";
    input.type = nextVisible ? "text" : "password";
    btn.textContent = nextVisible ? "Hide" : "Show";
  });
});

forgotPasswordBtn?.addEventListener("click", () => {
  const isOpen = resetPasswordForm ? resetPasswordForm.hidden : false;
  setResetFormOpen(isOpen);
});

cancelResetBtn?.addEventListener("click", () => {
  setResetFormOpen(false);
});

resetPasswordForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!sb) return setAuthMessage("Supabase SDK failed to load.", "error");

  const email = document.querySelector("#reset-email")?.value?.trim() || "";
  if (!email) return setAuthMessage("Enter your account email first.", "error");

  if (resetSubmitBtn) resetSubmitBtn.disabled = true;
  setAuthMessage("Sending reset link...");

  const { error } = await sb.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/login.html`,
  });

  if (resetSubmitBtn) resetSubmitBtn.disabled = false;
  if (error) return setAuthMessage(error.message, "error");

  setAuthMessage("Password reset link sent. Check your inbox.", "ok");
  setResetFormOpen(false);
});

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
  const message = chatInput?.value.trim();
  if (!message || !sb) return;

  chatInput.value = "";
  if (chatStatus) chatStatus.textContent = "Sending...";

  const { data, error } = await sb
    .from("chat_messages")
    .insert({
      session_id: chatSessionId,
      user_id: currentUser?.id || null,
      user_email: currentUser?.email || null,
      sender: "client",
      message,
    })
    .select("id, sender, message")
    .single();

  if (error) {
    appendChatMessage("Could not send message. Please try again.", "bot");
    if (chatStatus) chatStatus.textContent = "Offline";
    return;
  }

  if (data) {
    renderedMessageIds.add(data.id);
    appendChatMessage(data.message, "user");
  }
  if (chatStatus) chatStatus.textContent = "Message sent — we'll reply shortly";
});

tabLogin?.addEventListener("click", () => switchAuthTab("login"));
tabSignup?.addEventListener("click", () => switchAuthTab("signup"));

portalTabUpload?.addEventListener("click", () => togglePortalTab("upload"));
portalTabDocs?.addEventListener("click", () => togglePortalTab("docs"));
portalTabPay?.addEventListener("click", () => togglePortalTab("pay"));
refreshFilesBtn?.addEventListener("click", () => {
  if (currentUser) loadUserDocuments(currentUser.id);
});
refreshOrdersBtn?.addEventListener("click", () => {
  if (currentUser) {
    loadDocumentOrders(currentUser.id);
    loadProjectQuotes(currentUser.id);
  }
});

loginForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!sb) return setAuthMessage("Supabase SDK failed to load.", "error");

  const email = document.querySelector("#login-email")?.value?.trim() || "";
  const password = document.querySelector("#login-password")?.value || "";

  if (loginSubmitBtn) loginSubmitBtn.disabled = true;
  setAuthMessage("Signing in...");

  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (loginSubmitBtn) loginSubmitBtn.disabled = false;
  if (error) return setAuthMessage(error.message, "error");

  setLoggedInUI(data.user);
  setAuthMessage(`Signed in as ${data.user?.email || email}.`, "ok");
});

signupForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!sb) return setAuthMessage("Supabase SDK failed to load.", "error");

  const name = document.querySelector("#signup-name")?.value?.trim() || "";
  const email = document.querySelector("#signup-email")?.value?.trim() || "";
  const password = document.querySelector("#signup-password")?.value || "";
  const confirm = document.querySelector("#signup-password-confirm")?.value || "";
  const consent = Boolean(document.querySelector("#signup-consent")?.checked);

  if (password.length < 8) {
    return setAuthMessage("Password must be at least 8 characters.", "error");
  }
  if (password !== confirm) {
    return setAuthMessage("Passwords do not match.", "error");
  }
  if (!consent) {
    return setAuthMessage("Please accept the Terms of Service and Privacy Policy.", "error");
  }

  if (signupSubmitBtn) signupSubmitBtn.disabled = true;
  setAuthMessage("Creating account...");

  const { data, error } = await sb.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: name },
      emailRedirectTo: `${window.location.origin}/login.html`,
    },
  });

  if (signupSubmitBtn) signupSubmitBtn.disabled = false;
  if (error) return setAuthMessage(error.message, "error");

  if (data.session) {
    setLoggedInUI(data.user);
    setAuthMessage(`Account created for ${data.user?.email || email}.`, "ok");
  } else {
    setAuthMessage("Check your email to confirm your account before logging in.", "ok");
  }
});

profileForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!sb) return setProfileMessage("Supabase SDK failed to load.", "error");

  const fullName = profileNameInput?.value?.trim() || "";
  setProfileMessage("Saving name...");

  const { data, error } = await sb.auth.updateUser({
    data: { full_name: fullName },
  });
  if (error) return setProfileMessage(`Could not update name: ${error.message}`, "error");

  setLoggedInUI(data.user);
  setProfileMessage("Display name updated.", "ok");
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
  if (!sb) return setUploadMessage("Supabase SDK failed to load.", "error");

  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) return setUploadMessage("Please log in before uploading.", "error");

  const files = Array.from(fileInput?.files || []);
  if (!files.length) return setUploadMessage("Select at least one file.", "error");

  for (const file of files) {
    if (file.size > MAX_BYTES) {
      return setUploadMessage(`${file.name} exceeds the 25 MB limit.`, "error");
    }
    if (!isAllowedFile(file)) {
      return setUploadMessage(`${file.name} is an unsupported file type.`, "error");
    }
  }

  if (uploadSubmitBtn) uploadSubmitBtn.disabled = true;
  setUploadMessage("Uploading files...");

  for (const file of files) {
    const objectPath = `${user.id}/${Date.now()}-${sanitizeFileName(file.name)}`;
    const { error } = await sb.storage
      .from(STORAGE_BUCKET)
      .upload(objectPath, file, { upsert: false });

    if (error) {
      if (uploadSubmitBtn) uploadSubmitBtn.disabled = false;
      return setUploadMessage(`Upload failed: ${error.message}`, "error");
    }

    const { error: orderErr } = await sb.from("document_orders").insert({
      user_id: user.id,
      user_email: user.email || null,
      file_path: objectPath,
      file_name: file.name,
      status: "pending_review",
    });

    if (orderErr) {
      if (uploadSubmitBtn) uploadSubmitBtn.disabled = false;
      return setUploadMessage(
        `File uploaded, but could not create order record: ${orderErr.message}`,
        "error"
      );
    }
  }

  if (uploadSubmitBtn) uploadSubmitBtn.disabled = false;
  setUploadMessage(
    `Uploaded ${files.length} file(s) securely. Track progress in My Documents or complete checkout under Pay & Checkout.`,
    "ok"
  );
  await loadUserDocuments(user.id);
  await loadDocumentOrders(user.id);
});

async function initSession() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("mode") === "signup") {
    switchAuthTab("signup");
  } else {
    setResetFormOpen(false);
  }

  if (paymentBanner) {
    const paymentState = params.get("payment");
    if (paymentState === "success") {
      paymentBanner.textContent = "Payment received! Thank you — your order is now confirmed.";
      setStatusStyle(paymentBanner, "ok");
    } else if (paymentState === "cancelled") {
      paymentBanner.textContent = "Checkout was cancelled. You can complete payment anytime under Pay & Checkout.";
      setStatusStyle(paymentBanner, "error");
    }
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

(function initContactTopic() {
  const topicSelect = document.querySelector("#contact-topic");
  if (!topicSelect) return;

  const topic = new URLSearchParams(window.location.search).get("topic");
  const map = {
    web: "Web Services",
    app: "App Services",
    other: "Other Requests",
  };

  if (topic && map[topic.toLowerCase()]) {
    topicSelect.value = map[topic.toLowerCase()];
  }

  const contactForm = document.querySelector("#contact-form");
  contactForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.querySelector("#contact-name")?.value?.trim() || "";
    const email = document.querySelector("#contact-email")?.value?.trim() || "";
    const subject = topicSelect.value;
    const details = document.querySelector("#contact-message")?.value?.trim() || "";

    const body = [
      `Name: ${name}`,
      `Email: ${email}`,
      `Subject: ${subject}`,
      "",
      details,
    ].join("\n");

    window.location.href = `mailto:contact@transwebstudio.com?subject=${encodeURIComponent(
      `${subject} Inquiry —${name || "Client"}`
    )}&body=${encodeURIComponent(body)}`;
  });
})();

initSession();