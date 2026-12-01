// Modal đặt vé dùng chung và âm thanh nền từ ElevenLabs
(function () {
  const css = `
  .thb-back{position:fixed;inset:0;background:rgba(0,0,0,.75);backdrop-filter:blur(8px);display:none;z-index:999;align-items:center;justify-content:center;padding:16px}
  .thb-back.open{display:flex;animation:thbf .3s}
  .thb{background:#0b0b0b;color:#f2f2f2;border:1px solid #333;width:100%;max-width:520px;max-height:90vh;overflow:auto;font-family:"Be Vietnam Pro",sans-serif;animation:thbs .45s cubic-bezier(.2,.9,.2,1)}
  .thb header{padding:24px;border-bottom:1px solid #222}
  .thb h3{margin:0;font-size:28px;letter-spacing:.02em;text-transform:uppercase}
  .thb small{color:#8a8a8a;letter-spacing:.12em;font-size:11px}
  .thb .tier{display:flex;justify-content:space-between;align-items:center;padding:16px 24px;border-bottom:1px solid #1a1a1a}
  .thb .tier b{display:block;font-size:14px}.thb .tier span{color:#999;font-size:13px}
  .thb .q{display:flex;align-items:center;gap:10px}
  .thb .q button{width:32px;height:32px;border:1px solid #444;background:none;color:#fff;cursor:pointer;font-size:16px}
  .thb .q button:hover{background:#fff;color:#000}
  .thb footer{padding:24px;display:flex;justify-content:space-between;align-items:center;gap:12px}
  .thb .total{font-size:24px;font-weight:700}
  .thb .go{background:#fff;color:#000;border:0;padding:14px 26px;font-weight:800;letter-spacing:.15em;cursor:pointer}
  .thb .go:disabled{opacity:.3;cursor:not-allowed}
  .thb .x{float:right;background:none;border:0;color:#888;font-size:22px;cursor:pointer}
  .thb input{width:100%;box-sizing:border-box;background:#111;border:1px solid #333;color:#fff;padding:12px;margin-top:8px}

  .th-bg{position:absolute!important;inset:0;width:100%;height:100%;object-fit:cover;filter:grayscale(1) contrast(1.15);z-index:0;pointer-events:none;transition:transform 1.2s cubic-bezier(.2,.9,.2,1),opacity .5s}
  @keyframes thbf{from{opacity:0}} @keyframes thbs{from{transform:translateY(40px);opacity:0}}`;
  document.head.insertAdjacentHTML("beforeend", `<style>${css}</style>`);
  const back = document.createElement("div");
  back.className = "thb-back";
  document.body.appendChild(back);
  back.addEventListener("click", (e) => e.target === back && close());
  function close() { back.classList.remove("open"); }

  window.openBooking = function (id) {
    const ev = TH.events.find((e) => e.id === id);
    if (!ev) return;
    if (ev.status === "sold-out" || ev.status === "coming-soon") {
      back.innerHTML = `<div class="thb"><header><button class="x">×</button><small>${TH.statusLabel[ev.status]}</small><h3>${ev.title}</h3></header>
      <div style="padding:24px"><p>${ev.status === "sold-out" ? "Vé đã bán hết. Để lại email để nhận thông báo khi có vé trả lại." : "Sắp mở bán. Đăng ký nhận presale code:"}</p>
      <input type="email" placeholder="email@domain.com"></div><footer><span></span><button class="go">ĐĂNG KÝ</button></footer></div>`;
    } else {
      const qty = ev.tiers.map(() => 0);
      back.innerHTML = `<div class="thb"><header><button class="x">×</button><small>${TH.fmtDate(ev.date)} · ${ev.city.toUpperCase()} · ${ev.venue}</small><h3>${ev.title}</h3></header>
      ${ev.tiers.map((t, i) => `<div class="tier"><div><b>${t.n}</b><span>€${t.p}</span></div><div class="q"><button data-i="${i}" data-d="-1">−</button><span id="q${i}">0</span><button data-i="${i}" data-d="1">+</button></div></div>`).join("")}
      <footer><div><small>TỔNG</small><div class="total" id="tt">€0</div></div><button class="go" disabled>THANH TOÁN</button></footer></div>`;
      back.querySelectorAll(".q button").forEach((b) => b.onclick = () => {
        const i = +b.dataset.i; qty[i] = Math.max(0, Math.min(10, qty[i] + +b.dataset.d));
        back.querySelector("#q" + i).textContent = qty[i];
        const total = qty.reduce((s, q, k) => s + q * ev.tiers[k].p, 0);
        back.querySelector("#tt").textContent = "€" + total;
        back.querySelector(".go").disabled = !total;
      });
    }
    back.querySelector(".x").onclick = close;
    back.querySelector(".go").onclick = () => {
      back.querySelector(".thb").innerHTML = `<div style="padding:48px 24px;text-align:center"><small>DEMO</small><h3 style="margin:12px 0">Cảm ơn bạn!</h3><p style="color:#999">Bản production sẽ chuyển sang Stripe checkout và gửi vé QR qua email.</p><button class="go" style="margin-top:16px">ĐÓNG</button></div>`;
      back.querySelector(".go").onclick = close;
    };
    back.classList.add("open");
  };

  // Ambient audio starts automatically when the browser permits playback.
  window.setupSound = function (src) {
    const a = new Audio(src); a.loop = true; a.volume = 0.2;
    a.id = 'th-ambient';
    a.hidden = true;
    a.autoplay = true;
    const start = () => {
      if (!document.hidden && a.paused) a.play().catch(() => {});
    };
    const removeRetries = () => {
      removeEventListener('click', start);
      removeEventListener('keydown', start);
    };
    // Retry within a user gesture if autoplay policy blocks the first attempt.
    addEventListener('click', start, { passive: true });
    addEventListener('keydown', start);
    a.addEventListener('playing', removeRetries, { once: true });
    a.addEventListener('error', () => { removeRetries(); a.remove(); });
    a.addEventListener('canplay', start, { once: true });
    document.addEventListener('visibilitychange', () => document.hidden ? a.pause() : start());
    addEventListener('pagehide', () => a.pause());
    addEventListener('pageshow', start);
    document.body.append(a);
    a.load();
  };

  // Reveal khi scroll: thêm class .rv cho phần tử
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((entries, observer) => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('in'); observer.unobserve(entry.target); }
  }), { threshold: 0, rootMargin: '0px 0px -32px 0px' }) : null;
  window.observeReveal = () => document.querySelectorAll('.rv:not(.in)').forEach(el => io ? io.observe(el) : el.classList.add('in'));

  // Chế độ chụp mockup: ?mockup=900 (chiều cao hero) — hiện hết nội dung, ghi chiều cao trang vào title
  const m = new URLSearchParams(location.search).get("mockup");
  if (m) {
    document.head.insertAdjacentHTML("beforeend", `<style>.rv{opacity:1!important;transform:none!important;filter:none!important}.mask{background-position:0 0!important;color:transparent!important}
    .loader{display:none!important}.hero,.split,.poster{height:${m}px!important;min-height:${m}px!important}.split>div{min-height:0!important}.spot{display:none}</style>`);
    addEventListener("load", () => setTimeout(() => (document.title = "H=" + document.documentElement.scrollHeight), 300));
  }
})();
