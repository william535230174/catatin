(() => {
  const list = document.querySelector(".qa");
  if (!list) return;

  const items = [...list.querySelectorAll("details")];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const isOpen = (d) => d.open && !d.classList.contains("is-closing");

  const run = (d, open) => {
    const summary = d.querySelector("summary");
    const from = d.getBoundingClientRect().height;

    d._anim?.cancel();
    d.classList.toggle("is-closing", !open);
    if (open) d.open = true;

    const to = open
      ? d.getBoundingClientRect().height
      : summary.getBoundingClientRect().height;

    if (reduce) {
      d.open = open;
      d.classList.remove("is-closing");
      return;
    }

    d.style.overflow = "hidden";
    const anim = d.animate(
      { height: [from + "px", to + "px"] },
      { duration: 480, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
    );
    d._anim = anim;

    anim.onfinish = () => {
      d.open = open;
      d.classList.remove("is-closing");
      d.style.overflow = "";
      d._anim = null;
    };
    anim.oncancel = () => {
      d.style.overflow = "";
    };
  };

  items.forEach((d) => {
    d.querySelector("summary").addEventListener("click", (event) => {
      event.preventDefault();
      const willOpen = !isOpen(d);
      if (willOpen) items.forEach((other) => other !== d && isOpen(other) && run(other, false));
      run(d, willOpen);
    });
  });
})();
