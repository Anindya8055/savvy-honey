import { CONFIG, money, unitPrice, isDemoPrice, sizeOf, hasImages } from "./config.js";
import * as cart from "./cart.js";
import { $, $$, hydratePictures, focusTrap, pictureHTML, lineThumb } from "./util.js";

const page = document.body.dataset.page || "";
const nav = [["product.html", "Shop"], ["story.html", "Story"], ["product.html#faq", "FAQ"]];
const headerHTML = `
<a class="skip" href="#main">Skip to content</a>
<header class="site-header"><div class="container row">
  <a class="logo" href="index.html" aria-label="Savvy Honey — home"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 2l8.5 5v10L12 22l-8.5-5V7z" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M12 8l3.5 2v4L12 16l-3.5-2v-4z" fill="currentColor"/></svg><span>Savvy Honey</span></a>
  <nav class="nav" aria-label="Primary">${nav.slice(1).map(([h, t]) => `<a href="${h}" ${page && h === page + ".html" ? 'aria-current="page"' : ""}>${t}</a>`).join("")}</nav>
  <div class="header-actions">
    <a class="shop-btn" href="product.html">Shop</a>
    <button class="icon-btn" data-open-cart aria-haspopup="dialog" aria-label="Open cart"><span>Cart</span><span class="cart-badge" data-count="0" data-cart-count>0</span></button>
    <button class="icon-btn menu-btn" data-open-menu aria-label="Open menu" aria-expanded="false" aria-controls="menu-panel"><span>Menu</span></button>
  </div>
</div></header>
<div class="scrim" data-scrim></div>
<aside class="panel" id="menu-panel" role="dialog" aria-modal="true" aria-label="Menu" aria-hidden="true">
  <header><h2>Menu</h2><button class="icon-btn" data-close aria-label="Close menu">Close</button></header>
  <div class="body"><nav class="menu-links" aria-label="Mobile">${nav.map(([h, t]) => `<a href="${h}">${t}</a>`).join("")}<a href="cart.html">Cart</a></nav></div>
</aside>
<aside class="panel drawer" id="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title" aria-hidden="true">
  <header><h2 id="drawer-title" tabindex="-1">Your cart</h2><button class="icon-btn" data-close aria-label="Close cart">Close</button></header>
  <div class="body" data-drawer-body aria-live="polite"></div>
  <div class="foot" data-drawer-foot></div>
</aside>`;
const footerHTML = `
<footer class="site-footer dark"><div class="container">
  <div class="footer-grid">
    <div><p class="footer-tag">${CONFIG.brand.tagline}</p><p style="opacity:.75;max-width:36ch">${CONFIG.brand.product}.</p></div>
    <div><h4>Shop</h4><ul><li><a href="product.html">Forest Wild Honey</a></li><li><a href="cart.html">Cart</a></li><li><a href="product.html#faq">Questions</a></li></ul></div>
    <div><h4>Information</h4><ul><li><a href="story.html">From nectar to jar</a></li></ul></div>
  </div>
  <p style="opacity:.65;font-size:.76rem;margin:28px 0 0;max-width:70ch">Demonstration store. Jar pictures are AI-generated and nature photography is stock (Pexels); neither shows real products, producers or locations. No payment is taken.</p>
</div></footer>`;

document.body.insertAdjacentHTML("afterbegin", headerHTML);
const foot = $("#site-footer"); if (foot) foot.outerHTML = footerHTML; else document.body.insertAdjacentHTML("beforeend", footerHTML);
hydratePictures();

/* panels */
let inertSet = [], openPanel = null, lastFocus = null, release = null;
const scrim = $("[data-scrim]");
function openP(p, focusSel) {
  closeP(true); lastFocus = document.activeElement; p.dataset.open = "true"; p.setAttribute("aria-hidden", "false"); scrim.dataset.open = "true";
  document.documentElement.style.overflow = "hidden"; inertSet = $$("main,footer,.site-header,.sticky-bar,.skip").filter((e) => !e.hasAttribute("inert")); inertSet.forEach((e) => e.setAttribute("inert", ""));
  openPanel = p; release = focusTrap(p); ($(focusSel, p) || p).focus();
}
function closeP(silent) {
  if (!openPanel) return; openPanel.dataset.open = "false"; openPanel.setAttribute("aria-hidden", "true"); scrim.dataset.open = "false";
  document.documentElement.style.overflow = ""; inertSet.forEach((e) => e.removeAttribute("inert")); inertSet = []; release && release(); openPanel = null;
  $("[data-open-menu]").setAttribute("aria-expanded", "false"); if (!silent) (lastFocus && lastFocus.isConnected && lastFocus !== document.body ? lastFocus : $("[data-open-cart]")).focus();
}
const menu = $("#menu-panel"), drawer = $("#cart-drawer");
$("[data-open-menu]").addEventListener("click", (e) => { openP(menu, "[data-close]"); e.currentTarget.setAttribute("aria-expanded", "true"); });
$$("[data-open-cart]").forEach((b) => b.addEventListener("click", (e) => { if (page === "cart" || page === "checkout") { location.href = "cart.html"; return; } openP(drawer, "#drawer-title"); }));
$$("[data-close]").forEach((b) => b.addEventListener("click", () => closeP()));
scrim.addEventListener("click", () => closeP());
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeP(); });
menu.addEventListener("click", (e) => { if (e.target.closest("a")) closeP(true); });
window.SH_openCart = () => openP(drawer, "#drawer-title");

/* cart render */
const thumb = (cls = "") => pictureHTML({ name: "photo-500g-front", widths: [400], sizes: "88px", alt: "Savvy Honey Forest Wild Honey jar", w: 400, h: 400, cls });
function renderCart(s) {
  const ae = document.activeElement, fk = ae && ae.closest && ae.closest("[data-drawer-body]") ? ["inc","dec","rm"].find((k) => ae.dataset[k]) : null, fv = fk && ae.dataset[fk];
  $$("[data-cart-count]").forEach((b) => { b.textContent = s.count; b.dataset.count = s.count; });
  const body = $("[data-drawer-body]"), footEl = $("[data-drawer-foot]");
  if (!s.count) {
    body.innerHTML = `<p style="font-family:var(--serif);font-size:1.5rem">Your cart is empty.</p><p style="color:var(--muted)">Add a jar of Forest Wild Honey to begin.</p>`;
    footEl.innerHTML = `<a class="btn block" href="product.html">Continue shopping</a>`;
  } else {
    body.innerHTML = s.items.map((it) => `<div class="line">${lineThumb(it.size, 88)}<div><strong style="font-family:var(--serif);font-size:1.15rem;font-weight:400">${CONFIG.product.name}</strong><div class="meta">${sizeOf(it.size).label} · ${money(unitPrice(it.size))}${isDemoPrice(it.size) ? " (demo price)" : ""}</div>
      <div class="mini-qty"><button aria-label="Decrease quantity" data-dec="${it.id}">−</button><span aria-live="polite">${it.qty}</span><button aria-label="Increase quantity" data-inc="${it.id}">+</button></div>
      <div><button class="rm" data-rm="${it.id}">Remove</button></div></div><strong>${money(it.qty * unitPrice(it.size))}</strong></div>`).join("");
    footEl.innerHTML = `<div class="totals"><span>Subtotal</span><span>${money(s.subtotal)}</span></div><p style="font-size:.8rem;color:var(--muted);margin-bottom:14px">${s.items.some((i) => isDemoPrice(i.size)) ? "Demo prices. " : ""}Shipping and taxes are to be confirmed. Checkout is a demo.</p><a class="btn block" href="checkout.html">Go to checkout (demo)</a><p style="text-align:center;margin:12px 0 0"><a class="link-arrow" href="cart.html">View full cart</a></p>`;
  }
  if (fk) { const t = $(`[data-drawer-body] [data-${fk}="${fv}"]`) || $("#drawer-title"); t && t.focus(); }
}
function restoreFocus() {}
drawer.addEventListener("click", (e) => {
  const t = e.target.closest("button"); if (!t) return; const s = cart.summary();
  if (t.dataset.inc) cart.setQty(t.dataset.inc, (s.items.find((i) => i.id === t.dataset.inc) || {}).qty + 1);
  if (t.dataset.dec) cart.setQty(t.dataset.dec, (s.items.find((i) => i.id === t.dataset.dec) || {}).qty - 1);
  if (t.dataset.rm) cart.remove(t.dataset.rm);
});
window.addEventListener("sh:cart", (e) => renderCart(e.detail));
renderCart(cart.summary());

/* add-to-cart buttons (any page) */
$$("[data-add]").forEach((b) => b.addEventListener("click", () => {
  const qtyEl = $(b.dataset.add ? `#${b.dataset.add}` : null); const q = qtyEl ? Math.max(1, parseInt(qtyEl.value || "1", 10)) : 1;
  cart.add(q, window.SH_size || CONFIG.product.defaultSize); const old = (b.dataset.label ||= b.textContent); b.textContent = "Added"; setTimeout(() => (b.textContent = old), 1400); window.SH_openCart();
}));
/* size selector + price labels */
window.SH_size = (() => { const q = new URLSearchParams(location.search).get("size"); return CONFIG.product.sizes.some((z) => z.id === q) ? q : CONFIG.product.defaultSize; })();
$$("[data-price]").forEach((el) => { el.insertAdjacentHTML("afterend", '<span class="badge-demo" data-demo-badge title="No real price has been set; this is a placeholder for demonstration">Demo price</span>'); });
const paintPrices = () => $$("[data-price]").forEach((el) => { el.textContent = money(undefined, window.SH_size); const bd = el.nextElementSibling; if (bd && bd.dataset.demoBadge !== undefined) bd.hidden = !isDemoPrice(window.SH_size); });
paintPrices();
$$("[data-size-label]").forEach((x) => (x.textContent = sizeOf(window.SH_size).label));
/* size-specific imagery: show the matching picture, else a placeholder (never another size's jar) */
const paintImages = () => $$("[data-size-image]").forEach((el) => {
  const ok = hasImages(window.SH_size); el.hidden = !ok;
  let ph = el.nextElementSibling; if (!ph || !ph.hasAttribute("data-size-ph")) { ph = document.createElement("div"); ph.setAttribute("data-size-ph", ""); ph.className = "size-ph"; el.after(ph); }
  ph.hidden = ok; ph.innerHTML = `<span>${sizeOf(window.SH_size).label}</span><small>Picture of this size coming soon</small>`;
});
$$("[data-sizes]").forEach((g) => {
  g.innerHTML = CONFIG.product.sizes.map((z) => `<button type="button" role="radio" aria-checked="${z.id === window.SH_size}" tabindex="${z.id === window.SH_size ? 0 : -1}" data-size="${z.id}">${z.label}</button>`).join("");
});
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-size]"); if (!b) return;
  window.SH_size = b.dataset.size;
  $$("[data-sizes] [data-size]").forEach((x) => { const on = x.dataset.size === window.SH_size; x.setAttribute("aria-checked", String(on)); x.tabIndex = on ? 0 : -1; });
  $$("[data-size-label]").forEach((x) => (x.textContent = sizeOf(window.SH_size).label));
  paintPrices(); paintImages();
  if (page === "product") { try { const u = new URL(location.href); u.searchParams.set("size", window.SH_size); history.replaceState(null, "", u); } catch {} document.title = `Forest Wild Honey, ${sizeOf(window.SH_size).label} — Savvy Honey`; }
  window.dispatchEvent(new CustomEvent("sh:size", { detail: window.SH_size }));
});

document.addEventListener("keydown", (e) => {
  const b = e.target.closest && e.target.closest("[data-sizes] [data-size]"); if (!b) return;
  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!step) return;
  e.preventDefault(); const all = $$("[data-size]", b.parentElement), n = all[(all.indexOf(b) + step + all.length) % all.length]; n.focus(); n.click();
});

/* reveal */
if (matchMedia("(prefers-reduced-motion:no-preference)").matches && "IntersectionObserver" in window) {
  const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -8% 0px" });
  $$(".reveal").forEach((el) => io.observe(el));
} else $$(".reveal").forEach((el) => el.classList.add("in"));
export { cart, CONFIG, money };

/* scroll-aware header (homepage): transparent over photography, hides when scrolling down, returns solid when scrolling up */
if (page === "home") {
  const hd = $(".site-header"); let last = 0;
  const upd = () => { const y = scrollY; hd.classList.toggle("solid", y > 8); hd.classList.toggle("hide", y > last && y > 260 && !openPanel); last = y; };
  addEventListener("scroll", upd, { passive: true }); upd();
}
