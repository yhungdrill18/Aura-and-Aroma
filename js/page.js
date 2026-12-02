// Small helpers shared by every page: fills in store details wherever you see data-store="..."
(function () {
  const fill = () => {
    document.querySelectorAll("[data-store]").forEach(el => {
      const v = STORE[el.dataset.store];
      if (v) el.textContent = v;
    });
    document.querySelectorAll("[data-mailto]").forEach(a => { a.href = "mailto:" + STORE.email; a.textContent = STORE.email; });
    document.querySelectorAll("[data-wa]").forEach(a => {
      if (!a.href || a.getAttribute("href") === "#") a.href = `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent("Hi " + STORE.name + ", I have a question.")}`;
    });
    const y = document.getElementById("year"); if (y) y.textContent = new Date().getFullYear();
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fill); else fill();
})();
