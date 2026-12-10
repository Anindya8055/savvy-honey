export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const IMG = "assets/images/savvy-honey-";
/** <picture> with WebP srcset + JPEG fallback. w/h are the intrinsic size of the LARGEST width (for aspect ratio). */
export function pictureHTML({ name, widths, sizes, alt, w, h, eager = false, cls = "", style = "" }) {
  const ws = widths.map(Number); const largest = Math.max(...ws);
  const set = (ext) => ws.map((x) => `${IMG}${name}-${x}w.${ext} ${x}w`).join(", ");
  return `<picture class="${cls}"><source type="image/webp" srcset="${set("webp")}" sizes="${sizes}"><img src="${IMG}${name}-${largest >= 1200 ? 1200 : largest}w.jpg" srcset="${set("jpg")}" sizes="${sizes}" alt="${alt}" width="${w}" height="${h}" ${eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'} style="${style}"></picture>`;
}
export function hydratePictures(root = document) {
  $$("[data-pic]", root).forEach((el) => {
    el.innerHTML = pictureHTML({ name: el.dataset.pic, widths: el.dataset.widths.split(","), sizes: el.dataset.sizes || "(max-width:760px) 100vw, 50vw", alt: el.dataset.alt || "", w: el.dataset.w, h: el.dataset.h, cls: el.dataset.cls || "", style: el.dataset.style || "" });
    el.removeAttribute("data-pic");
  });
}
export function focusTrap(container) {
  const sel = 'a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])';
  const handler = (e) => {
    if (e.key !== "Tab") return;
    const f = $$(sel, container).filter((x) => x.offsetParent !== null); if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === first || !f.includes(document.activeElement))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  container.addEventListener("keydown", handler); return () => container.removeEventListener("keydown", handler);
}

import { CONFIG, hasImages, sizeOf, unitPrice, isDemoPrice, money } from "./config.js";
/** Cart/drawer thumbnail: the matching jar if verified, otherwise a neutral placeholder (never another size's jar). */
export function lineThumb(size, px) {
  if (hasImages(size)) return pictureHTML({ name: sizeOf(size).images[0][0], widths: [400], sizes: px + "px", alt: `Savvy Honey Forest Wild Honey jar, ${sizeOf(size).label}`, w: 400, h: 400 });
  return `<div class="thumb-ph" role="img" aria-label="${sizeOf(size).label} jar, picture coming soon">${sizeOf(size).label}</div>`;
}

/** One cart row, shared by the drawer and the cart page. Keeps data-inc / data-dec / data-rm hooks. */
export function lineHTML(it, px) {
  const z = sizeOf(it.size);
  return `<div class="line">${lineThumb(it.size, px)}<div class="li"><div class="li-top"><strong class="li-name">${CONFIG.product.name}</strong><strong class="li-total">${money(it.qty * unitPrice(it.size))}</strong></div>
    <div class="meta">${z.label} · ${money(unitPrice(it.size))} each${isDemoPrice(it.size) ? " <span class=\"li-demo\">demo price</span>" : ""}</div>
    <div class="li-ctl"><div class="mini-qty"><button aria-label="Decrease quantity" data-dec="${it.id}">−</button><span aria-live="polite">${it.qty}</span><button aria-label="Increase quantity" data-inc="${it.id}">+</button></div><button class="rm" data-rm="${it.id}">Remove</button></div></div></div>`;
}
