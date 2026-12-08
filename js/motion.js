// Awwwards-style motion layer — vanilla, transform/opacity only. Disabled entirely for prefers-reduced-motion and trimmed on touch devices.
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
if (reduce) { document.documentElement.classList.add("no-motion"); $$("[data-split]").forEach((e) => e.classList.add("split-done")); }
else {
  document.documentElement.classList.add("motion");
  /* split headlines into masked words */
  $$("[data-split]").forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map((w, i) => `<span class="w"><span style="--i:${i}">${w}</span></span>`).join(" ");
  });
  const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
  $$("[data-split], .clip").forEach((el) => io.observe(el));
  /* hero parallax + scroll progress + pinned horizontal sequence, one rAF loop */
  const heroImg = document.querySelector(".hero-media img"), bar = document.querySelector("[data-progress]");
  const hs = document.querySelector(".hscroll"); let ticking = false;
  const pin = () => matchMedia("(min-width:861px)").matches && hs;
  const frame = () => {
    ticking = false; const y = scrollY, vh = innerHeight;
    if (heroImg && y < vh * 1.2) heroImg.style.transform = `translate3d(0,${y * 0.12}px,0) scale(${1 + y * 0.00005})`;
    if (bar) bar.style.transform = `scaleX(${Math.min(1, y / Math.max(1, document.documentElement.scrollHeight - vh))})`;
    if (pin()) {
      const r = hs.getBoundingClientRect(), track = hs.querySelector(".track"), total = hs.offsetHeight - vh;
      const p = Math.max(0, Math.min(1, -r.top / Math.max(1, total))); const dist = Math.max(0, track.scrollWidth - innerWidth + 2 * parseFloat(getComputedStyle(track).paddingLeft));
      track.style.transform = `translate3d(${-p * dist}px,0,0)`; hs.style.setProperty("--p", p.toFixed(3));
    } else if (hs) hs.querySelector(".track").style.transform = "";
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true }); addEventListener("resize", frame); frame();
}
