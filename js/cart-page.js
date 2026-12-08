import { cart, CONFIG, money } from "./main.js";
import { unitPrice, isDemoPrice, sizeOf } from "./config.js";
import { lineThumb, $ } from "./util.js";
const L = $("#cart-lines"), S = $("#cart-summary");
function render(s) {
  const ae = document.activeElement, fk = L.contains(ae) ? ["inc","dec","rm"].find((k) => ae.dataset[k]) : null, fv = fk && ae.dataset[fk];
  if (!s.count) {
    L.innerHTML = `<p style="font-family:var(--serif);font-size:1.8rem">Your cart is empty.</p><p style="color:var(--muted)">Add a jar of Forest Wild Honey to begin.</p><a class="btn" href="product.html">Continue shopping</a>`;
    S.hidden = true; if (fk) { const h = $("h1"); h.tabIndex = -1; h.focus(); } return;
  }
  S.hidden = false;
  L.innerHTML = (s.items.some((i) => isDemoPrice(i.size)) ? `<div class="notice"><strong>Demo store.</strong> The price is a placeholder and no payment is taken.</div>` : "") + s.items.map((it) => `<div class="line">${lineThumb(it.size, 110)}<div><strong style="font-family:var(--serif);font-size:1.3rem;font-weight:400">${CONFIG.product.name}</strong><div class="meta">${sizeOf(it.size).label} · ${money(unitPrice(it.size))} each</div><div class="mini-qty"><button aria-label="Decrease quantity" data-dec="${it.id}">−</button><span>${it.qty}</span><button aria-label="Increase quantity" data-inc="${it.id}">+</button></div><div><button class="rm" data-rm="${it.id}">Remove</button></div></div><strong>${money(it.qty * unitPrice(it.size))}</strong></div>`).join("") + `<p style="margin-top:20px"><a class="link-arrow" href="product.html">Continue shopping</a></p>`;
  S.innerHTML = `<h2 style="font-size:1.6rem">Summary</h2><div class="totals"><span>Subtotal</span><span>${money(s.subtotal)}</span></div><p style="font-size:.85rem;color:var(--muted)">Shipping and taxes: to be confirmed.</p><a class="btn block" href="checkout.html" style="margin-top:14px">Proceed to checkout (demo)</a>`;
  if (fk) { const t = L.querySelector(`[data-${fk}="${fv}"]`) || $("h1"); if (t && t.tagName === "H1") t.tabIndex = -1; t && t.focus && t.focus(); }
}
L.addEventListener("click", (e) => { const t = e.target.closest("button"); if (!t) return; const s = cart.summary(), q = (id) => (s.items.find((i) => i.id === id) || {}).qty;
  if (t.dataset.inc) cart.setQty(t.dataset.inc, q(t.dataset.inc) + 1); if (t.dataset.dec) cart.setQty(t.dataset.dec, q(t.dataset.dec) - 1); if (t.dataset.rm) cart.remove(t.dataset.rm); });
window.addEventListener("sh:cart", (e) => render(e.detail)); render(cart.summary());
