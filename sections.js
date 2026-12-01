(() => {
  const hover = matchMedia("(hover: hover) and (pointer: fine)").matches;

  const settle = (el, delay) => {
    if (!el) return;
    const arm = () => {
      if (!el.classList.contains("is-visible") || el.classList.contains("is-set")) return;
      setTimeout(() => el.classList.add("is-set"), delay);
    };
    new MutationObserver(arm).observe(el, { attributes: true, attributeFilter: ["class"] });
    arm();
  };

  const countPrice = (el) => {
    const node = el.firstChild;
    if (!node || node.nodeType !== 3) return;
    const match = node.data.match(/\d[\d.]*/);
    if (!match) return;
    const target = parseInt(match[0].replace(/\./g, ""), 10);
    if (!target) return;
    const prefix = node.data.slice(0, match.index);
    const start = performance.now();
    const duration = 1600;
    node.data = prefix + "0";
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      node.data = prefix + digits(target * eased);
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const initTable = () => settle($(".cmp"), 2400);

  const initPlans = () => {
    if (!reduceMotion && "IntersectionObserver" in window) {
      const price = $(".plan.featured .price");
      if (price) {
        const observer = new IntersectionObserver(([entry]) => {
          if (!entry.isIntersecting) return;
          observer.disconnect();
          countPrice(price);
        }, { threshold: 0.6 });
        observer.observe(price);
      }
    }

    if (!hover) return;

    $$(".plan").forEach((plan) => {
      plan.addEventListener("pointermove", (event) => {
        const rect = plan.getBoundingClientRect();
        plan.style.setProperty("--sx", event.clientX - rect.left + "px");
        plan.style.setProperty("--sy", event.clientY - rect.top + "px");
      });
    });
  };

  const initCta = () => {
    const cta = $(".cta");
    if (!cta || !hover || reduceMotion) return;

    cta.addEventListener("pointermove", (event) => {
      const rect = cta.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      cta.style.setProperty("--gx", x + "px");
      cta.style.setProperty("--gy", y + "px");
      cta.style.setProperty("--nx", (x / rect.width - 0.5).toFixed(3));
      cta.style.setProperty("--ny", (y / rect.height - 0.5).toFixed(3));
    });

    cta.addEventListener("pointerleave", () => {
      cta.style.setProperty("--nx", "0");
      cta.style.setProperty("--ny", "0");
    });

    $$(".stores a", cta).forEach((link) => {
      link.addEventListener("pointermove", (event) => {
        const rect = link.getBoundingClientRect();
        link.style.setProperty("--mx", (event.clientX - rect.left - rect.width / 2) * 0.16 + "px");
        link.style.setProperty("--my", (event.clientY - rect.top - rect.height / 2) * 0.24 + "px");
      });
      link.addEventListener("pointerleave", () => {
        link.style.setProperty("--mx", "0px");
        link.style.setProperty("--my", "0px");
      });
    });
  };

  initTable();
  initPlans();
  initCta();
})();
