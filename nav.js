(() => {
  const nav = document.getElementById("nav");
  const glow = document.getElementById("navGlow");
  if (!nav || !glow) return;

  const links = [...nav.querySelectorAll("a:not(.btn)")];
  const desktop = matchMedia("(min-width: 901px)");

  const current = () => links.find((link) => link.classList.contains("is-active"));

  const place = (link) => {
    if (!link || !desktop.matches) {
      glow.style.opacity = "0";
      return;
    }
    glow.style.setProperty("--x", link.offsetLeft + "px");
    glow.style.setProperty("--w", link.offsetWidth + "px");
    glow.style.opacity = "1";
  };

  links.forEach((link) => link.addEventListener("pointerenter", () => place(link)));
  nav.addEventListener("pointerleave", () => place(current()));

  new MutationObserver(() => place(current())).observe(nav, {
    attributes: true,
    attributeFilter: ["class"],
    subtree: true
  });

  addEventListener("resize", () => place(current()));
  addEventListener("langchange", () => place(current()));
  desktop.addEventListener("change", () => place(current()));
  document.fonts?.ready.then(() => place(current()));

  place(current());
  requestAnimationFrame(() => requestAnimationFrame(() => glow.classList.add("is-ready")));
})();
