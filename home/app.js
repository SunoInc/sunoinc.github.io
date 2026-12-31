{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a), TAU = Math.PI * 2;
const smooth = t => (t = clamp(t), t * t * (3 - 2 * t));
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const en = document.documentElement.lang === "en", here = document.currentScript.src.replace(/[^/]*$/, "");
const S = 768, C = S / 2, FONT = '"Zen Maru Gothic","Hiragino Maru Gothic ProN",sans-serif', MONO = 'ui-monospace,"SF Mono",Menlo,Consolas,monospace';
const says = $$(".scene").map(s => $(".say", s));
const say = (i, ja, e) => { if (says[i]) says[i].textContent = en ? e : ja; };
const disc = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const picture = src => { const i = new Image(); i.onload = () => wake(2); i.src = src; return i; };

// What the visitor has done so far; the last scene counts it up
const APPS = 7, did = new Set(), taste = n => { if (!did.has(n)) { did.add(n); tally(); } };

/* ---------- ripples on the tea ---------- */
const N = 128;
let now = new Float32Array(N * N), old = new Float32Array(N * N);
const slope = new Float32Array(N * N * 2), inside = new Uint8Array(N * N);
for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) inside[y * N + x] = Math.hypot(x - N / 2 + .5, y - N / 2 + .5) < N / 2 - 1.5 ? 1 : 0;
function poke(x, y, force, size = 4) {
  const cx = (x * .5 + .5) * N, cy = (y * .5 + .5) * N;
  for (let j = Math.max(1, cy - size * 2 | 0); j < Math.min(N - 1, cy + size * 2); j++)
    for (let i = Math.max(1, cx - size * 2 | 0); i < Math.min(N - 1, cx + size * 2); i++)
      if (inside[j * N + i]) now[j * N + i] -= force * Math.exp(-((i - cx) ** 2 + (j - cy) ** 2) / (size * size));
}
function ripple() {
  for (let y = 1; y < N - 1; y++) for (let x = 1, k = y * N + 1; x < N - 1; x++, k++)
    if (inside[k]) old[k] = ((now[k - 1] + now[k + 1] + now[k - N] + now[k + N]) * .5 - old[k]) * .982;
  [now, old] = [old, now];
}
function slopes() {
  for (let y = 1; y < N - 1; y++) for (let x = 1, k = y * N + 1; x < N - 1; x++, k++) {
    slope[k * 2] = now[k + 1] - now[k - 1]; slope[k * 2 + 1] = now[k + N] - now[k - N];
  }
}

/* ---------- the worlds inside the cup ---------- */
// Every visit starts with sencha; "Change the tea" moves on. "?tea=0" to "?tea=3" picks one for checking.
const teas = [
  { bg: "#C9DB74", ink: "#1A260C", c: ["#C2C94A", "#9DB034", "#6E8A1C"], bit: "#4C6410", shade: "#33450A" },
  { bg: "#F2BE84", ink: "#3A1906", c: ["#DE9345", "#BE6E2B", "#843F14"], bit: "#5A2A0C", shade: "#4A200A" },
  { bg: "#EF9C82", ink: "#3D0F0A", c: ["#D2602F", "#A83A22", "#6B1C14"], bit: "#571710", shade: "#4A120C" },
  { bg: "#26315E", ink: "#FDF1C8", c: ["#F6DC83", "#E0B546", "#AD7F27"], bit: "#7E5A18", shade: "#5C3F0E" }
];
const teaScene = (() => {
  const bits = Array.from({ length: 70 }, () => ({ a: rand(0, TAU), r: Math.sqrt(Math.random()) * .92, s: rand(1, 2.8), v: rand(.02, .06) }));
  const things = [[.22, -.12, 1], [-.36, .3, .8], [.1, .52, .62]].map(([x, y, z]) => ({ x, y, z, vx: 0, vy: 0, a: rand(0, 6) })); things[0].a = .7;
  let back = 0, calm = 0, up = 0, rise = -9; // calm: seconds since the tea was last stirred, up: 0 lying to 1 standing
  const asked = /[?&]tea=([0-3])/.exec(location.search);
  let kind = asked ? +asked[1] : 0, before = kind, turned = -9, lucky = -9, star = things[0];
  // Lying on the tea, or standing with its foot under the surface
  const stem = c => {
    const top = mix(-46, -58, up), foot = mix(46, 0, up);
    if (up > .02) {
      c.globalAlpha = up * .3; c.fillStyle = "#6B4A1E"; c.beginPath(); c.roundRect(-9, -4, 18, 40, 9); c.fill();
      c.globalAlpha = up * .55; c.strokeStyle = "#FFFDE6"; c.lineWidth = 2.5; c.beginPath(); c.ellipse(0, 0, 18, 8, 0, 0, TAU); c.stroke(); c.globalAlpha = 1;
    }
    const r = mix(9, 5, up);
    c.fillStyle = "#6B4A1E"; c.beginPath(); c.roundRect(-10, top, 20, foot - top + 4 * up, r); c.fill();
    c.fillStyle = "#A87C3A"; c.beginPath(); c.roundRect(-10, top, 9, foot - top + 4 * up, [r, 0, 0, r]); c.fill();
    c.fillStyle = "#D9B36C"; c.beginPath(); c.ellipse(0, top + 2, 10, mix(5, 6.5, up), 0, 0, TAU); c.fill();
  };
  const stand = t => {
    const p = things[0]; rise = lucky = t; star = p; calm = 9; p.a = Math.atan2(Math.sin(p.a), Math.cos(p.a)); poke(p.x, p.y, 1.1, 3);
    say(0, "茶柱が立ちました。いいことがありそうです。", "An upright tea stem. That means good luck."); self.serve(4);
  };
  const lemon = c => {
    disc(c, 0, 0, 98, "#F2C322"); disc(c, 0, 0, 90, "#FFF6CF"); c.fillStyle = "#FFDF5C";
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, b = a + TAU / 9 - .1; c.beginPath(); c.moveTo(Math.cos((a + b) / 2) * 13, Math.sin((a + b) / 2) * 13); c.arc(0, 0, 77, a + .05, b); c.closePath(); c.fill(); }
    disc(c, 0, 0, 7, "#FFF6CF");
  };
  const daisy = c => {
    for (let i = 0; i < 13; i++) { c.save(); c.rotate(i / 13 * TAU); c.fillStyle = i % 2 ? "#FFFFFF" : "#F1EEE4"; c.beginPath(); c.ellipse(46, 0, 32, 11.5, 0, 0, TAU); c.fill(); c.restore(); }
    disc(c, 0, 0, 23, "#D99A12"); disc(c, -3, -4, 18, "#F5BE2E");
  };
  const paint = (c, k) => { const g = c.createRadialGradient(C * .95, C * .9, 20, C, C, C); teas[k].c.forEach((v, i) => g.addColorStop([0, .55, 1][i], v)); c.fillStyle = g; };
  const self = {
    bg: teas[kind].bg, ink: teas[kind].ink,
    draw(c, t, dt) {
      const tea = teas[kind], k = (t - turned) / .9;
      // Left alone for three seconds, the tea stem stands up
      if (kind < 2) { if (calm < 3 && (calm += dt) >= 3) stand(t); up = clamp(up + (calm > 3 ? dt / .7 : -dt / .35)); }
      paint(c, k < 1 ? before : kind); c.fillRect(0, 0, S, S);
      if (k < 1) { paint(c, kind); c.beginPath(); c.arc(C, C, smooth(k) * S * .75, 0, TAU); c.fill(); }
      for (const b of bits) { b.a += b.v * dt; c.globalAlpha = .26; disc(c, C + Math.cos(b.a) * b.r * C, C + Math.sin(b.a) * b.r * C, b.s, tea.bit); }
      c.globalAlpha = 1;
      const list = kind === 3 ? things : [things[0]], limit = kind === 2 ? .6 : .72;
      for (const p of list) {
        p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .985; p.vy *= .985; p.a += (p.vx - p.vy) * dt * 2 + (kind > 1 ? .03 * dt : 0);
        const d = Math.hypot(p.x, p.y); if (d > limit) { p.x *= limit / d; p.y *= limit / d; p.vx *= -.4; p.vy *= -.4; }
        const x = C + p.x * C, y = C + p.y * C + Math.sin(t * 1.6 + p.z * 5) * 2, z = kind === 3 ? p.z * 1.1 : 1;
        c.save(); c.globalAlpha = .28; c.fillStyle = tea.shade;
        if (kind < 2) { const u = smooth(up); c.translate(x + mix(16, 22, u), y + mix(22, 14, u)); c.rotate(mix(p.a + .1, -1, u)); c.beginPath(); c.ellipse(0, 0, mix(13, 9, u), mix(46, 30, u), 0, 0, TAU); c.fill(); } else disc(c, x + 14, y + 20, (kind === 2 ? 99 : 72) * z, tea.shade);
        c.restore();
        const u = kind < 2 ? smooth(up) : 0, sway = u * Math.sin((t - rise) * 7) * .34 * Math.exp(-(t - rise) * 1.5);
        c.save(); c.translate(x, y); c.rotate(p.a * (1 - u) + sway + Math.sin(t * 1.6) * .05); c.scale(z, z); [stem, stem, lemon, daisy][kind](c); c.restore();
      }
      if (t - lucky < 1.6) { const x = C + star.x * C, y = C + star.y * C, k = (t - lucky) / 1.6, r = kind > 1 ? 45 : 0; c.strokeStyle = "#FFF9D8"; c.lineCap = "round"; c.lineWidth = 6 * (1 - k); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; c.beginPath(); c.moveTo(x + Math.cos(a) * (r + 60 + k * 50), y + Math.sin(a) * (r + 60 + k * 50)); c.lineTo(x + Math.cos(a) * (r + 76 + k * 90), y + Math.sin(a) * (r + 76 + k * 90)); c.stroke(); } }
    },
    move(x, y, vx, vy) { if (Math.hypot(vx, vy) > .25) calm = 0; for (const p of things) { const d = Math.hypot(x - p.x, y - p.y); if (d < .6) { p.vx += vx * (.6 - d) * .5; p.vy += vy * (.6 - d) * .5; } } },
    tap(x, y, t) {
      const hit = (kind === 3 ? things : [things[0]]).find(p => Math.hypot(x - p.x, y - p.y) < (kind === 2 ? .27 : .2)); if (!hit) { calm = 0; return; }
      if (kind < 2) return stand(t);
      lucky = t; star = hit;
      say(0, ...[["レモンをひと回し。さわやかになりました。", "A swirl of lemon. Fresher already."], ["花がひらきました。よく眠れますように。", "A flower opened. Sleep well tonight."]][kind - 2]); self.serve(4);
    },
    next(t) { before = kind; kind = (kind + 1) % 4; turned = t; calm = up = 0; self.bg = teas[kind].bg; self.ink = teas[kind].ink; shown = ""; for (let i = 0; i < 4; i++) poke(rand(-.4, .4), rand(-.4, .4), .9); self.serve(); },
    // The note about this tea; a tapped surprise borrows its place for a moment
    serve(note = kind) { clearTimeout(back); $$("#served p").forEach((p, i) => p.classList.toggle("on", i === note)); if (note === 4) back = setTimeout(self.serve, 5000); }
  };
  return self;
})();

const fishScene = (() => {
  const swim = [{ k: "fish", x: -.1, y: -.18, s: 78, v: .2 }, { k: "jelly", x: .42, y: .22, s: 54, v: .1 }].map(s => ({ ...s, d: -1, f: -1, tx: s.x, ty: s.y, eat: -9, joy: -9 }));
  const weed = ["      )", "     ( (", "      ))    (", "     ((    ) )", "  )   ))   ((", " ( \\   ((   ))", "  ))  (/   ((", "   ((  ))  ))", "    )) (( //", "   ((/  ))(", "    ))  ((", "     \\\\ ))", "      ))(("];
  let food = [], bub = [], crab = { x: .1, d: 1 }, eaten = 0, nextB = 2;
  const drop = (x, y) => { for (let i = 0; i < 5; i++) if (food.length < 40) food.push({ x: x + rand(-.06, .06), y: y + rand(-.04, .04), g: "*.+"[i % 3], p: rand(0, 6) }); };
  const glyph = (c, s, x, y, z, a = 1) => { c.globalAlpha = a; c.font = `${z}px ${MONO}`; c.fillText(s, x, y); };
  return {
    bg: "#1B4C96", ink: "#EDF7FF",
    draw(c, t, dt) {
      const g = c.createLinearGradient(0, 0, 0, S); g.addColorStop(0, "#0C3570"); g.addColorStop(1, "#04122E"); c.fillStyle = g; c.fillRect(0, 0, S, S);
      c.fillStyle = "#4DD9FF"; c.textBaseline = "middle"; c.textAlign = "left"; c.shadowColor = "#4DD9FF"; c.shadowBlur = 0;
      for (const [wx, z] of [[.2, 25], [.63, 21]]) weed.forEach((l, i) => { const up = weed.length - 1 - i; glyph(c, l, wx * S - 5 * z + Math.sin(t * .9 + up * .28 + wx * 9) * up * .9, S * (.92 - (wx > .5 ? .02 : .05)) - up * z * .92, z, .42); });
      for (const f of food) { f.y += .14 * dt; f.x += Math.sin(t * 2 + f.p) * .02 * dt; }
      food = food.filter(f => Math.hypot(f.x, f.y) < .93);
      for (const s of swim) {
        let near = null, best = 9;
        for (const f of food) { const d = Math.hypot(f.x - s.x, f.y - s.y); if (d < best) { best = d; near = f; } }
        const side = s.k === "fish" ? .2 : 0, gx = near ? near.x - Math.sign(near.x - s.x) * side : s.tx, gy = near ? near.y : s.ty;
        const dx = gx - s.x, dy = gy - s.y, d = Math.hypot(dx, dy) || 1, v = Math.min(near ? .55 : s.v, d * 3);
        s.x += dx / d * v * dt; s.y += dy / d * v * dt;
        const look = near ? near.x - s.x : dx; if (Math.abs(look) > .02) s.d = Math.sign(look);
        s.f += clamp(s.d - s.f, -5 * dt, 5 * dt);
        if (!near && d < .05) { const a = rand(0, TAU), r = rand(0, .5); s.tx = Math.cos(a) * r; s.ty = Math.sin(a) * r - .05; }
        if (near && Math.abs(near.y - s.y) < .07 && Math.abs(near.x - s.x) < side + .07) { food.splice(food.indexOf(near), 1); s.eat = t; taste(1); s.s = Math.min(s.s + .5, s.k === "fish" ? 100 : 72); if (++eaten === 5) say(1, "たくさん食べて、少し大きくなりました。", "Well fed, and a little bigger now."); }
      }
      if (t > nextB) { bub.push({ x: swim[0].x + swim[0].d * .24, y: swim[0].y, p: rand(0, 6) }); nextB = t + rand(1.5, 4); }
      for (const b of bub) { b.y -= .14 * dt; b.x += Math.sin(t * 3 + b.p) * .03 * dt; } bub = bub.filter(b => Math.hypot(b.x, b.y) < .95);
      crab.x += crab.d * .06 * dt; if (Math.abs(crab.x) > .34) crab.d = -Math.sign(crab.x);
      c.textAlign = "center"; c.shadowBlur = 14;
      const P = v => C + v * C;
      for (const b of bub) glyph(c, "o", P(b.x), P(b.y), 22, .8);
      for (const f of food) glyph(c, f.g, P(f.x), P(f.y), 28);
      glyph(c, Math.floor(t * 5) % 2 ? "彡[°°]彡" : "ミ[°°]ミ", P(crab.x), S * .925, 34, .95);
      for (const s of swim) {
        const joy = t - s.joy < 2 || t - s.eat < .5; c.save(); c.translate(P(s.x), P(s.y) + Math.sin(t * 2) * 6);
        if (s.k === "fish") { c.scale(Math.max(.08, Math.abs(s.f)), 1); if (joy) c.rotate(Math.sin(t * 16) * .06); const e = joy ? "^" : "○"; glyph(c, s.f >= 0 ? "><)))" + e + ">" : "<" + e + "(((><", 0, 0, s.s); }
        else { glyph(c, joy ? "(^^)" : "(⁰⁰)", 0, -s.s * .5, s.s); glyph(c, Math.floor(t * 1.6) % 2 ? "(((" : ")))", 0, s.s * .5, s.s); }
        c.restore();
        if (t - s.joy < 1.8) for (let i = 0; i < 3; i++) glyph(c, "♡", P(s.x) + (i - 1) * 46, P(s.y) - 70 - (t - s.joy) * 50 - i * 9, 36, 1 - (t - s.joy) / 1.8);
      }
      c.shadowBlur = 0; c.globalAlpha = 1;
    },
    tap(x, y, t) { const hit = swim.find(s => Math.abs(s.x - x) < (s.k === "fish" ? .33 : .16) && Math.abs(s.y - y) < .13); if (hit) { hit.joy = t; taste(1); say(1, "にっこりしました。", "It smiled at you."); } else drop(x, y); },
    act() { drop(rand(-.4, .4), -.6); poke(0, -.6, 1.4); say(1, "エサが落ちました。", "Food is on its way down."); }
  };
})();

const himejiScene = (() => {
  const img = picture(here + "castle.webp"), key = { x: .3, y: .5 };
  let found = -1, pet;
  const reset = () => { pet = Array.from({ length: 210 }, (_, i) => { const near = i < 70, a = rand(0, TAU), r = Math.sqrt(Math.random()) * (near ? .27 : .9); return { x: (near ? key.x : 0) + Math.cos(a) * r, y: near ? key.y + Math.sin(a) * r : Math.abs(Math.sin(a) * r) * 1.1 - .12, vx: 0, vy: 0, a: rand(0, TAU), z: rand(15, 27), h: i % 3 }; }); };
  reset();
  const hue = ["#FFD3DE", "#FFBACB", "#FFE7EC"];
  const push = (x, y, vx, vy, reach) => { for (const p of pet) { const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy); if (d < reach) { const k = 1 - d / reach; p.vx += (vx + dx / (d + .03) * .5) * k; p.vy += (vy + dy / (d + .03) * .5) * k; } } };
  return {
    bg: "#A6D5F4", ink: "#0D2A40",
    draw(c, t, dt) {
      c.fillStyle = "#7FB6E3"; c.fillRect(0, 0, S, S); if (img.naturalWidth) c.drawImage(img, 0, 0, S, S);
      const kx = C + key.x * C, ky = C + key.y * C + Math.sin(t * 1.4) * 2, k = found < 0 ? 0 : smooth((t - found) * 1.4), sc = 1 + k * .9;
      if (k) { const g = c.createRadialGradient(kx, ky, 0, kx, ky, 210); g.addColorStop(0, `rgba(255,236,150,${.85 * k})`); g.addColorStop(1, "rgba(255,236,150,0)"); c.fillStyle = g; c.fillRect(0, 0, S, S); }
      c.save(); c.translate(kx, ky); c.rotate(-.5 + k * .5); c.scale(sc, sc);
      for (const [ox, oy, f] of [[4, 6, "rgba(20,12,0,.45)"], [0, 0, "#8A5A12"], [-1.5, -2, "#F2C14E"]]) { c.fillStyle = c.strokeStyle = f; c.lineWidth = 9; c.beginPath(); c.arc(ox - 34, oy, 17, 0, TAU); c.stroke(); c.fillRect(ox - 17, oy - 5, 66, 10); c.fillRect(ox + 28, oy, 8, 19); c.fillRect(ox + 41, oy, 8, 23); }
      c.restore();
      for (const p of pet) {
        p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .955; p.vy *= .955; p.a += (p.vx + p.vy) * dt * 3 + .05 * dt; const d = Math.hypot(p.x, p.y); if (d > .93) { p.x *= .93 / d; p.y *= .93 / d; }
        c.save(); c.translate(C + p.x * C, C + p.y * C); c.rotate(p.a); c.fillStyle = "rgba(30,40,60,.2)"; c.beginPath(); c.ellipse(4, 5, p.z, p.z * .66, 0, 0, TAU); c.fill();
        c.fillStyle = hue[p.h]; c.beginPath(); c.moveTo(-p.z, 0); c.bezierCurveTo(-p.z * .4, -p.z, p.z * .7, -p.z * .8, p.z, -p.z * .22); c.lineTo(p.z * .76, 0); c.lineTo(p.z, p.z * .22); c.bezierCurveTo(p.z * .7, p.z * .8, -p.z * .4, p.z, -p.z, 0); c.fill(); c.restore();
      }
    },
    move(x, y, vx, vy) { push(x, y, vx * .45, vy * .45, .26); },
    tap(x, y, t) {
      const over = pet.filter(p => Math.hypot(p.x - key.x, p.y - key.y) < .07).length;
      if (Math.hypot(x - key.x, y - key.y) < .16 && over < 5) { if (found < 0) { found = t; taste(2); poke(key.x, key.y, 3, 6); say(2, "鍵を見つけました。つづきは、アプリの中で。", "You found the key. The rest is waiting in the game."); } }
      else push(x, y, 0, 0, .34);
    },
    act() { const a = rand(-.4, .4); for (const p of pet) { p.vx += Math.cos(a) * rand(-1.6, -.5); p.vy += rand(-.5, .5); } for (let i = 0; i < 6; i++) poke(rand(-.6, .6), rand(-.6, .6), .5); if (found < 0) say(2, "花びらが動きました。鍵が見えたら、タップしてください。", "The petals moved. Tap the key when you see it."); }
  };
})();

const skyScene = (() => {
  const img = picture(here + "skycity-city.webp"), puff = picture("/trivia/skycity-cloud.webp");
  let clouds, seen = -1, back = -9;
  const reset = () => { clouds = Array.from({ length: 48 }, (_, i) => { const a = i * 2.4, r = Math.sqrt((i + .5) / 48) * .88; return { x: Math.cos(a) * r, y: Math.sin(a) * r, hx: Math.cos(a) * r, hy: Math.sin(a) * r, vx: 0, vy: 0, s: rand(330, 470), f: i % 2 ? 1 : -1, p: rand(0, TAU) }; }); };
  reset();
  const push = (x, y, vx, vy, reach) => { for (const p of clouds) { const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy); if (d < reach) { const k = 1 - d / reach; p.vx += (vx + dx / (d + .03) * .7) * k; p.vy += (vy + dy / (d + .03) * .7) * k; } } };
  return {
    bg: "#CDB2E6", ink: "#2B1636",
    draw(c, t, dt) {
      c.fillStyle = "#8A6C96"; c.fillRect(0, 0, S, S); if (img.naturalWidth) c.drawImage(img, 0, 0, S, S);
      const lit = seen < 0 ? 0 : smooth((t - seen) * .9), home = t - back < 3;
      if (lit) { const g = c.createRadialGradient(C, C * .8, 0, C, C * .8, 330); g.addColorStop(0, `rgba(255,214,140,${.34 * lit})`); g.addColorStop(1, "rgba(255,214,140,0)"); c.fillStyle = g; c.fillRect(0, 0, S, S); }
      let over = 0;
      for (const p of clouds) {
        if (home) { p.vx += (p.hx - p.x) * 3 * dt; p.vy += (p.hy - p.y) * 3 * dt; }
        p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .965; p.vy *= .965; const d = Math.hypot(p.x, p.y); if (d > 1.02) { p.x *= 1.02 / d; p.y *= 1.02 / d; }
        if (Math.hypot(p.x, p.y + .12) < .5) over++;
        if (puff.naturalWidth) { c.save(); c.globalAlpha = .92; c.translate(C + (p.x + Math.sin(t * .3 + p.p) * .025) * C, C + (p.y + Math.sin(t * .4 + p.p) * .012) * C); c.scale(p.f, 1); c.drawImage(puff, -p.s / 2, -p.s * .32, p.s, p.s * .64); c.restore(); }
      }
      if (seen < 0 && !home && over < 4) { seen = t; taste(3); poke(0, .2, 2.4, 6); say(3, "都市が、見えました。つづきは、アプリの中で。", "There it is. The rest is waiting in the game."); }
    },
    move(x, y, vx, vy) { push(x, y, vx * .5, vy * .5, .34); },
    tap(x, y) { push(x, y, 0, 0, .6); },
    act(t) {
      if (seen >= 0) { seen = -1; back = t; say(3, "雲が、もどってきました。", "The clouds came back."); return; }
      for (const p of clouds) { const d = Math.hypot(p.x, p.y) || .1; p.vx += p.x / d * rand(.2, .6); p.vy += p.y / d * rand(.2, .6); } for (let i = 0; i < 6; i++) poke(rand(-.6, .6), rand(-.6, .6), .5); say(3, "雲がうすくなりました。もうひと息。", "The clouds are thinning. One more breath.");
    }
  };
})();

const runScene = (() => {
  // A quiet map in white and grey. The only colour is where you ran, as in the app.
  const land = document.createElement("canvas"); land.width = land.height = S;
  const orange = "#F0410F", dark = "#0B0B0C", from = 2.45, KM = 5;
  const road = a => { const r = C * .755 * (1 + .03 * Math.sin(a * 3 + .5) + .022 * Math.cos(a * 2 + 2.6)); return [C + Math.cos(a) * r * .97, C + Math.sin(a) * r]; };
  const trace = (c, a, b) => { c.beginPath(); const n = Math.max(2, Math.ceil(Math.abs(b - a) / .04)); for (let i = 0; i <= n; i++) c[i ? "lineTo" : "moveTo"](...road(mix(a, b, i / n))); };
  {
    const c = land.getContext("2d"); c.fillStyle = "#E7E6DE"; c.fillRect(0, 0, S, S); c.lineCap = c.lineJoin = "round";
    c.save(); c.translate(C, C); c.rotate(-.21); c.strokeStyle = "#F6F5F0";
    for (let i = -7; i <= 7; i++) { c.lineWidth = i % 3 ? 7 : 15; c.beginPath(); c.moveTo(i * 78 + 20, -S); c.lineTo(i * 78 - 10, S); c.stroke(); c.beginPath(); c.moveTo(-S, i * 66 + 14); c.lineTo(S, i * 66 - 8); c.stroke(); }
    c.restore();
    trace(c, 0, TAU); c.fillStyle = "#D9DED0"; c.fill();
    c.save(); c.translate(C, C); c.scale(.81, .81); c.translate(-C, -C); trace(c, 0, TAU); c.strokeStyle = "#C9D3D8"; c.lineWidth = 30; c.stroke(); c.fillStyle = "#E3E6DB"; c.fill(); c.restore();
    trace(c, 0, TAU); c.strokeStyle = "#CFCEC5"; c.lineWidth = 52; c.stroke(); c.strokeStyle = "#FBFAF6"; c.lineWidth = 44; c.stroke();
  }
  // Angles along the road, counted from the start: where the runner is, wants to be, and how far each way the line reaches
  let at = 0, goal = 0, lo = 0, hi = 0, laps = 0, done = -9, auto = 0, seen = null, clock = 0, step = 0;
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), reset = () => { lo = hi = goal = at = wrap(at); lo = hi = at; done = -9; auto = 0; seen = null; };
  const lap = t => {
    done = t; laps++; taste(4); hi = lo + TAU; const [x, y] = road(from + at); poke(x / C - 1, y / C - 1, 2.2, 6);
    say(4, `1周、おつかれさまでした。今年${laps}回目のランです。`, laps > 1 ? `Nice lap. That’s run number ${laps} this year.` : "Nice lap. That’s your first run this year.");
  };
  return {
    bg: "#EFEEE8", ink: dark,
    draw(c, t, dt) {
      clock = t; c.drawImage(land, 0, 0); c.lineCap = c.lineJoin = "round";
      if (done > 0 && t - done > 6) reset();
      if (done < 0) {
        if (auto) goal = at + auto * .6;
        const d = clamp(goal - at, -(auto ? 1.9 : 5) * dt, (auto ? 1.9 : 5) * dt); at += d; lo = Math.min(lo, at); hi = Math.max(hi, at);
        if ((step += Math.abs(d)) > .42) { step = 0; const [x, y] = road(from + at); poke(x / C - 1, y / C - 1, .5, 3); }
        if (hi - lo >= TAU) lap(t);
      }
      c.strokeStyle = orange; if (laps && done < 0) { c.globalAlpha = .22; c.lineWidth = 16; trace(c, 0, TAU); c.stroke(); c.globalAlpha = 1; }
      if (hi - lo > .01) { c.lineWidth = 27; trace(c, from + lo, from + hi); c.stroke(); }
      const km = (Math.min(hi - lo, TAU) / TAU * KM).toFixed(2);
      c.fillStyle = dark; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.font = `800 158px ui-rounded,"SF Pro Rounded",${FONT}`; c.fillText(km, C, C + 46);
      c.fillStyle = "#666663"; c.font = `900 38px ui-rounded,"SF Pro Rounded",${FONT}`; c.fillText("KM", C, C + 104);
      const [x, y] = road(from + at), beat = done < 0 && hi - lo < .01 ? .5 + .5 * Math.sin(t * 3) : 0;
      disc(c, x, y, 50 + beat * 16, `rgba(11,11,12,${.13 - beat * .04})`); disc(c, x, y, 34, "#fff"); disc(c, x, y, 24, dark);
    },
    // The runner keeps to the road and follows the finger around it
    move(x, y) {
      if (done > 0 || Math.hypot(x, y) < .22) { seen = null; return; }
      const a = Math.atan2(y, x / .97) - from; auto = 0;
      goal = seen && clock - seen[1] < .3 ? goal + wrap(a - seen[0]) : at + wrap(a - at); goal = clamp(goal, at - 2.6, at + 2.6); seen = [a, clock];
    },
    tap(x, y) { if (done > 0) reset(); auto = 0; seen = null; goal = at + wrap(Math.atan2(y, x / .97) - from - at); },
    act() { if (done > 0) reset(); auto = hi - at > at - lo + .01 ? -1 : 1; say(4, "", ""); }
  };
})();

const clarifyScene = (() => {
  const ink = document.createElement("canvas"); ink.width = ink.height = S; const ic = ink.getContext("2d");
  let words = "", burn = -1, sparks = [];
  const write = w => {
    ic.clearRect(0, 0, S, S); ic.fillStyle = "#FFEFCF"; ic.textAlign = "center"; ic.textBaseline = "middle";
    const wide = /[^\x00-\xff]/.test(w), size = w.length > (wide ? 20 : 34) ? 48 : 58; ic.font = `700 ${size}px ${FONT}`;
    const lines = [""], parts = wide ? [...w] : w.split(/(?<= )/);
    for (const p of parts) { const l = lines.length - 1; if (ic.measureText(lines[l] + p).width > S * .66 && lines[l]) lines.push(p); else lines[l] += p; }
    lines.forEach((l, i) => ic.fillText(l, C, C + (i - (lines.length - 1) / 2) * size * 1.45));
  };
  const flame = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.moveTo(x, y - r * 2.1); c.bezierCurveTo(x + r * .3, y - r, x + r, y - r * .6, x + r, y + r * .1); c.arc(x, y + r * .1, r, 0, Math.PI); c.bezierCurveTo(x - r, y - r * .6, x - r * .4, y - r * .9, x, y - r * 2.1); c.fill(); };
  return {
    bg: "#7A1D26", ink: "#FDEBCB",
    sync() { const v = $("#worry").value || $("#worry").placeholder; if (v !== words && burn < 0) { words = v; write(v); } },
    draw(c, t, dt) {
      c.fillStyle = "#081C48"; c.fillRect(0, 0, S, S);
      disc(c, S * .06, S * .2, 170, "#EBD5A8"); disc(c, S * .9, S * .08, 150, "#17503D"); disc(c, S * .98, S * .9, 210, "#641A21"); disc(c, S * .1, S * .92, 110, "#76353B");
      c.fillStyle = "rgba(8,28,72,.62)"; c.beginPath(); c.arc(C, C, S * .39, 0, TAU); c.fill();
      this.sync();
      const k = burn < 0 ? 0 : (t - burn) / 2.6, edge = S * (.8 - k * .72);
      if (k < 1) {
        c.save(); if (k > 0) { c.beginPath(); c.moveTo(0, 0); c.lineTo(S, 0); for (let x = S; x >= 0; x -= 24) c.lineTo(x, edge + Math.sin(x * .031 + t * 7) * 15 + Math.sin(x * .083 - t * 5) * 9); c.closePath(); c.clip(); }
        c.drawImage(ink, 0, 0); c.restore();
        if (k > 0) for (let i = 0; i < 5; i++) sparks.push({ x: C + rand(-.31, .31) * S, y: edge + rand(-14, 14), r: rand(24, 60), v: rand(170, 330), l: 1, p: rand(0, 6) });
      } else if (burn >= 0 && !sparks.length) { burn = -1; words = ""; $("#worry").value = ""; write(""); words = $("#worry").placeholder; taste(5); say(5, "燃やしました。少し軽くなりましたか。", "All burned. Feeling a little lighter?"); }
      for (const s of sparks) { s.y -= s.v * dt; s.x += Math.sin(t * 5 + s.p) * 34 * dt; s.l -= dt * 1.25; }
      sparks = sparks.filter(s => s.l > 0);
      for (const [q, f] of [[1, "#4322C9"], [.66, "#7A55FF"], [.34, "#D9CCFF"]]) for (const s of sparks) flame(c, s.x, s.y, s.r * s.l * q, f);
    },
    act(t) { if (burn >= 0) return; const v = $("#worry").value || $("#worry").placeholder; words = v; write(v); burn = t; say(5, "", ""); for (let i = 0; i < 5; i++) poke(rand(-.5, .5), rand(.2, .5), .9); },
    tap(x, y, t) { this.act(t); }
  };
})();

const karteeScene = (() => {
  const when = [["朝", "AM"], ["昼", "Noon"], ["夜", "PM"]], col = ["#FF6B6B", "#4C8DF5", "#F7B733"];
  let pills, count = 0, happy = -9, look = [.25, .85], done = -9;
  const reset = () => { pills = when.map((w, i) => ({ i, a: 3.6 + i * 1.05, go: -1 })); count = 0; };
  reset();
  const at = (p, t) => { const a = p.a + Math.sin(t * .5 + p.i) * .07; return [Math.cos(a) * .72, Math.sin(a) * .72]; };
  const take = (p, t) => { if (p.go >= 0) return; p.go = t; count++; taste(6); const [x, y] = at(p, t); poke(x, y, 1.6); if (count === 3) { done = t; say(6, "今日のお薬、ぜんぶ記録しました。", "All of today’s doses are logged."); } else say(6, `${when[p.i][0]}のお薬を記録しました。`, `Logged the ${["morning", "noon", "evening"][p.i]} dose.`); };
  const heart = (c, x, y, z, f) => { c.fillStyle = f; c.beginPath(); c.moveTo(x, y + z * .9); c.bezierCurveTo(x - z * 1.5, y - z * .1, x - z * .8, y - z * 1.2, x, y - z * .4); c.bezierCurveTo(x + z * .8, y - z * 1.2, x + z * 1.5, y - z * .1, x, y + z * .9); c.fill(); };
  return {
    bg: "#FFB3C1", ink: "#470B19",
    draw(c, t) {
      if (done > 0 && t - done > 7) { done = -9; reset(); }
      c.fillStyle = "#FF7678"; c.fillRect(0, 0, S, S); disc(c, C, C, S * .455, "#FFDBE1");
      const hop = Math.max(0, Math.sin((t - happy) * 9)) * 16 * clamp(1.2 - (t - happy)), y0 = C + 56 - hop;
      disc(c, C + 10, C + 72, S * .285, "rgba(160,40,70,.18)"); disc(c, C, y0, S * .285, "#0B0B0D");
      const blink = t % 4.2 < .13 || t - happy < .9;
      for (const s of [-1, 1]) {
        const x = C + s * 66 + 16, y = y0 - 56;
        if (blink) { c.strokeStyle = "#fff"; c.lineWidth = 13; c.lineCap = "round"; c.beginPath(); c.arc(x, y + 14, 34, Math.PI * 1.13, Math.PI * 1.87); c.stroke(); }
        else { disc(c, x, y, 47, "#fff"); disc(c, x + look[0] * 20, y + look[1] * 20, 35, "#0B0B0D"); }
      }
      const beat = 1 + Math.sin(t * 3) * .03; heart(c, C + 120, y0 + 112, 74 * beat, "#FF6B6B"); disc(c, C + 38, y0 + 100, 25, "#0B0B0D"); disc(c, C + 190, y0 + 66, 25, "#0B0B0D");
      for (const p of pills) {
        const k = p.go < 0 ? 0 : clamp((t - p.go) / .7); if (p.go >= 0 && k >= 1) { if (!p.got) { p.got = true; happy = t; } }
        let [x, y] = at(p, t); x = C + x * C; y = C + y * C;
        if (p.got) { disc(c, x, y, 38, "#2EAF6B"); c.strokeStyle = "#fff"; c.lineWidth = 10; c.lineCap = c.lineJoin = "round"; c.beginPath(); c.moveTo(x - 16, y + 1); c.lineTo(x - 4, y + 13); c.lineTo(x + 17, y - 12); c.stroke(); continue; }
        const e = smooth(k); x = mix(x, C + 16, e); y = mix(y, y0 + 30, e); const z = 1 - e * .75;
        c.save(); c.translate(x, y); c.rotate(.5 + Math.sin(t + p.i * 2) * .16 + e * 5); c.scale(z, z);
        c.fillStyle = "rgba(160,40,70,.22)"; c.beginPath(); c.roundRect(-54, -18, 124, 58, 29); c.fill();
        c.fillStyle = "#fff"; c.beginPath(); c.roundRect(-62, -29, 124, 58, 29); c.fill(); c.fillStyle = col[p.i]; c.beginPath(); c.roundRect(-62, -29, 62, 58, [29, 0, 0, 29]); c.fill();
        c.fillStyle = "rgba(255,255,255,.5)"; c.beginPath(); c.roundRect(-44, -20, 86, 9, 5); c.fill();
        c.fillStyle = "#470B19"; c.font = `900 ${en ? 20 : 30}px ${FONT}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(when[p.i][en ? 1 : 0], 29, 3); c.restore();
      }
      if (t - happy < 1.4) { const k = (t - happy) / 1.4; c.globalAlpha = 1 - k; for (let i = 0; i < 5; i++) heart(c, C + (i - 2) * 78, C - 130 - k * 120 - (i % 2) * 34, 24, "#FF4D6D"); c.globalAlpha = 1; }
    },
    move(x, y) { const d = Math.hypot(x, y + .1) || 1, k = Math.min(1, d * 2); look = [x / d * k, (y + .1) / d * k]; },
    tap(x, y, t) { const p = pills.find(p => { const [a, b] = at(p, t); return p.go < 0 && Math.hypot(a - x, b - y) < .19; }); if (p) take(p, t); else if (Math.hypot(x, y - .14) < .57) happy = t; },
    act(t) { const p = pills.find(p => p.go < 0); if (p) take(p, t); else { done = -9; reset(); say(6, "あしたの分です。", "Here are tomorrow’s."); } }
  };
})();

const peppaScene = (() => {
  const M = 48, pts = Array.from({ length: M }, () => ({ r: 1, v: 0 })), shade = ["#57C7FF", "#FFB03A", "#8F7BFF", "#35D29A", "#FF6F59"];
  let cards = [], eaten = 0, gulp = -9, body = { x: .02, y: 0, vx: 0, vy: 0 }, made = 0;
  const rest = a => { let r = .37; const lobe = (m, w, h) => { let d = Math.atan2(Math.sin(a - m), Math.cos(a - m)); r += h * Math.exp(-d * d / w); }; lobe(1.95, .2, .24); lobe(-.75, .8, .07); lobe(.75, .16, -.09); return r; };
  const add = (x, y) => { if (cards.length < 5) cards.push({ x, y, c: made % 5, g: made++ % 4, a: rand(-.4, .4), z: 1 }); };
  add(-.58, -.32); add(.6, .34);
  return {
    bg: "#18141A", ink: "#FFE6EC",
    draw(c, t, dt) {
      const bgd = c.createRadialGradient(C, C, 40, C, C, C); bgd.addColorStop(0, "#3A2731"); bgd.addColorStop(1, "#0D090C"); c.fillStyle = bgd; c.fillRect(0, 0, S, S);
      const hungry = t > 1 && cards.find(k => k.want);
      const tx = hungry ? hungry.x * .72 : Math.sin(t * .5) * .05, ty = hungry ? hungry.y * .72 : Math.cos(t * .4) * .04;
      body.vx += (tx - body.x) * 9 * dt; body.vy += (ty - body.y) * 9 * dt; body.vx *= .955; body.vy *= .955; body.x += body.vx * dt * 2.4; body.y += body.vy * dt * 2.4;
      for (const k of cards) {
        const d = Math.hypot(k.x - body.x, k.y - body.y); k.y += Math.sin(t * 1.3 + k.c) * .012 * dt;
        if (k.want && d < .46) { k.x = mix(k.x, body.x, .12); k.y = mix(k.y, body.y, .12); k.z -= dt * 2.2; if (k.z < .1) { k.dead = 1; eaten++; taste(7); gulp = t; poke(body.x, body.y, 1.8, 6); say(7, `「あとで」に${eaten}本たまりました。`, `${eaten} ${eaten > 1 ? "games" : "game"} saved for later.`); } }
        c.save(); c.translate(C + k.x * C, C + k.y * C); c.rotate(k.a + Math.sin(t + k.c) * .06); c.scale(k.z, k.z);
        c.fillStyle = "rgba(0,0,0,.4)"; c.beginPath(); c.roundRect(-38, -48, 88, 112, 16); c.fill(); c.fillStyle = shade[k.c]; c.beginPath(); c.roundRect(-46, -58, 92, 116, 16); c.fill();
        c.fillStyle = c.strokeStyle = "#fff"; c.lineWidth = 11; c.lineJoin = c.lineCap = "round"; c.beginPath();
        if (k.g === 0) { c.moveTo(-14, -22); c.lineTo(22, 0); c.lineTo(-14, 22); c.closePath(); c.fill(); } else if (k.g === 1) { c.arc(0, 0, 21, 0, TAU); c.stroke(); } else if (k.g === 2) { c.moveTo(-19, -19); c.lineTo(19, 19); c.moveTo(19, -19); c.lineTo(-19, 19); c.stroke(); } else { c.roundRect(-20, -20, 40, 40, 4); c.stroke(); }
        c.restore();
      }
      cards = cards.filter(k => !k.dead);
      const g = 1 + .16 * Math.exp(-(t - gulp) * 3) * Math.cos((t - gulp) * 14) + Math.min(eaten, 12) * .008, XY = [];
      for (let i = 0; i < M; i++) {
        const a = i / M * TAU, p = pts[i]; let want = rest(a) * g;
        if (hungry) { const h = Math.atan2(hungry.y - body.y, hungry.x - body.x), d = Math.atan2(Math.sin(a - h), Math.cos(a - h)); want += .2 * Math.exp(-d * d / .16); }
        const speed = body.vx * Math.cos(a) + body.vy * Math.sin(a); want += clamp(speed * .1, -.05, .05) + Math.sin(a * 3 + t * 1.8) * .008;
        p.v += (want - p.r) * 90 * dt; p.v *= .88; p.r = clamp(p.r + p.v * dt * 3, .15, .8); XY.push([C + (body.x + Math.cos(a) * p.r) * C, C + (body.y + Math.sin(a) * p.r) * C]);
      }
      const shape = (ox, oy) => { c.beginPath(); for (let i = 0; i <= M; i++) { const [x, y] = XY[i % M], [u, v] = XY[(i + 1) % M]; i ? c.quadraticCurveTo(x + ox, y + oy, (x + u) / 2 + ox, (y + v) / 2 + oy) : c.moveTo((x + u) / 2 + ox, (y + v) / 2 + oy); } };
      const bx = C + body.x * C, by = C + body.y * C;
      c.fillStyle = "rgba(0,0,0,.45)"; shape(16, 24); c.fill();
      const f = c.createRadialGradient(bx - 62, by - 78, 10, bx, by, 270); f.addColorStop(0, "#FFC4D2"); f.addColorStop(.35, "#F58BA5"); f.addColorStop(.75, "#D9607F"); f.addColorStop(1, "#8E2C49"); c.fillStyle = f; shape(0, 0); c.fill();
      c.save(); shape(0, 0); c.clip(); c.lineWidth = 22; c.strokeStyle = "rgba(90,15,40,.28)"; shape(-9, -11); c.stroke();
      c.fillStyle = "rgba(255,255,255,.62)"; c.translate(bx - 62, by - 92); c.rotate(-.5); c.beginPath(); c.ellipse(0, 0, 44, 17, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(-58, 26, 11, 9, 0, 0, TAU); c.fill(); c.restore();
    },
    move(x, y, vx, vy) { if (Math.hypot(x - body.x, y - body.y) < .5) { body.vx += vx * .06; body.vy += vy * .06; } },
    tap(x, y) { const k = cards.find(k => Math.abs(k.x - x) < .14 && Math.abs(k.y - y) < .17); if (k) k.want = 1; else if (Math.hypot(x - body.x, y - body.y) < .42) { for (const p of pts) p.v += rand(-.6, .6); } else { add(x, y); cards.at(-1).want = 1; } },
    act() { const k = cards.find(k => !k.want); if (k) k.want = 1; const a = rand(0, TAU); add(Math.cos(a) * .66, Math.sin(a) * .66); if (!k) cards.at(-1).want = 1; }
  };
})();

const endScene = (() => {
  const blue = "#24458F", gold = "#C8922B";
  // One brushstroke around the name, clockwise from the foot of the cup, running dry at the end
  const ring = document.createElement("canvas"); ring.width = ring.height = S;
  {
    const c = ring.getContext("2d"), from = Math.PI * .56, turn = TAU * .985, hairs = 15; let seed = 7;
    const dice = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    c.strokeStyle = blue; c.lineCap = "round"; c.lineWidth = 1.9;
    for (let j = 0; j < hairs; j++) {
      const side = j / (hairs - 1) * 2 - 1, start = dice() * .012, stop = 1 - dice() * .07 - Math.abs(side) * .02, ph = dice() * TAU; let lift = 0;
      c.beginPath();
      for (let i = 0, pen = false; i <= 720; i++) {
        const u = i / 720, a = from + u * turn, dry = clamp((u - .62) / .38);
        if (lift > 0) lift--; else if (dice() < dry * dry * .05) lift = 4 + dice() * 26 * dry;
        if (u < start || u > stop || lift > 0) { pen = false; continue; }
        const half = (8.5 - 3 * Math.sin(u * Math.PI) + 1.2 * Math.sin(u * 17)) * smooth(u / .012 + .45) * (1 - .3 * dry);
        const r = S * .37 * (1 + .012 * Math.sin(a * 2 + .6) - .018 * u) + side * half + Math.sin(u * 60 + ph) * .5;
        c[pen ? "lineTo" : "moveTo"](C + Math.cos(a) * r, C + Math.sin(a) * r); pen = true;
      }
      c.stroke();
    }
  }
  // Kintsugi: cracks mended with gold, for a visitor who tried every cup
  const cracks = [[[-.99, -.2], [-.8, -.12], [-.72, -.2], [-.5, -.1]], [[.35, -.95], [.3, -.78], [.4, -.68], [.33, -.52]], [[.96, .35], [.8, .3], [.72, .4], [.5, .34]], [[-.3, .97], [-.24, .8], [-.33, .7], [-.22, .5]]];
  let mended = -1;
  return {
    bg: "#DDE9A8", ink: "#1A260C",
    draw(c, t) {
      const g = c.createRadialGradient(C * .9, C * .85, 30, C, C, C); g.addColorStop(0, "#FBF9F0"); g.addColorStop(1, "#D9D5C2"); c.fillStyle = g; c.fillRect(0, 0, S, S);
      const all = did.size === APPS; if (all && mended < 0) mended = t;
      c.lineCap = c.lineJoin = "round";
      if (all) {
        const k = paused ? 1 : clamp((t - mended) / 2.2); c.save(); c.setLineDash([k * 420, 999]);
        for (const [w, f] of [[13, "#9A6A16"], [9, gold], [3, "#F6DB8C"]]) { c.lineWidth = w; c.strokeStyle = f; for (const l of cracks) { c.beginPath(); l.forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](C + x * C, C + y * C)); c.stroke(); } }
        c.restore();
      }
      c.globalAlpha = .92; c.drawImage(ring, 0, 0); c.fillStyle = c.strokeStyle = blue; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.font = `900 72px ${FONT}`; c.fillText("SUNOSUNO", C, C + 96);
      c.lineWidth = 12; c.beginPath(); c.moveTo(C - 56, C - 46); c.lineTo(C + 56, C - 46); c.bezierCurveTo(C + 56, C, C + 34, C + 14, C, C + 14); c.bezierCurveTo(C - 34, C + 14, C - 56, C, C - 56, C - 46); c.stroke();
      c.lineWidth = 9; c.beginPath(); c.moveTo(C + 18, C - 124); c.bezierCurveTo(C - 17, C - 132, C - 24, C - 100, C, C - 95); c.bezierCurveTo(C + 24, C - 90, C + 14, C - 62, C - 18, C - 70); c.stroke(); c.globalAlpha = 1;
    }
  };
})();
function tally() {
  const names = en ? ["Fish", "Himeji", "Sky City", "Simple Running", "Clarify", "Kartee", "Peppa"] : ["Fish", "姫路", "空中都市", "Simple Running", "Clarify", "Kartee", "Peppa"], ids = ["fish", "himeji", "skycity", "running", "clarify", "kartee", "peppa"], left = [1, 2, 3, 4, 5, 6, 7].filter(n => !did.has(n)), p = $("#tally");
  if (!left.length) { p.textContent = en ? "You tried all seven. The cup is mended with gold, just for you." : "7杯とも、味わいましたね。お礼に、器を金で継いでおきました。"; return; }
  p.textContent = en ? `You tried ${did.size} of 7 cups. Still waiting: ` : `7杯のうち${did.size}杯を味わいました。まだなのは、`;
  left.forEach((n, i) => { const a = document.createElement("a"); a.href = "#" + ids[n - 1]; a.textContent = names[n - 1]; p.append(i ? (en ? ", " : "、") : "", a); });
  p.append(en ? "." : "です。");
}
const scenes = [teaScene, fishScene, himejiScene, skyScene, runScene, clarifyScene, karteeScene, peppaScene, endScene], END = scenes.length - 1;

/* ---------- the cup itself ---------- */
let canvas = $("#cup"), gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
const layers = [0, 1].map(() => { const c = document.createElement("canvas"); c.width = c.height = S; return c.getContext("2d"); });
let U = {}, flat = null;
if (gl) {
  const vs = `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0,1);}`, fs = `#version 300 es
precision highp float;uniform vec2 res,ctr,tilt;uniform float R,T,level,m,steam,px;uniform vec3 bg;uniform sampler2D A,B,W;out vec4 o;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
float dots(vec2 p,float keep){vec2 i=floor(p),f=fract(p);float a=h(i),b=h(i+31.7),k=h(i+77.1);return step(keep,k)*smoothstep(.09+.17*fract(k*31.),.0,length((f-vec2(.3+.4*a,.3+.4*b))*vec2(1.,.8+.5*a)));}
void main(){
 vec2 f=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y),p=(f-ctr)/R;float aa=1.6/R;
 vec2 L=normalize(vec2(-.62,-.78));
 vec3 col=bg*(1.035-.09*length(f/res-vec2(.28,.1)))+(h(f*.37)-.5)*.007;
 vec2 s=p-vec2(.17,.25);float sh=smoothstep(1.42,.72,length(s));col*=1.-.42*sh*sh;
 col*=1.-.35*smoothstep(1.1,.94,length(p-vec2(.04,.12)));
 float an=atan(p.y,p.x),r=length(p)+.006*sin(an*3.+1.)+.004*sin(an*5.+2.4);vec2 d=p/max(length(p),.001);
 vec3 glaze=vec3(.965,.955,.915),iron=vec3(.42,.28,.17);
 // outer wall seen below the rim
 vec2 w=p-vec2(.035,.095)-tilt*.10;float wr=length(w);
 vec3 wall=glaze*(.63+.2*dot(normalize(w+1e-4),L));wall*=.94+.08*n(w*9.);wall=mix(wall,wall*bg*1.5,.45);wall=mix(wall,wall*iron*1.5,dots(w*24.,.6)*.7);
 col=mix(wall,col,smoothstep(.965-aa,.965+aa,wr));
 float speck=dots(p*30.,.62)*.62+dots(p*13.+4.,.8)*.5;
 if(r<1.+aa){
  float x=(r-.955)/.045;vec3 rim=glaze*(.93+.17*x*dot(d,L));
  rim+=.5*pow(max(0.,1.-abs(x-.35*dot(d,L))),6.)*smoothstep(.2,1.,abs(dot(d,L)))*.5;
  rim=mix(rim,vec3(.60,.42,.25),(.35+.3*n(vec2(an*7.,2.)))*smoothstep(.62,.1,abs(x)));
  rim=mix(rim,iron,speck*.8);
  float dep=1.-level,tr=mix(.60,.885,pow(max(level,0.),.8));vec2 tc=tilt*(.05+.22*dep)+vec2(-.01,-.03)*dep;
  vec2 q=(p-tc)/tr;float rq=length(q);vec3 c;
  // inner wall
  float t=clamp((r-tr)/max(.91-tr,.02),0.,1.);
  vec3 inn=glaze*vec3(1.,.975,.93)*(.89-(.2-.08*smoothstep(.6,1.,1.-level))*dot(d,L));inn*=mix(.72,1.,t);
  float shade=smoothstep(.70,1.05,length(p-L*-.0+L*-.0-(-L)*(.12+.2*dep)));
  inn*=1.-(.34-.16*smoothstep(.6,1.,dep))*shade;inn=mix(inn,inn*iron*1.5,speck*.8);
  inn*=1.-.22*smoothstep(.06,.0,abs(r-mix(.9,tr,.0)-.012))*step(tr,r)*dep;
  c=inn;
  if(rq<1.+aa/tr){
   float wet=smoothstep(.02,.2,level);vec2 g=texture(W,q*.5+.5).xy*wet;vec2 uv=clamp(q*.5+.5-g*.055,.002,.998);
   vec3 tea;float nz=(m>0.&&m<1.)?fbm(q*2.6+T*.2):0.;float e=m*1.75-.1,k=rq+nz*.5;
   if(m<=0.)tea=texture(A,uv).rgb;else if(m>=1.)tea=texture(B,uv).rgb;
   else{float mm=smoothstep(e+.03,e-.03,k);tea=mix(texture(A,uv).rgb,texture(B,uv).rgb,mm);tea+=.35*smoothstep(.09,.0,abs(k-e))*wet;}
   vec3 N=normalize(vec3(-g*1.7,1.));vec3 H=normalize(vec3(L.x*.75,L.y*.75,1.5));
   tea+=wet*(.75*pow(max(dot(N,normalize(vec3(L*.62,1.))),0.),90.)+.5*(dot(N.xy,L)));
   float sd=smoothstep(.80,1.12,length(q-(-L)*(.10+.12*dep)));tea*=1.-(.5-.22*smoothstep(.6,1.,dep))*sd;
   tea*=1.-.42*smoothstep(.90,1.,rq)*wet;tea+=.32*wet*smoothstep(.022,.0,abs(rq-.984))*(.5-.5*dot(q,L));
   c=mix(tea,c,smoothstep(1.-aa/tr,1.+aa/tr,rq));
  }
  c=mix(c,rim,smoothstep(.91-aa,.91+aa,r));
  col=mix(c,col,smoothstep(1.-aa,1.+aa,r));
 }
 if(steam>.01){
  vec2 u=p*vec2(1.5,1.05)+vec2(0,T*.16);vec2 wv=vec2(fbm(u+T*.05),fbm(u+4.7-T*.04));float st=fbm(u+wv*1.9);
  float a=smoothstep(.36,.66,st)*smoothstep(1.2,.1,length((p-vec2(.0,-.3))*vec2(1.,.8)));col=mix(col,vec3(1.,1.,.97),a*steam);
 }
 o=vec4(col,1);
}`;
  const pr = gl.createProgram();
  for (const [k, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); gl.attachShader(pr, s); }
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(pr)); gl = null; const c = canvas.cloneNode(); canvas.replaceWith(c); canvas = c; }
  if (gl) { gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  for (const n of "res ctr tilt R T level m steam bg A B W".split(" ")) U[n] = gl.getUniformLocation(pr, n);
  ["A", "B", "W"].forEach((n, i) => {
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.uniform1i(U[n], i);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
  }); }
}
if (!gl) { document.body.classList.add("nogl"); canvas.width = canvas.height = S; flat = canvas.getContext("2d"); }

/* ---------- layout, scroll, pointer ---------- */
const still = matchMedia("(prefers-reduced-motion: reduce)"), sections = $$(".scene"), menu = $("#menu"), texts = $$(".txt");
let vw = 0, vh = 0, ch = 0, ratio = 1, quality = 1, cup = { x: 0, y: 0, r: 1 }, seats = [], tops = [], menuTop = 0;
// Follows the "reduce motion" setting of the device
let paused = still.matches, awake = 0, time = 0, last = 0, raf = 0, at = 0, tilt = [0, 0], aim = [0, 0], slow = 0, idle = 1.5;
function layout() {
  vw = document.documentElement.clientWidth; vh = innerHeight; ch = canvas.clientHeight || vh; ratio = Math.min(devicePixelRatio || 1, vw < 700 ? 2 : 1.75) * quality;
  const tall = vw < 760 || vw <= vh;
  if (gl) { canvas.width = vw * ratio | 0; canvas.height = ch * ratio | 0; gl.viewport(0, 0, canvas.width, canvas.height); }
  // On a phone the cup sits in whatever room the words of that scene leave above them
  seats = texts.map(t => {
    if (!tall) return { x: vw * .715, y: vh * .52, r: Math.min(vh * .47, vw * .27) };
    const room = t.firstElementChild.offsetTop - 14, r = Math.max(Math.min(vw, vh) * .2, Math.min(vw * .44, vh * .27, (room - 66) / 2.12));
    return { x: vw * .5, y: Math.min(room - r * 1.09, 66 + r + (room - 66 - r * 2.12) * .5), r };
  });
  tops = sections.map(s => s.offsetTop); menuTop = menu.offsetTop; wake(.5);
}
function place() {
  let i = 0; while (i < tops.length - 1 && scrollY >= tops[i + 1]) i++;
  const span = (tops[i + 1] ?? menuTop) - tops[i], k = i < tops.length - 1 ? smooth(((scrollY - tops[i]) / span - .42) / .42) : 0;
  at = i + k; const a = seats[i], b = seats[i + 1] || a; cup = { x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), r: mix(a.r, b.r, k) }; return [i, k];
}
// The cup empties a little with every app, and is empty at the end
const full = () => clamp(at >= END - 1 ? .42 * (END - at) : 1 - at * .58 / (END - 1));
let shown = "";
function dress(i, k) {
  const a = scenes[i], b = scenes[Math.min(i + 1, END)], A = hex(a.bg), B = hex(b.bg), col = A.map((v, j) => Math.round(mix(v, B[j], k)));
  const key = i + ":" + k.toFixed(3); if (key === shown) return col; shown = key;
  const st = document.body.style; st.setProperty("--bg", `rgb(${col})`); st.setProperty("--ink", k < .5 ? a.ink : b.ink);
  texts.forEach((t, j) => { const o = j === i ? 1 - clamp(k * 2.6) : j === i + 1 ? clamp((k - .55) * 2.6) : 0; t.style.opacity = o; t.classList.toggle("off", o < .3); });
  return col;
}
function render(dt) {
  const [i, k] = place(), col = dress(i, k);
  document.body.classList.toggle("away", scrollY > menuTop - 60);
  const n = i + 1;
  if (k < 1) scenes[i].draw(layers[0], time, dt);
  if (k > 0 && scenes[n]) scenes[n].draw(layers[1], time, dt);
  if (!gl) { flat.drawImage(layers[k > .5 ? 1 : 0].canvas, 0, 0); return; }
  slopes();
  gl.activeTexture(gl.TEXTURE0); if (k < 1) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, layers[0].canvas);
  gl.activeTexture(gl.TEXTURE1); if (k > 0) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, layers[1].canvas);
  gl.activeTexture(gl.TEXTURE2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, N, N, 0, gl.RG, gl.FLOAT, slope);
  gl.uniform2f(U.res, canvas.width, canvas.height); gl.uniform2f(U.ctr, cup.x * ratio, cup.y * ratio); gl.uniform1f(U.R, cup.r * ratio);
  gl.uniform2f(U.tilt, tilt[0], tilt[1]); gl.uniform1f(U.T, time); gl.uniform1f(U.level, full()); gl.uniform1f(U.m, k);
  gl.uniform1f(U.steam, clamp(1 - at) * .8); gl.uniform3f(U.bg, ...col.map(v => v / 255)); gl.drawArrays(gl.TRIANGLES, 0, 3);
}
function frame(ts) {
  raf = 0; const gap = ts - last; last = ts; const dt = Math.min(.04, gap / 1000); awake = Math.max(0, awake - dt);
  if (!paused || awake > 0) {
    time += dt; for (let i = 0; i < 2; i++) tilt[i] += (aim[i] - tilt[i]) * Math.min(1, dt * 5);
    for (let i = 0; i < (dt > .022 ? 2 : 1); i++) ripple();
    if (!paused && (idle -= dt) < 0) { idle = rand(2.2, 4.5); const a = rand(0, TAU), r = rand(0, .7); if (at < END - .5) poke(Math.cos(a) * r, Math.sin(a) * r, .55, 3); }
  }
  render(paused && !awake ? 0 : dt);
  if (gap > 30 && gap < 200) { if (++slow > 45 && quality > .55) { quality *= .8; slow = 0; layout(); } } else slow = Math.max(0, slow - 1);
  go();
}
function go() { if (!raf && !document.hidden && scrollY < menuTop && (!paused || awake > 0)) { raf = requestAnimationFrame(frame); } }
function wake(s = .1) { awake = Math.max(awake, s); if (!raf) last = performance.now(); go(); }
const spot = e => { const lv = full(), tr = mix(.6, .885, lv ** .8); return [(e.clientX - cup.x) / (cup.r * tr), (e.clientY - cup.y) / (cup.r * tr)]; };
let prev = null;
addEventListener("pointermove", e => {
  if (still.matches) aim = [0, 0]; else if (e.pointerType === "mouse" || touch) aim = [clamp((e.clientX - cup.x) / vw, -1, 1) * -.5, clamp((e.clientY - cup.y) / vh, -1, 1) * -.5];
  const [x, y] = spot(e), t = performance.now(), live = scenes[Math.round(at)];
  if (live === karteeScene) live.move(x, y, 0, 0);
  if (Math.hypot(x, y) < 1 && scrollY < menuTop - vh * .5) {
    if (prev) { const dt = Math.max(8, t - prev[2]) / 1000, vx = clamp((x - prev[0]) / dt, -6, 6), vy = clamp((y - prev[1]) / dt, -6, 6); live.move?.(x, y, vx, vy); poke(x, y, Math.min(.24, Math.hypot(vx, vy) * .045), 2.6); wake(2); }
    prev = [x, y, t];
  } else prev = null;
}, { passive: true });
// Stirring with the button held down must not select the words beside the cup
document.addEventListener("selectstart", e => { if (prev) e.preventDefault(); });
const words = e => e.target.closest?.("a,button,input,label,header,.menu,footer") || scrollY > menuTop - vh * .4;
let tapped = -1e4;
function tap(e) {
  const [x, y] = spot(e); if (Math.hypot(x, y) > .97) return;
  const i = Math.round(at); if (i < END) poke(x, y, 2.2, 4); scenes[i].tap?.(x, y, time); wake(4);
}
addEventListener("click", e => { if (!words(e) && performance.now() - tapped > 700) tap(e); });

// A finger on the tea stirs it, as the mouse does, instead of scrolling the page. A quick straight flick up or down still moves on to the next scene.
let touch = null;
// While a finger is on the tea, holding it still must not select the words nearby
const lift = () => { touch = prev = null; aim = [0, 0]; document.body.classList.remove("stir"); };
addEventListener("touchstart", e => {
  lift(); const f = e.touches[0]; if (e.touches.length > 1 || words(e) || at > END - .5) return;
  const [x, y] = spot(f); if (Math.hypot(x, y) >= 1) return;
  const t = performance.now(); touch = { x: f.clientX, y: f.clientY, px: f.clientX, py: f.clientY, t, way: 0 }; prev = [x, y, t]; document.body.classList.add("stir"); poke(x, y, .5, 3); wake(2);
}, { passive: true });
addEventListener("touchmove", e => {
  if (!touch) return; if (!e.cancelable) return lift();
  e.preventDefault(); const f = e.touches[0]; touch.way += Math.hypot(f.clientX - touch.px, f.clientY - touch.py); touch.px = f.clientX; touch.py = f.clientY;
}, { passive: false });
addEventListener("touchend", e => {
  const a = touch; lift(); if (!a) return;
  const f = e.changedTouches[0], dx = f.clientX - a.x, dy = f.clientY - a.y, held = performance.now() - a.t;
  if (a.way < 10) { if (held < 500) { tapped = performance.now(); tap(f); } }
  else if (held < 350 && Math.abs(dy) > 44 && Math.abs(dy) > Math.abs(dx) * 2 && a.way < Math.abs(dy) * 1.35) {
    const to = dy < 0 ? tops.find(v => v > scrollY + 20) : tops.findLast(v => v < scrollY - 20); if (to !== undefined) scrollTo({ top: to, behavior: still.matches ? "instant" : "smooth" });
  }
});
addEventListener("touchcancel", lift);
$$("[data-act]").forEach(b => b.addEventListener("click", () => { scenes[+b.dataset.act].act(time); wake(5); }));
$("#brew").addEventListener("click", () => { teaScene.next(time); wake(3); });
$("#burn").addEventListener("submit", e => { e.preventDefault(); clarifyScene.act(time); wake(5); });
$("#worry").addEventListener("input", () => { poke(rand(-.3, .3), rand(-.1, .1), .35, 3); wake(1); });
addEventListener("scroll", () => { document.body.classList.toggle("away", scrollY > menuTop - 60); wake(.12); }, { passive: true });
addEventListener("resize", layout); document.addEventListener("visibilitychange", () => { last = performance.now(); go(); });

// Tabbing into a scene that is still faded out brings that scene fully into view
document.addEventListener("focusin", e => { const t = e.target.closest?.(".txt"); if (t && +getComputedStyle(t).opacity < .95) scrollTo({ top: t.parentNode.offsetTop + 10, behavior: "instant" }); });
still.addEventListener("change", () => { paused = still.matches; wake(.1); });
teaScene.serve(); layout(); document.fonts?.ready.then(() => { layout(); wake(1); });
}
