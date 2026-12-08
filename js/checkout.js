import { cart, money } from "./main.js";
import { $ } from "./util.js";
import { CONFIG, isDemoPrice, sizeOf } from "./config.js";
const S = $("#co-summary");
const r = (s) => (S.innerHTML = s.count ? `<h2 style="font-size:1.6rem">Order summary</h2><div class="totals"><span>${s.items.map((i) => `${i.qty} × ${CONFIG.product.name} (${sizeOf(i.size).label})`).join("<br>")}</span><span>${money(s.subtotal)}</span></div><p style="font-size:.85rem;color:var(--muted)">${s.items.some((i) => isDemoPrice(i.size)) ? "Demo prices. " : ""}Shipping, taxes and total: to be confirmed.</p>` : `<p>Your cart is empty.</p><a class="link-arrow" href="product.html">Continue shopping</a>`);
window.addEventListener("sh:cart", (e) => r(e.detail)); r(cart.summary());
