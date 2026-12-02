/* =========================================================
   app.js - page interactions for @ggaurave
   ========================================================= */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  typeWordmark();

  /* ---------- 2. Wordmark types itself ---------- */
  function typeWordmark() {
    var chars = [];
    $$("#wordmark .c0, #wordmark .c1, #wordmark .c2, #wordmark .c3, #wordmark .c4").forEach(function (span) {
      var text = span.textContent; span.textContent = "";
      for (var i = 0; i < text.length; i++) { var s = document.createElement("span"); s.className = "ch"; s.textContent = text[i]; span.appendChild(s); chars.push(s); }
    });
    chars.forEach(function (s, i) { setTimeout(function () { s.classList.add("on"); }, reduceMotion ? 0 : 250 + i * 95); });
  }

  /* ---------- 3. Live India clock + greeting ---------- */
  function tick() {
    var d = new Date(), h = (typeof window.__istHour === "function") ? window.__istHour() : (d.getUTCHours() + 5.5 + d.getUTCMinutes() / 60) % 24;
    var g = h < 5 ? ["still up?", "शुभ रात्रि"] : h < 12 ? ["good morning", "सुप्रभात"] : h < 17 ? ["good afternoon", "नमस्ते"] : h < 21 ? ["good evening", "शुभ संध्या"] : ["good night", "शुभ रात्रि"];
    var hh = Math.floor(h), mm = Math.floor((h - hh) * 60), ap = hh >= 12 ? "pm" : "am", h12 = hh % 12 || 12;
    $("#clock").textContent = g[0];
  }
  tick(); setInterval(tick, 20000);

  /* ---------- 3b. "Hello" in Indian languages, a new one every second ---------- */
  var HELLO = [
    ["नमस्ते", "Hindi"], ["নমস্কার", "Bengali"], ["నమస్కారం", "Telugu"], ["नमस्कार", "Marathi"],
    ["வணக்கம்", "Tamil"], ["آداب", "Urdu", "rtl"], ["નમસ્તે", "Gujarati"], ["ನಮಸ್ಕಾರ", "Kannada"],
    ["ନମସ୍କାର", "Odia"], ["നമസ്കാരം", "Malayalam"], ["ਸਤ ਸ੍ਰੀ ਅਕਾਲ", "Punjabi"], ["নমস্কাৰ", "Assamese"],
    ["प्रणाम", "Maithili"], ["ᱡᱚᱦᱟᱨ", "Santali"], ["ꯈꯨꯔꯨꯝꯖꯔꯤ", "Manipuri"], ["खुलुमबाय", "Bodo"],
    ["नमो नमः", "Sanskrit"], ["Chibai", "Mizo"], ["Khublei", "Khasi"]
  ];
  var hello = $("#hello"), hi = 0;
  function nextHello() {
    hi = (hi + 1) % HELLO.length;
    var w = HELLO[hi];
    hello.classList.remove("swap"); void hello.offsetWidth;          // restart the little fade
    hello.textContent = w[0]; hello.title = w[1]; hello.dir = w[2] || "ltr";
    if (!reduceMotion) hello.classList.add("swap");
  }
  setInterval(nextHello, 1000);
  $("#year").textContent = new Date().getFullYear();

  /* ---------- 5. Avatar: fallback + banana burst ---------- */
  var avatar = $("#avatar");
  // Your own photo goes in images/avatar.jpg. Until then, a "G" monogram is shown.
  function avatarFallback() {
    var G = ["................", "...........BB...", ".....YYYYYYB....", "....YYYYYYYY....", "...YYy....YY....", "...YY.....YY....", "...YY.....YY....", "...YYy...yYY....", "....YYYYYYYY....", ".....yyyyyYY....", "..........YY....", "..B.......YY....", "..YY.....yYY....", "...YYYYYYYY.....", "....yyyyyy......", "................"], COL = { Y: "#F2CC3E", y: "#C99A22", B: "#6E5028" }, r = "";
    G.forEach(function (row, y) { for (var x = 0; x < row.length; x++) if (row[x] !== ".") r += '<rect x="' + (8 + (x + 0.5) * 3.5) + '" y="' + (8 + y * 3.5) + '" width="3.5" height="3.5" fill="' + COL[row[x]] + '"/>'; });
    avatar.src = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" shape-rendering="crispEdges"><rect width="72" height="72" fill="#16161A"/>' + r + '</svg>');
  }
  if (avatar.complete && avatar.naturalWidth === 0) avatarFallback(); else avatar.addEventListener("error", avatarFallback, { once: true });
  avatar.addEventListener("click", function () { if (window.__bananaBurst) window.__bananaBurst(); });

  /* ---------- 6. Signature draws itself ---------- */


  /* ---------- 7. Browser mock-ups: scale live previews to fit ---------- */
  function fitFrames(root) {
    $$(".browser__view", root).forEach(function (v) {
      var f = v.querySelector("iframe"); if (!f) return;
      var fit = function () { f.style.transform = "scale(" + (v.clientWidth / 1280) + ")"; };
      fit(); if (window.ResizeObserver) new ResizeObserver(fit).observe(v);
    });
  }
  function loadFrames(root) { $$("iframe[data-src]", root).forEach(function (f) { if (!f.src) f.src = f.getAttribute("data-src"); }); }

  $$(".dock a[href^='#']").forEach(function (a) {
    a.addEventListener("click", function (e) { e.preventDefault(); var t = $(a.getAttribute("href")); if (t) t.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" }); });
  });

  /* ---------- 9. Project detail pages ---------- */
  var B = {
    banana: {
      title: "Banana Website", tag: "where it started", years: "first project",
      href: "https://ggaurave.github.io/banana/", link: "ggaurave.github.io/banana", preview: true,
      body: "My very first website: a simple HTML page all about bananas. No frameworks, no build tools - just me, a text editor and a fruit. It taught me how a page is put together, tag by tag."
    },
    adidas: {
      title: "Adidas Website Clone", tag: "layout practice", years: "HTML · CSS",
      href: "https://ggaurave.github.io/adidas/", link: "ggaurave.github.io/adidas", preview: true,
      body: "A responsive recreation of the Adidas site's layout and styling. The goal wasn't the brand - it was learning grids, spacing, and how to keep a busy page from falling apart on a phone."
    },
    site: {
      title: "This site", tag: "you are here", years: "hand-made",
      href: "https://github.com/ggaurave", link: "github.com/ggaurave", emoji: "🌇",
      body: "A little pixel city that follows the real sky over India - sunrise, golden hour, dusk and night all change the colours of this page. Tap the sun or the moon to flip it. There's a kite in the daytime, stars at night, a scrapbook you can scatter all over the page, and a guy on a bench who really likes bananas."
    },
    career: {
      title: "Career", tag: "so far", years: "a totally serious work history",
      href: "mailto:gauravdotorg@gmail.com", link: "hire me before my chai gets cold", emoji: "🧭",
      items: [
        ["Chief Chai Officer, my kitchen", "2026 – now"],
        ["Senior Tab Closer, my laptop (47 tabs and counting)", "2025 – now"],
        ["Professional Scroller, Instagram University", "2024 – 2025"],
        ["Intern, Department of Turning It Off and On Again", "2024"],
        ["Head of Snacks, college hackathon (didn't code, kept everyone alive)", "2023"],
        ["Wrote my first HTML page (a banana one)", "2023"],
        ["Assistant to the Regional Wi-Fi Fixer, home", "2019 – now"]
      ],
      body: "References available on request. Mostly from my mom, who says I'm \"very good with computers\"."
    },
    chai: {
      notes: ["Known bug: also boils over.", "Coming soon: biscuit-dunk detector.", "Users: me, and my mom (reluctantly).", "Supports: adrak, elaichi, and \"just make it strong\".", "Does not support: green tea. We don't talk about green tea."],
      title: "Chai Timer", tag: "productivity, but make it tea", years: "HTML · CSS · patience",
      href: "https://github.com/ggaurave", link: "github.com/ggaurave", sprite: "chaiglass", noLink: true,
      body: "A timer that tells you your chai is ready exactly 4 seconds after it boils over. Version 2 will include a mop."
    },
    autoreply: {
      notes: ["v1.1: now adds a running emoji for extra believability.", "Known bug: also replies to my boss.", "Battery saver mode: replies \"5 min\" instead.", "Smart mode: sends a selfie from last Tuesday as proof.", "Premium: auto-blames traffic."],
      title: "Auto-Reply 3000", tag: "communication", years: "built in bed",
      href: "https://github.com/ggaurave", link: "github.com/ggaurave", sprite: "bed", noLink: true,
      body: "Automatically replies \"on my way!\" to every message while you're still under the blanket. Trusted by 0 friends, used by 1 (me)."
    },
    ripeness: {
      notes: ["Rate limit: one banana per day.", "Error 418: I'm a banana, not a teapot.", "Roadmap: mango support, sometime in summer.", "Response time: faster than the banana ripens, slower than you'd like.", "Sponsored by banana bread."],
      title: "Banana Ripeness API", tag: "fruit as a service", years: "GET /banana → \"not yet\"",
      href: "https://github.com/ggaurave", link: "github.com/ggaurave", sprite: "bigbanana", noLink: true,
      body: "Returns \"not yet\" for six days, then \"too late\" forever. 100% accurate, 0% useful. Uptime is better than my sleep schedule."
    },
    pixelweather: {
      notes: ["Supported weather: sunny, rainy, \"why is it so humid\".", "Accuracy: about as good as the news.", "Dark mode: it just shows night.", "Monsoon mode: just a blue screen for 4 months.", "Umbrella alerts arrive right after you get wet."],
      title: "Pixel Weather", tag: "weather, but cute", years: "resolution: 16 × 16",
      href: "https://github.com/ggaurave", link: "github.com/ggaurave", sprite: "weather", noLink: true,
      body: "Today's forecast drawn as a tiny pixel scene. Mumbai edition always shows the same thing: hot, humid, and a 70% chance of traffic."
    },
    "banana-egg": {
      title: "You found the banana", tag: "secret", years: "🍌 × ∞",
      href: "mailto:gauravdotorg@gmail.com", link: "tell me you found it", emoji: "🍌",
      body: "Every good website has a banana in it. That's not a rule, it's just true. If you made it this far, say hi - you clearly pay attention to the small things too."
    }
  };
  var el = $("#blurb"), openKey = null;
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function pixImg(name) {
    var s = SPR[name], cols = s.map[0].length + 2, rows = s.map.length + 2;
    var css = Math.max(6, Math.round(165 / cols));
    return '<img class="blurb-pix" src="' + sprite(name, css * 3) + '" width="' + cols * css + '" height="' + rows * css + '" alt="" aria-hidden="true">';
  }
  function render(b) {
    var fig = b.preview
      ? '<a class="browser" href="' + b.href + '" target="_blank" rel="noopener" aria-label="Visit ' + esc(b.title) + '"><div class="browser__bar"><i></i><i></i><i></i><span class="browser__url">' + esc(b.link) + '</span></div><div class="browser__view"><iframe src="' + b.href + '" title="' + esc(b.title) + ' preview" tabindex="-1"></iframe></div></a>'
      : b.sprite ? pixImg(b.sprite)
      : '<div class="blurb-big" aria-hidden="true">' + b.emoji + '</div>';
    el.innerHTML = '<div class="blurb-inner"><button class="blurb-back" type="button">← back</button>' +
      '<p class="blurb-eyebrow">' + esc(b.tag) + '</p><h2 class="blurb-title">' + esc(b.title) + '</h2>' +
      '<p class="blurb-years">' + esc(b.years) + '</p>' + (b.items ? '' : fig) +
      (b.items ? '<ul class="blurb-list">' + b.items.map(function (it) { return '<li><span>' + esc(it[0]) + '</span><span class="blurb-when">' + esc(it[1]) + '</span></li>'; }).join("") + '</ul>' : '') +
      '<p class="blurb-body">' + esc(b.body) + '</p>' +
      (b.notes ? '<p class="blurb-eyebrow">release notes</p><ul class="blurb-notes">' + b.notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join("") + '</ul>' : '') +
      (b.noLink ? '' : '<a class="blurb-visit" href="' + b.href + '"' + (b.href.indexOf("http") === 0 ? ' target="_blank" rel="noopener"' : '') + '>' + esc(b.link) + ' →</a>') + '</div>';
    fitFrames(el);
  }
  function open(k, push) {
    var b = B[k]; if (!b) return;
    render(b); openKey = k;
    document.body.classList.add("blurb-open"); el.classList.add("open"); el.setAttribute("aria-hidden", "false"); el.scrollTop = 0;
    var back = el.querySelector(".blurb-back"); if (back) back.focus({ preventScroll: true });
    if (push) try { history.pushState({ blurb: k }, ""); } catch (e) {}
  }
  function close() { openKey = null; document.body.classList.remove("blurb-open"); el.classList.remove("open"); el.setAttribute("aria-hidden", "true"); }
  function back() { if (history.state && history.state.blurb) history.back(); else close(); }
  $$("[data-blurb]").forEach(function (a) { a.addEventListener("click", function (e) { var k = a.getAttribute("data-blurb"); if (!B[k]) return; e.preventDefault(); open(k, true); }); });
  el.addEventListener("click", function (e) {
    if (e.target.closest(".blurb-visit, .browser")) return;
    if (e.target.closest(".blurb-back")) back();
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && openKey) back(); });
  window.addEventListener("popstate", function (e) { var k = e.state && e.state.blurb; if (k && B[k]) open(k, false); else if (openKey) close(); });

  /* ---------- 10. Pixel-art stickers (drawn in code, used in the scrapbook) ---------- */
  var SPR = {
    gaurav: { map: ["....HHHHH....", "..HHHHHHHHH..", ".HHHHHHHHHHH.", ".HHKKKKKKKHH.", ".HKKKKKKKKKH.", "..KKnKKKnKK..", "..KKKKKKKKK..", "...KKmmmKK...", "....KKKKK....", "..TTTTTTTTT..", ".TTTTTTTTTTT.", ".TTLLLLLLLTT.", ".KTLLLyLLLTK.", ".KTLLLLLLLTK.", "..PPPPPPPPP..", "..PP.....PP..", "..SS.....SS.."],
              col: { H: "#1A181C", K: "#B27854", n: "#1C1616", m: "#96504A", T: "#3A62B0", L: "#BABCC2", y: "#F2CC3E", P: "#32363F", S: "#1E1E22" } },
    banana: { map: [".......B", "......YB", ".....YY.", "Y...YYY.", "yYYYYYy.", ".yyyy..."], col: { Y: "#F2CC3E", y: "#D9A92A", B: "#6E5028" } },
    kite:   { map: ["...R...", "..RRY..", ".RRRYY.", "RRRRYYY", ".RRRYY.", "..RRY..", "...R...", "...R...", "..R....", "...R..."], col: { R: "#DE4852", Y: "#FAC83C" } },
    heart:  { map: [".RR.RR.", "RwRRRRR", "RRRRRRR", ".RRRRR.", "..RRR..", "...R..."], col: { R: "#E0464F", w: "#FFC2C6" } },
    cricket:{ map: ["........HH", ".......HH.", "......HH..", ".....bb...", "....bbB...", "...bbbB...", "..bbbB....", ".bbbB.....", "bbbB...rr.", ".bB....rr."], col: { H: "#2E2E33", b: "#E8C77E", B: "#C49A4A", r: "#C8202A" } },
    camera: { map: ["..KKK.......", "KKKKKKKKKKKK", "KsssLLLLssrK", "KssLggggLssK", "KKLgwggggLKK", "KKLggggggLKK", "KKKLggggLKKK", "KKKKLLLLKKKK", "KKKKKKKKKKKK"],
              col: { K: "#3A3A40", s: "#C9CBD1", L: "#1E1E22", g: "#4F7FCF", w: "#FFFFFF", r: "#E0464F" } },
    laptop: { map: [".FFFFFFFFFFFF.", ".FSSSSSSSSSSF.", ".FSccSSSSSSSF.", ".FSSSccccSSSF.", ".FSccySSSSSSF.", ".FSSSSSSSSSSF.", ".FFFFFFFFFFFF.", "BBBBBBBBBBBBBB", ".bbbbbbbbbbbb."],
              col: { F: "#2E2E33", S: "#1F2A44", c: "#6FD08C", y: "#F2CC3E", B: "#C9CBD1", b: "#9FA2AA" } },
    ufo:     { map: [".....dddd.....", "....dwwwwd....", "..kkkkkkkkkk..", "kkggkkggkkggkk", ".kkkkkkkkkkkk.", "......bb......", ".....bbbb.....", ".....bpbb.....", "....bbbbbb....", "....bbbbbb....", "...bbbbpbbb...", "...bbbbbbbb...", "..bbbbbbbbbb..", "..bpbbbbbbbb..", ".bbbbbbbbbbbb.", "bbbbbbbbbbbbbb"],
               col: { d: "#7FA7C9", w: "#DDEBF5", k: "#2B2B30", g: "#F2CC3E", b: "#E8DCC4", p: "#1A1A1A" } },
    thermal: { map: ["..B.B.B....", ".BGBGBGB...", ".BYBYBYB...", ".BYBYBYB.B.", ".BYYYYYB.GB", ".BYOOOOYBYB", ".BYORRROYYB", ".BYORRROYB.", ".BYOORROYB.", ".BGYOOOYGB.", "..BGYYYGB..", "...BGGGB...", "...BBBBB..."],
               col: { B: "#2F5FD0", G: "#3FBF6A", Y: "#F4D03F", O: "#F08A24", R: "#D7302A" } },
    filmcam: { map: ["..KKK...KKK.....", ".KgggK.KgggK....", ".KgKgK.KgKgK....", ".KgggK.KgggK....", "..KKK...KKK.....", ".KKKKKKKKKKK....", ".KsssssssssKLLLL", ".KsKKsssssKKLccL", ".KsKKsssssssLLLL", ".KKKKKKKKKKK....", "...K....K......."],
               col: { K: "#26262B", g: "#77777E", s: "#4A4A52", L: "#1A1A1E", c: "#5B8DD9" } },
    plant:   { map: ["....FF......", "...FFF..FF..", ".FFfF..FFF..", "FFf.FFFFf...", ".F..FfF.....", ".....T.FF...", "..FF.TFFf...", ".FFfFT......", ".....T......", ".NNNNNNNNNN.", ".NnNNnnNNnN.", "..NNnNNnNN..", "..NnNNNNnN..", "...NNNNNN..."],
               col: { F: "#4E7A3A", f: "#79A85A", T: "#6B4E2E", N: "#E6D7B8", n: "#8A8478" } },
    bed:     { map: ["............ZZZ...", ".............Z....", "............ZZZ...", "HH................", "HHpphhh...........", "HHpphKKkBBBBBBBBBH", "HHppKKKkBbBBBBBbBH", "HHWWWWWWWWWWWWWWWH", "HHwwwwwwwwwwwwwwwH", "HH..............HH"],
               col: { H: "#6B4E2E", p: "#F4F0E6", h: "#1A181C", K: "#B27854", k: "#8E5A3C", B: "#3A62B0", b: "#2C4C8E", W: "#E9E1CF", w: "#C9BFA8", Z: "#8A8FA0" }, soft: "Z" },
    sock:    { map: ["...wwwww..", "...wrwrw..", "...ggggg..", "...ggggg..", "...ggggg..", "...ggggg..", "...gggggw.", ".ggggggww.", "gggggggg..", "wwgggggg..", ".wwgggg..."],
               col: { g: "#9C8F7E", w: "#EDE6D8", r: "#D04A4A" } },
    chart:   { map: ["B...........", "B.rr........", "B..rr.......", "B....rr.....", "B......r....", "B.......rr..", "B.........r.", "B........rrr", "B...........", "BBBBBBBBBBBB"],
               col: { B: "#3A3A40", r: "#E0464F" } },
    weather: { map: ["...y............", ".y.yy.y.........", "..yYYYy.........", "yyYYYYYyy.......", "..YYYYYwwww.....", ".yYYYwwwwwwww...", "..ywwwwwwwwwwww.", ".wwwwwwwwwwwwwww", ".sssssssssssssss", "...b....b....b..", "..b....b....b..."],
               col: { y: "#F2B84A", Y: "#F2C14E", w: "#E4EAF1", s: "#B8C4D2", b: "#4F7FCF" } },
    chaiglass: { map: ["...w...w....", "....w...w...", "...w...w....", "GGGGGGGGGGGG", "GFFFFFFFFFFG", ".GcdccdccdG.", ".GcdccdccdG.", "..GdccdccG..", "..GdccdccG..", "..GGGGGGGG.."],
                 col: { w: "#C9C9C9", G: "#DDE3E6", F: "#E8C9A0", c: "#B8743A", d: "#9A5E2C" }, soft: "w" },
    bigbanana: { map: ["...........Bb.", "..........YB..", ".........YYy..", "........YYYy..", "y......YYYYy..", "bY...YYYYYy...", "yYYYYYYYYyy...", ".yYYYYYYyy....", "..yyyyyy......"],
                 col: { Y: "#F7D44C", y: "#D9A92A", B: "#6E5028", b: "#4A3418" } },
    mushroom: { map: ["...RRRR...", ".RRwRRRRR.", "RRRRRRwRRR", "RwRRRRRRRR", ".RRRRRRRR.", "...SSSS...", "...SSSS...", "...SsSS...", "..SSSSSS.."],
                col: { R: "#D23B34", w: "#F7EFE4", S: "#EFE3CF", s: "#D8C8AE" } },
    mug:      { map: ["..w..w.....", "...w..w....", "..w..w.....", "MMMMMMMM...", "MCCCCCCM...", "MMMMMMMMMM.", "MMMMMMMM.M.", "MMMMMMMM.M.", "MMMMMMMMMM.", ".MMMMMM...."],
                col: { w: "#C9C9C9", M: "#4F7FCF", C: "#6B4226" }, soft: "w" },
    cassette: { map: ["KKKKKKKKKKKKKK", "KLLLLLLLLLLLLK", "KLLLLLLLLLLLLK", "KKKwwKKKKwwKKK", "KKwbbwKKwbbwKK", "KKKwwKKKKwwKKK", "KKKKKKKKKKKKKK", ".KKKgggggggKK.", ".KKKKKKKKKKKK."],
                col: { K: "#2E2E33", L: "#F2C14E", w: "#E9E1CF", b: "#6B6B72", g: "#6B6B72" } },
    chai:   { map: ["..w..w..", "...w..w.", "GGGGGGGG", "GccccccG", ".GccccG.", ".GccccG.", "..GGGG.."], col: { w: "#BDBDBD", G: "#E9E1CF", c: "#B8743A" } }
  };
  // Draws a pixel sprite crisp at any size, with a darker 1-pixel outline and
  // a soft top highlight so it reads like proper pixel art.
  function shade(hex, f) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    function m(v) { return Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f))); }
    return "rgb(" + m(r) + "," + m(g) + "," + m(b) + ")";
  }
  function sprite(name, cell) {
    var s = SPR[name], map = s.map, H = map.length, W = map[0].length;
    function at(x, y) { return (y >= 0 && y < H && x >= 0 && x < W && map[y][x] !== "." && s.col[map[y][x]]) ? map[y][x] : null; }
    var c = document.createElement("canvas"), x = c.getContext("2d");
    c.width = (W + 2) * cell; c.height = (H + 2) * cell;
    for (var r = -1; r <= H; r++) for (var k = -1; k <= W; k++) {
      var ch = at(k, r), px = (k + 1) * cell, py = (r + 1) * cell;
      if (ch) {
        x.fillStyle = s.col[ch]; x.fillRect(px, py, cell, cell);
        if (!at(k, r - 1)) { x.fillStyle = "rgba(255,255,255,.28)"; x.fillRect(px, py, cell, Math.max(1, cell / 4)); }
      } else {
        var soft = s.soft || "", nb = [at(k - 1, r), at(k + 1, r), at(k, r - 1), at(k, r + 1)].filter(function (q) { return q && soft.indexOf(q) < 0; })[0];
        if (nb) { x.fillStyle = shade(s.col[nb], -0.55); x.fillRect(px, py, cell, cell); }
      }
    }
    return c.toDataURL("image/png");
  }

  /* ---------- 11. Scrapbook collage ----------
     Edit this list to use your own pictures.
     kind "photo"   -> images/collage/<src>   (pastel placeholder if missing)
     kind "pix"     -> pixel-art sticker drawn in code (gaurav, banana, kite, chai)
     kind "emoji"   -> emoji sticker with a white die-cut edge
     kind "card"    -> white handwritten card;  kind "note" -> yellow sticky note
     kind "word"    -> big pixel-font word sticker
     left/top/w/h in px on a 620 × 680 board, r = rotation, z = stacking          */
  var COLLAGE = [
    // photos & paper (bottom layer) - 15 photos packed tightly, overlapping like a real scrapbook
    { kind: "photo", src: "photo-01.jpg", left: 40,  top: 95,  w: 150, h: 235, r: -5, z: 2 },
    { kind: "photo", src: "photo-02.jpg", left: 200, top: 50,  w: 300, h: 122, r: -2, z: 2 },
    { kind: "photo", src: "photo-03.jpg", left: 175, top: 150, w: 150, h: 88,  r: -3, z: 5 },
    { kind: "photo", src: "photo-04.jpg", left: 318, top: 150, w: 165, h: 108, r: 2, z: 3 },
    { kind: "photo", src: "photo-05.jpg", left: 478, top: 150, w: 92,  h: 118, r: 6, z: 4 },
    { kind: "photo", src: "photo-06.jpg", left: 168, top: 235, w: 262, h: 162, r: 1, z: 6 },
    { kind: "photo", src: "photo-07.jpg", left: 438, top: 262, w: 112, h: 215, r: 3, z: 3 },
    { kind: "photo", src: "photo-08.jpg", left: 60,  top: 325, w: 160, h: 125, r: 0, z: 3 },
    { kind: "photo", src: "photo-09.jpg", left: 138, top: 400, w: 125, h: 170, r: -2, z: 5 },
    { kind: "photo", src: "photo-10.jpg", left: 262, top: 390, w: 118, h: 190, r: 0, z: 4 },
    { kind: "photo", src: "photo-11.jpg", left: 382, top: 402, w: 98,  h: 82,  r: 2, z: 5 },
    { kind: "photo", src: "photo-12.jpg", left: 458, top: 468, w: 82,  h: 190, r: 3, z: 4 },
    { kind: "photo", src: "photo-13.jpg", left: 352, top: 485, w: 108, h: 140, r: -3, z: 6 },
    { kind: "photo", src: "photo-14.jpg", left: 48,  top: 445, w: 92,  h: 105, r: -4, z: 2 },
    { kind: "photo", src: "photo-15.jpg", left: 232, top: 560, w: 118, h: 92,  r: 4, z: 6 },
    // stickers tucked around the edges, on top of the photos
    { kind: "ahh", text: "AHHHH!", left: 30, top: 52, r: -8, z: 10 },
    { kind: "pix", sprite: "ufo", left: 395, top: 330, w: 52, r: -4, z: 9 },
    { kind: "pix", sprite: "mushroom", left: 50, top: 540, w: 66, r: -6, z: 9 },
    { kind: "pix", sprite: "banana", left: 165, top: 590, w: 78, r: 10, z: 9 },
    { kind: "pix", sprite: "plant", left: 318, top: 590, w: 60, r: 3, z: 9 },
    { kind: "pix", sprite: "laptop", left: 385, top: 618, w: 80, r: -6, z: 9 },
    { kind: "pix", sprite: "heart", left: 505, top: 128, w: 40, r: 10, z: 9 },
    { kind: "pix", sprite: "chai", left: 22, top: 228, w: 50, r: -6, z: 9 },
    { kind: "pix", sprite: "cricket", left: 18, top: 300, w: 58, r: -10, z: 9 },
    { kind: "pix", sprite: "camera", left: 400, top: 455, w: 52, r: 8, z: 9 },
    { kind: "emoji", emoji: "🐙", size: 38, left: 538, top: 418, r: 8, z: 9 },
  ];
  var BOARD_W = 620, BOARD_H = 700;
  var SIZE = 0.91;   // scrapbook size: 1 = 100%, 0.7 = 70%
  var PASTELS = ["#F3E3D3", "#DFE9F3", "#E6F0DC", "#F1DFEA", "#EFE8CF", "#DDE6E4"];
  var scale = 1, paperZ = 30, stickerZ = 300;
  (function buildCollage() {
    var board = $("#board"), collage = $("#collage");
    COLLAGE.forEach(function (p, i) {
      var n;
      if (p.kind === "card" || p.kind === "note") { n = document.createElement("div"); n.className = "piece " + (p.kind === "card" ? "card-note" : "note"); n.textContent = p.text; }
      else if (p.kind === "ahh") { n = document.createElement("div"); n.className = "piece ahh"; n.textContent = p.text; }
      else if (p.kind === "word") { n = document.createElement("div"); n.className = "piece word"; n.innerHTML = p.html; if (p.size) n.style.fontSize = p.size + "px"; }
      else if (p.kind === "emoji") { n = document.createElement("div"); n.className = "piece sticker"; n.textContent = p.emoji; n.style.fontSize = p.size + "px"; }
      else if (p.kind === "img") { n = document.createElement("img"); n.className = "piece sticker cutout"; n.alt = ""; n.draggable = false; n.src = "images/collage/" + p.src; }
      else if (p.kind === "pix") { n = document.createElement("img"); n.className = "piece sticker pix"; n.alt = ""; n.draggable = false; n.src = sprite(p.sprite, 14); }
      else {
        n = document.createElement("img"); n.className = "piece photo"; n.alt = ""; n.draggable = false; n.loading = "lazy";
        n.addEventListener("error", function () {
          var ph = document.createElement("div"); ph.className = "piece photo placeholder";
          ph.style.cssText = n.style.cssText; ph.style.background = PASTELS[i % PASTELS.length]; ph.textContent = p.src; ph.dataset.home = n.dataset.home; ph.dataset.layer = "paper";
          n.replaceWith(ph); drag(ph);
        }, { once: true });
        n.src = "images/collage/" + p.src;
      }
      n.style.left = p.left + "px"; n.style.top = p.top + "px";
      if (p.w) n.style.width = p.w + "px"; if (p.h) n.style.height = p.h + "px";
      var paper = p.kind === "photo" || p.kind === "card" || p.kind === "note";
      n.dataset.layer = paper ? "paper" : "sticker";
      n.style.transform = "rotate(" + (p.r || 0) + "deg)"; n.style.zIndex = (p.z || 1) + (paper ? 0 : 200);
      n.dataset.home = p.left + "," + p.top;
      board.appendChild(n); drag(n);
    });
    var tidy = $("#tidy");
    if (tidy) tidy.addEventListener("click", function () {
      $$(".piece", board).forEach(function (n) { var h = (n.dataset.home || "").split(","); if (h.length === 2) { n.style.left = h[0] + "px"; n.style.top = h[1] + "px"; } });
    });
    function fit() { scale = Math.min(SIZE, collage.clientWidth / BOARD_W); board.style.transform = "translateX(-50%) scale(" + scale + ")"; collage.style.height = BOARD_H * scale + "px"; }
    fit(); window.addEventListener("resize", fit);
  })();
  // Smooth dragging. Mouse: grab and move. Phone: touch and hold for a moment,
  // then drag (a quick swipe still scrolls the page).
  function drag(n) {
    var sx, sy, sl, st, dx = 0, dy = 0, raf = 0, active = false, holdT = 0, touchId = null;
    function rot() { var m = /rotate\(([-\d.]+)deg\)/.exec(n.dataset.rot || n.style.transform); return m ? m[1] : "0"; }
    function begin(x, y) {
      active = true; sx = x; sy = y; sl = parseFloat(n.style.left); st = parseFloat(n.style.top); dx = dy = 0;
      n.dataset.rot = "rotate(" + rot() + "deg)";
      n.classList.add("dragging");
      n.style.zIndex = n.dataset.layer === "paper" ? ++paperZ : ++stickerZ;
      paint();
    }
    function paint() { raf = 0; n.style.transform = "translate3d(" + dx + "px," + dy + "px,0) " + n.dataset.rot + " scale(1.06)"; }
    function move(x, y) { dx = (x - sx) / scale; dy = (y - sy) / scale; if (!raf) raf = requestAnimationFrame(paint); }
    function end() {
      if (!active) return; active = false; if (raf) cancelAnimationFrame(raf); raf = 0;
      n.classList.remove("dragging");
      n.style.left = sl + dx + "px"; n.style.top = st + dy + "px"; n.style.transform = n.dataset.rot;
    }
    // mouse / pen
    n.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "touch") return;
      e.preventDefault(); n.setPointerCapture(e.pointerId); begin(e.clientX, e.clientY);
    });
    n.addEventListener("pointermove", function (e) { if (active && e.pointerType !== "touch") move(e.clientX, e.clientY); });
    n.addEventListener("pointerup", function (e) { if (e.pointerType !== "touch") end(); });
    n.addEventListener("pointercancel", function (e) { if (e.pointerType !== "touch") end(); });
    // touch
    var tx0, ty0;
    n.addEventListener("touchstart", function (e) {
      var t = e.changedTouches[0]; touchId = t.identifier; tx0 = t.clientX; ty0 = t.clientY;
      clearTimeout(holdT);
      holdT = setTimeout(function () { begin(tx0, ty0); if (navigator.vibrate) navigator.vibrate(8); }, 160);
    }, { passive: true });
    n.addEventListener("touchmove", function (e) {
      var t = [].slice.call(e.changedTouches).filter(function (q) { return q.identifier === touchId; })[0]; if (!t) return;
      if (active) { e.preventDefault(); move(t.clientX, t.clientY); }
      else if (Math.abs(t.clientX - tx0) > 8 || Math.abs(t.clientY - ty0) > 8) clearTimeout(holdT);   // it's a scroll
    }, { passive: false });
    function tend() { clearTimeout(holdT); end(); touchId = null; }
    n.addEventListener("touchend", tend); n.addEventListener("touchcancel", tend);
    n.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  }


  /* ---------- 12. "Find me on" rises into view ---------- */
  var findme = $("#findme");
  var riseEl = findme.querySelector(".findme__rise");
  function rise() {
    var r = findme.getBoundingClientRect(), vh = window.innerHeight;
    var p = (vh - r.top) / r.height;                     // 0 = just reaching the screen, 1 = fully in view
    p = p < 0 ? 0 : p > 1 ? 1 : p;
    if (reduceMotion) p = 1;
    findme.classList.add("in");
    riseEl.style.setProperty("--rise", ((1 - p) * 100).toFixed(1) + "%");
  }
  var ticking = false;
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; rise(); }); } }, { passive: true });
  window.addEventListener("resize", rise);
  rise();

  /* ---------- 12b. Pixel hand holding up "Find me on" ----------
     Pixel art in the same skin tone as pixel-Gaurav, with a blue sleeve that
     sparkles away into loose pixels. Palm up, fingers left, thumb holding the bar. */
  (function pixelHand() {
    var cv = $("#hand"); if (!cv) return;
    var COLS = 48, ROWS = 16, CELL = 8, W = COLS * CELL, H = ROWS * CELL;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = W * dpr; cv.height = H * dpr;
    var ctx = cv.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 1 = skin, 2 = sleeve
    var g = []; for (var y = 0; y < ROWS; y++) { g.push([]); for (var x = 0; x < COLS; x++) g[y].push(0); }
    function put(x, y, v) { if (x >= 0 && x < COLS && y >= 0 && y < ROWS) g[y][x] = v; }
    function at(x, y) { return (x >= 0 && x < COLS && y >= 0 && y < ROWS) ? g[y][x] : 0; }
    var x, y, r;
    // fingers: [top row, bottom row, tip column]
    var FINGERS = [[7, 8, 4], [9, 10, 1], [11, 12, 3], [13, 13, 8]];
    FINGERS.forEach(function (f) { for (y = f[0]; y <= f[1]; y++) for (x = f[2] + (y === f[0] || y === f[1] ? 1 : 0); x <= 34; x++) put(x, y, 1); });
    for (y = 6; y <= 13; y++) for (x = 18; x <= 34; x++) put(x, y, 1);          // palm
    for (x = 20; x <= 34; x++) put(x, 6, 1);
    for (r = 0; r < 5; r++) {                                                 // thumb, leaning left
      var tx = 23 - Math.round(r * 0.7), w = r === 4 ? 3 : 4;
      for (var k = 0; k < w; k++) put(tx + k, 5 - r, 1);
    }
    for (y = 5; y <= 14; y++) for (x = 35; x < COLS; x++) put(x, y, 2);       // sleeve

    var SKIN = { o: "#5A3524", h: "#D9A57C", s: "#C08A62", d: "#9C6A48" };
    var SLEEVE = { o: "#1F3566", h: "#6F92D8", s: "#3A62B0", d: "#2C4C8E", cuff: "#E9E1CF" };
    var cells = [], sparks = [];
    var R = (function (s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })(5);
    for (y = 0; y < ROWS; y++) for (x = 0; x < COLS; x++) {
      var v = at(x, y); if (!v) continue;
      var P = v === 1 ? SKIN : SLEEVE, col;
      var edge = at(x - 1, y) !== v && !(v === 1 && at(x - 1, y) === 2) || at(x + 1, y) === 0 || at(x, y - 1) === 0 || at(x, y + 1) === 0;
      if (v === 1 && at(x + 1, y) === 2) edge = false;                        // no line where wrist meets sleeve
      if (edge) col = P.o;
      else if (at(x, y - 2) === 0 || at(x, y - 1) === 0) col = P.h;          // top highlight
      else if (at(x, y + 2) === 0) col = P.d;                                // underside shade
      else if (v === 1 && x < 18 && (y === 9 || y === 11 || y === 13)) col = "#7A4A30"; // lines between fingers
      else col = P.s;
      if (v === 2 && (x === 35 || x === 36) && !edge) col = SLEEVE.cuff;     // cuff stripe
      // sleeve end breaks up into pixels
      var f = (x - 41) / 7;
      if (v === 2 && x >= 41 && R() < Math.min(0.85, f * 1.1)) { sparks.push({ x: x * CELL, y: y * CELL, c: col, sp: 8 + R() * 16, ph: R() * 60, dy: (R() - 0.6) * 0.5 }); continue; }
      cells.push([x * CELL, y * CELL, col]);
    }

    var running = false;
    function draw(t) {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < cells.length; i++) { ctx.fillStyle = cells[i][2]; ctx.fillRect(cells[i][0], cells[i][1], CELL, CELL); }
      for (i = 0; i < sparks.length; i++) {
        var p = sparks[i], tr = ((t / 1000) * p.sp + p.ph) % 60;
        var px = p.x + tr, py = p.y + tr * p.dy;
        if (px > W - CELL) continue;
        ctx.globalAlpha = Math.max(0, 1 - tr / 60);
        ctx.fillStyle = p.c; ctx.fillRect(Math.round(px / CELL) * CELL, Math.round(py / CELL) * CELL, CELL - 2, CELL - 2);
      }
      ctx.globalAlpha = 1;
      if (running) requestAnimationFrame(draw);
    }
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { var was = running; running = e.isIntersecting && !reduceMotion; if (running && !was) requestAnimationFrame(draw); if (!running) draw(1500); });
    }).observe(cv);
    draw(1500);
  })();

  /* ---------- 13. Konami code → the void swallows the page ---------- */
  var seq = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"], pos = 0;
  document.addEventListener("keydown", function (e) {
    pos = (e.key === seq[pos] || e.key.toLowerCase() === seq[pos]) ? pos + 1 : (e.key === seq[0] ? 1 : 0);
    if (pos === seq.length) {
      pos = 0;
      var v = $("#void"), mn = $("#main");
      v.classList.add("on"); mn.classList.add("sucked");
      setTimeout(function () { mn.classList.remove("sucked"); }, 1400);
      setTimeout(function () { v.classList.remove("on"); }, 1900);
    }
  });
})();
