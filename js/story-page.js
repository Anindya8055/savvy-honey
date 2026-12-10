// header: transparent over the photography, ivory once scrolled (same as home and product)
const hd = document.querySelector(".site-header"); let last = 0;
const chapters = [...document.querySelectorAll(".tale-ch")], links = [...document.querySelectorAll(".tale-rail a")];
const upd = () => {
  const y = scrollY;
  if (hd) { hd.classList.toggle("solid", y > 8); hd.classList.toggle("hide", y > last && y > 260 && !document.querySelector("[data-open=true]")); }
  last = y;
  let cur = -1; chapters.forEach((c, i) => { if (c.getBoundingClientRect().top < innerHeight / 2) cur = i; });
  links.forEach((a, i) => (i === cur ? a.setAttribute("aria-current", "step") : a.removeAttribute("aria-current")));
};
addEventListener("scroll", upd, { passive: true });
upd();
// anchor jumps: sticky chapters report their stuck position, so scroll by document order instead
const tale = document.querySelector(".tale");
document.querySelectorAll('a[href^="#ch-"]').forEach((a) => a.addEventListener("click", (e) => {
  const i = chapters.findIndex((c) => "#" + c.id === a.getAttribute("href")); if (i < 0) return;
  e.preventDefault();
  const top = tale.getBoundingClientRect().top + scrollY + chapters.slice(0, i).reduce((s, c) => s + c.offsetHeight, 0);
  scrollTo({ top, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
}));
