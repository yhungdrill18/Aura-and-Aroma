const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

let list = [];                 // the full catalogue (including hidden items)
let mode = "local";            // "server" | "local"
let token = sessionStorage.getItem("sd-token") || "";
let editingId = null;
let photo = "";                // data URL of the uploaded photo (resized)

/* ---------- storage ---------- */
async function save() {
  if (mode === "server") {
    const r = await fetch(API, { method: "PUT", headers: { "Content-Type": "application/json", Authorization: "Bearer " + token }, body: JSON.stringify(list) });
    if (r.status === 401) { logout(); throw new Error("Session expired. Please sign in again."); }
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || "Could not save");
  } else {
    try { localStorage.setItem(LS_KEY, JSON.stringify(list)); }
    catch { throw new Error("Browser storage is full. Remove a few photos or use the server version."); }
  }
}
async function commit(msg) {
  try { await save(); render(); toast(msg || "Saved"); return true; }
  catch (e) { toast(e.message); return false; }
}

/* ---------- auth ---------- */
function showLogin() { $("#login").hidden = false; $("#app").hidden = true; }
function showApp() { $("#login").hidden = true; $("#app").hidden = false; $("#logout").hidden = mode !== "server"; render(); }
function logout() { token = ""; sessionStorage.removeItem("sd-token"); showLogin(); }
$("#logout").addEventListener("click", logout);

$("#login-form").addEventListener("submit", async e => {
  e.preventDefault();
  const err = $("#login-err"); err.hidden = true;
  try {
    const r = await fetch("/api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: $("#password").value }) });
    const d = await r.json();
    if (!r.ok) throw new Error(d.error || "Wrong password");
    token = d.token; sessionStorage.setItem("sd-token", token); $("#password").value = "";
    showApp();
  } catch (x) { err.textContent = x.message; err.hidden = false; }
});

/* ---------- list ---------- */
const stockOf = p => p.inStock !== false;
function render() {
  const q = $("#a-search").value.trim().toLowerCase();
  const rows = list.filter(p => !q || (p.name + " " + p.cat).toLowerCase().includes(q));
  $("#s-total").textContent = list.length;
  $("#s-live").textContent = list.filter(p => stockOf(p) && p.visible !== false).length;
  $("#s-sold").textContent = list.filter(p => !stockOf(p)).length;
  $("#s-hidden").textContent = list.filter(p => p.visible === false).length;

  $("#plist").innerHTML = rows.length ? rows.map(p => `
    <li class="prow ${p.visible === false ? "off" : ""}">
      <div class="p-thumb">${productArt(p)}</div>
      <div class="p-main">
        <strong>${esc(p.name)}${!stockOf(p) ? '<span class="pill sold">Sold out</span>' : ""}${p.visible === false ? '<span class="pill">Hidden</span>' : ""}</strong>
        <span>${esc(p.cat)} · from ${naira(Math.min(...p.variants.map(v => v.price)))} · ${p.variants.length} option${p.variants.length > 1 ? "s" : ""}</span>
      </div>
      <div class="p-actions">
        <button data-stock="${p.id}">${stockOf(p) ? "Mark sold out" : "Back in stock"}</button>
        <button data-vis="${p.id}">${p.visible === false ? "Show" : "Hide"}</button>
        <button data-edit="${p.id}">Edit</button>
        <button class="danger" data-del="${p.id}">Delete</button>
      </div>
    </li>`).join("") : `<li class="empty-admin">${list.length ? "No products match." : "No products yet. Click “+ Add product”."}</li>`;

  const cats = [...new Set(list.map(p => p.cat))];
  $("#cats").innerHTML = cats.map(c => `<option value="${esc(c)}">`).join("");
}

document.addEventListener("click", async e => {
  const t = e.target;
  const get = a => list.find(p => p.id === Number(t.closest(`[${a}]`)?.getAttribute(a)));
  if (t.closest("[data-stock]")) { const p = get("data-stock"); p.inStock = !stockOf(p); return commit(p.inStock ? "Back in stock" : "Marked sold out"); }
  if (t.closest("[data-vis]")) { const p = get("data-vis"); p.visible = p.visible === false; return commit(p.visible ? "Now showing on shop" : "Hidden from shop"); }
  if (t.closest("[data-edit]")) return openForm(get("data-edit"));
  if (t.closest("[data-del]")) {
    const p = get("data-del");
    if (confirm(`Delete “${p.name}”? This can't be undone.`)) { list = list.filter(x => x.id !== p.id); commit("Deleted"); }
    return;
  }
  if (t.closest("[data-close]")) return t.closest("dialog").close();
  if (t instanceof HTMLDialogElement) t.close();
});
$("#a-search").addEventListener("input", render);
$("#add-btn").addEventListener("click", () => openForm(null));

/* ---------- form ---------- */
function variantRow(v = { label: "", price: "" }) {
  const d = document.createElement("div");
  d.className = "vrow";
  d.innerHTML = `<input class="v-label" placeholder="e.g. 256GB" value="${esc(v.label)}" aria-label="Option label">
    <input class="v-price" type="number" min="0" step="0.01" placeholder="Price in GH₵" value="${v.price}" aria-label="Price">
    <button type="button" class="v-del" aria-label="Remove option">✕</button>`;
  d.querySelector(".v-del").onclick = () => { if ($$(".vrow").length > 1) d.remove(); };
  return d;
}
function setPhoto(src) {
  photo = src || "";
  $("#photo-prev").innerHTML = photo ? `<img src="${photo}" alt="Preview">` : "No photo";
}
function artTypeOf(p) { return p.condition || "Eau de Parfum"; }

function openForm(p) {
  editingId = p ? p.id : null;
  const f = $("#pform"); f.reset();
  $("#form-title").textContent = p ? "Edit product" : "Add product";
  $("#form-err").hidden = true;
  $("#vrows").innerHTML = "";
  const vs = p ? p.variants : [{ label: "", price: "" }];
  vs.forEach(v => $("#vrows").appendChild(variantRow(v)));
  setPhoto(p?.image || "");
  if (p) {
    f.name.value = p.name; f.cat.value = p.cat;
    f.description.value = p.description || ""; f.condition.value = p.condition || "Eau de Parfum";
    f.tag.value = p.tag || ""; f.colors.value = p.colors.map(c => c.name).join(", ");
    f.variantName.value = p.variantName || "Bottle size"; f.box.value = p.box || "";
    f.inStock.checked = stockOf(p); f.visible.checked = p.visible !== false;
  }
  $("#form-dlg").showModal();
}
$("#add-variant").addEventListener("click", () => $("#vrows").appendChild(variantRow()));
$("#photo-clear").addEventListener("click", () => setPhoto(""));

// Resize uploaded photos so they stay small and fast to load.
$("#photo-file").addEventListener("change", e => {
  const file = e.target.files[0]; if (!file) return;
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => {
    const max = 900, s = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
    const ctx = c.getContext("2d"); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(img, 0, 0, c.width, c.height);
    setPhoto(c.toDataURL("image/jpeg", 0.82)); URL.revokeObjectURL(url); e.target.value = "";
  };
  img.onerror = () => toast("That file isn't a valid image");
  img.src = url;
});

function parseColors(str, existing = []) {
  const out = [];
  str.split(",").map(s => s.trim()).filter(Boolean).forEach(s => {
    let [name, hex] = s.split(":").map(x => x.trim());
    const known = existing.find(c => c.name.toLowerCase() === name.toLowerCase());
    out.push({ name, hex: /^#[0-9a-f]{6}$/i.test(hex || "") ? hex : known?.hex || COLOR_HEX[name.toLowerCase()] || "#cfcfd3" });
  });
  return out.length ? out : [{ name: "Standard", hex: "#d8d9db" }];
}

$("#pform").addEventListener("submit", async e => {
  e.preventDefault();
  const f = e.target, err = $("#form-err"); err.hidden = true;
  const variants = $$(".vrow").map(r => ({ label: $(".v-label", r).value.trim(), price: Number($(".v-price", r).value) }))
    .filter(v => v.label || v.price);
  if (!variants.length || variants.some(v => !v.label || !(v.price > 0))) {
    err.textContent = "Every option needs a label and a price above GH₵0."; err.hidden = false; return;
  }
  const old = list.find(p => p.id === editingId);
  const sb = $("#save-btn"); sb.disabled = true; sb.textContent = "Saving…";
  const type = f.condition.value;
  const prod = {
    ...(old || {}),
    id: old ? old.id : Math.max(0, ...list.map(p => p.id)) + 1,
    name: f.name.value.trim(), cat: f.cat.value.trim(),
    art: "perfume",
    description: f.description.value.trim(), condition: type, tag: f.tag.value.trim() || undefined,
    colors: parseColors(f.colors.value, old?.colors), variantName: f.variantName.value.trim() || "Bottle size",
    variants, box: f.box.value.trim() || "Fragrance bottle",
    inStock: f.inStock.checked, visible: f.visible.checked,
  };
  if (photo) prod.image = photo; else delete prod.image;
  if (old) list[list.indexOf(old)] = prod; else list.unshift(prod);
  const ok = await commit(old ? "Product updated" : "Product added — it's live on the shop");
  sb.disabled = false; sb.textContent = "Save product";
  if (ok) $("#form-dlg").close();
});

/* ---------- export / import / reset ---------- */
$("#export-btn").addEventListener("click", () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(list, null, 2)], { type: "application/json" }));
  a.download = "aura-and-aroma-products.json"; a.click(); URL.revokeObjectURL(a.href);
});
$("#import-file").addEventListener("change", async e => {
  const file = e.target.files[0]; if (!file) return;
  try {
    const d = JSON.parse(await file.text());
    if (!Array.isArray(d) || !d.every(p => p.name && p.cat && Array.isArray(p.variants) && Array.isArray(p.colors))) throw new Error();
    if (confirm(`Replace your ${list.length} products with ${d.length} from this file?`)) { list = d; await commit("Imported"); }
  } catch { toast("That file isn't a valid catalogue"); }
  e.target.value = "";
});
$("#reset-btn").addEventListener("click", async () => {
  if (confirm("Replace everything with the original sample products?")) { list = DEFAULT_PRODUCTS.map(p => ({ ...p })); await commit("Reset to defaults"); }
});

/* ---------- toast ---------- */
let tt;
function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(tt); tt = setTimeout(() => t.classList.remove("show"), 2400);
}

/* ---------- boot ---------- */
(async function boot() {
  mode = (await serverAvailable()) ? "server" : "local";
  list = await loadCatalog();
  const b = $("#banner");
  if (mode === "local") {
    b.hidden = false;
    b.innerHTML = "<b>Local mode.</b> The server isn't running, so changes are saved in <b>this browser only</b> and only show on a shop opened in the same browser. Run <code>node server.js</code> to publish to all customers.";
    showApp();
  } else {
    token ? showApp() : showLogin();
  }
})();
