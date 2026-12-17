(() => {
  "use strict";

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const en = document.documentElement.lang === "en";

  /* ---------- reading progress ---------- */
  const bar = document.createElement("div");
  bar.className = "progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.prepend(bar);
  let ticking = false;
  const update = () => {
    ticking = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, scrollY / max) : 0) + ")";
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener("resize", update);
  update();

  /* ---------- soft reveal of post blocks ---------- */
  const blocks = document.querySelectorAll(".post__body > h2, .post__body > h3, .post__body > figure, .post__body > pre, .post__body > blockquote, .post__body > ul, .post__body > ol");
  if (!reduce && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    blocks.forEach((el) => {
      if (el.getBoundingClientRect().top > innerHeight) { el.classList.add("fx"); io.observe(el); }
    });
  }

  /* ---------- contents: open on wide screens, highlight current section ---------- */
  const toc = document.querySelector(".post__toc details");
  if (toc) {
    const wide = window.matchMedia("(min-width: 1200px)");
    const sync = () => { if (wide.matches) toc.open = true; };
    sync();
    wide.addEventListener("change", sync);
    const links = [...toc.querySelectorAll("a")];
    const heads = links.map((a) => document.getElementById(a.hash.slice(1))).filter(Boolean);
    links.forEach((a) => a.addEventListener("click", () => { if (!wide.matches) toc.open = false; }));
    const mark = () => {
      let cur = heads[0];
      heads.forEach((h) => { if (h.getBoundingClientRect().top < innerHeight * 0.3) cur = h; });
      links.forEach((a) => a.classList.toggle("is-active", cur && a.hash === "#" + cur.id));
    };
    let t2 = false;
    addEventListener("scroll", () => { if (!t2) { t2 = true; requestAnimationFrame(() => { t2 = false; mark(); }); } }, { passive: true });
    mark();
  }

  /* ---------- lightbox ---------- */
  const imgs = document.querySelectorAll(".post__body figure img");
  if (!imgs.length) return;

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
    const cap = img.closest("figure").querySelector("figcaption");
    if (cap) {
      const c = document.createElement("figcaption");
      c.textContent = cap.textContent;
      fig.append(c);
    }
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

  imgs.forEach((img) => {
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
})();
