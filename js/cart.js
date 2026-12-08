// Dependency-free cart store (localStorage). Emits 'sh:cart' on every change.
import { CONFIG, unitPrice } from "./config.js";
const KEY = "savvy-honey-cart-v1";
const read = () => {
  try {
    const c = JSON.parse(localStorage.getItem(KEY)); if (!(c && Array.isArray(c.items))) return { items: [] };
    const out = [];   // normalise legacy items (no size) to the 500 g id and merge duplicates
    for (const i of c.items) {
      const size = i.size || CONFIG.product.defaultSize, id = `forest-wild-honey:${size}`, ex = out.find((x) => x.id === id);
      if (ex) ex.qty = Math.min(CONFIG.product.maxPerOrder, ex.qty + i.qty); else out.push({ id, size, qty: i.qty });
    }
    return { items: out };
  } catch { return { items: [] }; }
};
const write = (c) => { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch {} window.dispatchEvent(new CustomEvent("sh:cart", { detail: summary() })); };
export function summary() {
  const c = read(); const count = c.items.reduce((n, i) => n + i.qty, 0);
  const items = c.items.map((i) => ({ ...i, size: i.size || CONFIG.product.defaultSize }));
  return { items, count, subtotal: items.reduce((n, i) => n + i.qty * unitPrice(i.size), 0) };
}
export function add(qty = 1, size = CONFIG.product.defaultSize) {
  const c = read(); const max = CONFIG.product.maxPerOrder; const id = `forest-wild-honey:${size}`;
  const it = c.items.find((i) => i.id === id);
  if (it) it.qty = Math.min(max, it.qty + qty); else c.items.push({ id, size, qty: Math.min(max, qty) });
  write(c);
}
export function setQty(id, qty) {
  const c = read(); const it = c.items.find((i) => i.id === id); if (!it) return;
  it.qty = Math.max(0, Math.min(CONFIG.product.maxPerOrder, qty)); c.items = c.items.filter((i) => i.qty > 0); write(c);
}
export const remove = (id) => setQty(id, 0);
export const clear = () => write({ items: [] });
window.addEventListener("storage", (e) => { if (e.key === KEY) window.dispatchEvent(new CustomEvent("sh:cart", { detail: summary() })); });
