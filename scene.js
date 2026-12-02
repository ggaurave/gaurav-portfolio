/* =========================================================
   scene.js — a tiny pixel city that follows the real sky over India.
   ---------------------------------------------------------
   • Sun and moon move with the actual time in India (IST).
   • The page colours fade through dawn, day, golden hour, dusk and night.
   • Click the sun/moon (or press "t") to flip light/dark; click again to
     go back to following real time.
   • Pixel-Gaurav sits on a bench with his laptop and a banana.
     Tap him (or the avatar photo) for a banana burst.
   Preview another hour with  ?hour=19.5
   ========================================================= */
(function () {
  "use strict";
  var canvas = document.getElementById("scene");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  var main = document.getElementById("main");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var rand = Math.random;

  /* ---------------- Sprites ---------------- */
  // H hair, K skin, n eyes, m mouth, T t-shirt, L laptop, y banana logo, P pants, S shoes
  var GAURAV = [
    "....HHHHH....", "..HHHHHHHHH..", ".HHHHHHHHHHH.", ".HHKKKKKKKHH.", ".HKKKKKKKKKH.",
    "..KKnKKKnKK..", "..KKKKKKKKK..", "...KKmmmKK...", "....KKKKK....", "..TTTTTTTTT..",
    ".TTTTTTTTTTT.", ".TTLLLLLLLTT.", ".KTLLLyLLLTK.", ".KTLLLLLLLTK.", "..PPPPPPPPP..",
    "..PP.....PP..", "..SS.....SS.."
  ];
  var BANANA = [".......B", "......YB", ".....YY.", "Y...YYY.", "YYYYYYY.", ".YYYY..."];
  var TREE_ROUND = [
    "...FFFFF...", ".FFFFFFFFF.", "FFFFFFFFFFF", "FFFFFFFFFFF", "FFFFFFFFFFF", ".FFFFFFFFF.",
    "..FFFFFFF..", "....TTT....", ".....T.....", ".....T.....", ".....T.....", ".....T.....", "....TTT...."
  ];
  var TREE_PALM = [
    "..FF...FF..", ".FFFF.FFFF.", "FF..FFF..FF", "F...FTF...F", ".....T.....", ".....T.....",
    "....T......", "....T......", "....T......", ".....T.....", ".....T.....", "....TTT...."
  ];
  var LAMP = ["QQQ", ".Q.", ".Q.", ".Q.", ".Q.", ".Q.", ".Q.", ".Q.", ".Q.", ".Q.", "QQQ"];
  var KITE = ["...R...", "..RRY..", ".RRRYY.", "RRRRYYY", ".RRRYY.", "..RRY..", "...R..."];
  var BIRD = [["#...#", ".#.#."], [".....", "##.##"]];

  /* ---------------- Sky maths (India) ---------------- */
  var LAT = 19.42, LON = 72.82, D2R = Math.PI / 180, R2D = 180 / Math.PI;
  function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function lr(a, b, f) { return a + (b - a) * f; }
  function lerp3(a, b, f) { return [lr(a[0], b[0], f), lr(a[1], b[1], f), lr(a[2], b[2], f)]; }
  function lerp4(a, b, f) { return [lr(a[0], b[0], f), lr(a[1], b[1], f), lr(a[2], b[2], f), lr(a[3], b[3], f)]; }
  function rgb(c) { return "rgb(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + ")"; }
  function rgba(c, m) { return "rgba(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + "," + (c[3] * (m == null ? 1 : m)).toFixed(3) + ")"; }
  function norm180(x) { x = ((x + 180) % 360 + 360) % 360 - 180; return x; }

  var HOUR = null;
  try { var q = new URLSearchParams(location.search); if (q.has("hour")) HOUR = parseFloat(q.get("hour")); } catch (e) {}

  function now() {
    if (HOUR != null && !isNaN(HOUR)) {
      var d = new Date(), ist = new Date(d.getTime() + 5.5 * 3600000);
      return new Date(Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate()) + (HOUR - 5.5) * 3600000);
    }
    return new Date();
  }
  function sky() {
    var d = now();
    var n = (d - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5;
    var decl = -23.44 * Math.cos(2 * Math.PI / 365 * (n + 10));
    var B = 2 * Math.PI * (n - 81) / 364;
    var eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
    var ut = d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600;
    var Hs = norm180(15 * (ut + LON / 15 + eot / 60 - 12));
    var la = LAT * D2R, de = decl * D2R;
    var salt = Math.asin(Math.sin(la) * Math.sin(de) + Math.cos(la) * Math.cos(de) * Math.cos(Hs * D2R)) * R2D;
    // Moon: phase from a known new moon; it trails the sun by its elongation.
    var p = (((d - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 / 29.530588) % 1 + 1) % 1;
    var Hm = norm180(Hs - p * 360);
    var malt = Math.asin(Math.cos(la) * Math.cos(Hm * D2R)) * R2D;
    return { sun: { alt: salt, H: Hs, rising: Hs < 0 }, moon: { alt: malt, H: Hm, k: (1 - Math.cos(2 * Math.PI * p)) / 2, wax: p < 0.5 } };
  }
  function istHour() { var d = now(); return ((d.getUTCHours() + d.getUTCMinutes() / 60 + 5.5) % 24); }
  window.__istHour = istHour;

  /* ---------------- Palettes ---------------- */
  var DAY = {
    houses: [[196, 122, 118], [204, 154, 86], [96, 146, 144], [112, 122, 156], [192, 172, 140], [172, 100, 76]], houseA: 0.38,
    win: [255, 214, 140, 0], tank: [70, 78, 92, 0.42], ground: [130, 110, 92, 0.22],
    F: [86, 116, 74, 0.55], T: [110, 84, 60, 0.6], Q: [80, 80, 90, 0.5], glow: [255, 210, 120, 0],
    H: [26, 24, 28, 0.95], K: [178, 120, 84, 0.95], n: [28, 22, 22, 0.95], m: [150, 80, 70, 0.95],
    Tt: [58, 98, 176, 0.92], L: [186, 188, 194, 0.95], y: [242, 204, 62, 1], P: [50, 54, 64, 0.92], S: [30, 30, 34, 0.94],
    Y: [242, 204, 62, 0.98], B: [110, 80, 40, 0.95], bench: [120, 88, 62, 0.7],
    R: [222, 72, 82, 0.9], Ky: [250, 200, 60, 0.9], string: [90, 90, 100, 0.35], bird: [60, 60, 70, 0.6],
    sun: [236, 172, 70, 0.95], moon: [150, 152, 164, 0.8], cloud: [150, 150, 165, 0.30], star: [240, 236, 214, 0]
  };
  var NIGHT = {
    houses: [[206, 132, 128], [212, 166, 104], [116, 166, 164], [134, 144, 182], [204, 186, 156], [190, 120, 96]], houseA: 0.30,
    win: [255, 214, 140, 0.85], tank: [150, 156, 170, 0.32], ground: [160, 150, 136, 0.18],
    F: [96, 124, 88, 0.5], T: [124, 96, 72, 0.55], Q: [150, 150, 160, 0.5], glow: [255, 210, 120, 0.22],
    H: [30, 28, 32, 0.95], K: [196, 140, 104, 0.95], n: [30, 24, 24, 0.95], m: [170, 100, 90, 0.95],
    Tt: [86, 122, 196, 0.92], L: [140, 142, 150, 0.95], y: [255, 220, 90, 1], P: [66, 70, 80, 0.92], S: [36, 36, 40, 0.94],
    Y: [250, 214, 80, 0.98], B: [130, 96, 52, 0.95], bench: [140, 108, 80, 0.6],
    R: [222, 72, 82, 0], Ky: [250, 200, 60, 0], string: [160, 160, 170, 0], bird: [60, 60, 70, 0],
    sun: [236, 172, 70, 0.95], moon: [236, 232, 214, 0.92], cloud: [120, 124, 136, 0.28], star: [240, 236, 214, 0.9]
  };
  var KEYS = Object.keys(DAY).filter(function (k) { return k !== "houses" && k !== "houseA"; });
  var NOTINT = { sun: 1, moon: 1, star: 1, win: 1, glow: 1, y: 1 };

  // Keyframes keyed on sun altitude. bg = page colour, light = ambient tint.
  var PN = { night: 1, light: [255, 255, 255], amt: 0, bg: [16, 17, 22] };
  var PD = { night: 0, light: [255, 255, 255], amt: 0, bg: [244, 239, 226] };
  var RISE = [
    { alt: -12, p: PN },
    { alt: -8, p: { night: 0.85, light: [90, 110, 200], amt: 0.3, bg: [30, 34, 64] } },
    { alt: -4, p: { night: 0.55, light: [160, 140, 210], amt: 0.4, bg: [52, 48, 92] } },
    { alt: 0, p: { night: 0.15, light: [255, 200, 150], amt: 0.45, bg: [250, 224, 198] } },
    { alt: 7, p: { night: 0.05, light: [255, 244, 226], amt: 0.15, bg: [244, 238, 222] } },
    { alt: 16, p: PD }
  ];
  var SET = [
    { alt: -12, p: PN },
    { alt: -8, p: { night: 0.88, light: [80, 96, 190], amt: 0.34, bg: [26, 30, 58] } },
    { alt: -4, p: { night: 0.55, light: [210, 120, 150], amt: 0.45, bg: [66, 42, 70] } },
    { alt: 0, p: { night: 0.18, light: [255, 160, 110], amt: 0.5, bg: [252, 214, 186] } },
    { alt: 7, p: { night: 0.05, light: [255, 236, 204], amt: 0.2, bg: [247, 235, 212] } },
    { alt: 16, p: PD }
  ];
  function phase(alt, rising) {
    var s = rising ? RISE : SET, i;
    if (alt <= s[0].alt) return s[0].p;
    if (alt >= s[s.length - 1].alt) return s[s.length - 1].p;
    for (i = 0; i < s.length - 1; i++) if (alt >= s[i].alt && alt <= s[i + 1].alt) {
      var f = (alt - s[i].alt) / (s[i + 1].alt - s[i].alt), a = s[i].p, b = s[i + 1].p;
      return { night: lr(a.night, b.night, f), amt: lr(a.amt, b.amt, f), light: lerp3(a.light, b.light, f), bg: lerp3(a.bg, b.bg, f) };
    }
    return PD;
  }
  function tint(c, L, a) { var o = [c[0] + (c[0] * L[0] / 255 - c[0]) * a, c[1] + (c[1] * L[1] / 255 - c[1]) * a, c[2] + (c[2] * L[2] / 255 - c[2]) * a]; if (c.length > 3) o.push(c[3]); return o; }
  function rl(c) { var o = 0, w = [0.2126, 0.7152, 0.0722]; for (var i = 0; i < 3; i++) { var v = c[i] / 255; o += w[i] * (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); } return o; }
  function cr(a, b) { var x = rl(a), y = rl(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function fade(ink, bg, f, min) { while (f > 0 && cr(lerp3(ink, bg, f), bg) < min) f -= 0.02; return lerp3(ink, bg, Math.max(0, f)); }

  /* ---------------- Theme mode ---------------- */
  function mode() { try { var t = localStorage.getItem("theme"); if (t === "light" || t === "dark") return t; } catch (e) {} return "auto"; }
  var C = null, NF = 0, darkReal = false;

  /* ---------------- State ---------------- */
  var W = 0, H = 0, dpr = 1, PX = 4, CP = 5, isMobile = false;
  var groundY = 0, safeL = -1, safeR = -1, GUT = 24, contentTop = 0;
  var sunR = 22, bSun = null, bMoon = null, bodyX = 0, bodyY = 0, SX = 0, SY = 0, MX = 0, MY = 0;
  var city = document.createElement("canvas"), cctx = city.getContext("2d");
  var buildings = [], trees = [], lamps = [], clouds = [], stars = [], birds = [], bursts = [];
  var gBox = null, kite = null;

  function srng(s) { return function () { s |= 0; s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function inSafe(x) { return x >= safeL - GUT && x <= safeR + GUT; }

  function applyPalette() {
    var s = sky(), m = mode(), alt, rising;
    darkReal = phase(s.sun.alt, s.sun.rising).night >= 0.5;
    if (m === "light") { alt = 20; rising = false; }
    else if (m === "dark") { alt = -15; rising = false; }
    else { alt = s.sun.alt; rising = s.sun.rising; }
    var ph = phase(alt, rising), n = ph.night, k;
    C = { houses: [], houseA: lr(DAY.houseA, NIGHT.houseA, n) };
    for (k = 0; k < DAY.houses.length; k++) C.houses.push(tint(lerp3(DAY.houses[k], NIGHT.houses[k], n), ph.light, ph.amt));
    for (k = 0; k < KEYS.length; k++) {
      var key = KEYS[k], c = lerp4(DAY[key], NIGHT[key], n);
      if (!NOTINT[key]) c = tint(c, ph.light, ph.amt);
      C[key] = c;
    }
    NF = n;
    var white = [242, 241, 236], ink = [18, 18, 20];
    var light = cr(white, ph.bg) > cr(ink, ph.bg), pri = light ? white : ink;
    var ds = document.documentElement.style;
    ds.setProperty("--bg", rgb(ph.bg));
    ds.setProperty("--text-primary", rgb(pri));
    ds.setProperty("--text-secondary", rgb(fade(pri, ph.bg, light ? 0.18 : 0.38, 4.6)));
    ds.setProperty("--text-tertiary", rgb(fade(pri, ph.bg, light ? 0.36 : 0.55, 3.4)));
    ds.setProperty("--accent", light ? "#F2C14E" : "#D9961C");
    document.documentElement.setAttribute("data-dark", light ? "1" : "0");
    window.dispatchEvent(new Event("theme:changed"));

    // Sun & moon placement: the sun always sits on the LEFT, the moon on the RIGHT.
    // Which one shows (and how bright) follows India time, or your manual flip.
    var night = m === "dark" || (m === "auto" && n >= 0.5);
    if (night) {
      bSun = null;
      bMoon = { x: MX, y: MY, a: 1, k: Math.max(0.35, s.moon.k), wax: s.moon.wax };
      bodyX = MX; bodyY = MY;
    } else {
      var glow = m === "auto" ? Math.max(0.45, clamp01((s.sun.alt + 4) / 10)) : 1;
      bSun = { x: SX, y: SY, a: glow };
      bMoon = null;
      bodyX = SX; bodyY = SY;
    }
    placeToggle();
    paintCity();
  }
  function skyXY(alt, Hdeg) {
    var top = Math.max(16, H * 0.05) + sunR, hor = Math.max(top + 40, Math.min(H * 0.26, contentTop + 120));
    return { x: Math.round(W * 0.1 + W * 0.8 * clamp01((Hdeg + 100) / 200)), y: Math.round(hor + (top - hor) * clamp01(alt / 60)) };
  }
  // On phones the sun/moon sits at the top of the page and scrolls away with it
  // (so it never covers text). On bigger screens it stays put in the side margin.
  var blurbEl = null;
  function skyOffset() {
    if (!isMobile) return 0;
    blurbEl = blurbEl || document.getElementById("blurb");
    return (blurbEl && blurbEl.classList.contains("open")) ? blurbEl.scrollTop : window.scrollY;
  }
  function placeToggle(off) {
    var b = document.getElementById("theme"); if (!b) return;
    var pad = 12; off = off || 0;
    b.style.left = (bodyX - sunR - pad) + "px"; b.style.top = (bodyY - sunR - pad - off) + "px";
    b.style.visibility = (bodyY + sunR - off < 0) ? "hidden" : "visible";
    b.style.width = b.style.height = (2 * (sunR + pad)) + "px"; b.style.right = "auto";
    var m = mode();
    b.setAttribute("aria-label", "Theme: " + m);
    b.title = (m === "auto" ? "Following India time" : "Pinned " + m) + " — click to " + (m === "auto" ? "flip light/dark" : "follow India time again") + " (press t)";
  }

  /* ---------------- Build the city ---------------- */
  function build() {
    buildings = []; trees = []; lamps = [];
    var R = srng(19042024);
    if (!isMobile) {
      var x = -R() * 20;
      while (x < W) {
        var w = (8 + Math.floor(R() * 7)) * PX, h = (14 + Math.floor(R() * 20)) * PX;
        buildings.push({ x: Math.round(x / PX) * PX, w: w, h: h, ci: Math.floor(R() * DAY.houses.length), roof: Math.floor(R() * 5), seed: R() * 1e6 });
        x += w + (R() < 0.25 ? PX * 2 : 0);
      }
      var tx = W * 0.03;
      while (tx < W - 20) { if (!inSafe(tx) && !inSafe(tx + 44)) trees.push({ x: Math.round(tx), v: R() < 0.45 ? 1 : 0 }); tx += W * (0.08 + R() * 0.1); }
      var lx = [safeL - 90, safeR + 70];
      lx.forEach(function (v) { if (v > 20 && v < W - 20) lamps.push(Math.round(v)); });
    }
    // Clouds, stars, birds
    clouds = []; stars = []; birds = [];
    for (var i = 0; i < (isMobile ? 3 : 6); i++) clouds.push({ x: rand() * W, y: H * 0.04 + rand() * H * 0.35, s: (isMobile ? 2 : 3) + Math.floor(rand() * 2), v: 4 + rand() * 8 });
    for (i = 0; i < 80; i++) stars.push({ x: rand() * W, y: rand() * H * 0.6, p: rand() * 6.28 });
    for (i = 0; i < 3; i++) birds.push({ x: rand() * W, y: H * 0.08 + rand() * H * 0.2, v: 18 + rand() * 14, ph: rand() * 6 });
    kite = isMobile ? null : { x: safeR + (W - safeR) * 0.45, y: H * 0.28 };
  }

  // Bake buildings + trees into an offscreen canvas (only when colours or size change)
  function paintCity() {
    if (!C) return;
    city.width = Math.floor(W * dpr); city.height = Math.floor(H * dpr);
    cctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cctx.clearRect(0, 0, W, H);
    var lateLit = (function (h) { if (h >= 1 && h < 5) return 0.25; return 1; })(istHour());

    buildings.forEach(function (b) {
      var R = srng(b.seed | 0), top = groundY - b.h;
      var col = C.houses[b.ci];
      cctx.fillStyle = "rgba(" + (col[0] | 0) + "," + (col[1] | 0) + "," + (col[2] | 0) + "," + C.houseA + ")";
      for (var cx = b.x; cx < b.x + b.w; cx += PX) {
        if (inSafe(cx)) continue;
        for (var cy = top; cy < groundY; cy += PX) {
          var fx = (cx - b.x) / PX, fy = (cy - top) / PX;
          var isWin = fx % 3 === 1 && fy % 3 === 1 && fy > 1 && cx < b.x + b.w - PX && cy < groundY - PX * 2;
          if (isWin) {
            if (R() < 0.45 && R() < lateLit && C.win[3] > 0.02) { cctx.fillStyle = rgba(C.win); cctx.fillRect(cx, cy, PX, PX); cctx.fillStyle = "rgba(" + (col[0] | 0) + "," + (col[1] | 0) + "," + (col[2] | 0) + "," + C.houseA + ")"; }
            continue;
          }
          cctx.fillRect(cx, cy, PX, PX);
        }
      }
      // Rooftop extras: water tank, antenna, stair room, dome
      var rx = b.x + Math.floor(b.w / 2 / PX) * PX;
      if (inSafe(rx) || inSafe(rx + 4 * PX)) return;
      if (b.roof === 0) { // water tank on legs
        cctx.fillStyle = rgba(C.tank);
        cctx.fillRect(rx - PX, top - 4 * PX, 4 * PX, 3 * PX);
        cctx.fillRect(rx - PX, top - PX, PX, PX); cctx.fillRect(rx + 2 * PX, top - PX, PX, PX);
      } else if (b.roof === 1) { // antenna
        cctx.fillStyle = rgba(C.tank);
        cctx.fillRect(rx, top - 6 * PX, PX, 6 * PX); cctx.fillRect(rx - PX, top - 5 * PX, 3 * PX, PX);
      } else if (b.roof === 2) { // stair room
        cctx.fillStyle = "rgba(" + (col[0] | 0) + "," + (col[1] | 0) + "," + (col[2] | 0) + "," + C.houseA + ")";
        cctx.fillRect(b.x + PX, top - 3 * PX, 4 * PX, 3 * PX);
      } else if (b.roof === 3) { // dome
        cctx.fillStyle = "rgba(" + (col[0] | 0) + "," + (col[1] | 0) + "," + (col[2] | 0) + "," + C.houseA + ")";
        var r = Math.min(4, Math.floor(b.w / PX / 2) - 1);
        for (var i = 0; i < r; i++) cctx.fillRect(rx - (r - i) * PX + PX, top - (i + 1) * PX, (2 * (r - i) - 1) * PX, PX);
        cctx.fillRect(rx, top - (r + 2) * PX, PX, 2 * PX);
      }
    });
    // Ground line
    cctx.fillStyle = rgba(C.ground);
    cctx.fillRect(0, groundY, W, Math.max(2, PX - 1));
    // Trees
    var tp = isMobile ? 4 : 6;
    trees.forEach(function (t) { var m = t.v ? TREE_PALM : TREE_ROUND; spr(cctx, m, t.x, groundY - m.length * tp, tp); });
    // Lamp posts
    lamps.forEach(function (x) { spr(cctx, LAMP, x, groundY - LAMP.length * PX, PX); });
  }

  function spr(c, map, x, y, s, override) {
    for (var r = 0; r < map.length; r++) {
      var row = map[r];
      for (var k = 0; k < row.length; k++) {
        var ch = row.charAt(k); if (ch === ".") continue;
        var key = override && override[ch] ? override[ch] : ch;
        var col = C[key]; if (!col) continue;
        c.fillStyle = rgba(col); c.fillRect(Math.round(x + k * s), Math.round(y + r * s), s, s);
      }
    }
  }
  function sprColor(c, map, x, y, s, color) {
    c.fillStyle = color;
    for (var r = 0; r < map.length; r++) for (var k = 0; k < map[r].length; k++) if (map[r].charAt(k) !== ".") c.fillRect(Math.round(x + k * s), Math.round(y + r * s), s, s);
  }

  /* ---------------- Resize ---------------- */
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    isMobile = W <= 540 || H <= 500;
    PX = isMobile ? 3 : 4; CP = isMobile ? 4 : 5; sunR = isMobile ? 15 : 22;
    canvas.width = Math.floor(W * dpr); canvas.height = Math.floor(H * dpr);
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    groundY = H - (isMobile ? 10 : 16);
    var colL = 0;
    if (main) { var r = main.getBoundingClientRect(); safeL = r.left; safeR = r.right; colL = r.left; contentTop = Math.max(0, r.top + window.scrollY); }
    if (isMobile) { safeL = safeR = -9999; }
    if (isMobile) { SX = 126; SY = 58; MX = W - 42; MY = 58; }          // next to the photo / top-right corner
    else { SX = Math.max(60, Math.round(colL * 0.5)); SY = Math.round(H * 0.15); MX = W - SX; MY = SY; } // middle of each side margin
    build();
    applyPalette();
  }

  /* ---------------- Drawing ---------------- */
  function visibleSky(x, y) { return isMobile ? y < 90 : (x < safeL - GUT || x > safeR + GUT || y < contentTop - window.scrollY - 10); }

  function pixDisc(cx, cy, r) { for (var y = -r; y <= r; y += PX) for (var x = -r; x <= r; x += PX) if (x * x + y * y <= r * r) ctx.fillRect(Math.round(cx + x), Math.round(cy + y), PX, PX); }
  function drawSun(b, t) {
    ctx.fillStyle = rgba(C.sun, b.a); pixDisc(b.x, b.y, sunR);
    ctx.strokeStyle = rgba(C.sun, b.a); ctx.lineWidth = Math.max(2, PX - 1);
    var spin = reduceMotion ? 0 : t * 0.00012;
    for (var i = 0; i < 8; i++) {
      var an = i * Math.PI / 4 + spin;
      ctx.beginPath(); ctx.moveTo(b.x + Math.cos(an) * (sunR + 6), b.y + Math.sin(an) * (sunR + 6));
      ctx.lineTo(b.x + Math.cos(an) * (sunR + 13), b.y + Math.sin(an) * (sunR + 13)); ctx.stroke();
    }
  }
  function drawMoon(b) {
    ctx.fillStyle = rgba(C.moon, b.a); pixDisc(b.x, b.y, sunR);
    if (b.k < 0.98) {
      ctx.save(); ctx.globalCompositeOperation = "destination-out"; ctx.fillStyle = "#000";
      pixDisc(b.x + (b.wax ? -1 : 1) * 2 * sunR * b.k, b.y - sunR * 0.1, sunR * 1.02); ctx.restore();
    }
  }
  function drawCloud(cx, cy, s) {
    var map = ["..####..", ".######.", "########", ".######."];
    ctx.fillStyle = rgba(C.cloud);
    for (var r = 0; r < map.length; r++) for (var k = 0; k < 8; k++) {
      if (map[r].charAt(k) !== "#") continue;
      var xx = Math.round(cx + k * s), yy = Math.round(cy + r * s);
      if (visibleSky(xx, yy)) ctx.fillRect(xx, yy, s, s);
    }
  }

  function drawSky(t) {
    var i;
    if (C.star[3] > 0.05) {
      for (i = 0; i < stars.length; i++) {
        var p = stars[i]; if (!visibleSky(p.x, p.y)) continue;
        var tw = 0.5 + 0.5 * Math.sin(t * 0.0016 + p.p);
        if (tw > 0.6) { ctx.fillStyle = rgba(C.star, tw); ctx.fillRect(p.x, p.y, 2, 2); }
      }
    }
    if (bMoon) drawMoon(bMoon);
    if (bSun) drawSun(bSun, t);
    for (i = 0; i < clouds.length; i++) { var c = clouds[i]; drawCloud(((c.x + t * c.v / 1000) % (W + 200)) - 100, c.y, c.s); }
    if (C.bird[3] > 0.05) {
      for (i = 0; i < birds.length; i++) {
        var b = birds[i], bx = ((b.x + t * b.v / 1000) % (W + 80)) - 40, by = b.y + Math.sin(t * 0.001 + b.ph) * 6;
        if (visibleSky(bx, by)) sprColor(ctx, BIRD[Math.floor(t / 260 + b.ph) % 2], bx, by, 2, rgba(C.bird));
      }
    }
    // Kite tied to a rooftop, swaying in the breeze (daytime only)
    if (kite && C.R[3] > 0.05 && kite.x > safeR + GUT + 20) {
      var kx = kite.x + Math.sin(t * 0.0009) * 18, ky = kite.y + Math.sin(t * 0.0013) * 10;
      ctx.strokeStyle = rgba(C.string); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(kx + 3 * PX, ky + 7 * PX);
      ctx.quadraticCurveTo(kx + 60, ky + 140, Math.min(W - 10, kx + 70), groundY - 130); ctx.stroke();
      spr(ctx, KITE, kx, ky, PX, { Y: "Ky" });
      ctx.fillStyle = rgba(C.R);
      for (i = 1; i <= 3; i++) ctx.fillRect(kx + 3 * PX + Math.sin(t * 0.004 + i) * 4, ky + (7 + i * 2) * PX, PX, PX);
    }
  }

  function drawGaurav(t) {
    var cp = CP, aw = GAURAV[0].length, ah = GAURAV.length;
    var benchW = (aw + 9) * cp, ground = groundY;
    var x;
    if (isMobile) x = W - benchW - 12;
    else if (W - safeR - GUT > benchW + 30) x = W - benchW - Math.max(24, (W - safeR - benchW) * 0.25);
    else if (safeL - GUT > benchW + 30) x = 24;
    else { gBox = null; return; }
    var seatY = ground - 4 * cp;
    // bench
    ctx.fillStyle = rgba(C.bench);
    ctx.fillRect(x, seatY, benchW, Math.max(3, cp));
    ctx.fillRect(x + cp, seatY, cp, ground - seatY); ctx.fillRect(x + benchW - 2 * cp, seatY, cp, ground - seatY);
    // Gaurav (gentle breathing bob)
    var bob = reduceMotion ? 0 : Math.round(Math.sin(t * 0.0016) * 1.5);
    var gx = x + 2 * cp, gy = seatY - 15 * cp + bob;
    spr(ctx, GAURAV, gx, gy, cp, { T: "Tt" });
    // blink
    if (!reduceMotion && Math.sin(t * 0.0011) > 0.97) { ctx.fillStyle = rgba(C.K); ctx.fillRect(gx + 4 * cp, gy + 5 * cp, cp, cp); ctx.fillRect(gx + 8 * cp, gy + 5 * cp, cp, cp); }
    // laptop glow on his face at night
    if (NF > 0.4) { ctx.fillStyle = "rgba(170,200,255," + (0.12 * NF).toFixed(3) + ")"; ctx.fillRect(gx + 2 * cp, gy + 3 * cp, 9 * cp, 6 * cp); }
    // banana on the bench
    var bx = x + (aw + 3) * cp, by = seatY - BANANA.length * (cp - 1);
    spr(ctx, BANANA, bx, by, cp - 1);
    gBox = { x: gx, y: gy, w: aw * cp + 6 * cp, h: ah * cp };
  }

  function drawLampGlow() {
    if (C.glow[3] < 0.02) return;
    lamps.forEach(function (x) {
      // small, soft glow around the lamp head — like a real street light
      var cx = x + 1.5 * PX, cy = groundY - LAMP.length * PX + 2, R = 22;
      var g = ctx.createRadialGradient(cx, cy, 1, cx, cy, R);
      g.addColorStop(0, rgba(C.glow, 2.2)); g.addColorStop(0.45, rgba(C.glow, 0.7)); g.addColorStop(1, "rgba(255,210,120,0)");
      ctx.fillStyle = g; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
      ctx.fillStyle = rgba(C.glow, 4); ctx.fillRect(cx - PX, cy - 2, 2 * PX, PX);   // the bulb itself
    });
  }

  /* ---------------- Banana bursts ---------------- */
  function burst() {
    if (!gBox) return;
    for (var i = 0; i < 6; i++) bursts.push({ x: gBox.x + gBox.w * (0.2 + rand() * 0.6), y: gBox.y + 10, vx: (rand() - 0.5) * 40, vy: 40 + rand() * 30, life: -i * 0.08, ttl: 1.4 + rand() * 0.5, s: 3 + Math.floor(rand() * 2) });
  }
  function drawBursts(dt) {
    for (var i = bursts.length - 1; i >= 0; i--) {
      var b = bursts[i]; b.life += dt; if (b.life < 0) continue;
      b.y -= b.vy * dt; b.x += b.vx * dt; b.vx *= 0.97;
      if (b.life >= b.ttl) { bursts.splice(i, 1); continue; }
      var k = b.life / b.ttl; ctx.globalAlpha = k < 0.2 ? k / 0.2 : 1 - (k - 0.2) / 0.8;
      spr(ctx, BANANA, b.x, b.y, b.s);
    }
    ctx.globalAlpha = 1;
  }
  window.__bananaBurst = burst;

  /* ---------------- Loop ---------------- */
  var last = 0, raf = 0;
  function frame(t) {
    var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t;
    ctx.clearRect(0, 0, W, H);
    var off = skyOffset();
    if (off) { ctx.save(); ctx.translate(0, -off); }
    drawSky(t);
    if (off) ctx.restore();
    if (isMobile) placeToggle(off);
    ctx.drawImage(city, 0, 0, W, H);
    drawLampGlow();
    drawGaurav(t);
    drawBursts(dt);
    raf = requestAnimationFrame(frame);
  }
  function renderStatic() { ctx.clearRect(0, 0, W, H); var off = skyOffset(); if (off) { ctx.save(); ctx.translate(0, -off); } drawSky(1500); if (off) ctx.restore(); if (isMobile) placeToggle(off); ctx.drawImage(city, 0, 0, W, H); drawLampGlow(); drawGaurav(1500); }
  function start() { resize(); last = 0; cancelAnimationFrame(raf); if (reduceMotion) renderStatic(); else raf = requestAnimationFrame(frame); }
  function refresh() { applyPalette(); if (reduceMotion) renderStatic(); }

  /* ---------------- Theme toggle ---------------- */
  function setMode(m) { try { localStorage.setItem("theme", m); } catch (e) {} refresh(); }
  function toggle() { setMode(mode() === "auto" ? (darkReal ? "light" : "dark") : "auto"); }
  window.__toggleTheme = toggle;
  document.getElementById("theme").addEventListener("click", toggle);
  document.addEventListener("keydown", function (e) {
    var tag = (e.target && e.target.tagName) || "";
    if ((e.key === "t" || e.key === "T") && !e.metaKey && !e.ctrlKey && !e.altKey && tag !== "INPUT" && tag !== "TEXTAREA") toggle();
  });

  /* ---------------- Taps on pixel-Gaurav ---------------- */
  function hit(x, y) { return gBox && x >= gBox.x - 14 && x <= gBox.x + gBox.w + 14 && y >= gBox.y - 14 && y <= gBox.y + gBox.h + 14; }
  window.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest("a, button, .piece")) return;
    if (hit(e.clientX, e.clientY)) burst();
  });

  var rt;
  window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(start, 150); });
  setInterval(refresh, 30000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) refresh(); });
  window.addEventListener("layout:changed", function () { clearTimeout(rt); rt = setTimeout(start, 60); });

  try { console.log("%c@ggaurave %c· hand-made, no frameworks. psst: try ↑↑↓↓←→←→BA", "font-weight:bold", "color:#8E8E93"); } catch (e) {}
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
