// Aura and Aroma — tiny zero-dependency server.  Run:  node server.js
// Serves the shop, stores products in data/products.json, and protects the admin API with a password.
//   ADMIN_PASSWORD=your-secret PORT=3000 node server.js

require("dotenv").config();

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { createClient } = require("@supabase/supabase-js");

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY
);

const PORT = process.env.PORT || 3000;
const PASSWORD = process.env.ADMIN_PASSWORD || "aura-change-this-password";
const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, "data");
const DATA_FILE = path.join(DATA_DIR, "products.json");
const PUBLIC = new Set(["index.html", "admin.html", "thank-you.html", "privacy.html", "terms.html", "404.html", "robots.txt", "sitemap.xml", "favicon.svg", "logo.svg", "css", "js", "images"]);
const SITE = (process.env.SITE_URL || `http://localhost:${PORT}`).replace(/\/$/, ""); // used for share links, sitemap, canonical URLs
const TEXTY = new Set([".html", ".txt", ".xml"]); // only these are served
const MIME = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".svg": "image/svg+xml", ".txt": "text/plain; charset=utf-8", ".xml": "application/xml", ".ico": "image/x-icon" };

const tokens = new Map(); // token -> expiry
const sha = s => crypto.createHash("sha256").update(String(s)).digest();
const send = (res, code, body, type = "application/json") => {
  res.writeHead(code, { "Content-Type": type, "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" });
  res.end(typeof body === "string" || Buffer.isBuffer(body) ? body : JSON.stringify(body));
};
const readBody = (req, limit = 30 * 1024 * 1024) => new Promise((resolve, reject) => {
  let size = 0; const chunks = [];
  req.on("data", c => { size += c.length; if (size > limit) { reject(new Error("too large")); req.destroy(); } else chunks.push(c); });
  req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
  req.on("error", reject);
});
const authed = req => {
  const t = (req.headers.authorization || "").replace(/^Bearer /, "");
  const exp = tokens.get(t);
  if (!exp || exp < Date.now()) { tokens.delete(t); return false; }
  return true;
};
const validProducts = d => Array.isArray(d) && d.length <= 500 && d.every(p =>
  p && typeof p.name === "string" && typeof p.cat === "string" && Array.isArray(p.variants) && p.variants.length > 0 &&
  p.variants.every(v => typeof v.label === "string" && Number.isFinite(v.price) && v.price >= 0) && Array.isArray(p.colors));

function notFound(req, res) {
  if (!(req.headers.accept || "").includes("text/html")) return send(res, 404, "Not found", "text/plain");
  send(res, 404, fs.readFileSync(path.join(ROOT, "404.html")), "text/html; charset=utf-8");
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  const p = decodeURIComponent(url.pathname);
  try {
    if (p === "/api/ping") return send(res, 200, { ok: true });

    
if (p === "/api/products" && req.method === "GET") {
  const { data, error } = await supabase
    .from("shop_catalogue")
    .select("products")
    .eq("id", 1)
    .maybeSingle();

  if (error) return send(res, 500, { error: error.message });

  if (data && Array.isArray(data.products)) {
    return send(res, 200, data.products);
  }

  // Import the existing catalogue on the first database access.
  if (fs.existsSync(DATA_FILE)) {
    const products = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));

    if (Array.isArray(products)) {
      const { error: saveError } = await supabase
        .from("shop_catalogue")
        .upsert({ id: 1, products });

      if (saveError) return send(res, 500, { error: saveError.message });

      return send(res, 200, products);
    }
  }

  return send(res, 404, { error: "no catalogue yet" });
}

if (p === "/api/login" && req.method === "POST") {
      const { password } = JSON.parse((await readBody(req, 10_000)) || "{}");
      const ok = crypto.timingSafeEqual(sha(password), sha(PASSWORD));
      if (!ok) { await new Promise(r => setTimeout(r, 900)); return send(res, 401, { error: "Wrong password" }); }
      const token = crypto.randomBytes(24).toString("hex");
      tokens.set(token, Date.now() + 12 * 3600 * 1000);
      return send(res, 200, { token });
    }
   
if (p === "/api/products" && req.method === "PUT") {
  if (!authed(req)) return send(res, 401, { error: "Not logged in" });

  const data = JSON.parse(await readBody(req));

  if (!validProducts(data)) {
    return send(res, 400, { error: "Invalid product data" });
  }

  const { error } = await supabase
    .from("shop_catalogue")
    .upsert({
      id: 1,
      products: data,
      updated_at: new Date().toISOString()
    });

  if (error) return send(res, 500, { error: error.message });

  return send(res, 200, { ok: true, count: data.length });
}

    // static files (whitelisted)
    const rp = p === "/favicon.ico" ? "/favicon.svg" : p;
    const rel = path.normalize(rp === "/" ? "index.html" : rp.replace(/^\/+/, ""));
    const top = rel.split(path.sep)[0];
    const file = path.join(ROOT, rel);
    if (!PUBLIC.has(top) || !file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory())
      return notFound(req, res);
    const ext = path.extname(file).toLowerCase();
    let body = fs.readFileSync(file);
    if (TEXTY.has(ext)) body = Buffer.from(body.toString("utf8").replaceAll("%SITE_URL%", SITE));
    send(res, 200, body, MIME[ext] || "application/octet-stream");
  } catch (e) {
    send(res, 400, { error: e.message });
  }
}).listen(PORT, "0.0.0.0", () => {
  console.log(`\n  Site URL (for links/sitemap): ${SITE}   (set SITE_URL=https://yourdomain.com when live)\n  Aura and Aroma running:  http://localhost:${PORT}\n  Admin page:             http://localhost:${PORT}/admin.html`);
  if (!process.env.ADMIN_PASSWORD) console.log("\n  ⚠  Using the default admin password 'aura-change-this-password'. Set your own:  ADMIN_PASSWORD=your-secret node server.js\n");
});
