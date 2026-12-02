const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const state = { cat: "All", q: "", sort: "featured" };
let detail = { id: null, v: 0, c: 0 };

/* ---------- Shop grid ---------- */
function card(p) {
  return `
  <article class="card ${p.inStock === false ? "sold" : ""}" data-open="${p.id}" tabindex="0" role="button" aria-label="${esc(p.name)}, from ${naira(fromPrice(p))}">
    <div class="card-art">${productArt(p)}${p.inStock === false ? `<span class="tag tag-sold">Sold out</span>` : p.tag ? `<span class="tag">${esc(p.tag)}</span>` : ""}</div>
    <div class="card-body">
      <p class="cat">${esc(p.cat)}</p>
      <h3>${esc(p.name)}</h3>
      <div class="card-foot">
        <p class="from">${p.variants.length > 1 ? "From " : ""}<strong>${naira(fromPrice(p))}</strong></p>
        <span class="go" aria-hidden="true">→</span>
      </div>
    </div>
  </article>`;
}

function renderShop() {
  const q = state.q.trim().toLowerCase();
  const sorters = {
    featured: (a, b) => a.id - b.id,
    "price-asc": (a, b) => fromPrice(a) - fromPrice(b),
    "price-desc": (a, b) => fromPrice(b) - fromPrice(a),
    name: (a, b) => a.name.localeCompare(b.name),
  };
  const list = PRODUCTS
    .filter(p => state.cat === "All" || p.cat === state.cat)
    .filter(p => !q || (p.name + " " + p.cat + " " + p.description).toLowerCase().includes(q))
    .sort(sorters[state.sort]);
  $("#chips").innerHTML = CATEGORIES.map(c => `<button class="chip ${c === state.cat ? "on" : ""}" data-cat="${c}">${c}</button>`).join("");
  $("#count").textContent = `${list.length} ${list.length === 1 ? "product" : "products"}`;
  $("#grid").innerHTML = list.length ? list.map(card).join("") : `<p class="empty">Nothing matches that search. Can't find it? <a href="${waLink("Hi Aura and Aroma, I'm looking for: " + state.q)}" target="_blank" rel="noopener">Ask us on WhatsApp</a>.</p>`;
}

/* ---------- Product detail ---------- */
function openDetail(id) {
  detail = { id, v: 0, c: 0 };
  renderDetail();
  $("#detail").showModal();
}
function renderDetail() {
  const p = PRODUCTS.find(x => x.id === detail.id);
  const v = p.variants[detail.v];
  $("#detail-body").innerHTML = `
    <div class="d-art">${productArt(p, detail.c)}</div>
    <div class="d-info">
      <p class="cat">${esc(p.cat)} · ${esc(p.condition)}</p>
      <h2>${esc(p.name)}</h2>
      <p class="d-price">${naira(v.price)}</p>
      <p class="muted">${esc(p.description)}</p>
      ${p.colors.length > 1 ? `
        <p class="label">Scent notes <b>${esc(p.colors[detail.c].name)}</b></p>
        <div class="swatches">${p.colors.map((c, i) => `<button class="sw ${i === detail.c ? "on" : ""}" data-color="${i}" style="--c:${c.hex}" aria-label="${esc(c.name)}"></button>`).join("")}</div>` : ""}
      ${p.variants.length > 1 ? `
        <p class="label">${esc(p.variantName)}</p>
        <div class="opts">${p.variants.map((x, i) => `<button class="opt ${i === detail.v ? "on" : ""}" data-variant="${i}"><span>${esc(x.label)}</span><small>${naira(x.price)}</small></button>`).join("")}</div>` : ""}
      ${p.inStock === false
        ? `<button class="btn btn-block" disabled>Out of stock</button><a class="btn btn-ghost btn-block" target="_blank" rel="noopener" href="${waLink("Hi Aura and Aroma, when will the " + p.name + " be back in stock?")}">Ask when it's back</a>`
        : `<button class="btn btn-block" data-add-detail>Add to cart</button>`}
      <ul class="d-points">
        <li>Longevity: ${esc(p.box)}</li>
        <li>Fragrance concentration: ${esc(p.condition)}</li>
        <li>A signature scent, chosen for you</li>
      </ul>
    </div>`;
}

/* ---------- Cart drawer ---------- */
function renderCart() {
  const lines = Cart.lines();
  $$("[data-count]").forEach(el => { el.textContent = Cart.count(); el.hidden = Cart.count() === 0 && el.classList.contains("dot"); });
  $("#lines").innerHTML = lines.length ? lines.map(l => `
    <li class="line">
      <div class="line-art">${productArt(l.p, l.c)}</div>
      <div class="line-info">
        <strong>${esc(l.p.name)}</strong>
        <span>${l.p.variants.length > 1 ? esc(l.variant.label) + " · " : ""}${esc(l.color.name)}</span>
        <span class="line-price">${naira(l.variant.price)}</span>
        <button class="remove" data-remove="${l.k}">Remove</button>
      </div>
      <div class="qty">
        <button data-qty="${l.k}" data-d="-1" aria-label="Decrease">−</button><span>${l.qty}</span><button data-qty="${l.k}" data-d="1" aria-label="Increase">+</button>
      </div>
    </li>`).join("") : `<li class="cart-empty"><p>Your cart is empty.</p><button class="btn btn-sm" data-close-cart>Browse fragrances</button></li>`;
  $("#cart-foot").hidden = !lines.length;
  $("#subtotal").textContent = naira(Cart.total());
}
const openCart = open => {
  document.body.classList.toggle("cart-open", open);
  $("#cart").setAttribute("aria-hidden", String(!open));
};

/* ---------- WhatsApp ---------- */
function waLink(text) { return `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(text)}`; }

function buildOrderMessage(f, ref) {
  const lines = Cart.lines().map((l, i) =>
    `${i + 1}. ${l.p.name}${l.p.variants.length > 1 ? " " + l.variant.label : ""} (${l.color.name}) × ${l.qty} — ${naira(l.variant.price * l.qty)}`);
  return [
    `Hello ${STORE.name}, I'd like to place an order (ref ${ref}):`, "",
    ...lines, "",
    `Items total: ${naira(Cart.total())} (delivery fee to be confirmed)`, "",
    `Name: ${f.name}`, `Phone: ${f.phone}`, `City: ${f.city}`, `Address: ${f.address}`,
    `Payment: ${f.payment}`, f.note ? `Note: ${f.note}` : "",
  ].filter((x, i, a) => x !== "" || a[i - 1] !== "").join("\n");
}

function openCheckout() {
  if (!Cart.count()) return toast("Your cart is empty");
  $("#co-lines").innerHTML = Cart.lines().map(l =>
    `<li><span>${l.qty} × ${esc(l.p.name)} ${l.p.variants.length > 1 ? esc(l.variant.label) : ""}</span><span>${naira(l.variant.price * l.qty)}</span></li>`).join("") +
    `<li class="co-total"><span>Items total</span><span>${naira(Cart.total())}</span></li>`;
  const form = $("#co-form");
  $$(".field-err", form).forEach(x => x.remove()); $$("[aria-invalid]", form).forEach(x => x.removeAttribute("aria-invalid"));
  const sb = $("#co-submit"); sb.disabled = false; sb.textContent = "Send order on WhatsApp";
  openCart(false); $("#checkout").showModal();
}

/* ---------- Toast ---------- */
let tt;
function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(tt); tt = setTimeout(() => t.classList.remove("show"), 1800);
}

/* ---------- Events ---------- */
document.addEventListener("click", e => {
  const t = e.target;
  const open = t.closest("[data-open]");
  if (open) return openDetail(Number(open.dataset.open));
  const sw = t.closest("[data-color]"); if (sw) { detail.c = Number(sw.dataset.color); return renderDetail(); }
  const vr = t.closest("[data-variant]"); if (vr) { detail.v = Number(vr.dataset.variant); return renderDetail(); }
  if (t.closest("[data-add-detail]")) {
    const p = PRODUCTS.find(x => x.id === detail.id);
    Cart.add(detail.id, detail.v, detail.c); renderCart();
    $("#detail").close(); toast(`${p.name} added to cart`); return;
  }
  const cat = t.closest("[data-cat]"); if (cat) { state.cat = cat.dataset.cat; renderShop(); return; }
  const goto = t.closest("[data-goto]");
  if (goto) { state.cat = goto.dataset.goto; renderShop(); $("#shop").scrollIntoView({ behavior: "smooth" }); }
  const qty = t.closest("[data-qty]");
  if (qty) { Cart.setQty(qty.dataset.qty, (Cart.items[qty.dataset.qty] || 0) + Number(qty.dataset.d)); return renderCart(); }
  const rm = t.closest("[data-remove]"); if (rm) { Cart.setQty(rm.dataset.remove, 0); return renderCart(); }
  if (t.closest("[data-open-cart]")) return openCart(true);
  if (t.closest("[data-close-cart]")) return openCart(false);
  if (t.closest("[data-checkout]")) return openCheckout();
  if (t.closest("[data-close-dialog]")) return t.closest("dialog").close();
  if (t.closest(".nav-toggle")) $(".nav-links").classList.toggle("open");
  else if (t.closest(".nav-links a")) $(".nav-links").classList.remove("open");
  if (t instanceof HTMLDialogElement) t.close(); // click on backdrop
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape") openCart(false);
  if (e.key === "Enter" && e.target.matches("[data-open]")) openDetail(Number(e.target.dataset.open));
});
$("#search").addEventListener("input", e => { state.q = e.target.value; renderShop(); });
$("#sort").addEventListener("change", e => { state.sort = e.target.value; renderShop(); });

const PHONE_RE = /^(?:\+?233|0)[235][0-9]{8}$/;
function showErr(input, msg) {
  input.setAttribute("aria-invalid", "true");
  const p = document.createElement("p");
  p.className = "field-err"; p.setAttribute("role", "alert"); p.textContent = msg;
  input.insertAdjacentElement("afterend", p);
}
$("#co-form").addEventListener("submit", e => {
  e.preventDefault();
  const form = e.target;
  $$(".field-err", form).forEach(x => x.remove());
  $$("[aria-invalid]", form).forEach(x => x.removeAttribute("aria-invalid"));
  const f = Object.fromEntries(new FormData(form));
  const errs = {};
  if (f.name.trim().length < 2) errs.name = "Please enter your full name.";
  if (!PHONE_RE.test(f.phone.replace(/[\s-]/g, ""))) errs.phone = "Enter a valid Ghanaian number, e.g. 024 123 4567.";
  if (!f.city) errs.city = "Choose your city.";
  if (f.address.trim().length < 6) errs.address = "Add a street address so we can deliver.";
  const keys = Object.keys(errs);
  if (keys.length) { keys.forEach(k => showErr(form.elements[k], errs[k])); form.elements[keys[0]].focus(); return; }

  const btn = $("#co-submit"); btn.disabled = true; btn.textContent = "Opening WhatsApp…";
  const ref = "AA-" + Math.floor(100000 + Math.random() * 900000);
  const msg = buildOrderMessage(f, ref);
  try { sessionStorage.setItem("aa-last-order", JSON.stringify({ ref, name: f.name.trim(), msg })); } catch { /* ignore */ }
  window.open(waLink(msg), "_blank", "noopener");
  Cart.clear(); renderCart(); form.reset();
  location.href = "thank-you.html";
});

/* ---------- Init ---------- */
$("#year").textContent = new Date().getFullYear();
$$("[data-wa]").forEach(a => { a.href = waLink("Hi Aura and Aroma, I have a question."); });
$("#mail").href = "mailto:" + STORE.email; $("#mail").textContent = STORE.email;
$("#ig").href = "https://instagram.com/" + STORE.instagram; $("#ig").textContent = "@" + STORE.instagram;
$("#hero-art").innerHTML =
  `<div class="h-phone h1">${artSVG(DEFAULT_PRODUCTS[0], 0)}</div><div class="h-phone h2">${artSVG(DEFAULT_PRODUCTS[0], 3)}</div>`;
$("#grid").innerHTML = Array.from({ length: 8 }, () => `<div class="card skel" aria-hidden="true"><div class="card-art"></div><div class="card-body"><i></i><i class="w60"></i></div></div>`).join("");
loadCatalog().then(list => { setCatalog(list); renderShop(); renderCart(); });
