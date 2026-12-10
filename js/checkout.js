import { cart, money } from "./main.js";
import { $, $$, lineThumb } from "./util.js";
import { CONFIG, isDemoPrice, sizeOf, unitPrice } from "./config.js";
const S = $("#co-summary"), F = $("#co-form"), DONE = $("#co-done"), EMPTY = $("#co-empty"), ERRS = $("#co-errors");
let finished = false;
function renderSummary(s) {
  const has = s.count > 0;
  F.hidden = !has || finished; EMPTY.hidden = has; DONE.hidden = !(has && finished); S.hidden = !has;
  if (!has) return;
  S.innerHTML = `<h2>Order summary</h2><ul class="co-lines">${s.items.map((it) => `<li class="co-line">${lineThumb(it.size, 64)}<div><strong>${CONFIG.product.name}</strong><span>${sizeOf(it.size).label} · ${it.qty} × ${money(unitPrice(it.size))}</span></div><strong class="co-lt">${money(it.qty * unitPrice(it.size))}</strong></li>`).join("")}</ul>
    <div class="totals"><span>Subtotal</span><span>${money(s.subtotal)}</span></div>
    <p class="sum-note">${s.items.some((i) => isDemoPrice(i.size)) ? "Demo prices. " : ""}Shipping and taxes are not calculated, so no total is shown.</p>`;
}
const rules = {
  name: (v) => v.trim().length >= 2 || "Enter your full name.",
  phone: (v) => /^\+?\d{7,15}$/.test(v.replace(/[\s\-().]/g, "")) || "Enter a phone number with 7 to 15 digits. A + at the start is fine.",
  email: (v) => !v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || "Enter a valid email address, or leave this empty.",
  address: (v) => v.trim().length >= 8 || "Enter the full delivery address.",
  area: (v) => v.trim().length >= 2 || "Enter your area or city.",
};
function check(name) {
  const el = F.elements[name], msg = rules[name](el.value), e = $("#e-" + name);
  const bad = msg !== true; el.setAttribute("aria-invalid", bad ? "true" : "false");
  const d = ((el.getAttribute("aria-describedby") || "").split(" ").filter((x) => x && x !== e.id)); if (bad) d.push(e.id);
  d.length ? el.setAttribute("aria-describedby", d.join(" ")) : el.removeAttribute("aria-describedby");
  e.hidden = !bad; e.textContent = bad ? msg : ""; return bad ? [name, msg] : null;
}
Object.keys(rules).forEach((n) => F.elements[n].addEventListener("blur", () => { if (F.elements[n].value || F.elements[n].getAttribute("aria-invalid") === "true") check(n); }));
Object.keys(rules).forEach((n) => F.elements[n].addEventListener("input", () => { if (F.elements[n].getAttribute("aria-invalid") === "true") check(n); }));
F.addEventListener("submit", (ev) => {
  ev.preventDefault();   // front-end demo only: nothing is sent, stored or ordered
  const bad = Object.keys(rules).map(check).filter(Boolean);
  if (bad.length) {
    ERRS.innerHTML = `<strong>Please check ${bad.length === 1 ? "this field" : "these fields"}:</strong><ul>${bad.map(([n, m]) => `<li><a href="#f-${n}">${m}</a></li>`).join("")}</ul>`;
    ERRS.hidden = false; ERRS.focus(); return;
  }
  ERRS.hidden = true; finished = true; renderSummary(cart.summary()); DONE.focus(); scrollTo({ top: 0 });
});
ERRS.addEventListener("click", (e) => { const a = e.target.closest("a"); if (!a) return; e.preventDefault(); $(a.getAttribute("href")).focus(); });
window.addEventListener("sh:cart", (e) => renderSummary(e.detail)); renderSummary(cart.summary());
