(() => {
  const stage = document.getElementById("stage");
  if (!stage) return;

  const logo = document.getElementById("dLogo");
  const list = document.getElementById("dList");
  const bal = document.getElementById("dBal");
  const fly = document.getElementById("fly");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const BASE = 8450000;
  const SPENT = 1150000;
  const MAX_ROWS = 4;

  const events = [
    {
      app: "GoPay",
      color: "#00aa13",
      ico: "G",
      t: ["Pembayaran ke Gojek berhasil", "Payment to Gojek successful"],
      name: "Gojek",
      v: 30000,
      cat: ["Transportasi", "Transportation"],
      via: "GoPay",
      top: 24
    },
    {
      app: "BCA",
      color: "#0b5cab",
      ico: "B",
      t: ["Debit di Indomaret", "Debit at Indomaret"],
      name: "Indomaret",
      v: 48500,
      cat: ["Belanja", "Shopping"],
      via: "BCA",
      top: 36
    },
    {
      app: ["Foto struk", "Receipt scan"],
      color: "#12b5a5",
      ico: "camera",
      t: ["Struk Alfamart terbaca", "Alfamart receipt read"],
      name: "Alfamart",
      v: 86025,
      cat: ["Belanja", "Shopping"],
      via: ["Tunai", "Cash"],
      top: 28
    },
    {
      app: "OVO",
      color: "#4c2a86",
      ico: "O",
      t: ["Pembayaran ke Kopi Kenangan", "Payment to Kopi Kenangan"],
      name: "Kopi Kenangan",
      v: 24000,
      cat: ["Makanan", "Food"],
      via: "OVO",
      top: 40
    }
  ];

  const history = [
    { name: "Grab", amount: -24000, cat: ["Transportasi", "Transportation"], via: "BCA" },
    { name: "Freelance income", amount: 1500000, cat: ["Pemasukan", "Income"], via: "BCA" }
  ];

  const text = (value) => (Array.isArray(value) ? L(...value) : value);
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const toTx = (ev) => ({ name: ev.name, amount: -ev.v, cat: ev.cat, via: ev.via });

  let money = BASE;
  let spent = SPENT;
  let feed = [];
  let inView = true;

  const active = () => inView && !document.hidden;

  const tones = {
    Makanan: ["o", "food"],
    Belanja: ["pk", "bag"],
    Transportasi: ["bl", "car"],
    Pemasukan: ["gr", "down"]
  };

  const rowHtml = (tx, fresh) => {
    const negative = tx.amount < 0;
    const [tone, ico] = tones[tx.cat[0]] || ["bl", "wallet"];
    return (
      `<div class="d-row${fresh ? " enter" : ""}"><span class="d-tile ${tone}"><svg class="i" viewBox="0 0 24 24"><use href="#i-${ico}"/></svg></span>` +
      `<div class="row-info"><b>${tx.name}</b><small>${text(tx.cat)} · ${text(tx.via)}</small></div>` +
      `<span class="amount ${negative ? "out" : "in"}">${negative ? "-" : "+"}${rupiah(Math.abs(tx.amount))}</span></div>`
    );
  };

  const render = (freshFirst = false) => {
    const rows = [...feed.map(toTx), ...history].slice(0, MAX_ROWS);
    list.innerHTML = rows.map((tx, i) => rowHtml(tx, freshFirst && i === 0)).join("");
  };

  const paint = () => {
    bal.textContent = rupiah(money);
    out.textContent = digits(fromSpent + (spentTo - fromSpent) * eased);
  };

  const pulse = () => {
    logo.classList.remove("pulse");
    void logo.offsetWidth;
    logo.classList.add("pulse");
  };

  const countTo = (balanceTo, spentTo) =>
    new Promise((resolve) => {
      const fromBalance = money;
      const fromSpent = spent;
      const start = performance.now();
      const duration = 900;
      money = balanceTo;
      spent = spentTo;
      const tick = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        bal.textContent = rupiah(fromBalance + (balanceTo - fromBalance) * eased);
        out.textContent = digits(fromSpent + (spentTo - fromSpent) * eased);
        if (progress < 1) requestAnimationFrame(tick);
        else resolve();
      };
      requestAnimationFrame(tick);
    });

  const makeCard = (ev) => {
    const ico = ev.ico === "camera" ? icon("camera") : ev.ico;
    const card = h(
      `<div class="fly-card"><span class="fly-ico" style="background:${ev.color}">${ico}</span>` +
      `<div><b>${text(ev.app)}</b><small>${L(...ev.t)} ${rupiah(ev.v)}</small></div></div>`
    );
    card.style.top = ev.top + "%";
    return card;
  };

  const step = async (ev) => {
    const card = makeCard(ev);
    fly.append(card);

    card.animate(
      [
        { opacity: 0, transform: "translate(-26px, 14px) scale(0.94)" },
        { opacity: 1, transform: "none" }
      ],
      { duration: 650, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "forwards" }
    );
    await wait(1250);

    const l = logo.getBoundingClientRect();
    const c = card.getBoundingClientRect();
    const tx = l.left + l.width / 2 - (c.left + c.width / 2);
    const ty = l.top + l.height / 2 - (c.top + c.height / 2);

    card.animate(
      [
        { opacity: 1, transform: "none" },
        { opacity: 1, transform: `translate(${tx * 0.55}px, ${ty * 0.55 - 40}px) scale(0.6)`, offset: 0.55 },
        { opacity: 0, transform: `translate(${tx}px, ${ty}px) scale(0.1)` }
      ],
      { duration: 900, easing: "cubic-bezier(0.5, 0, 0.25, 1)", fill: "forwards" }
    );
    await wait(860);

    card.remove();
    pulse();
    feed.unshift(ev);
    render(true);
    countTo(money - ev.v, spent + ev.v);
  };

  const reset = async () => {
    const fade = list.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, fill: "forwards" });
    await fade.finished;
    feed = [];
    render();
    fade.cancel();
    await countTo(BASE, SPENT);
  };

  const renderStill = () => {
    feed = [events[1], events[0]];
    money = BASE - feed.reduce((sum, ev) => sum + ev.v, 0);
    spent = SPENT + feed.reduce((sum, ev) => sum + ev.v, 0);
    render();
    paint();
  };

  const run = async () => {
    let i = 0;
    render();
    paint();
    await wait(1400);
    while (true) {
      if (!active()) {
        await wait(400);
        continue;
      }
      if (i === events.length) {
        await wait(2400);
        await reset();
        i = 0;
        await wait(900);
        continue;
      }
      await step(events[i]);
      i++;
      await wait(1400);
    }
  };

  addEventListener("langchange", () => render());

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
    }, { threshold: 0.1 }).observe(stage);
  }

  if (still) renderStill();
  else run();
})();
