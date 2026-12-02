(() => {
  const pills = document.getElementById("pills");
  if (!pills) return;

  const reveal = () => {
    const on = pills.querySelector(".is-on");
    if (!on || pills.scrollWidth <= pills.clientWidth) return;
    pills.scrollTo({
      left: on.offsetLeft - (pills.clientWidth - on.offsetWidth) / 2,
      behavior: "smooth"
    });
  };

  new MutationObserver(reveal).observe(pills, {
    attributes: true,
    attributeFilter: ["class"],
    childList: true,
    subtree: true
  });
})();
