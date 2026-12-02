// Cart: lines keyed "productId:variantIndex:colorIndex", saved in localStorage.
const KEY = "steward-cart";
const Cart = {
  items: (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })(),
  save() { try { localStorage.setItem(KEY, JSON.stringify(this.items)); } catch { /* storage blocked */ } },
  key: (id, v, c) => `${id}:${v}:${c}`,
  add(id, v, c, n = 1) { const k = this.key(id, v, c); this.items[k] = Math.min(10, (this.items[k] || 0) + n); this.save(); },
  setQty(k, q) { if (q <= 0) delete this.items[k]; else this.items[k] = Math.min(10, q); this.save(); },
  clear() { this.items = {}; this.save(); },
  lines() {
    return Object.entries(this.items).map(([k, qty]) => {
      const [id, v, c] = k.split(":").map(Number);
      const p = PRODUCTS.find(x => x.id === id);
      if (!p || !p.variants[v]) return null;
      return { k, p, qty, v, c, variant: p.variants[v], color: p.colors[c] || p.colors[0] };
    }).filter(Boolean);
  },
  count() { return this.lines().reduce((n, l) => n + l.qty, 0); },
  total() { return this.lines().reduce((s, l) => s + l.variant.price * l.qty, 0); },
};
