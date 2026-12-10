import { cart, CONFIG, money } from "./main.js";
import { unitPrice, isDemoPrice, sizeOf } from "./config.js";
import { lineHTML, $ } from "./util.js";
const L = $("#cart-lines"), S = $("#cart-summary");
function render(s) {
  const ae = document.activeElement, fk = L.contains(ae) ? ["inc","dec","rm"].find((k) => ae.dataset[k]) : null, fv = fk && ae.dataset[fk];
  if (!s.count) {
    L.innerHTML = `<div class="empty"><p class="empty-t">Your cart is empty.</p><p>Add a jar of Forest Wild Honey to begin.</p><a class="btn" href="product.html">Continue shopping</a></div>`;
    S.hidden = true; if (fk) { const h = $("h1"); h.tabIndex = -1; h.focus(); } return;
  }
  S.hidden = false;
  L.innerHTML = (s.items.some((i) => isDemoPrice(i.size)) ? `<div class="notice"><strong>Demo store.</strong> The price is a placeholder and no payment is taken.</div>` : "") + s.items.map((it) => lineHTML(it, 120)).join("") + `<p class="cont"><a class="link-arrow" href="product.html">Continue shopping</a></p>`;
  S.innerHTML = `<h2>Summary</h2><div class="totals"><span>Subtotal</span><span>${money(s.subtotal)}</span></div><p class="sum-note">Shipping and taxes: to be confirmed.</p><a class="btn block" href="checkout.html">Proceed to checkout (demo)</a>`;
  if (fk) { const t = L.querySelector(`[data-${fk}="${fv}"]`) || $("h1"); if (t && t.tagName === "H1") t.tabIndex = -1; t && t.focus && t.focus(); }
}
L.addEventListener("click", (e) => { const t = e.target.closest("button"); if (!t) return; const s = cart.summary(), q = (id) => (s.items.find((i) => i.id === id) || {}).qty;
  if (t.dataset.inc) cart.setQty(t.dataset.inc, q(t.dataset.inc) + 1); if (t.dataset.dec) cart.setQty(t.dataset.dec, q(t.dataset.dec) - 1); if (t.dataset.rm) cart.remove(t.dataset.rm); });
window.addEventListener("sh:cart", (e) => render(e.detail)); render(cart.summary());
