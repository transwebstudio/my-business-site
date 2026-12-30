const SUPABASE_URL = "https://zgqclfbcswqsdavgizyk.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_rWGoDLQOk7xjgGnxCm3UlQ_yhe5RpWR";
const STORAGE_BUCKET = "translation-docs";
const DONE_PREFIX = "done-";
const CHAT_SESSION_KEY = "tws_chat_session_id";
const LANG_STORAGE_KEY = "tws_lang";
const TRANSLATION_PRICE_PER_PAGE = 26.99;
const MAX_BYTES = 25 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

const I18N = {
  es: {
    brand_title: "TRANSLATION & WEB STUDIO",
    brand_sub: "Sitios Web • Apps • Traducción Global",
    nav_home: "Inicio",
    nav_translation: "Traducción",
    nav_portal: "Portal de Clientes",
    nav_portal_signed_in: "Portal de Clientes (Sesión iniciada)",
    nav_logout: "Cerrar sesión",
    nav_contact: "Contacto",
    nav_chat: "Chat",
    footer_copy: "© 2026 Translation & Web Studio. Todos los derechos reservados.",
    lang_toggle_to_es: "ES",
    lang_toggle_to_en: "EN",
    chat_title: "Servicio al cliente",
    chat_portal_title: "Servicio al cliente",
    chat_status_online: "En línea",
    chat_status_live: "Soporte en vivo listo",
    chat_status_sending: "Enviando...",
    chat_status_sent: "Mensaje enviado — responderemos pronto",
    chat_status_offline: "Sin conexión",
    chat_welcome_home: "¡Hola! Envía un mensaje aquí y te responderemos directamente en este chat.",
    chat_welcome_portal: "¡Bienvenido! Pregunta por tus documentos subidos, estado de traducción o cotizaciones.",
    chat_placeholder_home: "Escribe tu mensaje...",
    chat_placeholder_portal: "Pregunta sobre tus archivos o cotización...",
    chat_placeholder_guest: "Inicia sesión para enviar mensajes...",
    chat_guest_notice_html:
      'Necesitas una cuenta de cliente para enviar mensajes en este chat. <a href="/login.html">Inicia sesión o crea una cuenta</a> para continuar.',
    chat_auth_required_error: "Inicia sesión o crea una cuenta para enviar mensajes en este chat.",
    chat_send: "Enviar",
    chat_send_error: "No se pudo enviar el mensaje. Inténtalo de nuevo.",

    // index.html
    home_title: "Translation & Web Studio",
    home_meta_desc: "Todo en un solo estudio: sitios web responsivos, aplicaciones móviles y traducción certificada de documentos inglés-español.",
    hero_title: "Todo en un solo estudio",
    hero_sub: "Comparte tus metas, cantidad de páginas o plazo y obtén un alcance y cotización claros.",
    hero_cta: "Iniciar un Proyecto",
    web_title: "Desarrollo Web",
    web_desc_html: "<em>¿Necesitas un sitio web profesional?</em> Sitios limpios y responsivos para empresas y profesionales con opciones multiidioma en inglés y español para atraer más clientes.",
    web_li_1: "Sitios de generación de clientes",
    web_li_2: "Sitios de comercio electrónico",
    web_li_3: "Sitios de reservas y citas",
    web_li_4: "Sitios de portafolio",
    web_cta: "Cotizar servicios web →",
    tr_title: "Traducción Certificada de Documentos Inglés y Español",
    tr_meta_html: "<em>Mejor precio:</em> Traducción certificada por $26.99 por página.<br /><em>Tiempo de entrega:</em> 5 a 24 horas.",
    tr_desc: "Traducimos y certificamos documentos en inglés y español, incluyendo:",
    tr_li_1: "Actas y registros civiles",
    tr_li_2: "Documentos de identidad y viaje",
    tr_li_3: "Pruebas de respaldo",
    tr_li_4: "Traducciones certificadas compatibles con USCIS",
    tr_cta: "Detalles y subida de archivos →",
    app_title: "Servicios de Apps",
    app_desc: "Lleva tu negocio al siguiente nivel. Una aplicación móvil dedicada es la mejor forma de lograrlo: facilita que los clientes te compren directamente y fideliza tu clientela.",
    app_li_1: "Apps de servicios y reservas",
    app_li_2: "Apps de comercio y pedidos",
    app_li_3: "Apps bajo demanda",
    app_li_4: "Apps de salud y bienestar",
    app_li_5: "Apps utilitarias y de IA",
    app_cta: "Cotizar servicios de apps →",
    bottom_title: "¿Listo para lanzar tu primer sitio web o app?",
    bottom_desc: "Comparte tus metas e ideas, y crearemos un sitio o app a medida para atraer más clientes a tu negocio.",

    // contact.html
    contact_page_title: "Contacto — Translation & Web Studio",
    contact_heading: "Contáctanos",
    contact_intro_html: 'Elige un asunto abajo para enviar un correo a <a href="mailto:contact@transwebstudio.com">contact@transwebstudio.com</a>, o abre <strong>Chat</strong> en el encabezado para soporte en vivo.',
    contact_label_name: "Nombre",
    contact_label_email: "Correo electrónico",
    contact_label_topic: "Asunto",
    contact_topic_web: "Servicios Web",
    contact_topic_app: "Servicios de Apps",
    contact_topic_other: "Otras Solicitudes",
    contact_label_message: "Detalles del proyecto",
    contact_submit: "Enviar Correo",
    contact_mail_name: "Nombre",
    contact_mail_email: "Correo electrónico",
    contact_mail_subject: "Asunto",
    contact_mail_inquiry: "Consulta",

    // login.html & translation.html
    auth_page_title: "Cuenta de Cliente y Subida Segura — Translation & Web Studio",
    tab_login: "Iniciar Sesión",
    tab_signup: "Crear Cuenta",
    login_heading: "Inicio de Sesión de Cliente",
    login_sub: "Inicia sesión para acceder a tu área segura de subida de documentos.",
    label_email: "Correo electrónico",
    label_password: "Contraseña",
    show_pw: "Mostrar",
    hide_pw: "Ocultar",
    forgot_pw: "¿Olvidaste tu contraseña?",
    login_submit: "Iniciar Sesión",
    reset_hint: "Ingresa el correo de tu cuenta y te enviaremos un enlace para restablecer la contraseña.",
    reset_email_label: "Correo de la Cuenta",
    reset_submit: "Enviar Enlace",
    reset_cancel: "Cancelar",
    signup_heading: "Crear Cuenta de Cliente",
    label_full_name: "Nombre Completo",
    password_hint: "Usa al menos 8 caracteres.",
    label_confirm_pw: "Confirmar Contraseña",
    consent_html: 'Acepto los <a href="#terms" data-open-details="terms-details">Términos de Servicio</a> y la <a href="#privacy" data-open-details="privacy-details">Política de Privacidad</a>, incluyendo la <strong>política de retención de 90 días</strong>, y autorizo el procesamiento de mis archivos para traducción certificada.',
    signup_submit: "Crear Cuenta",
    privacy_summary: "Política de Privacidad y Retención de 90 Días",
    terms_summary: "Términos de Servicio",
    portal_heading: "Portal de Clientes",
    portal_tab_upload: "Subir un Nuevo Documento",
    portal_tab_docs: "Mis Documentos",
    portal_tab_pay: "Pago y Caja",
    upload_files_label: "Seleccionar Archivos (PDF, JPG, PNG, DOC, DOCX — máx. 25 MB c/u)",
    upload_submit: "Subir Documentos",
    upload_retention_hint: "Los documentos subidos se conservan hasta por 90 días a menos que solicites su eliminación antes.",
    account_settings_summary: "Configuración de Cuenta (Nombre Visible)",
    display_name_label: "Nombre Visible",
    save_name_btn: "Guardar Nombre",
    docs_intro: "Sigue el progreso de tu traducción certificada, previsualiza archivos o reemplaza/elimina cargas sin pagar (retención de 90 días).",
    refresh_btn: "Actualizar",
    doc_uploaded_prefix: "Subido",
    doc_view: "Ver",
    doc_replace: "Reemplazar",
    doc_remove: "Eliminar",
    doc_badge_done: "Listo — Descargar ahora",
    doc_badge_paid: "Pagado — En proceso",
    doc_badge_awaiting_payment: "Pendiente de pago",
    doc_badge_queue: "Recibido — En cola",
    doc_download: "Descargar",
    pay_with_stripe: "Paga aqui",
    order_completed: "Completado",
    order_loading: "Cargando órdenes...",
    order_load_error: "No se pudieron cargar las órdenes",
    order_empty: "Aún no hay órdenes de documentos. Sube un documento primero para revisión.",
    order_pending_review: "Revisión de páginas pendiente",
    order_awaiting_detail: "{pages} página(s) — ${total} USD (antes de impuestos)",
    order_paid_pages: "Pagado ({pages} página(s))",
    order_paid: "Pagado",
    order_badge_pending_review: "Revisión pendiente",
    invoice_receipt: "Factura / Recibo",
    orders_heading: "Órdenes de Traducción Certificada Listas para Pagar",
    orders_desc_html: "Tarifa fija de <strong>$26.99 por página</strong> para traducción certificada. Una vez que verifiquemos el número de páginas de tu documento, aparecerá un botón de <strong>Pagar con Stripe</strong> abajo.",
    quotes_heading: "Cotizaciones Personalizadas de Sitios Web y Apps",
    quotes_desc: "Los proyectos personalizados de sitios web y apps se cotizan según el alcance. Una vez aprobada tu cotización, podrás pagarla aquí o escribirnos por el chat del portal.",
    quote_loading: "Cargando cotizaciones personalizadas...",
    quote_load_error: "No se pudieron cargar las cotizaciones",
    quote_empty: "Aún no hay cotizaciones personalizadas de sitios web o apps.",
    quote_default_title: "Proyecto Personalizado",
    quote_total: "Total: {total}",
    quote_deposit_paid_detail: "Total: {total} • Pagado: {paid} • Saldo restante: {remaining}",
    quote_awaiting_detail: "Total: {total} • Depósito 50%: {deposit}",
    quote_paid_full_detail: "Total: {total} • Pagado en su totalidad",
    quote_pay_deposit: "Pagar Depósito 50% ({amount})",
    quote_pay_full: "Pagar en su Totalidad ({amount})",
    quote_pay_remaining: "Pagar Restante ({amount})",
    quote_status_pending_approval: "Pendiente de aprobación",
    quote_status_deposit_paid: "Depósito pagado",
    quote_status_paid: "Pagado en su totalidad",
    quote_status_in_progress: "En progreso",
    quote_status_completed: "Completado",
    quote_status_pending: "Pendiente",
    checkout_sdk_error: "El SDK de Supabase no se pudo cargar.",
    checkout_reauth: "Inicia sesión de nuevo antes de pagar.",
    checkout_redirecting: "Redirigiendo al pago seguro de Stripe...",
    checkout_error: "No se pudo iniciar el pago. Inténtalo de nuevo.",
    checkout_network_error: "Error de red al iniciar el pago. Inténtalo de nuevo.",
    payment_success: "¡Pago recibido! Gracias — tu orden ya está confirmada.",
    payment_cancelled: "El pago fue cancelado. Puedes completarlo cuando quieras en Pago y Caja.",
    docs_loading: "Cargando documentos...",
    docs_load_error: "No se pudieron cargar los archivos",
    docs_empty: "Aún no hay documentos subidos. Usa Subir un Nuevo Documento para comenzar.",
    docs_recent: "Reciente",
    docs_preview_error: "No se pudo abrir la vista previa.",
    docs_confirm_remove: '¿Eliminar "{name}"? Esto borrará el archivo subido para que puedas enviar el correcto.',
    docs_removing: "Eliminando {name}...",
    docs_remove_error: "No se pudo eliminar el archivo",
    docs_delete_order_error: "Archivo eliminado, pero no se pudo borrar la orden",
    docs_removed: 'Se eliminó "{name}".',
    docs_size_error: "{name} supera el límite de 25 MB.",
    docs_type_error: "{name} tiene un tipo de archivo no compatible.",
    docs_replacing: 'Reemplazando "{oldName}" con "{newName}"...',
    docs_replace_error: "Falló la subida del reemplazo",
    docs_update_order_error: "No se pudo actualizar la orden",
    docs_replaced: 'Reemplazado con "{name}". Volvió a la cola para revisión de páginas.',
    session_signed_in_as: "Sesión iniciada como {email}{displayName}",
    session_client_fallback: "cliente",
    session_signed_out: "Sesión cerrada.",
    auth_signing_in: "Iniciando sesión...",
    auth_pw_length: "La contraseña debe tener al menos 8 caracteres.",
    auth_pw_mismatch: "Las contraseñas no coinciden.",
    auth_consent_required: "Acepta los Términos de Servicio y la Política de Privacidad.",
    auth_creating_account: "Creando cuenta...",
    auth_account_created: "Cuenta creada para {email}.",
    auth_confirm_email: "Revisa tu correo para confirmar tu cuenta antes de iniciar sesión.",
    auth_enter_reset_email: "Ingresa primero el correo de tu cuenta.",
    auth_sending_reset: "Enviando enlace de restablecimiento...",
    auth_reset_sent: "Enlace de restablecimiento enviado. Revisa tu bandeja de entrada.",
    profile_saving: "Guardando nombre...",
    profile_save_error: "No se pudo actualizar el nombre",
    profile_saved: "Nombre visible actualizado.",
    upload_login_required: "Inicia sesión antes de subir archivos.",
    upload_select_file: "Selecciona al menos un archivo.",
    upload_uploading: "Subiendo archivos...",
    upload_failed: "Falló la subida",
    upload_order_error: "El archivo se subió, pero no se pudo crear el registro de la orden",
    upload_success: "Se subieron {count} archivo(s) de forma segura. Revisa el progreso en Mis Documentos o completa el pago en Pago y Caja.",
    file_too_large: " — demasiado grande",
    file_unsupported: " — tipo no compatible",
    cta_go_upload: "Ir a Subir",
    cta_create_upload: "Crear Cuenta y Subir",

    // translation.html
    tr_page_title: "Traducción Certificada de Documentos Inglés y Español — Translation & Web Studio",
    tr_page_desc: "Traducción certificada de documentos inglés-español compatible con USCIS desde $26.99 por página con entrega en 5 a 24 horas.",
    tr_page_heading: "Traducción Certificada de Documentos Inglés y Español",
    tr_page_sub: "Traducción escrita certificada de documentos con certificado de exactitud; no incluye interpretación de voz ni telefónica.",
    tr_pricing_html: "<strong>Precio:</strong> Traducción certificada por $26.99 por página.",
    tr_turnaround_html: "<strong>Tiempo de entrega:</strong> 5 a 24 horas para solicitudes estándar.",
    tr_docs_heading: "Documentos que traducimos y certificamos:",
    tr_doc_1: "Actas y registros civiles (certificados de nacimiento, matrimonio, divorcio)",
    tr_doc_2: "Documentos de identidad y viaje",
    tr_doc_3: "Pruebas de respaldo y documentación legal",
    tr_doc_4: "Traducciones certificadas compatibles con USCIS",
    tr_have_account: "¿Ya tienes cuenta? Inicia sesión",
    tr_chat_welcome: "¡Hola! Pregunta por traducción certificada inglés-español ($26.99/página, 5–24 h), sitios web o apps.",
  },
};

function getCurrentLang() {
  const saved = localStorage.getItem(LANG_STORAGE_KEY);
  return saved === "es" ? "es" : "en";
}

function t(key, fallback, vars = null) {
  let template =
    getCurrentLang() === "es" && Object.prototype.hasOwnProperty.call(I18N.es, key)
      ? I18N.es[key]
      : fallback;

  if (vars && typeof template === "string") {
    for (const [k, v] of Object.entries(vars)) {
      template = template.replaceAll(`{${k}}`, String(v));
    }
  }
  return template;
}

function cacheI18nOriginals() {
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    if (el.dataset.enText === undefined) el.dataset.enText = el.textContent;
  });
  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    if (el.dataset.enHtml === undefined) el.dataset.enHtml = el.innerHTML;
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    if (el.dataset.enPlaceholder === undefined) el.dataset.enPlaceholder = el.placeholder;
  });
  document.querySelectorAll("[data-i18n-content]").forEach((el) => {
    if (el.dataset.enContent === undefined) el.dataset.enContent = el.getAttribute("content") || "";
  });
}

function applyLanguage(lang) {
  const normalized = lang === "es" ? "es" : "en";
  localStorage.setItem(LANG_STORAGE_KEY, normalized);
  document.documentElement.lang = normalized;
  cacheI18nOriginals();

  const isEs = normalized === "es";
  const dict = I18N.es;

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    el.textContent = isEs && dict[key] !== undefined ? dict[key] : el.dataset.enText;
  });

  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    const key = el.getAttribute("data-i18n-html");
    el.innerHTML = isEs && dict[key] !== undefined ? dict[key] : el.dataset.enHtml;
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.getAttribute("data-i18n-placeholder");
    el.placeholder = isEs && dict[key] !== undefined ? dict[key] : el.dataset.enPlaceholder;
  });

  document.querySelectorAll("[data-i18n-content]").forEach((el) => {
    const key = el.getAttribute("data-i18n-content");
    const val = isEs && dict[key] !== undefined ? dict[key] : el.dataset.enContent;
    el.setAttribute("content", val);
  });

  document.querySelectorAll(".lang-pill").forEach((pill) => {
    pill.textContent = isEs ? dict.lang_toggle_to_en : dict.lang_toggle_to_es;
    pill.setAttribute("aria-pressed", String(isEs));
    pill.setAttribute("lang", isEs ? "en" : "es");
  });

  if (currentUser !== undefined) {
    setLoggedInUI(currentUser);
  }
  syncChatAuthGate(Boolean(currentUser));
  if (currentUser && activePortalTab === "docs") {
    loadUserDocuments(currentUser.id);
  }
  if (currentUser && activePortalTab === "pay") {
    loadDocumentOrders(currentUser.id);
    loadProjectQuotes(currentUser.id);
  }
}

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
const chatSubmitBtn = chatForm?.querySelector('button[type="submit"]');
const chatMessages = document.querySelector("#chat-messages");
const chatStatusEls = document.querySelectorAll("#chat-status");

let currentUser = null;
let activePortalTab = null;
let chatPollTimer = null;
let pendingReplaceTarget = null;
const renderedMessageIds = new Set();

function setChatStatusText(key, fallback) {
  const text = t(key, fallback);
  chatStatusEls.forEach((el) => {
    el.textContent = text;
  });
}

function getGuestNoticeHtml() {
  return t(
    "chat_guest_notice_html",
    'You need a client account to message in this chat. <a href="/login.html">Sign in or create an account</a> to get started.'
  );
}

function syncChatAuthGate(signedIn) {
  if (!chatMessages) return;

  if (chatInput) {
    chatInput.disabled = !signedIn;
    if (!signedIn) {
      chatInput.placeholder = t(
        "chat_placeholder_guest",
        "Sign in to send messages..."
      );
    } else {
      const key = chatInput.dataset.enPlaceholder
        ? chatInput.getAttribute("data-i18n-placeholder")
        : "chat_placeholder_home";
      chatInput.placeholder = t(
        key || "chat_placeholder_home",
        chatInput.dataset.enPlaceholder || "Type your message..."
      );
    }
  }
  if (chatSubmitBtn) chatSubmitBtn.disabled = !signedIn;

  let notice = chatMessages.querySelector("#chat-account-notice");
  if (!signedIn) {
    if (!notice) {
      notice = document.createElement("div");
      notice.id = "chat-account-notice";
      notice.className = "chat-msg bot";
      chatMessages.appendChild(notice);
    }
    notice.innerHTML = getGuestNoticeHtml();
    chatMessages.scrollTop = chatMessages.scrollHeight;
  } else if (notice) {
    notice.remove();
  }
}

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
  const notice = chatMessages.querySelector("#chat-account-notice");
  if (notice) {
    chatMessages.insertBefore(el, notice);
  } else {
    chatMessages.appendChild(el);
  }
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return el;
}

async function fetchChatMessages() {
  if (!sb || !chatMessages || !currentUser) return;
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
  if (!currentUser || chatPollTimer) return;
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
  if (!sb) return setCheckoutMessage(t("checkout_sdk_error", "Supabase SDK failed to load."), "error");

  const {
    data: { session },
  } = await sb.auth.getSession();
  const accessToken = session?.access_token;
  if (!accessToken) {
    return setCheckoutMessage(t("checkout_reauth", "Please sign in again before checking out."), "error");
  }

  setCheckoutMessage(t("checkout_redirecting", "Redirecting to secure Stripe checkout..."));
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
      setCheckoutMessage(
        data.error || t("checkout_error", "Could not start checkout. Please try again."),
        "error"
      );
      if (triggerBtn) triggerBtn.disabled = false;
      return;
    }

    window.location.href = data.url;
  } catch {
    setCheckoutMessage(
      t("checkout_network_error", "Network error starting checkout. Please try again."),
      "error"
    );
    if (triggerBtn) triggerBtn.disabled = false;
  }
}

async function startCustomQuoteCheckout(quoteId, paymentOption, triggerBtn = null) {
  if (!sb) return setQuotesMessage(t("checkout_sdk_error", "Supabase SDK failed to load."), "error");

  const {
    data: { session },
  } = await sb.auth.getSession();
  const accessToken = session?.access_token;
  if (!accessToken) {
    return setQuotesMessage(t("checkout_reauth", "Please sign in again before checking out."), "error");
  }

  setQuotesMessage(t("checkout_redirecting", "Redirecting to secure Stripe checkout..."));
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
      setQuotesMessage(
        data.error || t("checkout_error", "Could not start checkout. Please try again."),
        "error"
      );
      if (triggerBtn) triggerBtn.disabled = false;
      return;
    }

    window.location.href = data.url;
  } catch {
    setQuotesMessage(
      t("checkout_network_error", "Network error starting checkout. Please try again."),
      "error"
    );
    if (triggerBtn) triggerBtn.disabled = false;
  }
}

async function loadDocumentOrders(userId) {
  if (!sb || !userId || !ordersPayList) return;
  setCheckoutMessage(t("order_loading", "Loading orders..."));
  ordersPayList.innerHTML = "";

  const { data, error } = await sb
    .from("document_orders")
    .select("id, file_name, pages, status, invoice_url, receipt_url, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    setCheckoutMessage(`${t("order_load_error", "Could not load orders")}: ${error.message}`, "error");
    return;
  }

  const orders = Array.isArray(data) ? data : [];
  if (!orders.length) {
    setCheckoutMessage(
      t("order_empty", "No document orders yet. Upload a document first for review.")
    );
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
    let detailText = t("order_pending_review", "Pending page-count review");
    if (status === "awaiting_payment" && total) {
      detailText = t("order_awaiting_detail", `${pages} page(s) — $${total} USD (before tax)`, {
        pages,
        total,
      });
    } else if (status === "paid") {
      detailText =
        pages > 0
          ? t("order_paid_pages", `Paid (${pages} page(s))`, { pages })
          : t("order_paid", "Paid");
    } else if (status === "completed") {
      detailText = t("order_completed", "Completed");
    }

    info.innerHTML = `<strong>${escapeHtml(order.file_name)}</strong><div class="muted" style="font-size: 0.85rem;">${escapeHtml(detailText)}</div>`;
    li.appendChild(info);

    const actions = document.createElement("div");
    actions.style.cssText = "display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap;";

    if (status === "awaiting_payment" && pages > 0) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-primary";
      btn.textContent = t("pay_with_stripe", "Pay with Stripe");
      btn.addEventListener("click", () => startStripeCheckout(order.id, btn));
      actions.appendChild(btn);
    } else {
      const badge = document.createElement("span");
      badge.className = `status-badge ${status === "paid" || status === "completed" ? "status-done" : "status-queue"}`;
      badge.textContent =
        status === "paid"
          ? t("order_paid", "Paid")
          : status === "completed"
          ? t("order_completed", "Completed")
          : t("order_badge_pending_review", "Pending Review");
      actions.appendChild(badge);
    }

    const docUrl = order.invoice_url || order.receipt_url;
    if (docUrl) {
      const invLink = document.createElement("a");
      invLink.className = "download-btn";
      invLink.href = docUrl;
      invLink.target = "_blank";
      invLink.rel = "noopener noreferrer";
      invLink.textContent = t("invoice_receipt", "Invoice / Receipt");
      actions.appendChild(invLink);
    }

    li.appendChild(actions);
    ordersPayList.appendChild(li);
  }
}

async function loadProjectQuotes(userId) {
  if (!sb || !userId || !quotesPayList) return;
  setQuotesMessage(t("quote_loading", "Loading custom quotes..."));
  quotesPayList.innerHTML = "";

  const { data, error } = await sb
    .from("project_quotes")
    .select(
      "id, project_title, total_amount_cents, deposit_amount_cents, paid_amount_cents, payment_option, status, invoice_url, receipt_url, created_at"
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    setQuotesMessage(`${t("quote_load_error", "Could not load quotes")}: ${error.message}`, "error");
    return;
  }

  const quotes = Array.isArray(data) ? data : [];
  if (!quotes.length) {
    setQuotesMessage(t("quote_empty", "No custom website or app quotes yet."));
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

    const totalFormatted = formatCents(totalCents);
    const paidFormatted = formatCents(paidCents);
    const depositFormatted = formatCents(depositCents);
    const remainingFormatted = formatCents(remainingCents);

    const li = document.createElement("li");
    li.style.cssText =
      "display: flex; justify-content: space-between; align-items: center; gap: 0.75rem; flex-wrap: wrap; border: 1px solid var(--border); border-radius: 10px; padding: 0.9rem 1rem; background: rgba(9, 13, 22, 0.72);";

    const info = document.createElement("div");
    let breakdown = t("quote_total", `Total: ${totalFormatted}`, { total: totalFormatted });
    if (status === "deposit_paid") {
      breakdown = t(
        "quote_deposit_paid_detail",
        `Total: ${totalFormatted} • Paid: ${paidFormatted} • Remaining Balance: ${remainingFormatted}`,
        { total: totalFormatted, paid: paidFormatted, remaining: remainingFormatted }
      );
    } else if (status === "awaiting_payment") {
      breakdown = t(
        "quote_awaiting_detail",
        `Total: ${totalFormatted} • 50% Deposit: ${depositFormatted}`,
        { total: totalFormatted, deposit: depositFormatted }
      );
    } else if (status === "paid" || status === "completed") {
      breakdown = t("quote_paid_full_detail", `Total: ${totalFormatted} • Paid in Full`, {
        total: totalFormatted,
      });
    }

    const titleText = quote.project_title || t("quote_default_title", "Custom Project");
    info.innerHTML = `<strong>${escapeHtml(titleText)}</strong><div class="muted" style="font-size: 0.85rem;">${escapeHtml(breakdown)}</div>`;
    li.appendChild(info);

    const actions = document.createElement("div");
    actions.style.cssText = "display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap;";

    if (status === "awaiting_payment" && totalCents > 0) {
      const depositBtn = document.createElement("button");
      depositBtn.type = "button";
      depositBtn.className = "btn btn-primary";
      depositBtn.textContent = t("quote_pay_deposit", `Pay 50% Deposit (${depositFormatted})`, {
        amount: depositFormatted,
      });
      depositBtn.addEventListener("click", () =>
        startCustomQuoteCheckout(quote.id, "deposit_50", depositBtn)
      );

      const fullBtn = document.createElement("button");
      fullBtn.type = "button";
      fullBtn.className = "btn btn-secondary";
      fullBtn.textContent = t("quote_pay_full", `Pay in Full (${totalFormatted})`, {
        amount: totalFormatted,
      });
      fullBtn.addEventListener("click", () =>
        startCustomQuoteCheckout(quote.id, "full_100", fullBtn)
      );

      actions.appendChild(depositBtn);
      actions.appendChild(fullBtn);
    } else if (status === "deposit_paid" && remainingCents > 0) {
      const balanceBtn = document.createElement("button");
      balanceBtn.type = "button";
      balanceBtn.className = "btn btn-primary";
      balanceBtn.textContent = t("quote_pay_remaining", `Pay Remaining (${remainingFormatted})`, {
        amount: remainingFormatted,
      });
      balanceBtn.addEventListener("click", () =>
        startCustomQuoteCheckout(quote.id, "remaining_balance", balanceBtn)
      );
      actions.appendChild(balanceBtn);
    } else {
      const badge = document.createElement("span");
      const doneLike = status === "paid" || status === "completed";
      badge.className = `status-badge ${doneLike ? "status-done" : "status-queue"}`;
      const labels = {
        pending_approval: t("quote_status_pending_approval", "Pending Approval"),
        deposit_paid: t("quote_status_deposit_paid", "Deposit Paid"),
        paid: t("quote_status_paid", "Paid in Full"),
        in_progress: t("quote_status_in_progress", "In Progress"),
        completed: t("quote_status_completed", "Completed"),
      };
      badge.textContent = labels[status] || t("quote_status_pending", "Pending");
      actions.appendChild(badge);
    }

    const quoteDocUrl = quote.invoice_url || quote.receipt_url;
    if (quoteDocUrl) {
      const invLink = document.createElement("a");
      invLink.className = "download-btn";
      invLink.href = quoteDocUrl;
      invLink.target = "_blank";
      invLink.rel = "noopener noreferrer";
      invLink.textContent = t("invoice_receipt", "Invoice / Receipt");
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
    t(
      "docs_confirm_remove",
      `Remove "${displayName}"? This will delete the uploaded file so you can submit the correct one.`,
      { name: displayName }
    )
  );
  if (!confirmed) return;

  if (triggerBtn) triggerBtn.disabled = true;
  setDocsMessage(t("docs_removing", `Removing ${displayName}...`, { name: displayName }));

  const filePath = order?.file_path || `${currentUser.id}/${item.name}`;
  const { error: storageErr } = await sb.storage
    .from(STORAGE_BUCKET)
    .remove([filePath]);

  if (storageErr) {
    if (triggerBtn) triggerBtn.disabled = false;
    return setDocsMessage(
      `${t("docs_remove_error", "Could not remove file")}: ${storageErr.message}`,
      "error"
    );
  }

  if (order?.id) {
    const { error: dbErr } = await sb
      .from("document_orders")
      .delete()
      .eq("id", order.id)
      .eq("user_id", currentUser.id);

    if (dbErr) {
      if (triggerBtn) triggerBtn.disabled = false;
      return setDocsMessage(
        `${t("docs_delete_order_error", "File removed, but could not delete order")}: ${dbErr.message}`,
        "error"
      );
    }
  }

  setDocsMessage(t("docs_removed", `Removed "${displayName}".`, { name: displayName }), "ok");
  await loadUserDocuments(currentUser.id);
  await loadDocumentOrders(currentUser.id);
}

async function loadUserDocuments(userId) {
  if (!sb || !userId) return;
  if (myDocsList) myDocsList.innerHTML = "";
  setDocsMessage(t("docs_loading", "Loading documents..."));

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
    setDocsMessage(`${t("docs_load_error", "Could not load files")}: ${storageRes.error.message}`, "error");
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
    setDocsMessage(
      t("docs_empty", "No uploaded documents yet. Use Upload a New Document to get started.")
    );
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
      const locale = getCurrentLang() === "es" ? "es-US" : "en-US";
      const dateStr = item.created_at
        ? new Date(item.created_at).toLocaleDateString(locale)
        : t("docs_recent", "Recent");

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
      dateSpan.textContent = `${t("doc_uploaded_prefix", "Uploaded")} ${dateStr}`;
      metaRow.appendChild(dateSpan);

      const viewBtn = document.createElement("button");
      viewBtn.type = "button";
      viewBtn.className = "link-btn";
      viewBtn.style.fontSize = "0.85rem";
      viewBtn.textContent = t("doc_view", "View");
      viewBtn.addEventListener("click", async () => {
        const url = await getSignedUrl(objectPath, false);
        if (url) {
          window.open(url, "_blank", "noopener,noreferrer");
        } else {
          setDocsMessage(t("docs_preview_error", "Could not open preview link."), "error");
        }
      });
      metaRow.appendChild(viewBtn);

      if (canModify) {
        const replaceBtn = document.createElement("button");
        replaceBtn.type = "button";
        replaceBtn.className = "link-btn";
        replaceBtn.style.fontSize = "0.85rem";
        replaceBtn.textContent = t("doc_replace", "Replace");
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
        removeBtn.textContent = t("doc_remove", "Remove");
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
        badge.textContent = t("doc_badge_done", "Done — Ready to Download");
      } else if (orderStatus === "paid") {
        badge.className = "status-badge status-done";
        badge.textContent = t("doc_badge_paid", "Paid — In Progress");
      } else if (orderStatus === "awaiting_payment") {
        badge.className = "status-badge status-queue";
        badge.textContent = t("doc_badge_awaiting_payment", "Awaiting Payment");
      } else {
        badge.className = "status-badge status-queue";
        badge.textContent = t("doc_badge_queue", "Received — In Queue");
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
          link.textContent = t("doc_download", "Download");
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
    return setDocsMessage(t("docs_size_error", `${file.name} exceeds the 25 MB limit.`, { name: file.name }), "error");
  }
  if (!isAllowedFile(file)) {
    return setDocsMessage(t("docs_type_error", `${file.name} is an unsupported file type.`, { name: file.name }), "error");
  }

  setDocsMessage(
    t("docs_replacing", `Replacing "${target.displayName}" with "${file.name}"...`, {
      oldName: target.displayName,
      newName: file.name,
    })
  );

  const newPath = `${currentUser.id}/${Date.now()}-${sanitizeFileName(file.name)}`;
  const { error: uploadErr } = await sb.storage
    .from(STORAGE_BUCKET)
    .upload(newPath, file, { upsert: false });

  if (uploadErr) {
    return setDocsMessage(`${t("docs_replace_error", "Replacement upload failed")}: ${uploadErr.message}`, "error");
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
      return setDocsMessage(`${t("docs_update_order_error", "Could not update order")}: ${updateErr.message}`, "error");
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

  setDocsMessage(
    t("docs_replaced", `Replaced with "${file.name}". It is back in queue for page-count review.`, {
      name: file.name,
    }),
    "ok"
  );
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
    navPortalLink.textContent = signedIn
      ? t("nav_portal_signed_in", "Client Portal (Signed In)")
      : t("nav_portal", "Client Portal");
  }
  if (translationCtaBtn) {
    translationCtaBtn.textContent = signedIn
      ? t("cta_go_upload", "Go to Upload")
      : t("cta_create_upload", "Create Account & Upload");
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
    const email = user?.email || t("session_client_fallback", "client");
    loggedInUserEl.textContent = signedIn
      ? t("session_signed_in_as", `Signed in as ${email}${displayName ? ` (${displayName})` : ""}`, {
          email,
          displayName: displayName ? ` (${displayName})` : "",
        })
      : "";
  }
  setChatStatusText(
    signedIn ? "chat_status_live" : "chat_status_online",
    signedIn ? "Live Studio Support ready" : "Online"
  );
  syncChatAuthGate(signedIn);
  if (!signedIn) {
    stopChatPolling();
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
  setAuthMessage(t("session_signed_out", "Signed out."), "ok");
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
  syncChatAuthGate(Boolean(currentUser));
  if (open) {
    if (currentUser) {
      chatInput?.focus();
      startChatPolling();
    } else {
      stopChatPolling();
    }
  } else {
    stopChatPolling();
  }
}

document.querySelectorAll(".lang-pill").forEach((pill) => {
  pill.addEventListener("click", (e) => {
    e.preventDefault();
    const next = getCurrentLang() === "es" ? "en" : "es";
    applyLanguage(next);
  });
});

document.querySelectorAll(".toggle-pw-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const targetId = btn.getAttribute("data-target");
    const input = targetId ? document.getElementById(targetId) : null;
    if (!input) return;
    const nextVisible = input.type === "password";
    input.type = nextVisible ? "text" : "password";
    btn.textContent = nextVisible
      ? t("hide_pw", "Hide")
      : t("show_pw", "Show");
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
  if (!sb) return setAuthMessage(t("checkout_sdk_error", "Supabase SDK failed to load."), "error");

  const email = document.querySelector("#reset-email")?.value?.trim() || "";
  if (!email) return setAuthMessage(t("auth_enter_reset_email", "Enter your account email first."), "error");

  if (resetSubmitBtn) resetSubmitBtn.disabled = true;
  setAuthMessage(t("auth_sending_reset", "Sending reset link..."));

  const { error } = await sb.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/login.html`,
  });

  if (resetSubmitBtn) resetSubmitBtn.disabled = false;
  if (error) return setAuthMessage(error.message, "error");

  setAuthMessage(t("auth_reset_sent", "Password reset link sent. Check your inbox."), "ok");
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
  if (!currentUser) {
    syncChatAuthGate(false);
    appendChatMessage(
      t(
        "chat_auth_required_error",
        "Please sign in or create an account to send messages in this chat."
      ),
      "bot"
    );
    return;
  }

  const message = chatInput?.value.trim();
  if (!message || !sb) return;

  chatInput.value = "";
  setChatStatusText("chat_status_sending", "Sending...");

  const { data, error } = await sb
    .from("chat_messages")
    .insert({
      session_id: chatSessionId,
      user_id: currentUser.id,
      user_email: currentUser.email || null,
      sender: "client",
      message,
    })
    .select("id, sender, message")
    .single();

  if (error) {
    appendChatMessage(t("chat_send_error", "Could not send message. Please try again."), "bot");
    setChatStatusText("chat_status_offline", "Offline");
    return;
  }

  if (data) {
    renderedMessageIds.add(data.id);
    appendChatMessage(data.message, "user");
  }
  setChatStatusText("chat_status_sent", "Message sent — we'll reply shortly");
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
  if (!sb) return setAuthMessage(t("checkout_sdk_error", "Supabase SDK failed to load."), "error");

  const email = document.querySelector("#login-email")?.value?.trim() || "";
  const password = document.querySelector("#login-password")?.value || "";

  if (loginSubmitBtn) loginSubmitBtn.disabled = true;
  setAuthMessage(t("auth_signing_in", "Signing in..."));

  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (loginSubmitBtn) loginSubmitBtn.disabled = false;
  if (error) return setAuthMessage(error.message, "error");

  setLoggedInUI(data.user);
  const signedEmail = data.user?.email || email;
  setAuthMessage(t("session_signed_in_as", `Signed in as ${signedEmail}`, { email: signedEmail, displayName: "" }), "ok");
});

signupForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!sb) return setAuthMessage(t("checkout_sdk_error", "Supabase SDK failed to load."), "error");

  const name = document.querySelector("#signup-name")?.value?.trim() || "";
  const email = document.querySelector("#signup-email")?.value?.trim() || "";
  const password = document.querySelector("#signup-password")?.value || "";
  const confirm = document.querySelector("#signup-password-confirm")?.value || "";
  const consent = Boolean(document.querySelector("#signup-consent")?.checked);

  if (password.length < 8) {
    return setAuthMessage(t("auth_pw_length", "Password must be at least 8 characters."), "error");
  }
  if (password !== confirm) {
    return setAuthMessage(t("auth_pw_mismatch", "Passwords do not match."), "error");
  }
  if (!consent) {
    return setAuthMessage(t("auth_consent_required", "Please accept the Terms of Service and Privacy Policy."), "error");
  }

  if (signupSubmitBtn) signupSubmitBtn.disabled = true;
  setAuthMessage(t("auth_creating_account", "Creating account..."));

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

  const createdEmail = data.user?.email || email;
  if (data.session) {
    setLoggedInUI(data.user);
    setAuthMessage(t("auth_account_created", `Account created for ${createdEmail}.`, { email: createdEmail }), "ok");
  } else {
    setAuthMessage(t("auth_confirm_email", "Check your email to confirm your account before logging in."), "ok");
  }
});

profileForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!sb) return setProfileMessage(t("checkout_sdk_error", "Supabase SDK failed to load."), "error");

  const fullName = profileNameInput?.value?.trim() || "";
  setProfileMessage(t("profile_saving", "Saving name..."));

  const { data, error } = await sb.auth.updateUser({
    data: { full_name: fullName },
  });
  if (error) return setProfileMessage(`${t("profile_save_error", "Could not update name")}: ${error.message}`, "error");

  setLoggedInUI(data.user);
  setProfileMessage(t("profile_saved", "Display name updated."), "ok");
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
      ? t("file_too_large", " — too large")
      : !typeOk
      ? t("file_unsupported", " — unsupported type")
      : "";
    li.textContent = `${file.name} (${kb} KB)${flag}`;
    fileList.appendChild(li);
  }
});

uploadForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!sb) return setUploadMessage(t("checkout_sdk_error", "Supabase SDK failed to load."), "error");

  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) return setUploadMessage(t("upload_login_required", "Please log in before uploading."), "error");

  const files = Array.from(fileInput?.files || []);
  if (!files.length) return setUploadMessage(t("upload_select_file", "Select at least one file."), "error");

  for (const file of files) {
    if (file.size > MAX_BYTES) {
      return setUploadMessage(t("docs_size_error", `${file.name} exceeds the 25 MB limit.`, { name: file.name }), "error");
    }
    if (!isAllowedFile(file)) {
      return setUploadMessage(t("docs_type_error", `${file.name} is an unsupported file type.`, { name: file.name }), "error");
    }
  }

  if (uploadSubmitBtn) uploadSubmitBtn.disabled = true;
  setUploadMessage(t("upload_uploading", "Uploading files..."));

  for (const file of files) {
    const objectPath = `${user.id}/${Date.now()}-${sanitizeFileName(file.name)}`;
    const { error } = await sb.storage
      .from(STORAGE_BUCKET)
      .upload(objectPath, file, { upsert: false });

    if (error) {
      if (uploadSubmitBtn) uploadSubmitBtn.disabled = false;
      return setUploadMessage(`${t("upload_failed", "Upload failed")}: ${error.message}`, "error");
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
        `${t("upload_order_error", "File uploaded, but could not create order record")}: ${orderErr.message}`,
        "error"
      );
    }
  }

  if (uploadSubmitBtn) uploadSubmitBtn.disabled = false;
  setUploadMessage(
    t(
      "upload_success",
      `Uploaded ${files.length} file(s) securely. Track progress in My Documents or complete checkout under Pay & Checkout.`,
      { count: files.length }
    ),
    "ok"
  );
  await loadUserDocuments(user.id);
  await loadDocumentOrders(user.id);
});

async function initSession() {
  applyLanguage(getCurrentLang());

  const params = new URLSearchParams(window.location.search);
  if (params.get("mode") === "signup") {
    switchAuthTab("signup");
  } else {
    setResetFormOpen(false);
  }

  if (paymentBanner) {
    const paymentState = params.get("payment");
    if (paymentState === "success") {
      paymentBanner.textContent = t(
        "payment_success",
        "Payment received! Thank you — your order is now confirmed."
      );
      setStatusStyle(paymentBanner, "ok");
    } else if (paymentState === "cancelled") {
      paymentBanner.textContent = t(
        "payment_cancelled",
        "Checkout was cancelled. You can complete payment anytime under Pay & Checkout."
      );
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
      `${t("contact_mail_name", "Name")}: ${name}`,
      `${t("contact_mail_email", "Email")}: ${email}`,
      `${t("contact_mail_subject", "Subject")}: ${subject}`,
      "",
      details,
    ].join("\n");

    const clientFallback = t("session_client_fallback", "Client");
    const inquiryLabel = t("contact_mail_inquiry", "Inquiry");
    window.location.href = `mailto:contact@transwebstudio.com?subject=${encodeURIComponent(
      `${subject} ${inquiryLabel} — ${name || clientFallback}`
    )}&body=${encodeURIComponent(body)}`;
  });
})();

initSession();