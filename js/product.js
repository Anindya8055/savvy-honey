import { $, $$, pictureHTML } from "./util.js";
import { hasImages, sizeOf } from "./config.js";
const main = $("#gal-main"), thumbs = $("#gal-thumbs"), dots = $("#gal-dots"); let cur = 0, imgs = [];
function show(i) {
  cur = (i + imgs.length) % imgs.length; const [name, view] = imgs[cur], z = sizeOf(window.SH_size || "500g");
  main.innerHTML = pictureHTML({ name, widths: [400, 800, 1080], sizes: "(max-width:860px) 100vw, 56vw", alt: `Savvy Honey Forest Wild Honey, ${z.label}, ${view}`, w: 1080, h: 1080, eager: cur === 0 });
  $$("button", thumbs).forEach((b, k) => b.setAttribute("aria-current", k === cur)); $$("i", dots).forEach((d, k) => d.setAttribute("aria-current", k === cur));
}
function paintGallery() {
  const z = sizeOf(window.SH_size || "500g"); imgs = z.images;
  thumbs.innerHTML = imgs.map(([name, view], i) => `<button type="button" data-i="${i}" aria-label="Show ${view}">${pictureHTML({ name, widths: [400], sizes: "100px", alt: "", w: 400, h: 400 })}</button>`).join("");
  dots.innerHTML = imgs.map(() => "<i></i>").join("");
  thumbs.hidden = dots.hidden = imgs.length < 2; show(0);
}
thumbs.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) show(+b.dataset.i); });
main.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") show(cur + 1); if (e.key === "ArrowLeft") show(cur - 1); });
let x0 = null; main.addEventListener("pointerdown", (e) => (x0 = e.clientX));
main.addEventListener("pointerup", (e) => { if (x0 == null) return; const d = e.clientX - x0; x0 = null; if (Math.abs(d) > 40) show(cur + (d < 0 ? 1 : -1)); });
window.addEventListener("sh:size", paintGallery);
setTimeout(paintGallery, 0);
const q = $("#qty"); const clamp = () => (q.value = Math.min(10, Math.max(1, parseInt(q.value || "1", 10) || 1)));
$("#q-inc").onclick = () => { q.value = +q.value + 1; clamp(); }; $("#q-dec").onclick = () => { q.value = +q.value - 1; clamp(); }; q.addEventListener("change", clamp);
const bar = $("#sticky-bar"), btn = $("#add-main");
new IntersectionObserver(([en]) => (bar.dataset.show = !en.isIntersecting), { threshold: 0 }).observe(btn);

