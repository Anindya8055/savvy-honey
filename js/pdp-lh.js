// "Light, Held" product page: swaps the jar on the shared ledge when main.js reports a size change.
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const paint = (id) => $$(".lh-hero .v[data-s]").forEach((v) => v.classList.toggle("on", v.dataset.s === id));
window.addEventListener("sh:size", (e) => paint(e.detail));
paint(window.SH_size || "500g");
// the range band: every jar is a button that selects its size and returns to the buy controls
$$(".rplate .pick").forEach((b) => b.addEventListener("click", () => { const t = document.querySelector(`.lh-copy [data-size="${b.dataset.s}"]`); if (t) { t.click(); document.getElementById("buy").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth", block: "start" }); t.focus({ preventScroll: true }); } }));

// header behaves like the homepage: transparent over the scene, solid ivory once scrolled, hides when scrolling down
const hd = document.querySelector(".site-header"); let last = 0;
const upd = () => { const y = scrollY; hd.classList.toggle("solid", y > 8); hd.classList.toggle("hide", y > last && y > 260 && !document.querySelector("[data-open=true]")); last = y; };
addEventListener("scroll", upd, { passive: true }); upd();

/* ---- anatomy sequence: scroll progress picks the part that is lit ---- */
const anat = document.getElementById("anatomy");
if (anat) {
  // where each real part sits, as fractions of the jar's own bounding box (bt/bh = box top/height in the 1080 image)
  const G = { "250g": { bt: .298, bh: .48, cap: .15, lab: [.29, .89], oy: 56 }, "500g": { bt: .114, bh: .79, cap: .15, lab: [.30, .90], oy: 52 }, "750g": { bt: .069, bh: .845, cap: .12, lab: [.25, .82], oy: 52 } };
  const dim = $$("#aj-dim")[0], hi = $$("#aj-hi")[0], jb = $$("#jb")[0], scan = $$("#scan")[0], steps = $$("#steps li");
  let cur = -1;
  const band = (g, i) => ([[0, g.cap], [0, 1], g.lab, [g.cap, 1]])[i];
  function apply() {
    const g = G[window.SH_size || "500g"], r = band(g, Math.max(0, cur)), top = (g.bt + r[0] * g.bh) * 100, bot = (g.bt + r[1] * g.bh) * 100;
    hi.style.clipPath = cur < 0 ? "inset(0 0 100% 0)" : `inset(${top}% 0 ${100 - bot}% 0)`; scan.style.top = `${cur === 3 ? bot : bot}%`;
    steps.forEach((s, k) => s.classList.toggle("on", k === cur));
  }
  function setSize() {
    const id = window.SH_size || "500g", g = G[id], src = `assets/images/light-held/jar-${id}.webp`;
    dim.src = src; hi.src = src; jb.style.setProperty("--k", Math.min(1.3, .8 / g.bh).toFixed(3)); jb.style.setProperty("--oy", `${(g.bt + g.bh / 2) * 100}%`); apply();
  }
  window.addEventListener("sh:size", setSize);
  const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
  let ticking = false;
  function onScroll() {
    ticking = false; const r = anat.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
    const i = p < .04 ? -1 : Math.min(3, Math.floor((p - .04) / .24)); if (i !== cur) { cur = i; apply(); }
  }
  if (reduce) { cur = 1; } else addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  setSize(); onScroll();
}

