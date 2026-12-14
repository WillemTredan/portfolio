/* Willem Tredan — Portfolio
   ------------------------------------------------------------------
   Liens de contact : renseigne-les ici, une seule fois pour tout le site.
   Tant qu'un lien est vide, les boutons correspondants sont masqués
   (aucun lien mort).                                                  */
const SITE = {
  email: "willem.tredan@ux-republic.com",
  linkedin: "https://www.linkedin.com/in/willem-tredan-b89955143/",
  behance: ""     // optionnel
};

document.documentElement.classList.add("js");

/* Liens de contact */
document.querySelectorAll("[data-link]").forEach((el) => {
  const key = el.dataset.link;
  const val = SITE[key];
  if (!val) { el.hidden = true; return; }
  el.href = key === "email" ? `mailto:${val}` : val;
  if (key !== "email") { el.target = "_blank"; el.rel = "noopener"; }
});

/* Header : fond au scroll */
const header = document.querySelector(".site-header");
const onScroll = () => header && header.classList.toggle("is-scrolled", window.scrollY > 12);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

/* Menu mobile */
const toggle = document.querySelector(".menu-toggle");
if (toggle) {
  const close = () => { document.body.classList.remove("menu-open"); toggle.setAttribute("aria-expanded", "false"); };
  toggle.addEventListener("click", () => {
    const open = document.body.classList.toggle("menu-open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  document.querySelectorAll(".nav a").forEach((a) => a.addEventListener("click", close));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  window.matchMedia("(min-width: 861px)").addEventListener("change", close);
}

/* Apparitions au scroll */
const reveals = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add("is-in"));
}

/* Aperçu flottant au survol de la liste des projets */
const preview = document.querySelector(".preview");
if (preview && window.matchMedia("(hover: hover) and (min-width: 861px)").matches) {
  let x = 0, y = 0, cx = 0, cy = 0, raf = null;
  const loop = () => {
    cx += (x - cx) * 0.18; cy += (y - cy) * 0.18;
    preview.style.left = cx + "px"; preview.style.top = cy + "px";
    raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.5 ? requestAnimationFrame(loop) : null;
  };
  document.querySelectorAll(".prow").forEach((row) => {
    row.addEventListener("mouseenter", (e) => {
      const tpl = row.querySelector("template");
      if (!tpl) return;
      preview.innerHTML = "";
      preview.append(tpl.content.cloneNode(true));
      preview.style.setProperty("--accent", getComputedStyle(row).getPropertyValue("--accent"));
      x = cx = Math.min(e.clientX + 340, innerWidth - 170); y = cy = e.clientY;
      preview.style.left = cx + "px"; preview.style.top = cy + "px";
      preview.classList.add("is-on");
    });
    row.addEventListener("mousemove", (e) => {
      x = Math.min(e.clientX + 340, innerWidth - 170); y = e.clientY;
      if (!raf) raf = requestAnimationFrame(loop);
    });
    row.addEventListener("mouseleave", () => preview.classList.remove("is-on"));
  });
}

/* Filtres de la page Projets */
const filterBar = document.querySelector(".filters");
if (filterBar) {
  const rows = document.querySelectorAll(".prow[data-cat]");
  const status = document.querySelector("[data-filter-status]");
  filterBar.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-filter]");
    if (!btn) return;
    filterBar.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    const f = btn.dataset.filter;
    let n = 0;
    rows.forEach((r) => {
      const show = f === "all" || r.dataset.cat.split(" ").includes(f);
      r.hidden = !show;
      if (show) n++;
    });
    if (status) status.textContent = `${n} projet${n > 1 ? "s" : ""} affiché${n > 1 ? "s" : ""}`;
  });
}

/* Sommaire des études de cas : section active */
const tocLinks = document.querySelectorAll(".toc a");
if (tocLinks.length && "IntersectionObserver" in window) {
  const map = new Map([...tocLinks].map((a) => [a.getAttribute("href").slice(1), a]));
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        tocLinks.forEach((a) => a.classList.remove("is-active"));
        const a = map.get(e.target.id);
        if (a) a.classList.add("is-active");
      }
    });
  }, { rootMargin: "-30% 0px -60% 0px" });
  map.forEach((_, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });
}

/* Année du footer */
document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

/* Vidéos : chargées et lues seulement quand elles sont visibles */
(() => {
  const vids = document.querySelectorAll("video.lazy-video");
  if (!vids.length) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const load = (v) => { if (!v.src) { v.src = v.dataset.src; } };
  if (reduce) { vids.forEach((v) => { v.controls = true; v.preload = "none"; load(v); }); return; }
  if (!("IntersectionObserver" in window)) { vids.forEach((v) => { load(v); v.autoplay = true; }); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(({ target: v, isIntersecting }) => {
      if (isIntersecting) { load(v); const p = v.play(); if (p && p.catch) p.catch(() => {}); }
      else if (!v.paused) v.pause();
    });
  }, { rootMargin: "200px 0px", threshold: 0.15 });
  vids.forEach((v) => io.observe(v));
})();
