// The rail marks the section being read as the page scrolls; on phones, where the rail is a strip
// of tabs, it brings that tab into view. Without this script, CSS marks the one last jumped to.
(() => {
  const rail = document.querySelector(".rail");
  const pairs = rail ? [...rail.querySelectorAll('a[href^="#"]')]
    .map((a) => [a, document.getElementById(a.hash.slice(1))]).filter(([, el]) => el) : [];
  if (!pairs.length) return;
  pairs.sort(([, x], [, y]) => (x.compareDocumentPosition(y) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
  document.documentElement.classList.add("rail-follows");
  let shown = null;
  let chosen = null;  // (the section a link jumped to: at the page's end, it stays marked while in view)
  const choose = () => { chosen = (pairs.find(([a]) => a.hash === location.hash) || [null])[0]; };
  const mark = () => {
    const root = document.documentElement;
    const line = (parseFloat(getComputedStyle(root).scrollPaddingTop) || 0) + innerHeight * 0.25;
    let current = null;
    for (const [a, el] of pairs) if (el.getBoundingClientRect().top <= line) current = a;
    if (innerHeight + scrollY >= root.scrollHeight - 2) {  // (the end: the one jumped to if in view, else the last, however short)
      const box = chosen && document.getElementById(chosen.hash.slice(1)).getBoundingClientRect();
      current = box && box.top < innerHeight && box.bottom > 0 ? chosen : pairs[pairs.length - 1][0];
    }
    if (current === shown) return;
    if (shown) shown.removeAttribute("aria-current");
    if (current) current.setAttribute("aria-current", "location");
    shown = current;
    if (current && rail.scrollWidth > rail.clientWidth) rail.scrollLeft = current.offsetLeft - (rail.clientWidth - current.offsetWidth) / 2;
  };
  let queued = false;
  addEventListener("scroll", () => {
    if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; mark(); }); }
  }, { passive: true });
  addEventListener("resize", mark);
  addEventListener("hashchange", () => { choose(); mark(); });
  choose();
  mark();
})();
