(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var all = function (sel, root) { return [].slice.call((root || document).querySelectorAll(sel)); };
  var norm = function (s) { return (s || "").normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase(); };
  function readJSON(id) { try { return JSON.parse($(id).textContent); } catch (e) { return null; } }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* theme: system by default, remembered per viewer */
  var tb = $("theme-btn"), root = document.documentElement;
  function isDark() { var t = root.dataset.theme; return t ? t === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches; }
  function label() { if (tb) tb.textContent = isDark() ? "Lights up" : "Lights down"; }
  if (tb) { label(); tb.addEventListener("click", function () { var n = isDark() ? "light" : "dark"; root.dataset.theme = n; store("encore-theme", n); label(); }); }

  /* reading progress */
  var pr = $("progress");
  if (pr) window.addEventListener("scroll", function () {
    var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
    pr.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
  }, { passive: true });

  /* footnotes: hover or focus shows the source title */
  all("sup.fn a").forEach(function (a) {
    var li = $("src-" + a.dataset.n); if (li) a.title = li.textContent.trim();
  });

  /* chip groups + search filter helper */
  function filter(input, chipsSel, items, attrS, attrK) {
    var q = $(input), k = "", chips = all(chipsSel);
    function go() {
      var t = norm(q ? q.value.trim() : ""), n = 0;
      items.forEach(function (el) {
        var m = (!t || norm(el.dataset[attrS] || el.textContent).indexOf(t) > -1) && (!k || el.dataset[attrK] === k);
        el.classList.toggle("hide", !m); if (m) n++;
      });
      return n;
    }
    chips.forEach(function (b) { b.addEventListener("click", function () { k = b.dataset[attrK]; chips.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); after(go()); }); });
    var cnt = null, after = function (n) { if (cnt) cnt.textContent = n + " of " + items.length; };
    if (q) q.addEventListener("input", function () { after(go()); });
    return function (c) { cnt = c; after(go()); };
  }
  [["mo", "#moments"], ["nu", "#numbers"]].forEach(function (t) {
    var rows = all("#" + t[0] + "-list tr");
    if (rows.length) filter(t[0] + "-q", t[1] + " .chips button", rows, "s", "k")($(t[0] + "-cnt"));
  });
  var gl = all("#gl-list li");
  if (gl.length) filter("gl-q", "#glossary .chips button", gl, "s", "x")(null);
  var tl = all("#tl-list li");
  if (tl.length) filter(null, "#timeline .chips button", tl, "s", "era")(null);

  /* the wait: the band has gone off and the lights are down. Clap and the room catches it, falls into step and gets them back. Do nothing and they come back anyway. */
  (function () {
    var c = document.getElementById("en-c"); if (!c) return;
    var g = c.getContext("2d"), W = 520, H = 330, out = document.getElementById("en-o"), clapB = document.getElementById("en-k"), quit = document.getElementById("en-q"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    var ac = null, state = "wait", level = 0, sync = 0, spot = 0, house = 0, t0 = 0, last = 0, mine = 0, beat = 0, seen = false, raf = 0, heads = [];
    for (var r = 0; r < 4; r++) for (var i = 0; i < 17 + r; i++) heads.push({row: r, x: (i + .5) * W / (17 + r) + (Math.random() * 8 - 4), y: 226 + r * 32, r: 11 + r * 2.2, up: 0, next: 0, k: .75 + Math.random() * .5});
    function say(t) { out.textContent = t; }
    function snd(v, when) {
      if (!ac) return; var t = when || ac.currentTime, n = Math.floor(ac.sampleRate * .05), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 5);
      var s = ac.createBufferSource(), f = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = b; f.type = "bandpass"; f.frequency.value = 900 + Math.random() * 1100; f.Q.value = .8; a.gain.value = v; s.connect(f); f.connect(a); a.connect(ac.destination); s.start(t);
    }
    function chord() { if (!ac) return; [110, 164.8, 220, 277.2, 329.6].forEach(function (h) { var o = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime; o.type = "sawtooth"; o.frequency.value = h; a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(.035, t + .03); a.gain.exponentialRampToValueAtTime(.0001, t + 2.2); o.connect(a); a.connect(ac.destination); o.start(t); o.stop(t + 2.3); }); }
    function draw() {
      var b = house; g.fillStyle = b > .02 ? "rgb(" + Math.round(16 + 150 * b) + "," + Math.round(15 + 130 * b) + "," + Math.round(18 + 100 * b) + ")" : "#100f12"; g.fillRect(0, 0, W, H);
      g.fillStyle = b > .5 ? "#6d5a48" : "#1b1a20"; g.fillRect(0, 150, W, 34); g.fillStyle = b > .5 ? "#4d3f33" : "#0a090c"; g.fillRect(0, 184, W, 20);
      if (spot > 0) { g.save(); g.globalAlpha = spot * .75; g.fillStyle = "#fff3c4"; [130, 260, 390].forEach(function (x) { g.beginPath(); g.moveTo(x - 8, 0); g.lineTo(x + 8, 0); g.lineTo(x + 58, 158); g.lineTo(x - 58, 158); g.closePath(); g.fill(); }); g.restore(); }
      var ink = spot > .1 ? "#0b0a0d" : (b > .5 ? "#3a3029" : "#1f1e25");
      g.fillStyle = ink; g.fillRect(252, 74, 4, 78); g.fillRect(243, 72, 14, 5); g.fillRect(40, 96, 62, 54); g.fillRect(418, 96, 62, 54); g.beginPath(); g.arc(330, 134, 19, 0, 7); g.fill(); g.fillRect(302, 100, 22, 3); g.fillRect(338, 96, 24, 3);
      if (spot > .3) [[130, 1], [262, 1.08], [330, .9], [392, 1]].forEach(function (p) { var x = p[0], s = p[1]; g.beginPath(); g.arc(x, 86 - 10 * (s - 1), 11 * s, 0, 7); g.fill(); g.fillRect(x - 13 * s, 97, 26 * s, 34); g.fillRect(x - 11, 128, 8, 28); g.fillRect(x + 3, 128, 8, 28); });
      heads.forEach(function (h) {
        var lift = calm ? 0 : h.up * 7, lit = spot > .3; g.fillStyle = b > .5 ? ["#5b4b3f", "#4b3d33", "#3a2f27", "#2a211b"][h.row] : (lit ? ["#4a4335", "#332f28", "#1f1d1c", "#0d0c0e"][h.row] : ["#35333d", "#2a2831", "#1f1d25", "#141318"][h.row]);
        g.beginPath(); g.arc(h.x, h.y - lift, h.r, 0, 7); g.fill(); g.beginPath(); g.ellipse(h.x, h.y + h.r * 2.5 - lift, h.r * 1.25, h.r * 1.6, 0, 0, 7); g.fill();
        if (h.up > .15) { g.fillStyle = "#ff4fa3"; g.beginPath(); g.arc(h.x - 4 * (1 - h.up) - 3, h.y - h.r - 9 - lift, 4, 0, 7); g.arc(h.x + 4 * (1 - h.up) + 3, h.y - h.r - 9 - lift, 4, 0, 7); g.fill(); }
      });
    }
    function back(t) { state = "back"; clapB.textContent = "Encore"; chord(); say(t); }
    function tick(now) {
      raf = 0; var dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (!t0) t0 = now;
      if (state === "wait") {
        level = Math.max(0, level - dt * (sync > 0 ? .01 : .07));
        if (level > .62) sync += dt; else sync = Math.max(0, sync - dt * 2);
        if (sync > 2 && now > beat) { beat = now + 560; for (var i = 0; i < 9; i++) snd(.09 + Math.random() * .08, ac ? ac.currentTime + Math.random() * .035 : 0); heads.forEach(function (h) { h.up = 1; }); if (sync < 2.7) say("Now they're all in step."); }
        else if (sync <= 2) heads.forEach(function (h) { if (level > .04 && now > h.next && Math.random() < level * h.k * .5) { h.up = 1; h.next = now + 230 + Math.random() * 170; if (Math.random() < .3) snd(.03 + level * .06); } });
        if (sync > 6.5) back("They're back. It was on the setlist.");
        else if (!mine && now - t0 > 11000) back("Nobody clapped. They came back anyway. It was on the setlist.");
      }
      heads.forEach(function (h) { h.up = Math.max(0, h.up - dt * 5); });
      spot += ((state === "back" ? 1 : 0) - spot) * Math.min(1, dt * 6); house += ((state === "over" ? 1 : 0) - house) * Math.min(1, dt * 4);
      draw(); if (seen && !(state !== "wait" && Math.abs((state === "back" ? 1 : 0) - spot) < .01 && Math.abs((state === "over" ? 1 : 0) - house) < .01)) raf = requestAnimationFrame(tick);
    }
    function go() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
    function reset() { state = "wait"; level = 0; sync = 0; mine = 0; t0 = 0; clapB.textContent = "Clap"; say("They've gone off. The lights are still down."); }
    clapB.addEventListener("click", function () {
      if (!ac) try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} if (ac && ac.state === "suspended") ac.resume();
      if (state !== "wait") { reset(); go(); return; }
      mine++; level = Math.min(1, level + .13); snd(.4); heads[8].up = 1; if (mine === 2) say("Somebody joins in."); if (mine === 5) say("It's catching."); go();
    });
    quit.addEventListener("click", function () { if (state === "over") return; state = "over"; clapB.textContent = "Again"; say("House lights up. Now it's over."); go(); });
    draw();
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; if (seen) { if (state === "wait" && !mine) t0 = 0; go(); } }, {threshold: .4}).observe(c); else { seen = true; go(); }
  })();

  /* quiz */
  var qd = readJSON("quiz-data"), qz = $("quiz");
  if (qd && qz) {
    var score = 0, done = 0;
    qd.forEach(function (q, i) {
      var d = document.createElement("div"); d.className = "q";
      d.innerHTML = "<p><b>" + (i + 1) + ".</b> " + q.q.replace(/</g, "&lt;") + "</p>";
      q.options.forEach(function (o, j) {
        var b = document.createElement("button"); b.type = "button"; b.textContent = o;
        b.addEventListener("click", function () {
          if (d.dataset.done) return; d.dataset.done = 1; done++;
          if (j === q.answer) { score++; b.classList.add("right"); } else { b.classList.add("wrong"); d.querySelectorAll("button")[q.answer].classList.add("right"); }
          var w = document.createElement("p"); w.className = "why";
          w.innerHTML = q.why.replace(/</g, "&lt;") + (q.section ? ' <a href="/' + q.section + '/">Read more</a>' : "") + (done === qd.length ? " <b>Score: " + score + " of " + qd.length + ".</b>" : "");
          d.appendChild(w);
        });
        d.appendChild(b);
      });
      qz.appendChild(d);
    });
  }

  /* search: built for people who can't name the thing. Loads its text on first use. */
  (function () {
    var q = $("fq"), out = $("fo"), wall = $("fn"), say = $("fs"), rnd = $("fr"), data = null, wait = null;
    if (!q) return;
    var STOP = {}; "a an the of in on at to is it its was were are be do does did and or that this there thing things what why how when who where which my i you they he she so with for from encore encores band bands some something one have has had like about because can".split(" ").forEach(function (w) { STOP[w] = 1; });
    function stem(w) { return w.replace(/'s$/, "").replace(/(ing|ed|es|s)$/, function (m) { return w.length - m.length > 2 ? "" : m; }); }
    function words(s) { return norm(s).replace(/[^a-z0-9']+/g, " ").trim().split(" ").filter(Boolean); }
    function load() {
      if (!wait) wait = fetch("/finds.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
        d.forEach(function (x) { x.h = words(x.heading).map(stem); x.a = words(x.also).map(stem); x.t = words(x.text).map(stem); }); data = d; return d;
      }).catch(function (e) { wait = null; throw e; });
      return wait;
    }
    function hit(list, w) { var n = 0; for (var i = 0; i < list.length; i++) if (list[i] === w || (w.length > 3 && list[i].indexOf(w) === 0)) n++; return n; }
    function find(text) {
      var raw = words(text), ws = raw.filter(function (w) { return !STOP[w]; }); if (!ws.length) ws = raw; ws = ws.map(stem);
      if (!ws.length) return [];
      var df = ws.map(function (w) { return data.filter(function (x) { return hit(x.h, w) || hit(x.a, w) || hit(x.t, w); }).length; });
      return data.map(function (x) {
        var s = 0, got = 0;
        ws.forEach(function (w, i) { var v = 9 * Math.min(1, hit(x.h, w)) + 8 * Math.min(1, hit(x.a, w)) + Math.min(3, hit(x.t, w)); if (v) { got++; s += v * Math.log(1 + data.length / df[i]); } });
        return { x: x, s: s * Math.pow(got / ws.length, 1.5), ws: ws };
      }).filter(function (r) { return r.s > 0; }).sort(function (a, b) { return b.s - a.s; }).filter(function (r, i, l) { return i < 2 || r.s > l[0].s * 0.3; }).slice(0, 6);
    }
    window.encoreFind = function (t) { return load().then(function () { return find(t).map(function (r) { return { heading: r.x.heading, url: r.x.url }; }); }); };
    function snip(r) {
      var ss = r.x.text.match(/[^.?!]+[.?!]*/g) || [r.x.text], best = 0, top = -1;
      ss.forEach(function (t, i) { var ts = words(t).map(stem), n = r.ws.filter(function (w) { return hit(ts, w); }).length; if (n > top) { top = n; best = i; } });
      var t = ss.slice(best, best + 2).join("").trim(); return t.length > 190 ? t.slice(0, 187).replace(/\s\S*$/, "") + "..." : t;
    }
    function put(el, text, ws) { text.split(/(\s+)/).forEach(function (p) { var w = words(p).map(stem)[0]; if (w && ws.some(function (k) { return hit([w], k); })) { var m = document.createElement("mark"); m.textContent = p; el.appendChild(m); } else el.appendChild(document.createTextNode(p)); }); }
    function show() {
      var t = q.value.trim();
      if (!t) { out.hidden = true; wall.hidden = false; say.textContent = ""; return; }
      load().then(function () {
        if (q.value.trim() !== t) return;
        var rs = find(t); out.textContent = "";
        rs.forEach(function (r) { var li = document.createElement("li"), a = document.createElement("a"), b = document.createElement("b"), s = document.createElement("span"); a.href = r.x.url; b.textContent = r.x.heading; put(s, snip(r), r.ws); a.appendChild(b); a.appendChild(s); li.appendChild(a); out.appendChild(li); });
        if (!rs.length) { var li = document.createElement("li"); li.textContent = "Nothing matches that. Try one plain word for what you saw or heard."; li.style.padding = "1rem 0"; out.appendChild(li); }
        var l2 = document.createElement("li"), a2 = document.createElement("a"); a2.href = "https://deepdive.cold.fyi/#q-" + encodeURIComponent(t); a2.textContent = "Search every guide"; l2.appendChild(a2); out.appendChild(l2);
        out.hidden = false; wall.hidden = rs.length > 0; say.textContent = rs.length + " results";
      }).catch(function () { out.textContent = ""; var li = document.createElement("li"); li.textContent = "Search didn't load. Check your connection and type again."; li.style.padding = "1rem 0"; out.appendChild(li); out.hidden = false; });
    }
    q.addEventListener("input", show); q.addEventListener("focus", function () { load().catch(function () {}); });
    q.addEventListener("keydown", function (e) { if (e.key === "Enter") { var a = out.querySelector("a"); if (a && !out.hidden) location.href = a.href; } });
    rnd.addEventListener("click", function () { load().then(function (d) { location.href = d[Math.floor(Math.random() * d.length)].url; }).catch(function () { location.href = "/odd/"; }); });
    function jump() { if (location.hash === "#find") setTimeout(function () { q.focus(); }, 60); } jump(); window.addEventListener("hashchange", jump);
    if (q.value) show();
  })();
})();
