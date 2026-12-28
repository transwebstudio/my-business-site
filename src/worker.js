export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Handle Stripe Checkout session creation
    if (url.pathname === "/api/create-checkout-session" && request.method === "POST") {
      return handleCreateCheckout(request, env);
    }

    // Serve all static website files (index.html, login.html, css, js, etc.)
    return env.ASSETS.fetch(request);
  },
};

// POST /api/create-checkout-session
async function handleCreateCheckout(request, env) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { type, orderId, projectId } = body || {};
  const origin = new URL(request.url).origin;

  const params = new URLSearchParams({
    mode: "payment",
    success_url: `${origin}/login.html?payment=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/login.html?payment=cancelled`,
    "automatic_tax[enabled]": "true",
    "billing_address_collection": "required",
  });

  if (type === "translation") {
    if (!orderId) {
      return Response.json({ error: "Missing orderId" }, { status: 400 });
    }

    if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY || !env.STRIPE_SECRET_KEY) {
      return Response.json({ error: "Server payment configuration is incomplete" }, { status: 500 });
    }

    // Verify the caller's Supabase access token so users can only pay for their own orders
    const authHeader = request.headers.get("Authorization") || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
    if (!token) {
      return Response.json({ error: "Authentication required" }, { status: 401 });
    }

    const serviceKey = String(env.SUPABASE_SERVICE_ROLE_KEY).trim();
    const isJwtKey = serviceKey.startsWith("eyJ");

    const userRes = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${token}`,
      },
    });
    if (!userRes.ok) {
      return Response.json({ error: "Invalid or expired session" }, { status: 401 });
    }
    const authUser = await userRes.json();
    if (!authUser?.id) {
      return Response.json({ error: "Could not verify user" }, { status: 401 });
    }

    // Look up the verified order and page count from Supabase.
    // Note: Supabase's newer sb_secret_* keys are not JWTs, so only attach Authorization: Bearer
    // when using a legacy JWT service_role key; otherwise send apikey only.
    const supabaseHeaders = {
      apikey: serviceKey,
      Accept: "application/json",
    };
    if (isJwtKey) {
      supabaseHeaders.Authorization = `Bearer ${serviceKey}`;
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
    params.set("metadata[order_id]", String(order.id));
    params.set("metadata[user_id]", String(authUser.id));
    if (authUser.email) {
      params.set("customer_email", authUser.email);
    }
  } else if (type === "custom") {
    // Look up the approved quote on the server (KV / D1) so clients can't edit the price
    const project = await getProjectById(env, projectId);
    if (!project || !project.quoteCents) {
      return Response.json({ error: "Quote not found" }, { status: 404 });
    }

    params.set("line_items[0][price_data][currency]", "usd");
    params.set("line_items[0][price_data][unit_amount]", String(project.quoteCents));
    params.set("line_items[0][price_data][tax_behavior]", "exclusive");
    params.set(
      "line_items[0][price_data][product_data][name]",
      project.serviceName || "Custom Website / App Development"
    );
    params.set("line_items[0][quantity]", "1");
    params.set("metadata[project_id]", String(projectId));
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

// Placeholder for custom website/app quotes (replace with KV or D1 later)
async function getProjectById(env, projectId) {
  return null;
}