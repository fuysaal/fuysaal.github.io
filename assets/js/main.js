(() => {
  "use strict";

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- mobile menu ---------- */
  const menuBtn = document.querySelector("[data-menu]");
  const setMenu = (open) => {
    document.body.classList.toggle("menu-open", open);
    if (menuBtn) {
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.textContent = open ? menuBtn.dataset.close || "Kapat" : menuBtn.dataset.open || "Menü";
    }
  };
  if (menuBtn) {
    menuBtn.dataset.open = menuBtn.textContent;
    menuBtn.dataset.close = document.documentElement.lang === "en" ? "Close" : "Kapat";
    menuBtn.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  }
  document.querySelectorAll(".nav a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  /* ---------- reveal on scroll ---------- */
  const items = document.querySelectorAll("[data-reveal]");
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-in"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });
    items.forEach((el) => io.observe(el));
  }

  /* ---------- active nav link ---------- */
  const links = [...document.querySelectorAll(".nav ul a")];
  const targets = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  let ticking = false;
  const update = () => {
    ticking = false;
    const line = innerHeight * 0.3;
    let current = null;
    targets.forEach((t) => { if (t.getBoundingClientRect().top <= line) current = t; });
    links.forEach((a) => a.classList.toggle("is-active", !!current && a.getAttribute("href") === "#" + current.id));
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();

  /* ---------- count-up ---------- */
  const counters = document.querySelectorAll("[data-count]");
  const run = (el) => {
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || "";
    if (reduce) { el.textContent = target + suffix; return; }
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / 1500);
      el.textContent = Math.round(target * (1 - Math.pow(1 - k, 4))) + suffix;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ("IntersectionObserver" in window) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { run(en.target); cio.unobserve(en.target); } });
    }, { threshold: 0.7 });
    counters.forEach((el) => cio.observe(el));
  }

  /* ---------- contact: address is decoded only on click ---------- */
  document.querySelectorAll("[data-mail]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const addr = atob(btn.dataset.mail).split("").reverse().join("");
      if (navigator.clipboard) {
        navigator.clipboard.writeText(addr).then(() => {
          const label = btn.firstChild;
          const old = label.textContent;
          label.textContent = btn.dataset.done + " ";
          setTimeout(() => { label.textContent = old; }, 2500);
        }).catch(() => {});
      }
      window.location.href = "mailto:" + addr;
    });
  });
})();
