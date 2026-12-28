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
  const { type, quantity, projectId } = await request.json();

  const origin = new URL(request.url).origin;
  const params = new URLSearchParams({
    mode: "payment",
    success_url: `${origin}/login.html?payment=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/login.html?payment=cancelled`,
    "automatic_tax[enabled]": "true",
    "billing_address_collection": "required",
  });

  if (type === "translation") {
    // Fixed-price English & Spanish Document Translation ($26.99/page)
    const pages = Math.max(1, parseInt(quantity, 10) || 1);
    params.set("line_items[0][price]", "price_1UrjNwL9P4HGtXnbkFw7OIjM");
    params.set("line_items[0][quantity]", String(pages));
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