// Shared by the shop and the admin page. One catalogue, two possible stores:
//   1. SERVER mode  (node server.js running): products live in data/products.json — visible to every customer.
//   2. LOCAL mode   (plain files / static hosting): products live in this browser only — good for trying things out.
const LS_KEY = "aura-aroma-products";
const API = "/api/products";

async function serverAvailable() {
  if (!location.protocol.startsWith("http")) return false;
  try {
    const r = await fetch("/api/ping", { cache: "no-store" });
    return r.ok && (await r.json()).ok === true;
  } catch { return false; }
}

async function loadCatalog() {
  if (location.protocol.startsWith("http")) {
    try {
      const r = await fetch(API, { cache: "no-store" });
      if (r.ok) { const d = await r.json(); if (Array.isArray(d)) return d; }
    } catch { /* fall through */ }
  }
  try {
    const l = JSON.parse(localStorage.getItem(LS_KEY));
    if (Array.isArray(l)) return l;
  } catch { /* ignore */ }
  return DEFAULT_PRODUCTS.map(p => ({ ...p }));
}
