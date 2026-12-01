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

const row = (name, sub, v, cls = "") =>
  `<div class="row ${cls}"><span class="avatar">${name[0]}</span><div class="row-info"><b>${name}</b><small>${sub}</small></div>` +
  `<span class="amount ${v < 0 ? "out" : "in"}">${v < 0 ? "-" : "+"}${digits(Math.abs(v))}</span></div>`;

const slide = (tag, title, text, ctl, screen) => h(
  `<div class="slide"><div class="slide-grid"><div class="slide-copy"><p class="eyebrow">${tag}</p><h3>${title}</h3><p class="lede">${text}</p>${ctl}</div>` +
  `<div class="slide-phone"><div class="phone"><div class="screen"><span class="status">09.41</span>${screen}</div></div></div></div></div>`
);

function sAuto() {
  const items = [
    { w: "GoPay", t: ["Pembayaran ke Gojek berhasil", "Payment to Gojek successful"], n: "Gojek", v: 30000, c: ["Go-Ride", "Go-Ride"] },
    { w: "BCA", t: ["Debit di Indomaret", "Debit at Indomaret"], n: "Indomaret", v: 48500, c: ["Belanja", "Shopping"] },
    { w: "OVO", t: ["Pembayaran ke Kopi Kenangan", "Payment to Kopi Kenangan"], n: "Kopi Kenangan", v: 24000, c: ["Makanan", "Food"] }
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
    `<div class="screen-title">Catatin</div><div class="balance"><small>${L("Total saldo", "Total balance")}</small><strong>Rp4.280.000</strong></div>` +
    `<div class="label">${L("Tercatat hari ini", "Recorded today")}</div><div class="list"></div>`
  );
  const stack = $(".stack", s), list = $(".list", s), bal = $(".balance strong", s);
  let money;
  const reset = () => {
    money = 4280000;
    bal.textContent = rupiah(money);
    list.innerHTML = `<p class="empty">${L("Belum ada. Ketuk Catat pada notifikasi.", "Nothing yet. Tap Record on a notification.")}</p>`;
    stack.innerHTML = "";
    items.forEach((it) => {
      const b = h(`<button class="notif" type="button"><span><b>${it.w}</b><small>${L(...it.t)} ${rupiah(it.v)}</small></span><span class="notif-cta">${L("Catat", "Record")}</span></button>`);
      b.onclick = () => {
        b.classList.add("is-done");
        $(".empty", list)?.remove();
        money -= it.v;
        bal.textContent = rupiah(money);
        list.insertAdjacentHTML("afterbegin", row(it.n, `<span class="tag">${L(...it.c)}</span> ${it.w}`, -it.v, "fresh"));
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
    `<div class="screen-title">${L("Hasil baca struk", "Scan result")}</div>
    <div class="scan" data-state="idle">
      <div class="viewfinder s-idle">${icon("camera")}${L("Arahkan kamera ke struk belanja", "Point the camera at your receipt")}</div>
      <div class="viewfinder s-scan"><span class="scanline"></span>${L("Membaca struk…", "Reading receipt…")}</div>
      <div class="s-result">
        <div class="receipt">
          <div><span>${L("Roti tawar × 1", "Bread × 1")}</span><span>18.500</span></div>
          <div><span>${L("Susu UHT × 2", "UHT milk × 2")}</span><span>28.000</span></div>
          <div><span>${L("Telur × 1", "Eggs × 1")}</span><span>31.000</span></div>
          <div class="muted"><span>Subtotal</span><span>77.500</span></div>
          <div class="muted"><span>${L("PPN 11%", "VAT 11%")}</span><span>8.525</span></div>
          <div class="total"><span>Total</span><span>86.025</span></div>
        </div>
        <div><span class="tag">${L("Belanja", "Shopping")}</span> <span class="tag">${L("Dompet: Tunai", "Wallet: Cash")}</span></div>
        <div class="note"><b>${L("Cek dan koreksi", "Review and correct")}</b>${L("Pastikan item dan total sudah sesuai sebelum disimpan.", "Make sure the items and total are correct before saving.")}</div>
        <button class="btn btn-sm" type="button" data-save>${L("Simpan transaksi", "Save transaction")}</button>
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
  const names = { food: ["Makanan", "Food"], trans: ["Transportasi", "Transport"], fun: ["Hiburan", "Entertainment"] };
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
    `<div class="screen-title">${L("Anggaran dan tabungan", "Budget and savings")}</div><div class="budget"></div>`
  );
  const root = $(".budget", s);
  const render = () => {
    let warning = "", html = "";
    Object.entries(b).forEach(([k, [used, limit]]) => {
      const p = (used / limit) * 100;
      const state = p >= 100 ? "over" : p >= 80 ? "warn" : "";
      if (state && !warning) {
        warning = `<b>${p >= 100 ? L("Batas terlewati", "Limit exceeded") : L("Hampir habis", "Almost used up")}</b>` +
          L(`${names[k][0]} sudah ${Math.round(p)}% dari batas.`, `${names[k][1]} is at ${Math.round(p)}% of its limit.`);
      }
      html += `<div class="meta">${L(...names[k])}<span>${digits(used)} / ${digits(limit)}</span></div><div class="meter ${state}"><i style="width:${Math.min(p, 100)}%"></i></div>`;
    });
    const months = Math.ceil((goal - saved) / step);
    const forecast = months > 0
      ? L(`Sekitar ${months} bulan lagi jika menabung Rp500.000 per bulan.`, `About ${months} more months if you save Rp500.000 per month.`)
      : L("Target tabungan tercapai!", "Savings goal reached!");
    html += `<div class="label spaced">${L("Target tabungan", "Savings goal")}</div>` +
      `<div class="meta">${L("Laptop baru", "New laptop")}<span>${digits(saved)} / ${digits(goal)}</span></div>` +
      `<div class="meter teal"><i style="width:${(saved / goal) * 100}%"></i></div>`;
    html += warning ? `<div class="note warn">${warning}</div>` : `<div class="note"><b>${L("Perkiraan tercapai", "Estimated completion")}</b>${forecast}</div>`;
    root.innerHTML = html;
  };
  $$("[data-k]", s).forEach((btn) => btn.onclick = () => { b[btn.dataset.k][0] += Number(btn.dataset.v); render(); });
  $("[data-save]", s).onclick = () => { saved = Math.min(saved + step, goal); render(); };
  $(".link-btn", s).onclick = () => { b = mk(); saved = start; render(); };
  render();
  return s;
}

function sWallet() {
  const W = [
    { n: "BCA", b: 3120000, tx: [["Indomaret", -48500, ["Belanja", "Shopping"]], ["Uang saku", 500000, ["Pemasukan", "Income"]]] },
    { n: "GoPay", b: 420000, tx: [["Gojek", -30000, ["Go-Ride", "Go-Ride"]], ["Top up", 200000, ["Isi saldo", "Top up"]]] },
    { n: "OVO", b: 740000, tx: [["Kopi Kenangan", -24000, ["Makanan", "Food"]], ["Cashback", 15000, ["Pemasukan", "Income"]]] }
  ];
  const s = slide(
    L("Saldo per dompet", "Wallet balances"),
    L("Setiap dompet terpisah dan jelas.", "Every wallet, separate and clear."),
    L("BCA, GoPay, OVO, dan dompet lain punya saldo dan riwayat sendiri. Pilih dompet untuk melihatnya.",
      "BCA, GoPay, OVO, and other wallets each have their own balance and history. Pick a wallet to see it."),
    `<div class="actions"></div>`,
    `<div class="screen-title">${L("Saldo dompet", "Wallet balance")}</div><div class="balance"><small></small><strong></strong></div><div class="label">${L("Riwayat", "History")}</div><div class="list"></div>`
  );
  const opts = $(".actions", s);
  let sel = -1;
  const render = () => {
    const all = sel < 0;
    const wallets = all ? W : [W[sel]];
    $(".balance small", s).textContent = all ? L("Semua dompet", "All wallets") : W[sel].n;
    $(".balance strong", s).textContent = rupiah(wallets.reduce((a, w) => a + w.b, 0));
    $(".list", s).innerHTML = wallets.flatMap((w) => w.tx.map(([n, v, c]) => row(n, `<span class="tag">${L(...c)}</span> ${w.n}`, v))).slice(0, 4).join("");
    [...opts.children].forEach((b, i) => b.classList.toggle("btn-outline", i - 1 !== sel));
  };
  [L("Semua", "All"), ...W.map((w) => w.n)].forEach((label, i) => {
    const b = h(`<button class="btn btn-sm btn-outline" type="button">${label}</button>`);
    b.onclick = () => { sel = i - 1; render(); };
    opts.append(b);
  });
  render();
  return s;
}

function sChat() {
  const pairs = [
    [["Bulan ini aku boros di mana?", "Where am I overspending this month?"],
     ["Pengeluaran terbesarmu di Makanan, Rp620.000 dari batas Rp900.000. Mau kuberi ide untuk menekannya?", "Your biggest spending is Food, Rp620.000 of your Rp900.000 limit. Want ideas to bring it down?"]],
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
    `<div class="screen-title">Chatbot <span class="tag">Premium</span></div><div class="chat"></div><div class="fake-input">${L("Pilih pertanyaan", "Pick a question")}</div>`
  );
  const chat = $(".chat", s);
  const bubble = (kind, text) => {
    const d = h(`<div class="bubble ${kind}"></div>`);
    d.textContent = text;
    chat.append(d);
    while (chat.children.length > 4) chat.firstChild.remove();
  };
  pairs.forEach(([q, a]) => {
    const chip = h(`<button class="chip" type="button">${L(...q)}</button>`);
    chip.onclick = () => {
      chip.classList.add("is-used");
      bubble("user", L(...q));
      setTimeout(() => bubble("bot", L(...a)), 600);
    };
    $(".stack", s).append(chip);
  });
  return s;
}

function sPrivacy() {
  const apps = [["BCA mobile", true], ["GoPay", true], ["OVO", true], ["DANA", false]];
  const s = slide(
    L("Privasi terjaga", "Privacy first"),
    L("Kamu yang pegang kendali.", "You stay in control."),
    L("Pilih sendiri aplikasi yang boleh dibaca.", "You choose which apps can be read."),
    `<ul class="ticks">
      <li>${L("Teks mentah notifikasi langsung dibuang", "Raw notification text is discarded immediately")}</li>
      <li>${L("Datamu tidak dijual dan akun bisa dihapus kapan saja", "Your data is never sold and you can delete your account anytime")}</li>
      <li>${L("Catatin tidak memegang uangmu dan tidak menyimpan kata sandi bank atau e-wallet", "Catatin never holds your money or stores bank or e-wallet passwords")}</li>
    </ul><p class="hint">${L("Ketuk saklar di layar ponsel untuk mencoba.", "Tap a switch on the phone to try it.")}</p>`,
    `<div class="screen-title">${L("Aplikasi yang dibaca", "Apps being read")}</div><div class="apps"></div>` +
    `<div class="note"><b>${L("Diproses di HP", "Processed on your phone")}</b>${L("Teks mentah notifikasi dibuang setelah dicatat.", "Raw notification text is discarded once recorded.")}</div>`
  );
  apps.forEach(([name, on], i) => {
    const r = h(`<button class="row app" type="button"><span class="avatar">${name[0]}</span><div class="row-info"><b>${name}</b><small></small></div><span class="sw"></span></button>`);
    const paint = () => {
      $(".sw", r).classList.toggle("on", apps[i][1]);
      $("small", r).textContent = apps[i][1] ? L("Dibaca", "Being read") : L("Tidak dibaca", "Not read");
    };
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
