const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT || 4242);
const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY;
const PUBLIC_BASE_URL = process.env.PUBLIC_BASE_URL || `http://127.0.0.1:${PORT}`;
const ROOT = __dirname;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};

function sendJson(response, status, data) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  });
  response.end(JSON.stringify(data));
}

function readBody(request) {
  return new Promise((resolve, reject) => {
    let body = "";
    request.on("data", (chunk) => {
      body += chunk;
      if (body.length > 1_000_000) {
        reject(new Error("Request body is too large."));
        request.destroy();
      }
    });
    request.on("end", () => resolve(body));
    request.on("error", reject);
  });
}

function safeStaticPath(urlPath) {
  const decodedPath = decodeURIComponent(urlPath.split("?")[0]);
  const normalized = path.normalize(decodedPath === "/" ? "/index.html" : decodedPath);
  const filePath = path.join(ROOT, normalized);
  return filePath.startsWith(ROOT) ? filePath : null;
}

async function createCheckoutSession(request, response) {
  if (!STRIPE_SECRET_KEY || !STRIPE_SECRET_KEY.startsWith("sk_test_")) {
    sendJson(response, 500, {
      error: "Missing Stripe test secret key. Set STRIPE_SECRET_KEY to your sk_test_ key before starting the server.",
    });
    return;
  }

  const payload = JSON.parse(await readBody(request) || "{}");
  const items = Array.isArray(payload.items) ? payload.items : [];

  if (!items.length) {
    sendJson(response, 400, { error: "Your cart is empty." });
    return;
  }

  const params = new URLSearchParams();
  params.set("mode", "payment");
  params.set("success_url", `${PUBLIC_BASE_URL}/success.html?session_id={CHECKOUT_SESSION_ID}`);
  params.set("cancel_url", `${PUBLIC_BASE_URL}/cancel.html`);
  params.set("customer_email", payload.customer?.email || "");
  params.set("shipping_address_collection[allowed_countries][0]", "US");
  params.set("metadata[brand]", "Vilera");
  params.set("metadata[environment]", "test");

  const lineItems = items.map((item) => ({
    name: item.name,
    amount: Math.round(Number(item.price) * 100),
    quantity: Math.max(1, Number(item.quantity || 1)),
  }));

  if (payload.delivery?.amount > 0) {
    lineItems.push({
      name: payload.delivery.label || "Express delivery",
      amount: Math.round(Number(payload.delivery.amount) * 100),
      quantity: 1,
    });
  }

  lineItems.forEach((item, index) => {
    params.set(`line_items[${index}][quantity]`, String(item.quantity));
    params.set(`line_items[${index}][price_data][currency]`, "usd");
    params.set(`line_items[${index}][price_data][unit_amount]`, String(item.amount));
    params.set(`line_items[${index}][price_data][product_data][name]`, item.name);
  });

  const stripeResponse = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${STRIPE_SECRET_KEY}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params,
  });

  const data = await stripeResponse.json();
  if (!stripeResponse.ok) {
    sendJson(response, stripeResponse.status, { error: data.error?.message || "Stripe Checkout failed." });
    return;
  }

  sendJson(response, 200, { url: data.url });
}

const server = http.createServer(async (request, response) => {
  try {
    if (request.method === "OPTIONS") {
      response.writeHead(204, {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
      });
      response.end();
      return;
    }

    if (request.method === "POST" && request.url === "/create-checkout-session") {
      await createCheckoutSession(request, response);
      return;
    }

    if (request.method !== "GET") {
      response.writeHead(405);
      response.end("Method not allowed");
      return;
    }

    const filePath = safeStaticPath(request.url);
    if (!filePath || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      response.writeHead(404);
      response.end("Not found");
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    response.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
    fs.createReadStream(filePath).pipe(response);
  } catch (error) {
    sendJson(response, 500, { error: error.message });
  }
});

server.listen(PORT, () => {
  console.log(`Vilera preview and Stripe test server: ${PUBLIC_BASE_URL}`);
  console.log("Set STRIPE_SECRET_KEY=sk_test_... before checkout testing.");
});
