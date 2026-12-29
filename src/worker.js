const ADMIN_EMAIL = "transwebstudio@gmail.com";
const TRANSLATION_PRICE_PER_PAGE = 26.99;
const STORAGE_BUCKET = "translation-docs";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/create-checkout-session" && request.method === "POST") {
      return handleCreateCheckout(request, env);
    }

    if (url.pathname === "/api/stripe-webhook" && request.method === "POST") {
      return handleStripeWebhook(request, env);
    }

    if (url.pathname === "/api/admin/overview" && request.method === "GET") {
      return handleAdminOverview(request, env);
    }

    if (url.pathname === "/api/admin/quotes" && request.method === "POST") {
      return handleAdminCreateQuote(request, env);
    }

    if (url.pathname === "/api/admin/quotes" && request.method === "DELETE") {
      return handleAdminDeleteQuote(request, env);
    }

    if (url.pathname === "/api/admin/orders" && request.method === "PATCH") {
      return handleAdminUpdateOrder(request, env);
    }

    if (url.pathname === "/api/admin/orders" && request.method === "DELETE") {
      return handleAdminDeleteOrder(request, env);
    }

    if (url.pathname === "/api/admin/thread" && request.method === "DELETE") {
      return handleAdminDeleteThread(request, env);
    }

    if (url.pathname === "/api/admin/doc-url" && request.method === "POST") {
      return handleAdminDocUrl(request, env);
    }

    if (url.pathname === "/api/admin/upload-done" && request.method === "POST") {
      return handleAdminUploadDone(request, env);
    }

    return env.ASSETS.fetch(request);
  },
};

function buildSupabaseAdminHeaders(serviceKey) {
  const isJwtKey = serviceKey.startsWith("eyJ");
  const headers = {
    apikey: serviceKey,
    Accept: "application/json",
    "Content-Type": "application/json",
  };
  if (isJwtKey) {
    headers.Authorization = `Bearer ${serviceKey}`;
  }
  return headers;
}

async function verifySupabaseUser(request, env, serviceKey) {
  const authHeader = request.headers.get("Authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!token) {
    return { error: "Authentication required", status: 401 };
  }

  const userRes = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${token}`,
    },
  });

  if (!userRes.ok) {
    return { error: "Invalid or expired session", status: 401 };
  }

  const authUser = await userRes.json();
  if (!authUser?.id) {
    return { error: "Could not verify user", status: 401 };
  }

  return { user: authUser };
}

async function requireAdmin(request, env) {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    return { error: "Server Supabase configuration is incomplete", status: 500 };
  }
  const serviceKey = String(env.SUPABASE_SERVICE_ROLE_KEY).trim();
  const auth = await verifySupabaseUser(request, env, serviceKey);
  if (auth.error) return auth;

  const email = String(auth.user.email || "").toLowerCase();
  if (email !== ADMIN_EMAIL) {
    return { error: "Forbidden", status: 403 };
  }
  return { user: auth.user, serviceKey, headers: buildSupabaseAdminHeaders(serviceKey) };
}

async function handleAdminOverview(request, env) {
  const admin = await requireAdmin(request, env);
  if (admin.error) return Response.json({ error: admin.error }, { status: admin.status });

  const [ordersRes, quotesRes] = await Promise.all([
    fetch(
      `${env.SUPABASE_URL}/rest/v1/document_orders?select=id,user_id,user_email,file_path,file_name,pages,status,receipt_url,invoice_url,created_at&order=created_at.desc&limit=100`,
      { headers: admin.headers }
    ),
    fetch(
      `${env.SUPABASE_URL}/rest/v1/project_quotes?select=id,user_id,user_email,session_id,project_title,service_type,summary,pages,total_amount_cents,deposit_amount_cents,paid_amount_cents,payment_option,status,receipt_url,invoice_url,created_at&order=created_at.desc&limit=100`,
      { headers: admin.headers }
    ),
  ]);

  const orders = ordersRes.ok ? await ordersRes.json() : [];
  const quotes = quotesRes.ok ? await quotesRes.json() : [];

  return Response.json({
    orders: Array.isArray(orders) ? orders : [],
    quotes: Array.isArray(quotes) ? quotes : [],
  });
}

async function handleAdminCreateQuote(request, env) {
  const admin = await requireAdmin(request, env);
  if (admin.error) return Response.json({ error: admin.error }, { status: admin.status });

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const serviceType = ["translation", "website", "app"].includes(body.service_type)
    ? body.service_type
    : "website";
  const pages = body.pages ? Number.parseInt(body.pages, 10) : null;
  const parsedDollars = Number(body.amount_dollars);
  const totalCents =
    serviceType === "translation" && pages && pages > 0 && !(parsedDollars > 0)
      ? Math.round(pages * TRANSLATION_PRICE_PER_PAGE * 100)
      : Math.round(parsedDollars * 100);

  if (!Number.isFinite(totalCents) || totalCents <= 0) {
    return Response.json({ error: "Valid quote amount is required" }, { status: 400 });
  }

  const depositCents = Math.round(totalCents * 0.5);
  const title = String(body.project_title || body.summary || "Custom Quote").trim();
  const status = body.status === "draft" ? "pending_approval" : "awaiting_payment";

  const payload = {
    user_id: body.client_user_id || null,
    user_email: body.client_email || null,
    session_id: body.session_id || null,
    project_title: title,
    service_type: serviceType,
    summary: String(body.summary || "").trim() || null,
    pages: pages && pages > 0 ? pages : null,
    total_amount_cents: totalCents,
    deposit_amount_cents: depositCents,
    paid_amount_cents: 0,
    payment_option: serviceType === "translation" ? "full_100" : "deposit_50",
    status,
  };

  const res = await fetch(`${env.SUPABASE_URL}/rest/v1/project_quotes`, {
    method: "POST",
    headers: { ...admin.headers, Prefer: "return=representation" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const details = await res.text().catch(() => "");
    return Response.json(
      { error: "Failed to save quote", status: res.status, details },
      { status: 502 }
    );
  }

  const rows = await res.json();
  const created = Array.isArray(rows) ? rows[0] : payload;

  if (body.post_to_chat && body.session_id) {
    const formatted = `$${(totalCents / 100).toFixed(2)}`;
    const msg =
      `Quote sent: ${title} — ${formatted} USD` +
      (serviceType !== "translation" ? ` (50% deposit: $${(depositCents / 100).toFixed(2)}). ` : ". ") +
      `Review and pay in your Client Portal under Pay & Checkout.`;

    await fetch(`${env.SUPABASE_URL}/rest/v1/chat_messages`, {
      method: "POST",
      headers: { ...admin.headers, Prefer: "return=minimal" },
      body: JSON.stringify({
        session_id: body.session_id,
        user_id: body.client_user_id || null,
        user_email: body.client_email || null,
        sender: "admin",
        message: msg,
      }),
    }).catch(() => {});
  }

  return Response.json({ quote: created }, { status: 201 });
}

async function handleAdminDeleteQuote(request, env) {
  const admin = await requireAdmin(request, env);
  if (admin.error) return Response.json({ error: admin.error }, { status: admin.status });

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.quoteId) {
    return Response.json({ error: "Missing quoteId" }, { status: 400 });
  }

  const res = await fetch(
    `${env.SUPABASE_URL}/rest/v1/project_quotes?id=eq.${encodeURIComponent(body.quoteId)}`,
    {
      method: "DELETE",
      headers: { ...admin.headers, Prefer: "return=minimal" },
    }
  );

  if (!res.ok) {
    const details = await res.text().catch(() => "");
    return Response.json(
      { error: "Failed to delete quote", status: res.status, details },
      { status: 502 }
    );
  }

  return Response.json({ ok: true });
}

async function handleAdminUpdateOrder(request, env) {
  const admin = await requireAdmin(request, env);
  if (admin.error) return Response.json({ error: admin.error }, { status: admin.status });

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.orderId) {
    return Response.json({ error: "Missing orderId" }, { status: 400 });
  }

  const patch = {};
  if (body.pages !== undefined) {
    const p = Number.parseInt(body.pages, 10);
    patch.pages = Number.isFinite(p) && p > 0 ? p : null;
  }
  if (body.status) {
    patch.status = String(body.status);
  }

  const res = await fetch(
    `${env.SUPABASE_URL}/rest/v1/document_orders?id=eq.${encodeURIComponent(body.orderId)}`,
    {
      method: "PATCH",
      headers: { ...admin.headers, Prefer: "return=representation" },
      body: JSON.stringify(patch),
    }
  );

  if (!res.ok) {
    const details = await res.text().catch(() => "");
    return Response.json(
      { error: "Failed to update order", status: res.status, details },
      { status: 502 }
    );
  }

  const rows = await res.json();
  return Response.json({ order: Array.isArray(rows) ? rows[0] : null });
}

async function handleAdminDeleteOrder(request, env) {
  const admin = await requireAdmin(request, env);
  if (admin.error) return Response.json({ error: admin.error }, { status: admin.status });

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.orderId) {
    return Response.json({ error: "Missing orderId" }, { status: 400 });
  }

  // Best-effort cleanup of original and done- files in Storage
  const filePath = String(body.file_path || "").trim();
  if (filePath && filePath.includes("/")) {
    const slashIdx = filePath.indexOf("/");
    const userId = filePath.slice(0, slashIdx);
    const originalName = filePath.slice(slashIdx + 1);
    const donePath = `${userId}/done-${originalName}`;

    await fetch(`${env.SUPABASE_URL}/storage/v1/object/${STORAGE_BUCKET}`, {
      method: "DELETE",
      headers: admin.headers,
      body: JSON.stringify({ prefixes: [filePath, donePath] }),
    }).catch(() => {});
  }

  const res = await fetch(
    `${env.SUPABASE_URL}/rest/v1/document_orders?id=eq.${encodeURIComponent(body.orderId)}`,
    {
      method: "DELETE",
      headers: { ...admin.headers, Prefer: "return=minimal" },
    }
  );

  if (!res.ok) {
    const details = await res.text().catch(() => "");
    return Response.json(
      { error: "Failed to delete order", status: res.status, details },
      { status: 502 }
    );
  }

  return Response.json({ ok: true });
}

async function handleAdminDeleteThread(request, env) {
  const admin = await requireAdmin(request, env);
  if (admin.error) return Response.json({ error: admin.error }, { status: admin.status });

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.session_id) {
    return Response.json({ error: "Missing session_id" }, { status: 400 });
  }

  const res = await fetch(
    `${env.SUPABASE_URL}/rest/v1/chat_messages?session_id=eq.${encodeURIComponent(body.session_id)}`,
    {
      method: "DELETE",
      headers: { ...admin.headers, Prefer: "return=minimal" },
    }
  );

  if (!res.ok) {
    const details = await res.text().catch(() => "");
    return Response.json(
      { error: "Failed to delete conversation", status: res.status, details },
      { status: 502 }
    );
  }

  return Response.json({ ok: true });
}

async function handleAdminDocUrl(request, env) {
  const admin = await requireAdmin(request, env);
  if (admin.error) return Response.json({ error: admin.error }, { status: admin.status });

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.file_path) {
    return Response.json({ error: "Missing file_path" }, { status: 400 });
  }

  const signRes = await fetch(
    `${env.SUPABASE_URL}/storage/v1/object/sign/${STORAGE_BUCKET}/${body.file_path
      .split("/")
      .map(encodeURIComponent)
      .join("/")}`,
    {
      method: "POST",
      headers: admin.headers,
      body: JSON.stringify({ expiresIn: 300 }),
    }
  );

  if (!signRes.ok) {
    const details = await signRes.text().catch(() => "");
    return Response.json({ error: "Could not sign document URL", details }, { status: 502 });
  }

  const data = await signRes.json();
  const signedPath = data.signedURL || data.signedUrl || "";
  const fullUrl = signedPath.startsWith("http")
    ? signedPath
    : `${env.SUPABASE_URL}/storage/v1${signedPath}`;

  return Response.json({ url: fullUrl });
}

async function handleAdminUploadDone(request, env) {
  const admin = await requireAdmin(request, env);
  if (admin.error) return Response.json({ error: admin.error }, { status: admin.status });

  let formData;
  try {
    formData = await request.formData();
  } catch {
    return Response.json({ error: "Invalid multipart form data" }, { status: 400 });
  }

  const file = formData.get("file");
  const originalPath = String(formData.get("file_path") || "").trim();
  const orderId = String(formData.get("order_id") || "").trim();

  if (!file || typeof file === "string" || !originalPath || !originalPath.includes("/")) {
    return Response.json({ error: "Missing file or valid file_path" }, { status: 400 });
  }

  const slashIdx = originalPath.indexOf("/");
  const userId = originalPath.slice(0, slashIdx);
  const originalName = originalPath.slice(slashIdx + 1);
  const donePath = `${userId}/done-${originalName}`;

  const uploadHeaders = {
    apikey: admin.serviceKey,
    "Content-Type": file.type || "application/octet-stream",
    "x-upsert": "true",
  };
  if (admin.serviceKey.startsWith("eyJ")) {
    uploadHeaders.Authorization = `Bearer ${admin.serviceKey}`;
  }

  const uploadRes = await fetch(
    `${env.SUPABASE_URL}/storage/v1/object/${STORAGE_BUCKET}/${donePath
      .split("/")
      .map(encodeURIComponent)
      .join("/")}`,
    {
      method: "POST",
      headers: uploadHeaders,
      body: file,
    }
  );

  if (!uploadRes.ok) {
    const details = await uploadRes.text().catch(() => "");
    return Response.json(
      { error: "Failed to upload translated file", status: uploadRes.status, details },
      { status: 502 }
    );
  }

  if (orderId) {
    await fetch(
      `${env.SUPABASE_URL}/rest/v1/document_orders?id=eq.${encodeURIComponent(orderId)}`,
      {
        method: "PATCH",
        headers: { ...admin.headers, Prefer: "return=minimal" },
        body: JSON.stringify({ status: "completed" }),
      }
    ).catch(() => {});
  }

  return Response.json({ ok: true, donePath });
}

async function handleCreateCheckout(request, env) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY || !env.STRIPE_SECRET_KEY) {
    return Response.json({ error: "Server payment configuration is incomplete" }, { status: 500 });
  }

  const serviceKey = String(env.SUPABASE_SERVICE_ROLE_KEY).trim();
  const authResult = await verifySupabaseUser(request, env, serviceKey);
  if (authResult.error) {
    return Response.json({ error: authResult.error }, { status: authResult.status });
  }
  const authUser = authResult.user;
  const supabaseHeaders = buildSupabaseAdminHeaders(serviceKey);

  const { type, orderId, quoteId, projectId, paymentOption } = body || {};
  const resolvedQuoteId = quoteId || projectId;
  const origin = new URL(request.url).origin;

  const params = new URLSearchParams({
    mode: "payment",
    success_url: `${origin}/login.html?payment=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/login.html?payment=cancelled`,
    "automatic_tax[enabled]": "true",
    "billing_address_collection": "required",
    "invoice_creation[enabled]": "true",
  });

  if (authUser.email) {
    params.set("customer_email", authUser.email);
  }

  if (type === "translation") {
    if (!orderId) {
      return Response.json({ error: "Missing orderId" }, { status: 400 });
    }

    const orderRes = await fetch(
      `${env.SUPABASE_URL}/rest/v1/document_orders?id=eq.${encodeURIComponent(orderId)}&user_id=eq.${encodeURIComponent(authUser.id)}&select=id,file_name,pages,status`,
      { headers: supabaseHeaders }
    );

    if (!orderRes.ok) {
      const details = await orderRes.text().catch(() => "");
      return Response.json({ error: "Failed to verify order", details }, { status: 502 });
    }

    const rows = await orderRes.json();
    const order = Array.isArray(rows) ? rows[0] : null;
    if (!order) return Response.json({ error: "Order not found" }, { status: 404 });
    if (order.status !== "awaiting_payment") {
      return Response.json({ error: "Order is not ready for payment yet" }, { status: 400 });
    }

    const pages = Number.parseInt(order.pages, 10);
    if (!Number.isFinite(pages) || pages < 1) {
      return Response.json({ error: "Confirmed page count is missing" }, { status: 400 });
    }

    params.set("line_items[0][price]", "price_1UrjNwL9P4HGtXnbkFw7OIjM");
    params.set("line_items[0][quantity]", String(pages));
    params.set("metadata[type]", "translation");
    params.set("metadata[order_id]", String(order.id));
    params.set("metadata[user_id]", String(authUser.id));
  } else if (type === "custom") {
    if (!resolvedQuoteId) {
      return Response.json({ error: "Missing quoteId" }, { status: 400 });
    }

    const quote = await getProjectQuoteById(env, supabaseHeaders, resolvedQuoteId, authUser.id);
    if (!quote) return Response.json({ error: "Quote not found" }, { status: 404 });

    const totalCents = Number(quote.total_amount_cents) || 0;
    const paidCents = Number(quote.paid_amount_cents) || 0;
    const depositCents =
      Number(quote.deposit_amount_cents) > 0
        ? Number(quote.deposit_amount_cents)
        : Math.round(totalCents * 0.5);
    const remainingCents = Math.max(0, totalCents - paidCents);

    if (totalCents <= 0) {
      return Response.json({ error: "Quote total is missing" }, { status: 400 });
    }

    const status = String(quote.status || "pending_approval");
    let chargeCents = 0;
    let chargeLabel = "";
    let chosenOption = String(paymentOption || quote.payment_option || "deposit_50");

    if (status === "deposit_paid") {
      if (remainingCents <= 0) {
        return Response.json({ error: "This quote is already paid in full" }, { status: 400 });
      }
      chosenOption = "remaining_balance";
      chargeCents = remainingCents;
      chargeLabel = `${quote.project_title || "Custom Project"} — Remaining Balance`;
    } else if (status === "awaiting_payment") {
      if (chosenOption === "full_100") {
        chargeCents = remainingCents > 0 ? remainingCents : totalCents;
        chargeLabel = `${quote.project_title || "Custom Project"} — Full Payment`;
      } else {
        chosenOption = "deposit_50";
        chargeCents = Math.min(depositCents, remainingCents > 0 ? remainingCents : totalCents);
        chargeLabel = `${quote.project_title || "Custom Project"} — 50% Deposit`;
      }
    } else if (status === "paid" || status === "completed") {
      return Response.json({ error: "This quote has already been paid" }, { status: 400 });
    } else {
      return Response.json({ error: "Quote is not approved for payment yet" }, { status: 400 });
    }

    params.set("line_items[0][price_data][currency]", "usd");
    params.set("line_items[0][price_data][unit_amount]", String(Math.round(chargeCents)));
    params.set("line_items[0][price_data][tax_behavior]", "exclusive");
    params.set("line_items[0][price_data][product_data][name]", chargeLabel);
    params.set("line_items[0][quantity]", "1");
    params.set("metadata[type]", "custom");
    params.set("metadata[quote_id]", String(quote.id));
    params.set("metadata[user_id]", String(authUser.id));
    params.set("metadata[payment_option]", chosenOption);
    params.set("metadata[charge_cents]", String(Math.round(chargeCents)));
  } else {
    return Response.json({ error: "Invalid checkout type" }, { status: 400 });
  }

  const stripeRes = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params.toString(),
  });

  const session = await stripeRes.json();
  if (!stripeRes.ok) {
    return Response.json(
      { error: session.error?.message || "Stripe error" },
      { status: stripeRes.status }
    );
  }

  return Response.json({ url: session.url });
}

async function fetchStripeInvoiceAndReceipt(session, stripeSecretKey) {
  let invoiceUrl = null;
  let receiptUrl = null;

  if (session.invoice && stripeSecretKey) {
    const invRes = await fetch(
      `https://api.stripe.com/v1/invoices/${encodeURIComponent(session.invoice)}`,
      { headers: { Authorization: `Bearer ${stripeSecretKey}` } }
    );
    if (invRes.ok) {
      const inv = await invRes.json();
      invoiceUrl = inv.hosted_invoice_url || inv.invoice_pdf || null;
    }
  }

  if (session.payment_intent && stripeSecretKey) {
    const piRes = await fetch(
      `https://api.stripe.com/v1/payment_intents/${encodeURIComponent(session.payment_intent)}?expand[]=latest_charge`,
      { headers: { Authorization: `Bearer ${stripeSecretKey}` } }
    );
    if (piRes.ok) {
      const pi = await piRes.json();
      receiptUrl = pi.latest_charge?.receipt_url || null;
    }
  }

  return { invoiceUrl, receiptUrl };
}

async function handleStripeWebhook(request, env) {
  if (!env.STRIPE_WEBHOOK_SECRET || !env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    return Response.json({ error: "Webhook configuration is incomplete" }, { status: 500 });
  }

  const sigHeader = request.headers.get("Stripe-Signature") || "";
  const rawBody = await request.text();

  const validSig = await verifyStripeSignature(rawBody, sigHeader, env.STRIPE_WEBHOOK_SECRET);
  if (!validSig) {
    return Response.json({ error: "Invalid Stripe signature" }, { status: 400 });
  }

  let event;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return Response.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  if (event.type !== "checkout.session.completed") {
    return Response.json({ received: true, ignored: event.type });
  }

  const session = event.data?.object || {};
  if (session.payment_status && session.payment_status !== "paid") {
    return Response.json({ received: true, status: session.payment_status });
  }

  const serviceKey = String(env.SUPABASE_SERVICE_ROLE_KEY).trim();
  const supabaseHeaders = buildSupabaseAdminHeaders(serviceKey);
  const meta = session.metadata || {};
  const { invoiceUrl, receiptUrl } = await fetchStripeInvoiceAndReceipt(
    session,
    env.STRIPE_SECRET_KEY
  );

  if (meta.type === "translation" && meta.order_id && meta.user_id) {
    const patchRes = await fetch(
      `${env.SUPABASE_URL}/rest/v1/document_orders?id=eq.${encodeURIComponent(meta.order_id)}&user_id=eq.${encodeURIComponent(meta.user_id)}`,
      {
        method: "PATCH",
        headers: { ...supabaseHeaders, Prefer: "return=minimal" },
        body: JSON.stringify({
          status: "paid",
          invoice_url: invoiceUrl,
          receipt_url: receiptUrl,
        }),
      }
    );
    if (!patchRes.ok) {
      return Response.json({ error: "Failed to update document_orders" }, { status: 502 });
    }
  } else if (meta.type === "custom" && meta.quote_id && meta.user_id) {
    const quote = await getProjectQuoteById(env, supabaseHeaders, meta.quote_id, meta.user_id);
    if (!quote) return Response.json({ error: "Quote not found for webhook" }, { status: 404 });

    const totalCents = Number(quote.total_amount_cents) || 0;
    const prevPaidCents = Number(quote.paid_amount_cents) || 0;
    const paidThisSession =
      Number(session.amount_subtotal) > 0
        ? Number(session.amount_subtotal)
        : Number(meta.charge_cents) || 0;

    const newPaidCents = Math.min(
      totalCents > 0 ? totalCents : prevPaidCents + paidThisSession,
      prevPaidCents + paidThisSession
    );
    const nextStatus =
      totalCents > 0 && newPaidCents >= totalCents ? "paid" : "deposit_paid";

    const patchRes = await fetch(
      `${env.SUPABASE_URL}/rest/v1/project_quotes?id=eq.${encodeURIComponent(quote.id)}&user_id=eq.${encodeURIComponent(meta.user_id)}`,
      {
        method: "PATCH",
        headers: { ...supabaseHeaders, Prefer: "return=minimal" },
        body: JSON.stringify({
          paid_amount_cents: newPaidCents,
          status: nextStatus,
          invoice_url: invoiceUrl || quote.invoice_url || null,
          receipt_url: receiptUrl || quote.receipt_url || null,
        }),
      }
    );
    if (!patchRes.ok) {
      return Response.json({ error: "Failed to update project_quotes" }, { status: 502 });
    }
  }

  return Response.json({ received: true });
}

async function verifyStripeSignature(payload, sigHeader, secret) {
  const parts = sigHeader.split(",").reduce((acc, part) => {
    const [k, v] = part.split("=");
    if (k && v) acc[k.trim()] = v.trim();
    return acc;
  }, {});

  const timestamp = parts.t;
  const signature = parts.v1;
  if (!timestamp || !signature) return false;

  const ageSeconds = Math.abs(Math.floor(Date.now() / 1000) - Number(timestamp));
  if (!Number.isFinite(ageSeconds) || ageSeconds > 300) return false;

  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signed = await crypto.subtle.sign("HMAC", key, encoder.encode(`${timestamp}.${payload}`));
  const computedHex = Array.from(new Uint8Array(signed))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

  return timingSafeEqualHex(computedHex, signature);
}

function timingSafeEqualHex(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function getProjectQuoteById(env, supabaseHeaders, quoteId, userId) {
  const res = await fetch(
    `${env.SUPABASE_URL}/rest/v1/project_quotes?id=eq.${encodeURIComponent(quoteId)}&user_id=eq.${encodeURIComponent(userId)}&select=id,user_id,project_title,total_amount_cents,deposit_amount_cents,paid_amount_cents,payment_option,status,invoice_url,receipt_url`,
    { headers: supabaseHeaders }
  );
  if (!res.ok) return null;
  const rows = await res.json();
  return Array.isArray(rows) ? rows[0] || null : null;
}