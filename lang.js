(() => {
  const toggle = document.getElementById("lang");
  const SWAP = "[data-en], .slide-copy > *, .slide-phone .screen, #cmpBody td:first-child";
  const EASING = "cubic-bezier(0.22, 1, 0.36, 1)";
  const commit = setLang;
  let busy = false;

  const visible = () =>
    $$(SWAP).filter((el) => {
      const rect = el.getBoundingClientRect();
      return rect.width > 0 && rect.bottom > 0 && rect.top < innerHeight;
    });

  const fadeOut = (els) =>
    els.map((el, i) =>
      el.animate(
        [{ opacity: 0, translate: "0 -10px", filter: "blur(6px)", offset: 1 }],
        { duration: 280, delay: Math.min(i, 12) * 10, easing: EASING, fill: "forwards" }
      )
    );

  const fadeIn = (els) =>
    els.map((el, i) =>
      el.animate(
        [{ opacity: 0, translate: "0 12px", filter: "blur(6px)", offset: 0 }],
        { duration: 700, delay: Math.min(i, 14) * 26, easing: EASING, fill: "backwards" }
      )
    );

  const swap = (next) => {
    commit(next);
    dispatchEvent(new Event("langchange"));
  };

  if (toggle) toggle.dataset.lang = lang;

  setLang = async (next) => {
    if (busy || next === lang) return;
    if (toggle) toggle.dataset.lang = next;

    if (reduceMotion) {
      swap(next);
      return;
    }

    busy = true;
    const hidden = fadeOut(visible());
    await Promise.all(hidden.map((animation) => animation.finished.catch(() => {})));
    swap(next);
    fadeIn(visible());
    hidden.forEach((animation) => animation.cancel());
    busy = false;
  };
})();
