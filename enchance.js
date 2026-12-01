/* enhance.js — dimuat SETELAH script.js. Menambah efek tanpa mengubah logika lama. */
(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

  let goTo = (y) => scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });

  function initSmoothScroll() {
    if (reduce || !fine) return;

    const EASE = 0.045;
    const WHEEL = 0.55;
    let current = scrollY;
    let target = scrollY;
    let running = false;
    let last = 0;

    root.classList.add("smooth-on");

    const maxScroll = () => Math.max(0, root.scrollHeight - innerHeight);
    const clamp = (value) => Math.min(Math.max(value, 0), maxScroll());
    const offsetTop = (el) => {
      let y = 0;
      while (el) {
        y += el.offsetTop;
        el = el.offsetParent;
      }
      return y;
    };

    const frame = (now) => {
      const dt = Math.min(now - last, 50);
      last = now;
      current += (target - current) * (1 - Math.pow(1 - EASE, dt / 16.67));
      if (Math.abs(target - current) < 0.4) {
        current = target;
        running = false;
      }
      scrollTo(0, current);
      if (running) requestAnimationFrame(frame);
    };

    const run = () => {
      if (running) return;
      current = scrollY;
      running = true;
      last = performance.now();
      requestAnimationFrame(frame);
    };

    addEventListener(
      "wheel",
      (event) => {
        if (event.ctrlKey || event.defaultPrevented) return;
        if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
        event.preventDefault();
        if (!running) target = scrollY;
        const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
        target = clamp(target + event.deltaY * unit * WHEEL);
        run();
      },
      { passive: false }
    );

    addEventListener(
      "scroll",
      () => {
        if (!running) current = target = scrollY;
      },
      { passive: true }
    );

    goTo = (y) => {
      if (!running) target = scrollY;
      target = clamp(y);
      run();
    };

    $$('a[href^="#"]').forEach((link) => {
      link.addEventListener("click", (event) => {
        const id = link.getAttribute("href");
        if (id === "#") return;
        const el = $(id);
        if (!el) return;
        event.preventDefault();
        goTo(offsetTop(el) - 80);
        history.pushState(null, "", id);
      });
    });
  }

  function initHero() {
    const h1 = $(".hero h1");
    if (!h1) return;
    let index = 0;

    const wrap = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === 3) {
          const fragment = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              fragment.append(part);
              return;
            }
            const span = document.createElement("span");
            span.className = "w";
            span.textContent = part;
            span.style.setProperty("--i", index++);
            fragment.append(span);
          });
          child.replaceWith(fragment);
        } else if (child.nodeType === 1) {
          wrap(child);
        }
      });
    };

    wrap(h1);
    h1.classList.add("is-split");
  }

  function initHeader() {
    const header = $("#header");
    if (!header) return;
    let lastY = scrollY;

    addEventListener(
      "scroll",
      () => {
        const y = scrollY;
        const delta = y - lastY;
        if (Math.abs(delta) < 6) return;
        header.classList.toggle("is-hidden", delta > 0 && y > 480 && !header.classList.contains("is-open"));
        lastY = y;
      },
      { passive: true }
    );
  }

  function initMotion() {
    if (reduce) return;
    const heroPhone = $(".hero-visual .phone");
    let ticking = false;

    addEventListener(
      "scroll",
      () => {
        if (!heroPhone || ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          ticking = false;
          const shift = Math.max(-90, -scrollY * 0.12);
          heroPhone.style.setProperty("--py", shift + "px");
        });
      },
      { passive: true }
    );

    if (!fine) return;

    $$(".phone").forEach((phone) => {
      phone.addEventListener("pointermove", (event) => {
        const rect = phone.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        phone.style.setProperty("--ry", x * 10 + "deg");
        phone.style.setProperty("--rx", -y * 8 + "deg");
      });
      phone.addEventListener("pointerleave", () => {
        phone.style.setProperty("--rx", "0deg");
        phone.style.setProperty("--ry", "0deg");
      });
    });

    $$(".btn:not(.btn-sm)").forEach((button) => {
      button.addEventListener("pointermove", (event) => {
        const rect = button.getBoundingClientRect();
        button.style.setProperty("--mx", (event.clientX - rect.left - rect.width / 2) * 0.18 + "px");
        button.style.setProperty("--my", (event.clientY - rect.top - rect.height / 2) * 0.28 + "px");
      });
      button.addEventListener("pointerleave", () => {
        button.style.setProperty("--mx", "0px");
        button.style.setProperty("--my", "0px");
      });
    });
  }

  function initRevealDone() {
    $$(".reveal").forEach((el) => {
      el.addEventListener("transitionend", (event) => {
        if (event.target === el && event.propertyName === "opacity" && el.classList.contains("is-visible")) {
          el.classList.add("is-done");
        }
      });
    });
  }

  function initCounters() {
    if (reduce || !("IntersectionObserver" in window)) return;

    $$(".stats strong").forEach((el) => {
      const text = el.textContent.trim();
      const value = parseFloat(text);
      if (isNaN(value)) return;
      const suffix = text.replace(/[\d.]/g, "");

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          observer.disconnect();
          const start = performance.now();
          const duration = 1600;
          const tick = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 4);
            el.textContent = Math.round(value * eased) + suffix;
            if (progress < 1) requestAnimationFrame(tick);
          };
          el.textContent = "0" + suffix;
          requestAnimationFrame(tick);
        },
        { threshold: 0.6 }
      );
      observer.observe(el);
    });
  }

  function initBalance() {
    const balance = $("#balance");
    if (!balance) return;
    new MutationObserver(() => {
      balance.classList.remove("bump");
      void balance.offsetWidth;
      balance.classList.add("bump");
    }).observe(balance, { childList: true });
  }

  function initToTop() {
    const button = document.createElement("button");
    button.className = "to-top";
    button.type = "button";
    button.setAttribute("aria-label", "Kembali ke atas");
    button.innerHTML = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-up"/></svg>';
    button.addEventListener("click", () => goTo(0));
    document.body.appendChild(button);

    addEventListener(
      "scroll",
      () => button.classList.toggle("is-show", scrollY > 900),
      { passive: true }
    );
  }

  initHero();
  initSmoothScroll();
  initHeader();
  initMotion();
  initRevealDone();
  initCounters();
  initBalance();
  initToTop();
})();
