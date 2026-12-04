const PROTOTYPE_URL = "#";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rupiah = (v) => "Rp" + Math.round(v).toLocaleString("id-ID");
const digits = (v) => Math.round(v).toLocaleString("id-ID");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const h = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const icon = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${n}"/></svg>`;

let lang = "id";
try { lang = localStorage.getItem("lang") === "en" ? "en" : "id"; } catch (e) {}
const L = (id, en) => (lang === "en" ? en : id);

function applyStatic() {
  document.documentElement.lang = lang;
  document.title = L("Catatin: Catat tanpa repot, wujudkan tabunganmu", "Catatin: Effortless tracking, reach your savings goals");
  $('meta[name="description"]').content = L(
    "Catatin mencatat transaksi dari notifikasi dan struk secara otomatis, lalu membantumu menabung.",
    "Catatin records transactions from notifications and receipts automatically, then helps you save."
  );
  $$("[data-en]").forEach((el) => {
    el.dataset.id ??= el.innerHTML;
    el.innerHTML = lang === "en" ? el.dataset.en : el.dataset.id;
  });
  $$("[data-en-alt]").forEach((el) => {
    el.dataset.idAlt ??= el.alt;
    el.alt = lang === "en" ? el.dataset.enAlt : el.dataset.idAlt;
  });
  $$("[data-en-aria]").forEach((el) => {
    el.dataset.idAria ??= el.getAttribute("aria-label");
    el.setAttribute("aria-label", lang === "en" ? el.dataset.enAria : el.dataset.idAria);
  });
  $$(".stores img").forEach((img) => {
    img.dataset.base ??= img.getAttribute("src");
    img.onerror = () => { img.onerror = null; img.src = img.dataset.base; };
    img.src = lang === "en" ? img.dataset.base.replace("-id.svg", "-en.svg") : img.dataset.base;
  });
  $$("#lang [data-l]").forEach((s) => s.classList.toggle("is-on", s.dataset.l === lang));
}

function setLang(next) {
  lang = next;
  try { localStorage.setItem("lang", lang); } catch (e) {}
  applyStatic();
  buildTable();
  buildDemo();
}

function initStores() {
  $$("[data-store]").forEach((link) => { link.href = PROTOTYPE_URL; });
}

function initHeader() {
  const header = $("#header");
  const progress = $("#progress");
  const button = $("#menuBtn");
  const setMenu = (open) => {
    header.classList.toggle("is-open", open);
    button.setAttribute("aria-expanded", String(open));
  };
  button.addEventListener("click", () => setMenu(!header.classList.contains("is-open")));
  $$("#nav a").forEach((link) => link.addEventListener("click", () => setMenu(false)));
  $("#lang").addEventListener("click", () => setLang(lang === "id" ? "en" : "id"));

  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = "scaleX(" + (max > 0 ? Math.min(scrollY / max, 1) : 0) + ")";
    header.classList.toggle("is-scrolled", scrollY > 8);
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

function initNavSpy() {
  if (!("IntersectionObserver" in window)) return;
  const links = $$("#nav a:not(.btn)");
  const observer = new IntersectionObserver(
    (entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === "#" + entry.target.id));
    }),
    { rootMargin: "-45% 0px -50% 0px" }
  );
  links.forEach((l) => { const t = $(l.getAttribute("href")); if (t) observer.observe(t); });
}

function initReveal() {
  const items = $$(".reveal");
  if (!("IntersectionObserver" in window) || reduceMotion) {
    items.forEach((i) => i.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("is-visible");
      observer.unobserve(e.target);
    }),
    { threshold: 0.01, rootMargin: "0px 0px -10% 0px" }
  );
  items.forEach((item) => {
    const pos = [...item.parentNode.children].indexOf(item);
    item.style.transitionDelay = (pos % 3) * 80 + "ms";
    observer.observe(item);
  });
}

function buildTable() {
  const rows = [
    ["Tercatat otomatis dari notifikasi", "Auto-recorded from notifications", "nnn"],
    ["Struk dibaca otomatis", "Receipts read automatically", "nnn"],
    ["Pengingat anggaran", "Budget alerts", "nnm"],
    ["Saran sesuai kondisimu", "Advice tailored to you", "nnn"],
    ["Bebas salah ketik nominal dan rumus", "No typos in amounts or formulas", "nnm"]
  ];
  const map = { n: ["no", "x"], m: ["mid", "minus"], y: ["yes", "check"] };
  $("#cmpBody").innerHTML = rows.map(([id, en, c]) =>
    "<tr><td>" + L(id, en) + "</td>" +
    [...c, "y"].map((k, i) => {
      const [cls, ic] = map[k];
      return `<td class="${cls}${i === 3 ? " us" : ""}"><span class="tick">${icon(ic)}</span></td>`;
    }).join("") + "</tr>"
  ).join("");
}

const TONE = {
  Makanan: ["o", "food"],
  Belanja: ["pk", "bag"],
  Transportasi: ["bl", "car"],
  Hiburan: ["pu", "game"],
  Pemasukan: ["gr", "down"],
  "Isi saldo": ["gr", "down"]
};

const row = (name, sub, v, cls = "", cat = []) => {
  const [tone, ico] = TONE[cat[0]] || ["bl", "wallet"];
  return `<div class="d-row ${cls}"><span class="d-tile ${tone}">${icon(ico)}</span><div class="row-info"><b>${name}</b><small>${sub}</small></div>` +
    `<span class="amount ${v < 0 ? "out" : "in"}">${v < 0 ? "-" : "+"}${digits(Math.abs(v))}</span></div>`;
};

const navBar = (title) => `<div class="d-nav">${icon("left")}<b>${title}</b><span></span></div>`;

const tabBar = (on) => {
  const items = [["home", "Beranda", "Home"], ["wallet", "Dompet", "Wallets"], null, ["chat", "Chatbot", "Chatbot"], ["user", "Akun", "Account"]];
  return `<div class="d-tabs">` + items.map((it, i) => it
    ? `<span class="${i === on ? "on" : ""}">${icon(it[0])}<em>${L(it[1], it[2])}</em></span>`
    : `<span class="fab">${icon("plus")}</span>`).join("") + `</div>`;
};

const slide = (tag, title, text, ctl, screen) => h(
  `<div class="slide"><div class="slide-grid"><div class="slide-copy"><p class="eyebrow">${tag}</p><h3>${title}</h3><p class="lede">${text}</p>${ctl}</div>` +
  `<div class="slide-phone"><div class="phone"><div class="screen"><span class="status">09.41</span>${screen}</div></div></div></div></div>`
);

function sAuto() {
  const items = [
    { w: "GoPay", t: ["Pembayaran ke Gojek berhasil", "Payment to Gojek successful"], n: "Gojek", v: 30000, c: ["Transportasi", "Transportation"] },
    { w: "BCA", t: ["Debit di Indomaret", "Debit at Indomaret"], n: "Indomaret", v: 48500, c: ["Belanja", "Shopping"] },
    { w: "OVO", t: ["Pembayaran ke Kopi Kenangan", "Payment to Kopi Kenangan"], n: "Kopi Kenangan", v: 24000, c: ["Makanan", "Food"] }
  ];
  const history = [
    ["Grab", -24000, ["Transportasi", "Transportation"], "BCA"],
    ["Freelance income", 1500000, ["Pemasukan", "Income"], "BCA"]
  ];
  const s = slide(
    L("Tercatat otomatis", "Auto-recorded"),
    L("Notifikasi masuk, transaksi tercatat.", "Notification in, transaction recorded."),
    L("Notifikasi bank dan e-wallet yang kamu pilih dibaca di HP, lalu dicatat sebagai transaksi. Ketuk Catat untuk mencobanya.",
      "Notifications from the banks and e-wallets you choose are read on your phone and logged as transactions. Tap Record to try it."),
    `<div class="stack"></div><p class="hint">${L(
      "Ini simulasi. Pembacaan notifikasi tersedia di Android; di iOS, catat lewat foto struk, impor mutasi, atau input manual.",
      "This is a simulation. Notification reading is available on Android; on iOS, record via receipt photos, statement import, or manual entry.")}</p>` +
    `<button class="link-btn" type="button">${L("Ulangi", "Reset")}</button>`,
    `<div class="d-head"><div class="d-hello"><b>${L("Halo, John Doe!", "Hello, John Doe!")}</b><small>${L("Yuk cek keuanganmu hari ini.", "Let's check your finances today.")}</small></div><span class="d-bell">${icon("bell")}</span></div>` +
    `<div class="d-balance"><div class="d-top"><span>${L("Total saldo", "Total balance")}</span>${icon("eye")}</div><strong>Rp8.450.000</strong>` +
    `<div class="d-sub"><span>${L("Saldo dari 3 dompet", "Balance from 3 wallets")}</span><span>${L("Diperbarui 14.30", "Updated 14:30")}</span></div></div>` +
    `<div class="d-sec"><b>${L("Transaksi terbaru", "Recent transactions")}</b><span>${L("Lihat semua", "See all")}</span></div>` +
    `<div class="list d-list"></div>${tabBar(0)}`
  );
  const stack = $(".stack", s), list = $(".list", s), bal = $(".d-balance strong", s);
  let money;
  const reset = () => {
    money = 8450000;
    bal.textContent = rupiah(money);
    list.innerHTML = history.map(([n, v, c, w]) => row(n, `${L(...c)} · ${w}`, v, "", c)).join("");
    stack.innerHTML = "";
    items.forEach((it) => {
      const b = h(`<button class="notif" type="button"><span><b>${it.w}</b><small>${L(...it.t)} ${rupiah(it.v)}</small></span><span class="notif-cta">${L("Catat", "Record")}</span></button>`);
      b.onclick = () => {
        b.classList.add("is-done");
        money -= it.v;
        bal.textContent = rupiah(money);
        list.insertAdjacentHTML("afterbegin", row(it.n, `${L(...it.c)} · ${it.w}`, -it.v, "enter", it.c));
      };
      stack.append(b);
    });
  };
  $(".link-btn", s).onclick = reset;
  reset();
  return s;
}

function sScan() {
  const s = slide(
    L("Foto struk, dibaca AI", "AI receipt scanning"),
    L("Foto struknya, sisanya dibaca AI.", "Snap the receipt, AI reads the rest."),
    L("Item, jumlah, harga, PPN, dan total terbaca otomatis. Cocok untuk belanja tunai, di Android dan iOS.",
      "Items, quantities, prices, VAT, and total are read automatically. Great for cash purchases, on Android and iOS."),
    `<button class="btn" type="button">${L("Foto struk", "Scan receipt")}</button>`,
    `${navBar(L("Foto Struk", "Receipt Photo"))}
    <div class="scan p-body" data-state="idle">
      <div class="viewfinder s-idle"><div class="p-frame">${icon("camera")}<b>${L("Letakkan struk di dalam bingkai", "Place the receipt in the frame")}</b><small>${L("Pastikan teks tajam dan terang", "Make sure the text is sharp and well lit")}</small></div></div>
      <div class="viewfinder s-scan"><span class="scanline"></span><div class="p-frame"><b>${L("Membaca struk…", "Reading receipt…")}</b></div></div>
      <div class="s-result">
        <div class="p-card p-row"><span class="d-tile pk">${icon("bag")}</span><div class="row-info"><b>Alfamart</b><small>${L("Pengeluaran", "Expense")} · ${L("Tunai", "Cash")}</small></div><em class="p-out">-Rp86.025</em></div>
        <div class="p-card receipt">
          <div><span>${L("Roti tawar × 1", "Bread × 1")}</span><span>18.500</span></div>
          <div><span>${L("Susu UHT × 2", "UHT milk × 2")}</span><span>28.000</span></div>
          <div><span>${L("Telur × 1", "Eggs × 1")}</span><span>31.000</span></div>
          <div class="muted"><span>${L("PPN 11%", "VAT 11%")}</span><span>8.525</span></div>
          <div class="total"><span>Total</span><span>86.025</span></div>
        </div>
        <div class="d-sec"><b>${L("Kategori transaksi", "Transaction category")}</b><span class="p-auto">Auto</span></div>
        <div class="p-chips"><span class="a">${L("Belanja", "Shopping")}</span><span>${L("Makanan", "Food")}</span><span>${L("Transportasi", "Transportation")}</span></div>
        <div class="note"><b>${L("Cek dan koreksi", "Review and correct")}</b>${L("Pastikan item dan total sudah sesuai sebelum disimpan.", "Make sure the items and total are correct before saving.")}</div>
        <button class="btn btn-sm" type="button" data-save>${L("Konfirmasi", "Confirm")}</button>
      </div>
      <div class="s-saved"><span class="check">${icon("check")}</span><b>${L("Tersimpan", "Saved")}</b><span>${L("Belanja", "Shopping")} -Rp86.025</span></div>
    </div>`
  );
  const scan = $(".scan", s), btn = $(".slide-copy .btn", s);
  let timer;
  btn.onclick = () => {
    clearTimeout(timer);
    scan.dataset.state = "scan";
    btn.disabled = true;
    btn.textContent = L("Membaca…", "Reading…");
    timer = setTimeout(() => {
      scan.dataset.state = "result";
      btn.disabled = false;
      btn.textContent = L("Foto ulang", "Scan again");
    }, 1600);
  };
  $("[data-save]", s).onclick = () => {
    scan.dataset.state = "saved";
    btn.textContent = L("Coba lagi", "Try again");
  };
  return s;
}

function sBudget() {
  const mk = () => ({ food: [620000, 900000], trans: [310000, 400000], fun: [85000, 250000] });
  const meta = {
    food: [["Makanan", "Food"], "o", "food", "#d97706"],
    trans: [["Transportasi", "Transportation"], "bl", "car", "#1f4e9c"],
    fun: [["Hiburan", "Entertainment"], "pu", "game", "#6d4ad6"]
  };
  const goal = 8000000, start = 3200000, step = 500000;
  let b = mk(), saved = start;
  const s = slide(
    L("Anggaran dan target", "Budgets and goals"),
    L("Lihat batasnya sebelum terlambat.", "See the limit before it's too late."),
    L("Atur batas per kategori dan target tabungan. Tambah pengeluaran dan lihat bar berubah warna saat mendekati batas.",
      "Set limits per category and savings goals. Add expenses and watch the bar change color near the limit."),
    `<div class="actions">
      <button class="btn btn-outline" type="button" data-k="food" data-v="50000">${L("Jajan Rp50.000", "Snacks Rp50.000")}</button>
      <button class="btn btn-outline" type="button" data-k="trans" data-v="30000">${L("Ojek Rp30.000", "Ride Rp30.000")}</button>
      <button class="btn" type="button" data-save>${L("Tabung Rp500.000", "Save Rp500.000")}</button>
    </div><button class="link-btn" type="button">${L("Ulangi", "Reset")}</button>`,
    `${navBar(L("Anggaran &amp; Tabungan", "Budget &amp; Savings"))}<div class="d-seg"><span class="on">${L("Anggaran", "Budget")}</span><span>${L("Tabungan", "Savings")}</span></div><div class="p-body budget"></div>`
  );
  const root = $(".p-body", s);
  const render = () => {
    const used = Object.values(b).reduce((a, [u]) => a + u, 0);
    const limit = Object.values(b).reduce((a, [, l]) => a + l, 0);
    const pct = Math.round((used / limit) * 100);
    let warning = "";
    const rows = Object.entries(b).map(([k, [u, l]]) => {
      const p = (u / l) * 100;
      const [name, tone, ico, color] = meta[k];
      const c = p >= 100 ? "#d93636" : p >= 80 ? "#d97706" : color;
      if (p >= 80 && !warning) {
        warning = `<b>${p >= 100 ? L("Batas terlewati", "Limit exceeded") : L("Hampir habis", "Almost used up")}</b>` +
          L(`${name[0]} sudah ${Math.round(p)}% dari batas.`, `${name[1]} is at ${Math.round(p)}% of its limit.`);
      }
      return `<div class="d-cat"><div class="d-crow"><span class="d-tile ${tone}">${icon(ico)}</span><div class="row-info"><b>${L(...name)}</b><small>${rupiah(u)} / ${rupiah(l)}</small></div><em style="color:${c}">${Math.round(p)}%</em></div>` +
        `<div class="d-bar"><i style="--w:${Math.min(p, 100)}%;--c:${c};animation:none"></i></div></div>`;
    }).join("");
    const months = Math.ceil((goal - saved) / step);
    const forecast = months > 0
      ? L(`Sekitar ${months} bulan lagi jika menabung Rp500.000 per bulan.`, `About ${months} more months if you save Rp500.000 per month.`)
      : L("Target tabungan tercapai!", "Savings goal reached!");
    const left = Math.max(limit - used, 0);
    root.innerHTML =
      `<div class="d-balance"><div class="d-top"><span>${L("Anggaran bulanan", "Monthly budget")}</span></div>` +
      `<div class="d-line"><strong>${rupiah(limit)}</strong><span>${pct}% ${L("terpakai", "used")}</span></div>` +
      `<div class="d-pr"><i style="width:${Math.min(pct, 100)}%;animation:none"></i></div>` +
      `<div class="d-sub"><span>${L(`Sisa ${rupiah(left)}`, `${rupiah(left)} remaining`)}</span></div></div>` +
      `<div class="d-cats">${rows}</div>` +
      `<div class="p-card"><div class="p-row"><span class="d-tile gr">${icon("target")}</span><div class="row-info"><b>${L("Laptop baru", "New laptop")}</b><small>${rupiah(saved)} / ${rupiah(goal)}</small></div><em class="p-pct">${Math.round((saved / goal) * 100)}%</em></div>` +
      `<div class="d-bar" style="margin-top:8px"><i style="--w:${(saved / goal) * 100}%;--c:#0f9f86;animation:none"></i></div></div>` +
      (warning ? `<div class="note warn">${warning}</div>` : `<div class="note"><b>${L("Perkiraan tercapai", "Estimated completion")}</b>${forecast}</div>`);
  };
  $$("[data-k]", s).forEach((btn) => btn.onclick = () => { b[btn.dataset.k][0] += Number(btn.dataset.v); render(); });
  $("[data-save]", s).onclick = () => { saved = Math.min(saved + step, goal); render(); };
  $(".link-btn", s).onclick = () => { b = mk(); saved = start; render(); };
  render();
  return s;
}

function sWallet() {
  const food = ["Makanan", "Food"], ride = ["Transportasi", "Transportation"], inc = ["Pemasukan", "Income"];
  const W = [
    { n: "BCA", k: "Bank", ini: "BC", b: 5000000, i: 2500000, e: 1250000, tx: [["Grab", -24000, ride, "26 Nov"], ["Freelance income", 1500000, inc, "23 Nov"], ["Indomaret", -48500, ["Belanja", "Shopping"], "22 Nov"]] },
    { n: "GoPay", k: "E-wallet", ini: "GP", b: 1250000, i: 200000, e: 58000, tx: [["Kopi Kenangan", -28000, food, "26 Nov"], ["Gojek", -30000, ride, "25 Nov"], ["Top up", 200000, ["Isi saldo", "Top up"], "24 Nov"]] },
    { n: "DANA", k: "E-wallet", ini: "DN", b: 700000, i: 15000, e: 23000, tx: [["Warteg Bahari", -23000, food, "26 Nov"], ["Cashback", 15000, inc, "24 Nov"]] }
  ];
  const total = W.reduce((a, w) => a + w.b, 0);
  const s = slide(
    L("Saldo per dompet", "Wallet balances"),
    L("Setiap dompet terpisah dan jelas.", "Every wallet, separate and clear."),
    L("BCA, GoPay, DANA, dan dompet lain punya saldo dan riwayat sendiri. Pilih dompet untuk melihatnya.",
      "BCA, GoPay, DANA, and other wallets each have their own balance and history. Pick a wallet to see it."),
    `<div class="actions"></div>`,
    `<div class="p-body"></div>${tabBar(1)}`
  );
  const root = $(".p-body", s), opts = $(".actions", s);
  let sel = -1;
  const overview = () =>
    `<div class="d-hello"><b class="p-title">${L("Dompet", "Wallets")}</b><small>${L("Pantau saldo semua dompetmu", "Track balances across all your wallets")}</small></div>` +
    `<div class="p-card"><small class="p-sub">${L("Total saldo semua dompet", "Total balance across all wallets")}</small><strong class="p-big">${rupiah(total)}</strong></div>` +
    `<div class="d-list">${W.map((w) => `<div class="d-row"><span class="d-tile bl"><b>${w.ini}</b></span><div class="row-info"><b>${w.n} <i class="p-sync">Synced</i></b><small>${w.k}</small></div><span class="amount">${rupiah(w.b)}</span></div>`).join("")}</div>`;
  const detail = (w) =>
    navBar(w.n) +
    `<div class="p-card"><div class="p-row"><span class="d-tile bl"><b>${w.ini}</b></span><div class="row-info"><b>${w.n}</b><small>${w.k}</small></div><i class="p-sync">${L("Terhubung", "Connected")}</i></div>` +
    `<strong class="p-big">${rupiah(w.b)}</strong><small class="p-sub">${L("Diperbarui hari ini, 14.30", "Last updated today, 14:30")}</small></div>` +
    `<div class="p-two"><div class="p-card"><small class="p-sub">${L("Pemasukan bulan ini", "Income this month")}</small><b class="p-in">+${rupiah(w.i)}</b></div>` +
    `<div class="p-card"><small class="p-sub">${L("Pengeluaran bulan ini", "Expenses this month")}</small><b class="p-out">-${rupiah(w.e)}</b></div></div>` +
    `<div class="d-sec"><b>${L("Riwayat transaksi", "Transaction history")}</b></div>` +
    `<div class="d-list">${w.tx.map(([n, v, c, d]) => row(n, `${L(...c)} · ${d}`, v, "", c)).join("")}</div>`;
  const render = () => {
    root.innerHTML = sel < 0 ? overview() : detail(W[sel]);
    [...opts.children].forEach((bt, i) => bt.classList.toggle("btn-outline", i - 1 !== sel));
  };
  [L("Semua", "All"), ...W.map((w) => w.n)].forEach((label, i) => {
    const bt = h(`<button class="btn btn-sm btn-outline" type="button">${label}</button>`);
    bt.onclick = () => { sel = i - 1; render(); };
    opts.append(bt);
  });
  render();
  return s;
}

function sChat() {
  const pairs = [
    [["Bulan ini aku boros di mana?", "Where am I overspending this month?"],
     ["Pengeluaran terbesarmu di Makanan, Rp620.000 dari batas Rp900.000. Mau kuberi ide untuk menekannya?", "Your biggest spending is Food, Rp620.000 of your Rp900.000 limit. Want ideas to bring it down?"], 69],
    [["Bagaimana cara menekannya?", "How can I cut it down?"],
     ["Coba batasi makan di luar Rp30.000 per hari. Ini saran edukasi, bukan nasihat keuangan berlisensi.", "Try capping eating out at Rp30.000 per day. This is educational guidance, not licensed financial advice."]],
    [["Kapan laptopku tercapai?", "When will I reach my laptop goal?"],
     ["Dengan kebiasaanmu sekarang, sekitar 6 bulan lagi. Menyisihkan sedikit lebih banyak tiap bulan bisa mempercepatnya.", "At your current pace, about 6 more months. Setting aside a bit more each month can speed it up."]]
  ];
  const s = slide(
    L("Chatbot saran", "Advice chatbot") + ' <span class="tag">Premium</span>',
    L("Tanya, dijawab dari datamu.", "Ask, answered from your data."),
    L("Pilih pertanyaan. Jawabannya bersifat edukasi, bukan nasihat keuangan berlisensi.",
      "Pick a question. Answers are educational, not licensed financial advice."),
    `<div class="stack"></div>`,
    `<div class="d-nav">${icon("left")}<b>Catatin Assistant<small class="p-online">Online</small></b><span></span></div><div class="chat"></div>` +
    `<div class="p-input"><span>${L("Pilih pertanyaan", "Pick a question")}</span><i>${icon("send")}</i></div>`
  );
  const chat = $(".chat", s);
  const bubble = (kind, text, pct) => {
    const d = h(`<div class="bubble ${kind}"><span></span>${pct ? `<div class="meter warn"><i style="width:${pct}%"></i></div>` : ""}</div>`);
    $("span", d).textContent = text;
    chat.append(d);
    while (chat.children.length > 4) chat.firstChild.remove();
  };
  bubble("bot", L("Halo! Ada yang bisa kubantu hari ini?", "Hello! How can I help you today?"));
  pairs.forEach(([q, a, pct]) => {
    const chip = h(`<button class="chip" type="button">${L(...q)}</button>`);
    chip.onclick = () => {
      chip.classList.add("is-used");
      bubble("user", L(...q));
      setTimeout(() => bubble("bot", L(...a), pct), 600);
    };
    $(".stack", s).append(chip);
  });
  return s;
}

function sPrivacy() {
  const apps = [["BCA", true], ["GoPay", true], ["OVO", false], ["DANA", false]];
  const s = slide(
    L("Privasi terjaga", "Privacy first"),
    L("Kamu yang pegang kendali.", "You stay in control."),
    L("Pilih sendiri aplikasi yang boleh dibaca.", "You choose which apps can be read."),
    `<ul class="ticks">
      <li>${L("Teks mentah notifikasi langsung dibuang", "Raw notification text is discarded immediately")}</li>
      <li>${L("Datamu tidak dijual dan akun bisa dihapus kapan saja", "Your data is never sold and you can delete your account anytime")}</li>
      <li>${L("Catatin tidak memegang uangmu dan tidak menyimpan kata sandi bank atau e-wallet", "Catatin never holds your money or stores bank or e-wallet passwords")}</li>
    </ul><p class="hint">${L("Ketuk saklar di layar ponsel untuk mencoba.", "Tap a switch on the phone to try it.")}</p>`,
    `${navBar(L("Izin dan sumber data", "Permissions and data sources"))}` +
    `<div class="d-hello"><b class="p-title">${L("Pelacakan otomatis", "Automatic tracking")}</b><small>${L("Pilih aplikasi yang boleh dibaca Catatin.", "Choose which apps Catatin can read.")}</small></div>` +
    `<div class="p-card p-row"><span class="d-tile bl">${icon("shield")}</span><div class="row-info"><b>${L("Akses notifikasi", "Notification access")}</b><small>${L("Khusus perangkat Android", "Android devices only")}</small></div><span class="sw on"></span></div>` +
    `<div class="d-sec"><b>${L("Aplikasi yang diizinkan", "Allowed apps")}</b></div><div class="apps"></div>` +
    `<div class="note"><b>${L("Diproses di HP", "Processed on your phone")}</b>${L("Teks mentah notifikasi dibuang setelah dicatat. Pengaturan ini bisa diubah kapan saja.", "Raw notification text is discarded once recorded. You can change these settings anytime.")}</div>`
  );
  apps.forEach(([name], i) => {
    const r = h(`<button class="p-app" type="button"><span>${name}</span><span class="sw"></span></button>`);
    const paint = () => $(".sw", r).classList.toggle("on", apps[i][1]);
    r.onclick = () => { apps[i][1] = !apps[i][1]; paint(); };
    paint();
    $(".apps", s).append(r);
  });
  return s;
}

let cur = 0, slides = [];
const labels = [["Otomatis", "Auto"], ["Foto struk", "Receipt"], ["Anggaran", "Budget"], ["Dompet", "Wallets"], ["Chatbot", "Chatbot"], ["Privasi", "Privacy"]];
const N = labels.length;

function go(i) {
  cur = (i + N) % N;
  $("#tk").style.transform = `translateX(-${cur * 100}%)`;
  slides.forEach((s, k) => { s.inert = k !== cur; s.setAttribute("aria-hidden", String(k !== cur)); });
  $$("#pills .pill").forEach((p, k) => { p.classList.toggle("is-on", k === cur); p.setAttribute("aria-selected", String(k === cur)); });
}

function buildDemo() {
  slides = [sAuto(), sScan(), sBudget(), sWallet(), sChat(), sPrivacy()];
  $("#tk").replaceChildren(...slides);
  $("#pills").replaceChildren(...labels.map((l, k) => {
    const b = h(`<button class="pill" type="button" role="tab">${L(...l)}</button>`);
    b.onclick = () => go(k);
    return b;
  }));
  go(cur);
}

function initCarousel() {
  $("#prev").onclick = () => go(cur - 1);
  $("#next").onclick = () => go(cur + 1);
  let x = 0, y = 0;
  const cr = $("#cr");
  cr.addEventListener("touchstart", (e) => { x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true });
  cr.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(cur + (dx < 0 ? 1 : -1));
  }, { passive: true });
}

initStores();
applyStatic();
initHeader();
initNavSpy();
initReveal();
buildTable();
buildDemo();
initCarousel();
