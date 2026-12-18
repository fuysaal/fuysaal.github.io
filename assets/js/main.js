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
    if (targets.length && innerHeight + scrollY >= document.documentElement.scrollHeight - 2) current = targets[targets.length - 1];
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

  /* ---------- header shadow on scroll ---------- */
  const header = document.querySelector(".site-header");
  if (header) {
    const onScroll = () => header.classList.toggle("is-scrolled", scrollY > 8);
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- card spotlight follows the pointer ---------- */
  if (!reduce && matchMedia("(hover: hover)").matches) {
    document.querySelectorAll(".card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", (e.clientX - r.left) + "px");
        card.style.setProperty("--my", (e.clientY - r.top) + "px");
      });
    });
  }

  /* ---------- lightbox for the open source screenshot ---------- */
  const shots = document.querySelectorAll(".oss__shot img");
  if (shots.length) {
    const en = document.documentElement.lang === "en";
    let box = null, lastFocus = null;
    const close = () => {
      if (!box) return;
      const b = box;
      box = null;
      b.classList.remove("is-open");
      document.documentElement.classList.remove("lb-open");
      setTimeout(() => b.remove(), reduce ? 0 : 350);
      if (lastFocus) lastFocus.focus({ preventScroll: true });
    };
    const open = (img) => {
      lastFocus = img;
      box = document.createElement("div");
      box.className = "lb";
      box.setAttribute("role", "dialog");
      box.setAttribute("aria-modal", "true");
      box.setAttribute("aria-label", img.alt || (en ? "Image" : "Görsel"));
      const fig = document.createElement("figure");
      const big = document.createElement("img");
      big.src = img.src;
      big.alt = img.alt;
      fig.append(big);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "lb__close";
      btn.textContent = en ? "Close ✕" : "Kapat ✕";
      box.append(fig, btn);
      box.addEventListener("click", close);
      document.body.append(box);
      document.documentElement.classList.add("lb-open");
      requestAnimationFrame(() => requestAnimationFrame(() => box && box.classList.add("is-open")));
      btn.focus({ preventScroll: true });
    };
    shots.forEach((img) => {
      img.tabIndex = 0;
      img.setAttribute("role", "button");
      img.setAttribute("aria-label", (en ? "Enlarge image: " : "Görseli büyüt: ") + img.alt);
      img.addEventListener("click", () => open(img));
      img.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(img); }
      });
    });
    document.addEventListener("keydown", (e) => {
      if (!box) return;
      if (e.key === "Escape") close();
      if (e.key === "Tab") { e.preventDefault(); box.querySelector(".lb__close").focus(); }
    });
  }
})();
