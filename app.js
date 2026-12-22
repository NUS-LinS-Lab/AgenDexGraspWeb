(() => {
  const $ = (s, r = document) => [...r.querySelectorAll(s)];

  // --- Python highlighting for the code excerpts ---
  const KW = new Set(("and as assert break class continue def del elif else except finally for from if import in is " +
    "lambda not or pass raise return try while with yield None True False self").split(" "));
  const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const TOKEN = /("""[\s\S]*?"""|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|(#[^\n]*)|(\b\d*\.?\d+(?:e[+-]?\d+)?\b)|([A-Za-z_]\w*)|([\s\S])/g;
  for (const pre of $("pre[data-lang=python]")) {
    const src = pre.textContent;
    let out = "", prev = "";
    src.replace(TOKEN, (m, str, com, num, word, other) => {
      if (str) out += `<span class="s">${esc(str)}</span>`;
      else if (com) out += `<span class="c">${esc(com)}</span>`;
      else if (num) out += `<span class="n">${num}</span>`;
      else if (word) {
        if (KW.has(word)) out += `<span class="k">${word}</span>`;
        else if (prev === "def" || prev === "class") out += `<span class="f">${word}</span>`;
        else out += word;
        prev = word;
      } else out += other === "…" ? '<span class="gap">…</span>' : esc(other);
      return m;
    });
    pre.innerHTML = out;
  }

  // --- tabs ---
  const tabs = $(".tab"), panels = $(".panel");
  tabs.forEach((tab, i) => tab.addEventListener("click", () => {
    tabs.forEach((t, j) => t.setAttribute("aria-selected", i === j));
    panels.forEach((p, j) => p.classList.toggle("on", i === j));
  }));

  const wanted = /^#tab-(\d)$/.exec(location.hash);
  if (wanted && tabs[wanted[1] - 1]) tabs[wanted[1] - 1].click();

  // --- reveal on scroll, bar animation, lazy video playback ---
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add("in");
      $(".fill", e.target).forEach((f) => (f.style.width = f.dataset.v + "%"));
      seen.unobserve(e.target);
    }
  }, { threshold: 0.12 });
  $(".reveal").forEach((el) => seen.observe(el));

  const play = new IntersectionObserver((entries) => {
    for (const e of entries) e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause();
  }, { threshold: 0.35 });
  $("video").forEach((v) => {
    v.playbackRate = 0.5;
    play.observe(v);
    v.addEventListener("click", () => (v.paused ? v.play() : v.pause()));
  });

  $(".speed").forEach((group) => {
    const video = group.closest(".vrow").querySelector("video");
    const buttons = $("button", group);
    buttons.forEach((b) => b.addEventListener("click", () => {
      video.playbackRate = Number(b.dataset.rate);
      buttons.forEach((x) => x.classList.toggle("on", x === b));
    }));
  });

  // --- nav state ---
  const nav = document.querySelector(".nav");
  const links = $(".nav nav a");
  const targets = links.map((a) => document.querySelector(a.getAttribute("href")));
  const onScroll = () => {
    nav.classList.toggle("scrolled", scrollY > 8);
    let current = -1;
    targets.forEach((t, i) => { if (t && t.getBoundingClientRect().top < 140) current = i; });
    links.forEach((a, i) => a.classList.toggle("active", i === current));
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // --- lightbox ---
  const box = document.querySelector(".lightbox"), big = box.querySelector("img");
  $(".frame img").forEach((img) => img.addEventListener("click", () => {
    big.src = img.src; big.alt = img.alt; box.classList.add("on");
  }));
  box.addEventListener("click", () => box.classList.remove("on"));
  addEventListener("keydown", (e) => e.key === "Escape" && box.classList.remove("on"));

  // --- copy BibTeX ---
  const copy = document.querySelector(".copy");
  copy.addEventListener("click", async () => {
    await navigator.clipboard.writeText(document.querySelector(".bib pre").textContent.trim());
    copy.textContent = "Copied";
    setTimeout(() => (copy.textContent = "Copy"), 1600);
  });
})();
