const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const toast = (m) => { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 1700); };

/* Photo appears only when assets/images/profile.jpg exists */
const me = $("#me"); me.onload = () => { me.hidden = false; $("#avatar span").hidden = true; }; me.src = "assets/images/profile.jpg";

/* Clock */
const tick = () => { $("#clock").textContent = new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" }); }; tick(); setInterval(tick, 20000);

/* Reveal, counters, active link */
$$(".rv").forEach((el, i) => el.style.setProperty("--d", (i % 4) * 0.08 + "s"));
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); if (e.target.classList.contains("stats")) counters(); } }), { threshold: .12 });
$$(".rv").forEach((el) => io.observe(el));
function counters() { $$("[data-n]").forEach((d) => { const n = +d.dataset.n; if (reduce) { d.textContent = n; return; } let v = 0; const id = setInterval(() => { v++; d.textContent = v; if (v >= n) clearInterval(id); }, 500 / n); }); }
const spy = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) $$("#menu a").forEach((a) => a.setAttribute("aria-current", a.getAttribute("href") === "#" + e.target.id)); }), { rootMargin: "-40% 0px -55% 0px" });
$$("main section[id]").forEach((s) => spy.observe(s));

/* Custom backgrounds: aurora (CSS), network and dots (canvas) */
const cv = $("#cv"), cx = cv.getContext("2d"); let W, H, DPR, pts = [], raf = 0; const mouse = { x: -999, y: -999 };
function size() { DPR = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; cx.setTransform(DPR, 0, 0, DPR, 0, 0);
  const n = Math.min(90, Math.round(W * H / 15000)); pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .45, vy: (Math.random() - .5) * .45 })); if (root.dataset.bg !== "aurora") draw(); }
function draw() {
  cx.clearRect(0, 0, W, H); const mode = root.dataset.bg;
  if (mode === "net") {
    for (const p of pts) { if (!reduce) { p.x += p.vx; p.y += p.vy; } if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1; }
    for (let i = 0; i < pts.length; i++) { const a = pts[i];
      for (let j = i + 1; j < pts.length; j++) { const b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y); if (d < 140) { cx.strokeStyle = `rgba(79,70,229,${(1 - d / 140) * .4})`; cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.stroke(); } }
      const dm = Math.hypot(a.x - mouse.x, a.y - mouse.y); if (dm < 190) { cx.strokeStyle = `rgba(14,165,233,${(1 - dm / 190) * .6})`; cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(mouse.x, mouse.y); cx.stroke(); }
      cx.fillStyle = "rgba(79,70,229,.65)"; cx.beginPath(); cx.arc(a.x, a.y, 2.3, 0, 6.3); cx.fill(); }
  } else if (mode === "dots") {
    for (let x = 16; x < W; x += 30) for (let y = 16; y < H; y += 30) { const t = Math.max(0, 1 - Math.hypot(x - mouse.x, y - mouse.y) / 160);
      cx.fillStyle = t > 0 ? `rgba(79,70,229,${.22 + t * .7})` : "rgba(71,85,105,.22)"; cx.beginPath(); cx.arc(x, y, 1.3 + t * 3.4, 0, 6.3); cx.fill(); }
  }
  if (mode !== "aurora" && !reduce && !document.hidden) raf = requestAnimationFrame(draw);
}
function setBg(m) { cancelAnimationFrame(raf); root.dataset.bg = m; $$(".bgpick button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.bg === m)); try { localStorage.setItem("br-bg", m); } catch {} if (m !== "aurora") draw(); }
addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; if (reduce && root.dataset.bg !== "aurora") draw(); }, { passive: true });
addEventListener("resize", size); document.addEventListener("visibilitychange", () => { if (!document.hidden && root.dataset.bg !== "aurora") { cancelAnimationFrame(raf); draw(); } });
$$(".bgpick button").forEach((b) => b.addEventListener("click", () => setBg(b.dataset.bg)));
size(); let sb = null; try { sb = localStorage.getItem("br-bg"); } catch {} setBg(["aurora", "net", "dots"].includes(sb) ? sb : "aurora");

/* Projects with live embedded demos */
const projects = [
  { n: "SolarFarm Pro", k: "Rural energy management system", u: "https://rbavani-hub.github.io/smart_farm_system_/",
    d: "A solar-powered farm dashboard. A farmer logs in with farm name, land size, soil type and crop, then watches sunlight, panel voltage and battery level, and runs a solar water pump that needs at least 20% battery.",
    f: ["Farmer login and farm profile", "Soil and crop names in Tamil and English", "Live power and battery readings", "Pump control and readings log"] },
  { n: "AquaFarm", k: "Smart irrigation", u: "https://rbavani-hub.github.io/smart_irrigation/",
    d: "A smart irrigation web app for farms. Open it in the frame to explore how it works.",
    f: ["Smart irrigation web app", "Live on GitHub Pages"] }
];
$("#plist").innerHTML = projects.map((p) => `<article class="proj glass rv"><div class="pt"><p class="kind">${p.k}</p><h3>${p.n}</h3><p>${p.d}</p><ul class="ticks">${p.f.map((x) => `<li>${x}</li>`).join("")}</ul>
  <div class="cta"><a class="btn solid sm" href="${p.u}" target="_blank" rel="noopener">Open live site</a><button class="btn sm" type="button" data-view>Phone view</button></div></div>
  <div class="browser"><div class="bbar"><i></i><i></i><i></i><span>${p.u.replace("https://", "")}</span></div><div class="view"><iframe src="${p.u}" title="${p.n} live demo" loading="lazy" sandbox="allow-scripts allow-same-origin allow-forms allow-popups"></iframe></div></div></article>`).join("");
$$(".proj").forEach((el) => io.observe(el));
function fit(card) { const v = $(".view", card), f = $("iframe", card), ph = card.classList.contains("phone"), W = ph ? 390 : 1280, sc = Math.min(1, v.clientWidth / W);
  f.style.width = W + "px"; f.style.height = v.clientHeight / sc + "px"; f.style.transform = `scale(${sc})`; f.style.left = ph ? Math.max(0, (v.clientWidth - W * sc) / 2) + "px" : "0"; }
const fitAll = () => $$(".proj").forEach(fit); fitAll(); addEventListener("resize", fitAll); addEventListener("load", fitAll);
$("#plist").addEventListener("click", (e) => { const b = e.target.closest("[data-view]"); if (!b) return; const c = b.closest(".proj"), on = c.classList.toggle("phone"); b.textContent = on ? "Desktop view" : "Phone view"; fit(c); });

/* Certificates */
const certs = [
  ["Technical English for Engineers", "NPTEL, IIT Madras", "Aug-Oct 2024, score 69%", "NPTEL", "nptel-technical-english", "pdf"],
  ["The Joy of Computing using Python", "NPTEL, IIT Madras", "Jan-Apr 2025, score 63%", "NPTEL", "nptel-python", "pdf"],
  ["MongoDB Basics for Students", "MongoDB", "8 Jul 2025", "Courses", "mongodb-basics", "pdf"],
  ["Introduction to Internet of Things", "NPTEL, IIT Kharagpur", "Jul-Oct 2025, score 79%", "NPTEL", "nptel-iot", "pdf"],
  ["TNWISE 2026 Hackathon", "TANCAM, Smart Agriculture and Rural Innovation", "12 Mar 2026, KCT Coimbatore", "Hackathon", "tn-wise-hackathon", "pdf"],
  ["PHP and MySQL Training", "Spoken Tutorial, IIT Bombay", "31 Mar 2026, score 73.61%", "Courses", "php-and-mysql", "pdf"],
  ["Value Added Course on Oracle APEX", "India Oracle APEX User Group, NEC", "Mar-Apr 2026, 6 weeks", "Courses", "oracle-apex", "pdf"],
  ["Software Testing", "NPTEL, IIIT Bangalore", "Jul-Oct 2026, score 68%", "NPTEL", "nptel-software-testing", "pdf"]
];
const wall = $("#wall"), lb = $("#lb"); let list = [], ci = 0;
wall.innerHTML = certs.map((c, i) => `<button type="button" class="cc glass rv" data-i="${i}" data-cat="${c[3]}"><img src="assets/previews/${c[4]}.jpg" alt="Certificate: ${c[0]}" loading="lazy"><b>${c[0]}</b><span>${c[1]}</span></button>`).join("");
$$(".cc", wall).forEach((el, i) => { el.style.setProperty("--d", (i % 4) * 0.08 + "s"); io.observe(el); });
$("#filters").innerHTML = ["All", "NPTEL", "Hackathon", "Courses"].map((k, i) => `<button type="button" data-k="${k}" aria-pressed="${i === 0}">${k}</button>`).join("");
$("#filters").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; $$("#filters button").forEach((x) => x.setAttribute("aria-pressed", x === b)); $$(".cc", wall).forEach((c) => c.classList.toggle("hide", b.dataset.k !== "All" && c.dataset.cat !== b.dataset.k)); });
function show() { const c = certs[list[ci]]; $("#lbT").textContent = c[0]; $("#lbM").textContent = c[1] + " | " + c[2]; $("#lbImg").src = `assets/previews/${c[4]}.jpg`; $("#lbImg").alt = "Certificate: " + c[0]; $("#lbO").href = `assets/certificates/${c[4]}.${c[5]}`; }
const step = (d) => { ci = (ci + d + list.length) % list.length; show(); };
wall.addEventListener("click", (e) => { const c = e.target.closest(".cc"); if (!c) return; list = $$(".cc:not(.hide)", wall).map((x) => +x.dataset.i); ci = list.indexOf(+c.dataset.i); show(); lb.showModal(); });
$("#lbX").addEventListener("click", () => lb.close()); $("#lbP").addEventListener("click", () => step(-1)); $("#lbN").addEventListener("click", () => step(1));
lb.addEventListener("click", (e) => { if (e.target === lb) lb.close(); }); lb.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); });

/* Contact */
$("#copyMail").addEventListener("click", async () => { try { await navigator.clipboard.writeText("bavani2629@gmail.com"); toast("Email copied"); } catch { toast("Copy failed. Select the email manually."); } });
$("#yr").textContent = new Date().getFullYear();
