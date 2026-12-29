export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Handle Stripe Checkout session creation
    if (url.pathname === "/api/create-checkout-session" && request.method === "POST") {
      return handleCreateCheckout(request, env);
    }

    // Handle Stripe Webhook events to automatically update Supabase
    if (url.pathname === "/api/stripe-webhook" && request.method === "POST") {
      return handleStripeWebhook(request, env);
    }

    // Serve all static website files (index.html, login.html, css, js, etc.)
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

// POST /api/create-checkout-session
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
      return Response.json(
        {
          error: "Failed to verify order",
          supabaseStatus: orderRes.status,
          details,
        },
        { status: 502 }
      );
    }

    const rows = await orderRes.json();
    const order = Array.isArray(rows) ? rows[0] : null;

    if (!order) {
      return Response.json({ error: "Order not found" }, { status: 404 });
    }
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
    if (!quote) {
      return Response.json({ error: "Quote not found" }, { status: 404 });
    }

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

    if (chargeCents <= 0) {
      return Response.json({ error: "Invalid payment amount for this quote" }, { status: 400 });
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

// POST /api/stripe-webhook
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
  const checkoutType = meta.type;

  if (checkoutType === "translation" && meta.order_id && meta.user_id) {
    const patchRes = await fetch(
      `${env.SUPABASE_URL}/rest/v1/document_orders?id=eq.${encodeURIComponent(meta.order_id)}&user_id=eq.${encodeURIComponent(meta.user_id)}`,
      {
        method: "PATCH",
        headers: { ...supabaseHeaders, Prefer: "return=minimal" },
        body: JSON.stringify({ status: "paid" }),
      }
    );

    if (!patchRes.ok) {
      const details = await patchRes.text().catch(() => "");
      return Response.json({ error: "Failed to update document_orders", details }, { status: 502 });
    }
  } else if (checkoutType === "custom" && meta.quote_id && meta.user_id) {
    const quote = await getProjectQuoteById(env, supabaseHeaders, meta.quote_id, meta.user_id);
    if (!quote) {
      return Response.json({ error: "Quote not found for webhook" }, { status: 404 });
    }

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
        }),
      }
    );

    if (!patchRes.ok) {
      const details = await patchRes.text().catch(() => "");
      return Response.json({ error: "Failed to update project_quotes", details }, { status: 502 });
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
    `${env.SUPABASE_URL}/rest/v1/project_quotes?id=eq.${encodeURIComponent(quoteId)}&user_id=eq.${encodeURIComponent(userId)}&select=id,user_id,project_title,total_amount_cents,deposit_amount_cents,paid_amount_cents,payment_option,status`,
    { headers: supabaseHeaders }
  );

  if (!res.ok) return null;
  const rows = await res.json();
  return Array.isArray(rows) ? rows[0] || null : null;
}