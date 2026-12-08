import { CONFIG, money, sizeOf, hasImages, isDemoPrice } from "./config.js";
import { pictureHTML } from "./util.js";
// Homepage chapter logic: pinned image stage, chapter spine, layered depth, shop qty. No scroll hijacking: all effects read scroll position only.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
/* chapter spine */
const links = $$(".spine a"), spine = $(".spine");
if (links.length) {
  const darkIds = new Set(["c1", "c2", "c3"]);
  const io = new IntersectionObserver((es) => es.forEach((en) => {
    if (!en.isIntersecting) return; const id = en.target.id;
    links.forEach((a) => a.setAttribute("aria-current", a.dataset.ch === id ? "true" : "false"));
    spine.classList.toggle("on-dark", darkIds.has(id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  $$("[data-chapter]").forEach((s) => io.observe(s));
}
if (!reduce) {
  const jr = $("[data-journey]"); let tick = false;
  const frame = () => {
    tick = false; const vh = innerHeight;
    if (jr) {
      const r = jr.getBoundingClientRect(), total = jr.offsetHeight - vh, p = Math.max(0, Math.min(0.9999, -r.top / Math.max(1, total)));
      const n = $$(".bg", jr).length, i = Math.floor(p * n);
      ["bg", "word", "scap"].forEach((c) => $$("." + c, jr).forEach((e, k) => e.classList.toggle("on", k === i)));
      $$(".bg", jr).forEach((e, k) => e.classList.toggle("past", k < i)); $$(".jnav li", jr).forEach((e, k) => e.classList.toggle("on", k === i));
      const bar = $(".jprog i", jr); if (bar) bar.style.transform = `scaleX(${p.toFixed(3)})`;
    }
  };
  addEventListener("scroll", () => { if (!tick) { tick = true; requestAnimationFrame(frame); } }, { passive: true }); addEventListener("resize", frame); frame();
}
/* shop quantity */
const q = $("#hq");
if (q) {
  const clamp = () => (q.value = Math.min(10, Math.max(1, parseInt(q.value || "1", 10) || 1)));
  $("#hq-inc").onclick = () => { q.value = +q.value + 1; clamp(); }; $("#hq-dec").onclick = () => { q.value = +q.value - 1; clamp(); }; q.addEventListener("change", clamp);
}

/* ===== journey purchase panel ===== */
const panel = $("#jpanel");
if (panel) {
  const btn = $("#jp-btn"), list = $("#jp-list"), shop = $("[data-jp-shop]"), thumb = $("[data-jp-thumb]");
  list.innerHTML = CONFIG.product.sizes.map((z) => `<li role="option" tabindex="-1" data-size="${z.id}" aria-selected="false"><span>${z.label}</span><b>${money(undefined, z.id)}</b></li>`).join("");
  const paint = () => {
    const s = window.SH_size || CONFIG.product.defaultSize, z = sizeOf(s);
    $$("[data-jp-size]", panel).forEach((e) => (e.textContent = z.label));
    $$("[data-jp-price]", panel).forEach((e) => (e.textContent = money(undefined, s)));
    $("em", panel).hidden = !isDemoPrice(s);
    shop.href = `product.html?size=${s}`; btn.setAttribute("aria-label", `Size: ${z.label}. Choose a size`);
    $$("li", list).forEach((li) => li.setAttribute("aria-selected", String(li.dataset.size === s)));
    thumb.innerHTML = hasImages(s) ? pictureHTML({ name: sizeOf(s).images[0][0], widths: [400], sizes: "48px", alt: `Savvy Honey Forest Wild Honey jar, ${z.label}`, w: 400, h: 400 }) : `<span class="jp-ph" role="img" aria-label="${z.label} jar">${z.label.replace(" ", "")}</span>`;
  };
  paint(); window.addEventListener("sh:size", paint);
  const setOpen = (o) => { list.hidden = !o; btn.setAttribute("aria-expanded", String(o)); if (o) { ($("li[aria-selected=true]", list) || $("li", list)).focus(); } };
  btn.addEventListener("click", () => setOpen(list.hidden));
  btn.addEventListener("keydown", (e) => { if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); setOpen(true); } });
  list.addEventListener("keydown", (e) => {
    const items = $$("li", list), i = items.indexOf(document.activeElement);
    if (e.key === "ArrowDown") { e.preventDefault(); items[Math.min(items.length - 1, i + 1)].focus(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); items[Math.max(0, i - 1)].focus(); }
    else if (e.key === "Home") { e.preventDefault(); items[0].focus(); }
    else if (e.key === "End") { e.preventDefault(); items[items.length - 1].focus(); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); document.activeElement.click(); }
    else if (e.key === "Escape" || e.key === "Tab") { setOpen(false); btn.focus(); }
  });
  list.addEventListener("click", (e) => { if (e.target.closest("li")) { setOpen(false); btn.focus(); } });   // the global [data-size] handler in main.js applies the size
  document.addEventListener("click", (e) => { if (!list.hidden && !e.target.closest(".jp-select")) setOpen(false); });

  /* visibility: tied to the journey container's own geometry, recomputed on every scroll/resize (robust to jumps, Home/End, anchor links).
     visible = the journey top has risen above 15 % of the viewport AND the journey still extends below the viewport bottom
     (where the pin releases). In the reduced-motion static layout the journey is short, so it stays visible while at least 60 % of the viewport is still journey. */
  const jr = $("[data-journey]"); let tick2 = false;
  const apply = () => {
    tick2 = false; if (!jr) return;
    const r = jr.getBoundingClientRect(), vh = innerHeight;
    const edge = document.documentElement.classList.contains("no-motion") ? vh * 0.6 : vh + 1;
    const on = r.top <= vh * 0.15 && r.bottom > edge;
    if (panel.classList.contains("on") === on) return;
    panel.classList.toggle("on", on); panel.setAttribute("aria-hidden", String(!on));
    on ? panel.removeAttribute("inert") : (panel.setAttribute("inert", ""), setOpen(false));
  };
  const queue = () => { if (!tick2) { tick2 = true; requestAnimationFrame(apply); } };
  addEventListener("scroll", queue, { passive: true }); addEventListener("resize", queue); addEventListener("pageshow", queue); apply();
}


/* homepage shop section shows the picture of the chosen size */
window.addEventListener("sh:size", () => {
  const box = document.querySelector(".s-jar .jar-main"); if (!box) return;
  const z = sizeOf(window.SH_size), name = z.images[0][0];
  box.innerHTML = pictureHTML({ name, widths: [400, 800, 1080], sizes: "(max-width:860px) 100vw, 55vw", alt: `Savvy Honey Forest Wild Honey jar, ${z.label}`, w: 1080, h: 1080 });
});
