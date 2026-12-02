// Cookie / analytics consent. Nothing tracks anyone until they press "Accept".
// Configure analytics in js/data.js -> STORE.analytics (Plausible or Google Analytics). Blank = no analytics.
(function () {
  const KEY = "sd-consent";
  const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const write = v => { try { localStorage.setItem(KEY, v); } catch { /* ignore */ } };

  function loadAnalytics() {
    const a = (window.STORE && STORE.analytics) || {};
    if (a.plausibleDomain) {
      const s = document.createElement("script");
      s.defer = true; s.dataset.domain = a.plausibleDomain; s.src = a.plausibleSrc || "https://plausible.io/js/script.js";
      document.head.appendChild(s);
    }
    if (a.gaId) {
      const s = document.createElement("script");
      s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(a.gaId);
      document.head.appendChild(s);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { dataLayer.push(arguments); };
      gtag("js", new Date()); gtag("config", a.gaId, { anonymize_ip: true });
    }
  }

  function showBanner() {
    if (document.getElementById("consent")) return;
    const b = document.createElement("div");
    b.id = "consent"; b.setAttribute("role", "dialog"); b.setAttribute("aria-label", "Cookie settings");
    b.innerHTML = `
      <p>We store your cart on this device and, <b>only if you accept</b>, use privacy-friendly analytics to improve the shop.
      See our <a href="privacy.html">privacy policy</a>.</p>
      <div><button class="btn btn-sm btn-ghost" data-consent="declined">Decline</button><button class="btn btn-sm" data-consent="accepted">Accept</button></div>`;
    b.addEventListener("click", e => {
      const v = e.target.closest("[data-consent]")?.dataset.consent;
      if (!v) return;
      write(v); b.remove();
      if (v === "accepted") loadAnalytics();
    });
    document.body.appendChild(b);
  }

  document.addEventListener("click", e => {
    if (e.target.closest("[data-cookie-settings]")) { e.preventDefault(); showBanner(); }
  });

  const run = () => { const c = read(); if (c === "accepted") loadAnalytics(); else if (c === null) showBanner(); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
})();
