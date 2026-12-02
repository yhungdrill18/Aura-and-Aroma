// Elegant bottle illustration used until a real product photo is uploaded.
function artSVG(p, ci = 0) {
  const palette = ["#d9a0a1", "#c58a3a", "#272326", "#d8c7a4", "#8c536a"];
  const tone = palette[Math.abs(Number(p.id || ci)) % palette.length];
  const label = esc(p.name || "Aura and Aroma");
  return `<svg viewBox="0 0 200 220" role="img" aria-label="${label} perfume bottle" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="glass${p.id}" x1="0" x2="1"><stop stop-color="#fff" stop-opacity=".9"/><stop offset=".45" stop-color="${tone}" stop-opacity=".72"/><stop offset="1" stop-color="#fff" stop-opacity=".55"/></linearGradient><linearGradient id="metal${p.id}" x1="0" x2="1"><stop stop-color="#9a6b2e"/><stop offset=".5" stop-color="#f1d28d"/><stop offset="1" stop-color="#a67532"/></linearGradient></defs>
    <ellipse cx="100" cy="198" rx="57" ry="9" fill="#6e5740" opacity=".12"/>
    <rect x="83" y="23" width="34" height="24" rx="4" fill="url(#metal${p.id})"/><rect x="88" y="12" width="24" height="14" rx="3" fill="#b68a48"/>
    <rect x="70" y="43" width="60" height="15" rx="3" fill="url(#metal${p.id})"/>
    <path d="M59 65 Q59 58 69 58 H131 Q141 58 141 68 V171 Q141 185 127 185 H73 Q59 185 59 171Z" fill="url(#glass${p.id})" stroke="#b88b58" stroke-width="2"/>
    <path d="M69 68 Q74 63 78 68 V169" fill="none" stroke="#fff" stroke-width="5" opacity=".65"/>
    <rect x="69" y="103" width="62" height="48" rx="2" fill="#f8f1e7" stroke="#c49b63"/>
    <text x="100" y="119" text-anchor="middle" font-family="Georgia,serif" font-size="7" letter-spacing="1.2" fill="#9a6b2e">AURA &amp; AROMA</text>
    <path d="M82 127 H118" stroke="#c49b63" stroke-width=".8"/><text x="100" y="139" text-anchor="middle" font-family="Georgia,serif" font-size="8" fill="#302820">${label.slice(0, 18)}</text>
    <text x="100" y="146" text-anchor="middle" font-family="Arial,sans-serif" font-size="4.5" letter-spacing="1" fill="#8b765e">EAU DE PARFUM</text>
  </svg>`;
}
function productArt(p, ci = 0) { return p.image ? `<img src="${p.image}" alt="${esc(p.name)}" loading="lazy">` : artSVG(p, ci); }
