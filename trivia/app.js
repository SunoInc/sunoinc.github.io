{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a), TAU = Math.PI * 2, smooth = t => (t = clamp(t), t * t * (3 - 2 * t));
const en = document.documentElement.lang === "en", calm = matchMedia("(prefers-reduced-motion: reduce)");
const wait = ms => new Promise(r => setTimeout(r, calm.matches ? Math.min(ms, 60) : ms));
const rooms = $$(".room"), door = $("#door"), said = $("#said");
let vw = innerWidth, vh = innerHeight, here = "door", busy = false;
const say = (ja, e) => { said.textContent = en ? e : ja; };

/* ---------- wooden tags, made from the rooms on the page ---------- */
const tags = $("#tags"), series = rooms.filter(r => r.dataset.tag), blanks = Math.max(1, 5 - series.length - 1);
const tag = (href, text, name, kind) => {
  const a = document.createElement("a"), s = document.createElement("span"); a.href = href; a.setAttribute("aria-label", name); a.className = kind; text.split("|").forEach((t, i) => s.append(...(i ? [document.createElement("br"), t] : [t]))); if (text.length < 3 && kind) s.className = "q"; a.append(s); tags.append(a); return a;
};
series.forEach(r => tag("#" + r.id, r.dataset.tag, r.dataset.tag.replace("|", en ? " " : ""), ""));
// Every "?" leads to the same room; the one that was pressed turns red
const soon = Array.from({ length: blanks + 1 }, () => tag("#next", "？", en ? "The next room" : "つぎの部屋", "soon")); let mark = soon[0];
soon.forEach(a => a.addEventListener("click", e => {
  if (here !== "next") { mark = a; return; }
  e.preventDefault(); if (busy) return;
  if (a === mark) { a.classList.remove("no"); void a.offsetWidth; a.classList.add("no"); return; }
  mark = a; go("next", true);
}));

/* ---------- moving between rooms ---------- */
const show = id => {
  here = id; if (id !== "next") mark = soon[0]; rooms.forEach(r => r.classList.toggle("on", r.id === id));
  $$("a", tags).forEach(a => { const on = a.hash === "#" + id && (id !== "next" || a === mark); on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
  document.body.classList.toggle("at-view", $("#" + id).classList.contains("view")); header(); if (id === "door") reset(); if (id !== "himeji") petals = herons = []; clouds = id === "skycity" && !calm.matches ? gather() : []; if (id === "next") holes = []; fit(); start();
};
const header = () => { document.body.style.setProperty("--ink", here === "himeji" ? "#0D2A40" : here === "skycity" ? "#2B1636" : here === "door" && door.classList.contains("dark") ? "#FFF6E0" : "#24110A"); };
const wipe = $(".wipe");
async function go(id, again) {
  if (busy || (id === here && !again)) return; busy = true;
  wipe.classList.add("run"); void wipe.offsetWidth; wipe.classList.add("shut"); await wait(520);
  show(id); await wait(120); wipe.classList.remove("shut"); await wait(460); wipe.classList.remove("run"); busy = false;
  const want = room(); if (want !== here) go(want);
}
const room = () => rooms.find(r => "#" + r.id === location.hash)?.id || "door";
addEventListener("hashchange", () => { scrollTo(0, 0); go(room()); });

/* ---------- the lock: flower, bird, wind, moon ---------- */
const signs = ["flower", "bird", "wind", "moon"], names = en ? ["Flower", "Bird", "Wind", "Moon"] : ["花", "鳥", "風", "月"], answer = [0, 1, 3];
const lock = $("#lock"), dials = answer.map((_, i) => {
  const b = document.createElement("button"); b.type = "button"; b.innerHTML = `<span class="face"><svg aria-hidden="true"><use/></svg></span><em aria-hidden="true">${"●".repeat(i + 1)}</em>`;
  b.addEventListener("click", () => turn(i, dial[i] + 1)); lock.append(b); return b;
});
let dial = [2, 2, 2], solved = false;
function turn(i, v, quiet) {
  if (solved && !quiet) return; dial[i] = v % 4; const b = dials[i]; $("use", b).setAttribute("href", "#s-" + signs[dial[i]]);
  b.setAttribute("aria-label", `${i + 1}: ${names[dial[i]]}`); b.classList.remove("turn"); void b.offsetWidth; b.classList.add("turn");
  if (!quiet && dial.every((d, j) => d === answer[j])) unlock();
}
async function unlock() {
  solved = true; busy = true; light(true); say("カチッ。", "Click."); await wait(380); lock.classList.add("off"); await wait(520);
  say("風が、はいってきました。", "Ah. There is the wind."); door.classList.add("open"); gust(); start(); await wait(1500);
  $("#himeji").classList.add("under"); door.classList.add("through"); await wait(1550);
  $("#himeji").classList.remove("under"); history.pushState(null, "", "#himeji"); show("himeji"); busy = false;
}
function reset() {
  solved = false; door.classList.remove("open", "through"); lock.classList.remove("off"); [0, 1, 2].forEach(i => turn(i, 2, true));
  light(true); scroll.setAttribute("aria-pressed", "false"); sips = 0; pour(); said.textContent = "";
}

/* ---------- things in the room ---------- */
const scroll = $("#scroll"), lamp = $("#lamp"), cup = $("#tea"), close = $("#close"), sip = $("#sip");
let sips = 0;
scroll.addEventListener("click", () => { const up = scroll.getAttribute("aria-pressed") !== "true"; scroll.setAttribute("aria-pressed", up); if (up) { say("鳥が、いました。", "A bird, two dots."); } });
const light = on => { lamp.setAttribute("aria-pressed", on); door.classList.toggle("dark", !on); header(); };
lamp.addEventListener("click", () => { const on = lamp.getAttribute("aria-pressed") !== "true"; light(on); if (!on) { say("月が、出ました。", "A moon, three dots."); } });
const pour = () => { $$("img", sip).forEach((m, i) => m.classList.toggle("on", i === sips)); $("img", cup).src = `/trivia/cup-${sips}.webp`; };
cup.addEventListener("click", () => close.showModal());
sip.addEventListener("click", () => { if (sips === 3) return close.close(); sips++; pour(); if (sips === 3) { say("底に、花。", "A flower, one dot."); sip.setAttribute("aria-label", en ? "Empty. A flower and one dot are painted inside" : "飲みほした湯のみ。底に、花と点がひとつ"); } });
close.addEventListener("click", e => { if (e.target === close) close.close(); });

/* ---------- petals and herons in the air ---------- */
const air = $("#air"), sky = air.getContext("2d"); let petals = [], herons = [], clouds = [], ratio = 1, hand = { x: -999, y: -999, vx: 0, vy: 0, t: 0 };
const hues = ["#FFD3DE", "#FFBACB", "#FFE7EC"];
const petal = (x, y, vx, vy) => ({ x, y, vx, vy, a: rand(0, TAU), s: rand(6, 13), h: hues[Math.random() * 3 | 0], p: rand(0, 9), v: rand(-2, 2) });
function gust() { if (calm.matches) return; for (let i = 0; i < 110; i++) { const a = rand(0, TAU), v = rand(120, 760); petals.push({ ...petal(vw / 2 + rand(-60, 60), vh * .42 + rand(-90, 90), Math.cos(a) * v, Math.sin(a) * v * .7), s: rand(7, 18) }); } }
function flock() { const n = calm.matches ? 0 : 16; for (let i = 0; i < n; i++) herons.push({ x: vw * (vw < 760 ? .5 : .53) + rand(-90, 90), y: vh * rand(.42, .62), d: i % 2 ? 1 : -1, v: rand(70, 190), up: rand(60, 150), s: rand(.5, 1) * Math.min(42, vw * .06), p: rand(0, 6), w: -rand(0, .7) }); }
function drawAir(t, dt) {
  sky.setTransform(ratio, 0, 0, ratio, 0, 0); sky.clearRect(0, 0, vw, vh);
  if (here === "himeji" && !calm.matches && petals.length < (vw < 760 ? 26 : 48) && Math.random() < .3) petals.push(petal(rand(-.1, 1.1) * vw, -20, rand(-30, 10), rand(24, 60)));
  petals = petals.filter(p => p.y < vh + 30 && p.x > -90 && p.x < vw + 90);
  for (const p of petals) {
    const d = Math.hypot(p.x - hand.x, p.y - hand.y); if (d < 120) { p.vx += hand.vx * (1 - d / 120) * dt * 9; p.vy += hand.vy * (1 - d / 120) * dt * 9; }
    p.vx += (Math.sin(t * .9 + p.p) * 34 - 12 - p.vx) * dt * 1.3; p.vy += (46 + p.s - p.vy) * dt * 1.3; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.v * dt;
    sky.save(); sky.translate(p.x, p.y); sky.rotate(p.a); sky.scale(1, .45 + .55 * Math.abs(Math.sin(t * 1.7 + p.p))); sky.fillStyle = p.h; const z = p.s; sky.beginPath(); sky.moveTo(-z, 0); sky.bezierCurveTo(-z * .4, -z, z * .7, -z * .8, z, -z * .22); sky.lineTo(z * .76, 0); sky.lineTo(z, z * .22); sky.bezierCurveTo(z * .7, z * .8, -z * .4, z, -z, 0); sky.fill(); sky.restore();
  }
  drawClouds(t, dt); hand.vx *= .9; hand.vy *= .9; herons = herons.filter(b => b.y > -60 && b.x > -80 && b.x < vw + 80);
  for (const b of herons) {
    if ((b.w += dt) < 0) continue; const k = smooth(b.w / .8), f = Math.sin(b.w * 9 + b.p), z = b.s; b.x += b.d * b.v * dt * k; b.y -= (b.up + f * -22) * dt * k;
    sky.save(); sky.translate(b.x, b.y); sky.scale(b.d * k, k); sky.rotate(-.3); sky.fillStyle = "#FFFFFF"; sky.strokeStyle = "#0D2A4044"; sky.lineWidth = 1;
    sky.beginPath(); sky.moveTo(-z * .9, z * .1); sky.quadraticCurveTo(0, z * .32, z * .75, -z * .1); sky.quadraticCurveTo(z * 1.05, -z * .32, z * 1.3, -z * .16); sky.quadraticCurveTo(z * .8, -z * .2, z * .2, -z * .14); sky.closePath(); sky.fill(); sky.stroke();
    for (const [o, a] of [[.12, .9], [-.12, 1]]) { sky.beginPath(); sky.moveTo(z * (.35 + o), 0); sky.quadraticCurveTo(z * (.2 + o), -z * f * a, -z * .35, -z * 1.55 * f * a); sky.quadraticCurveTo(-z * .4, -z * .5 * f, z * (-.35 + o), z * .06); sky.closePath(); sky.fill(); sky.stroke(); }
    sky.fillStyle = "#24110A"; sky.beginPath(); sky.moveTo(z * 1.25, -z * .22); sky.lineTo(z * 1.72, -z * .08); sky.lineTo(z * 1.24, -z * .12); sky.fill(); sky.restore();
  }
}
$(".himeji .art").addEventListener("click", () => { flock(); start(); });

/* ---------- the city above the clouds: they part by themselves, and when you brush or tap them ---------- */
const puff = new Image();
function gather() {
  puff.src = "/trivia/skycity-cloud.webp"; const n = vw < 760 ? 20 : 30, tallish = vw < vh;
  return Array.from({ length: n }, (_, i) => {
    const low = i % 5 > 0, hx = low ? (i + rand(-.4, .4)) / n * 1.2 - .1 : rand(-.1, 1.1), hy = low ? rand(tallish ? .74 : .72, 1.02) : rand(.6, .74), a = rand(0, TAU), r = rand(0, .34);
    return { hx, hy, x: (tallish ? .5 : .6) + Math.cos(a) * r * (tallish ? 1.5 : 1), y: .52 + Math.sin(a) * r, vx: 0, vy: 0, s: rand(.42, .8) * Math.max(vw, vh * .8), f: i % 2 ? 1 : -1, p: rand(0, TAU), o: rand(.45, .8), w: rand(0, .5) };
  });
}
function drawClouds(t, dt) {
  if (!clouds.length || !puff.complete || !puff.naturalWidth) return; const reach = Math.max(150, Math.min(vw, vh) * .3);
  for (const c of clouds) {
    c.w -= dt; const x = c.x * vw, y = c.y * vh, d = Math.hypot(x - hand.x, y - hand.y), k = d < reach ? (1 - d / reach) * dt * 7 : 0, pull = c.w > 0 ? 0 : .8;
    c.vx += ((c.hx + Math.sin(t * .13 + c.p) * .05 - c.x) * pull - c.vx * 1.25) * dt + hand.vx * k / vw; c.vy += ((c.hy + Math.sin(t * .19 + c.p) * .014 - c.y) * pull - c.vy * 1.25) * dt + hand.vy * k / vh;
    c.x += c.vx * dt; c.y += c.vy * dt; sky.save(); sky.globalAlpha = c.o; sky.translate(c.x * vw, c.y * vh); sky.scale(c.f, 1); sky.drawImage(puff, -c.s / 2, -c.s * .28, c.s, c.s * .5625); sky.restore();
  }
}
$(".skycity .art").addEventListener("click", e => { for (const c of clouds) { const x = c.x * vw - e.clientX, y = c.y * vh - e.clientY, d = Math.hypot(x, y) || 1, v = 900 * Math.exp(-d / (Math.max(vw, vh) * .35)); c.vx += x / d * v / vw; c.vy += y / d * v / vh * .7; c.w = .7; } start(); });

/* ---------- the paper screen, and the stagehands behind it ---------- */
const shoji = $("#shoji"), view = shoji.getContext("2d"), paper = document.createElement("canvas").getContext("2d"), wood = document.createElement("canvas").getContext("2d"), shade = document.createElement("canvas").getContext("2d");
let grid = { x: 0, y: 0, w: 1, h: 1, c: 1, r: 1 }, holes = [], floor = 1, tall = 1, dpr = 1, pokes = 0;
const crew = [{ x: .16, d: 1, prop: "ladder" }, { x: .52, d: -1, prop: "gear" }, { x: .82, d: -1, prop: "what" }].map((k, i) => ({ ...k, to: k.x, rest: i * .8, step: rand(0, 6), act: 0 }));
function fit() {
  vw = innerWidth; vh = innerHeight; ratio = here === "skycity" ? 1 : Math.min(devicePixelRatio || 1, 2); air.width = vw * ratio; air.height = vh * ratio;
  dpr = Math.min(devicePixelRatio || 1, vw < 760 ? 2 : 1.5); for (const c of [shoji, paper.canvas, wood.canvas]) { c.width = vw * dpr; c.height = vh * dpr; } shade.canvas.width = Math.ceil(vw / 3); shade.canvas.height = Math.ceil(vh / 3);
  const small = (vw < 760 && vh > 520) || vw < vh, top = Math.max($("#tags").getBoundingClientRect().bottom + 12, $("#lang").getBoundingClientRect().bottom + 22), words = $(".next .words").offsetHeight || 130, bottom = vh - words - 6, cols = small ? 4 : 8, rows = Math.max(3, Math.round((bottom - top) / (vw / cols) * (small ? .82 : 1.05)));
  const old = grid; grid = { x: 0, y: top, w: vw / cols, h: (bottom - top) / rows, c: cols, r: rows }; floor = bottom - grid.h * .12; tall = Math.min((bottom - top) * .56, vw * .5);
  for (const h of holes) { h.x *= grid.w / old.w; h.y = grid.y + (h.y - old.y) * grid.h / old.h; }
  lattice();
}
function lattice() {
  const c = wood, { x, y, w, h, c: cols, r: rows } = grid, b = y + h * rows; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, vw, vh);
  c.fillStyle = "#D9A35B"; c.fillRect(0, 0, vw, y - 14); c.fillStyle = "#3A1C12"; c.fillRect(0, y - 16, vw, 16); c.fillStyle = "#2A1410"; c.fillRect(0, b, vw, vh - b); c.fillStyle = "#5B2F1B"; c.fillRect(0, b, vw, 8);
  c.shadowColor = "#0004"; c.shadowBlur = 5 * dpr; c.shadowOffsetY = 2 * dpr; c.fillStyle = "#5B2F1B";
  for (let i = 1; i < cols; i++) { const thick = i % (cols / 2) ? 5 : 24; c.fillRect(x + i * w - thick / 2, y, thick, b - y); }
  for (let j = 1; j < rows; j++) c.fillRect(0, y + j * h - 2.5, vw, 5);
  c.fillRect(0, y, 10, b - y); c.fillRect(vw - 10, y, 10, b - y);
  c.shadowColor = "#0000"; c.fillStyle = "#2A1410"; c.fillRect(x + cols / 2 * w - 1.5, y, 3, b - y);
}
// One stagehand in black. "ink" paints the plain shadow; otherwise the real thing, with eyes
function hand2(c, k, t, ink) {
  const z = tall, x = k.x * vw, walk = k.act ? 0 : Math.sin(k.step * 9), y = floor - Math.abs(walk) * z * .02;
  c.save(); c.translate(x, y); c.scale(k.d, 1); const black = ink || "#17131D"; c.fillStyle = c.strokeStyle = black; c.lineCap = c.lineJoin = "round";
  for (const q of [-1, 1]) { c.beginPath(); c.ellipse(q * z * .05 - q * walk * z * .09 + z * .025, -z * .012, z * .06, z * .028, 0, 0, TAU); c.fill(); }
  c.lineWidth = z * .07; c.beginPath(); c.moveTo(-z * .05, -z * .3); c.lineTo(-z * .05 + walk * z * .09, 0); c.moveTo(z * .05, -z * .3); c.lineTo(z * .05 - walk * z * .09, 0); c.stroke();
  c.beginPath(); c.moveTo(-z * .05, -z * .66); c.bezierCurveTo(-z * .15, -z * .62, -z * .15, -z * .34, -z * .17, -z * .17); c.quadraticCurveTo(0, -z * .13, z * .17, -z * .17); c.bezierCurveTo(z * .15, -z * .34, z * .15, -z * .62, z * .05, -z * .66); c.fill();
  c.beginPath(); c.ellipse(0, -z * .78, z * .13, z * .145, 0, 0, TAU); c.moveTo(-z * .06, -z * .7); c.lineTo(-z * .17, -z * .6); c.lineTo(-z * .02, -z * .6); c.fill(); if (!ink) { c.fillStyle = "#2B2536"; c.beginPath(); c.roundRect(-z * .03, -z * .85, z * .14, z * .2, z * .03); c.fill(); }
  const hit = k.act ? Math.abs(Math.sin(t * 7)) : 0; c.strokeStyle = black; c.lineWidth = z * .06; c.beginPath(); c.moveTo(0, -z * .56); c.lineTo(z * .16, -z * (.64 + hit * .14)); c.lineTo(z * .27, -z * (.7 + hit * .2)); c.stroke();
  c.translate(z * .3, -z * (.74 + hit * .2)); prop(c, k.prop, z, ink, t); c.restore();
  if (!ink) for (const s of [-1, 1]) { c.fillStyle = "#FFF6E0"; c.beginPath(); c.ellipse(x + k.d * z * .045 + s * z * .028, y - z * .75, z * .011, z * .018, 0, 0, TAU); c.fill(); }
}
function prop(c, kind, z, ink, t) {
  const f = v => ink || v;
  if (kind === "ladder") { c.rotate(-.12); c.strokeStyle = f("#C98C48"); c.lineWidth = z * .03; c.beginPath(); for (const s of [-1, 1]) { c.moveTo(s * z * .07, -z * .34); c.lineTo(s * z * .09, z * .56); } for (let i = 0; i < 6; i++) { c.moveTo(-z * .08, -z * .24 + i * z * .14); c.lineTo(z * .08, -z * .24 + i * z * .14); } c.stroke(); }
  if (kind === "gear") { c.rotate(t * .8); c.fillStyle = f("#E2A93B"); c.beginPath(); for (let i = 0; i < 40; i++) { const r = z * (i % 4 < 2 ? .17 : .13), a = i / 40 * TAU; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.moveTo(z * .055, 0); c.arc(0, 0, z * .055, 0, TAU, true); c.fill("evenodd"); }
  if (kind === "what") { c.fillStyle = f("#C98C48"); c.fillRect(-z * .015, -z * .1, z * .03, z * .5); c.fillStyle = f("#FBF5E4"); if (ink) { c.strokeStyle = ink; c.lineWidth = z * .022; c.strokeRect(-z * .15, -z * .4, z * .3, z * .32); } else { c.beginPath(); c.roundRect(-z * .15, -z * .4, z * .3, z * .32, z * .03); c.fill(); } c.fillStyle = f("#B3321C"); c.textAlign = "center"; c.textBaseline = "middle"; c.font = `900 ${z * .26}px "Zen Maru Gothic",sans-serif`; c.save(); c.scale(Math.sign(c.getTransform().a), 1); c.fillText("？", 0, -z * .235); c.restore(); }
}
// What a peephole shows: a set under construction, never the answer
function workshop(c, t) {
  const g = c.createLinearGradient(0, grid.y, 0, floor); g.addColorStop(0, "#1E3F7A"); g.addColorStop(.55, "#E77F5B"); g.addColorStop(1, "#FFD27A"); c.fillStyle = g; c.fillRect(0, 0, vw, vh);
  c.fillStyle = "#6D8F3C"; c.fillRect(0, floor - tall * .1, vw, vh); const n = vw < 760 ? 5 : 9;
  for (let i = 0; i < n; i++) { const x = (i + .5) / n * vw, y = grid.y + grid.h * (.62 + .34 * Math.sin(i * 2.1)), r = grid.h * .22; c.strokeStyle = "#2A1410"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, y); c.stroke(); c.save(); c.translate(x, y + r); c.rotate(Math.sin(t * 1.2 + i) * .08); c.fillStyle = ["#F7C948", "#E8573B", "#F4F0E1"][i % 3]; c.beginPath(); c.ellipse(0, 0, r * .8, r, 0, 0, TAU); c.fill(); c.fillStyle = "#2A1410"; c.fillRect(-r * .4, -r * 1.08, r * .8, r * .2); c.fillRect(-r * .4, r * .88, r * .8, r * .2); c.restore(); }
  for (let i = 0; i < 4; i++) { const r = tall * (.24 + .1 * (i % 2)); c.save(); c.translate((i + .5) / 4 * vw, floor - tall * .42); c.rotate(t * (i % 2 ? -.5 : .4)); c.fillStyle = ["#C98C48", "#24458F", "#F4F0E1", "#B3321C"][i]; c.beginPath(); for (let j = 0; j < 48; j++) { const q = r * (j % 4 < 2 ? 1 : .82), a = j / 48 * TAU; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.moveTo(r * .4, 0); c.arc(0, 0, r * .4, 0, TAU, true); c.fill("evenodd"); c.restore(); }
}
const torn = r => { const p = new Path2D(), n = 17; for (let i = 0; i < n; i++) { const a = i / n * TAU, q = r * rand(.84, 1.13); p.lineTo(Math.cos(a) * q, Math.sin(a) * q); } p.closePath(); return p; };
const bloom = r => { const p = new Path2D(); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - Math.PI / 2, at = (x, y) => [Math.cos(a) * y - Math.sin(a) * x, Math.sin(a) * y + Math.cos(a) * x].map(v => v * r); p.moveTo(0, 0); p.bezierCurveTo(...at(-.62, .45), ...at(-.56, 1.22), ...at(-.17, 1.5)); p.lineTo(...at(0, 1.3)); p.lineTo(...at(.17, 1.5)); p.bezierCurveTo(...at(.56, 1.22), ...at(.62, .45), 0, 0); } p.addPath(new Path2D(`M${r * .6} 0A${r * .6} ${r * .6} 0 1 1 ${-r * .6} 0A${r * .6} ${r * .6} 0 1 1 ${r * .6} 0Z`)); return p; };
function poke(x, y) {
  const i = Math.floor(x / grid.w), j = Math.floor((y - grid.y) / grid.h); if (i < 0 || j < 0 || i >= grid.c || j >= grid.r) return;
  const r = Math.min(grid.w, grid.h) * .27, gx = r * 1.2 + 9; x = clamp(x, i * grid.w + gx, (i + 1) * grid.w - gx); y = clamp(y, grid.y + j * grid.h + gx - 2, grid.y + (j + 1) * grid.h - gx + 2);
  if (holes.some(h => Math.hypot(h.x - x, h.y - y) < r * 1.5 && !h.shut) || holes.filter(h => !h.shut).length > 3) return;
  holes = holes.filter(h => !h.shut || Math.hypot(h.x - x, h.y - y) > r * .8);
  holes.push({ x, y, r, path: torn(r), flower: bloom(r * .82), turn: rand(-.4, .4), age: 0, shut: false, side: Math.random() < .5 ? -1 : 1 }); pokes++;
  if (pokes === 1) tell("だれか、います。", "Someone is in there."); start();
}
const tell = (ja, e) => { $("#peeked").textContent = en ? e : ja; };
function drawShoji(t, dt) {
  const watched = holes.some(h => !h.shut && h.age > 1.5);
  for (const k of crew) {
    if (calm.matches || watched) { k.act = 0; continue; }
    if (k.rest > 0) { k.rest -= dt; k.act = 1; if (k.rest <= 0) k.to = rand(.08, .92); }
    else { k.act = 0; k.step += dt; k.d = Math.sign(k.to - k.x) || 1; k.x += k.d * dt * .085; if (Math.abs(k.to - k.x) < .01) k.rest = rand(1.6, 4); }
  }
  const s = shade, W = s.canvas.width, H = s.canvas.height; s.setTransform(1, 0, 0, 1, 0, 0); s.clearRect(0, 0, W, H); s.setTransform(W / vw, 0, 0, H / vh, 0, 0); crew.forEach(k => hand2(s, k, t, "#7A3E1E"));
  const p = paper; p.setTransform(dpr, 0, 0, dpr, 0, 0); p.globalCompositeOperation = "source-over"; const flick = 1 + (calm.matches ? 0 : Math.sin(t * 7) * .006 + Math.sin(t * 2.3) * .01), g = p.createRadialGradient(vw * .5, floor - tall * .5, 20, vw * .5, floor - tall * .5, Math.max(vw, vh) * .72 * flick); g.addColorStop(0, "#FFF4CF"); g.addColorStop(.5, "#FFDE9B"); g.addColorStop(1, "#E9A75A"); p.fillStyle = g; p.fillRect(0, 0, vw, vh);
  p.globalAlpha = .1; for (let i = 0; i < 12; i++) { const a = i * 2.4, q = 1.6 * Math.sqrt(i); p.drawImage(s.canvas, Math.cos(a) * q + 4, Math.sin(a) * q, vw, vh); } p.globalAlpha = 1;
  const open = holes.filter(h => !h.shut);
  view.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (open.length) {
    p.globalCompositeOperation = "destination-out"; for (const h of open) { const k = clamp(h.age / .12); p.save(); p.translate(h.x, h.y); p.scale(k, k); p.fill(h.path); p.restore(); } p.globalCompositeOperation = "source-over";
    workshop(view, t); crew.forEach(k => hand2(view, k, t));
    for (const h of open) {
      const up = smooth((h.age - 1.6) / .35) * (1 - smooth((h.age - 4.3) / .25)); if (!up) continue; const r = h.r * 1.25, lx = clamp((hand.x - h.x) / 260, -1, 1), ly = clamp((hand.y - h.y) / 260, -1, 1), blink = Math.abs((h.age * .8) % 1 - .5) < .035 ? .1 : 1;
      view.save(); view.translate(h.x + h.side * (1 - up) * r * 1.8, h.y + (1 - up) * r); view.fillStyle = "#17131D"; view.beginPath(); view.arc(0, r * .25, r * 1.1, 0, TAU); view.fill(); view.fillStyle = "#2B2536"; view.beginPath(); view.roundRect(-r * .7, -r * .55, r * 1.4, r * 2, r * .2); view.fill();
      for (const q of [-1, 1]) { view.fillStyle = "#FFF6E0"; view.beginPath(); view.ellipse(q * r * .3, 0, r * .17, r * .23 * blink, 0, 0, TAU); view.fill(); view.fillStyle = "#17131D"; view.beginPath(); view.ellipse(q * r * .3 + lx * r * .07, ly * r * .09, r * .085, r * .11 * blink, 0, 0, TAU); view.fill(); } view.restore();
    }
  }
  view.drawImage(p.canvas, 0, 0, vw, vh);
  for (const h of holes) {
    h.age += dt; view.save(); view.translate(h.x, h.y);
    if (!h.shut) { view.lineWidth = 3; view.strokeStyle = "#FFFBEA"; view.stroke(h.path); view.lineWidth = 1; view.strokeStyle = "#8A4B1E66"; view.stroke(h.path); if (h.age > 4.7) { h.shut = true; h.age = 0; const n = holes.filter(q => q.shut).length; if (n === 1) tell("はりなおされました。", "They patched it up."); if (n === 3) tell("ひみつ、だそうです。", "It’s a secret, they say."); if (n === 6) tell("花が咲きましたね。もうすこし、お待ちを。", "Look, it’s in bloom. Not long now."); } }
    if (h.shut) { const k = calm.matches ? 1 : 1 + Math.exp(-h.age * 7) * Math.cos(h.age * 22) * .5, q = clamp(h.age / .1); view.rotate(h.turn); view.scale(k * q, k * q); view.shadowColor = "#7A3E1E88"; view.shadowBlur = 5 * dpr; view.shadowOffsetY = 1.5 * dpr; view.fillStyle = "#FFF6DC"; view.fill(h.flower); }
    view.restore();
  }
  view.drawImage(wood.canvas, 0, 0, vw, vh);
}
shoji.addEventListener("click", e => poke(e.clientX, e.clientY));
$("#peek").addEventListener("click", () => { const k = crew[Math.random() * crew.length | 0]; poke(clamp(k.x + rand(-.1, .1), .04, .96) * vw, floor - tall * rand(.3, 1.1)); });

/* ---------- one loop ---------- */
let raf = 0, last = 0, time = 0;
function frame(ts) {
  raf = 0; const dt = Math.min(.05, (ts - last) / 1000); last = ts; time += dt;
  if (here === "next") drawShoji(time, dt); drawAir(time, dt); start();
}
const moving = () => petals.length || herons.length || (here !== "door" && !calm.matches) || (here === "next" && holes.some(h => !h.shut || h.age < 1));
function start() { if (raf || document.hidden) return; if (!moving() && time) { if (here === "next") drawShoji(time, 0); sky.clearRect(0, 0, vw, vh); return; } last = performance.now(); raf = requestAnimationFrame(frame); }
addEventListener("pointermove", e => { hand.vx = clamp((e.clientX - hand.x) * 6, -500, 500); hand.vy = clamp((e.clientY - hand.y) * 6, -500, 500); hand.x = e.clientX; hand.y = e.clientY; }, { passive: true });
addEventListener("resize", () => { fit(); start(); }); document.addEventListener("visibilitychange", start);
fit(); reset(); show(room()); document.fonts?.ready.then(() => { fit(); start(); });
}
