// Aura & Aroma store settings. Replace the contact placeholders before launch.
const STORE = {
  name: "Aura and Aroma",
  whatsapp: "2330000000000", // Ghana country code + number, no + or spaces
  email: "stevenscout17@gmail.com",
  instagram: "be.like.nana",
  city: "Accra, Ghana",
  phone: "+233 24 567 8962",
  address: "Accra, Ghana",
  hours: "Mon–Sat, 9am–6pm",
  analytics: { plausibleDomain: "", plausibleSrc: "https://plausible.io/js/script.js", gaId: "" },
};

const C = {
  amber: { name: "Amber", hex: "#c58a3a" },
  rose: { name: "Rose", hex: "#d99a9b" },
  clear: { name: "Clear", hex: "#eee9df" },
  black: { name: "Black", hex: "#272326" },
  gold: { name: "Gold", hex: "#c9a45c" },
  plum: { name: "Plum", hex: "#654052" },
};

// Sample products and prices are placeholders. Replace them with your actual stock in Admin.
const DEFAULT_PRODUCTS = [
  { id: 1, name: "Velvet Bloom", cat: "Women", art: "perfume", tag: "Bestseller", condition: "Eau de Parfum", colors: [C.rose], variantName: "Bottle size", variants: [{ label: "30ml", price: 450 }, { label: "50ml", price: 680 }, { label: "100ml", price: 950 }], description: "A graceful floral fragrance with soft rose, jasmine and warm vanilla notes.", box: "Lasts approximately 6–8 hours" },
  { id: 2, name: "Midnight Oud", cat: "Men", art: "perfume", tag: "Signature scent", condition: "Eau de Parfum", colors: [C.black], variantName: "Bottle size", variants: [{ label: "50ml", price: 780 }, { label: "100ml", price: 1150 }], description: "A bold evening fragrance blending rich oud, amber and smoky woods.", box: "Lasts approximately 8–10 hours" },
  { id: 3, name: "Citrus Muse", cat: "Unisex", art: "perfume", condition: "Eau de Toilette", colors: [C.amber], variantName: "Bottle size", variants: [{ label: "50ml", price: 520 }, { label: "100ml", price: 790 }], description: "A bright, refreshing blend of bergamot, mandarin and clean musk.", box: "Lasts approximately 4–6 hours" },
  { id: 4, name: "Golden Hour", cat: "Women", art: "perfume", condition: "Eau de Parfum", colors: [C.gold], variantName: "Bottle size", variants: [{ label: "30ml", price: 420 }, { label: "100ml", price: 980 }], description: "Warm vanilla, delicate florals and golden amber create an elegant everyday scent.", box: "Lasts approximately 6–8 hours" },
  { id: 5, name: "Noir Essence", cat: "Men", art: "perfume", condition: "Parfum", tag: "New", colors: [C.plum], variantName: "Bottle size", variants: [{ label: "50ml", price: 850 }, { label: "100ml", price: 1250 }], description: "Deep spice, leather and cedarwood for a confident, memorable impression.", box: "Lasts approximately 8–12 hours" },
  { id: 6, name: "Soft Cashmere", cat: "Unisex", art: "perfume", condition: "Eau de Parfum", colors: [C.clear], variantName: "Bottle size", variants: [{ label: "50ml", price: 640 }, { label: "100ml", price: 920 }], description: "A soft, comforting scent with musk, sandalwood and creamy vanilla.", box: "Lasts approximately 6–8 hours" },
];

let PRODUCTS = DEFAULT_PRODUCTS.map(p => ({ ...p }));
let CATEGORIES = [];
function setCatalog(list) { PRODUCTS = list.filter(p => p.visible !== false); CATEGORIES = ["All", ...new Set(PRODUCTS.map(p => p.cat))]; }
setCatalog(PRODUCTS);
const COLOR_HEX = {};
Object.values(C).forEach(c => { COLOR_HEX[c.name.toLowerCase()] = c.hex; });
const naira = n => "GH₵" + Number(n).toLocaleString("en-GH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fromPrice = p => Math.min(...p.variants.map(v => v.price));
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
