/* ============ Gayatri ❤ Sree Vatsava — our little corner of the internet ============ */
(() => {
  "use strict";

  /* ---------- settings ---------- */
  const TOGETHER_SINCE = new Date("2024-10-05T17:00:00+05:30"); // the evening she said yes
  const PHOTO_MS = 6500;        // how long each photo stays on screen
  const MUSIC_VOLUME = 0.85;

  const $ = (s) => document.querySelector(s);
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];
  const body = document.body;
  const MEMORIES = window.MEMORIES || [];

  /* ---------- stars ---------- */
  (function makeStars() {
    const box = $("#stars");
    const n = innerWidth < 600 ? 80 : 150;
    let html = "";
    for (let i = 0; i < n; i++) {
      const s = rand(1, 2.6).toFixed(1);
      html += `<i style="left:${rand(0, 100).toFixed(2)}%;top:${rand(0, 88).toFixed(2)}%;width:${s}px;height:${s}px;--t:${rand(2, 5).toFixed(2)}s;--dl:${rand(0, 5).toFixed(2)}s"></i>`;
    }
    box.innerHTML = html;
  })();

  /* ---------- floating hearts & bursts ---------- */
  const fx = (() => {
    const c = $("#fx");
    const ctx = c.getContext("2d");
    const parts = [];
    let W = 0, H = 0, rate = 0.3, acc = 0, last = performance.now();
    const colors = ["255,107,154", "255,155,184", "255,79,123", "246,213,142", "255,214,226", "232,67,111"];

    // a proper heart curve, built once
    const HEART = new Path2D();
    for (let i = 0; i <= 40; i++) {
      const t = (i / 40) * Math.PI * 2;
      const x = 16 * Math.sin(t) ** 3;
      const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      i ? HEART.lineTo(x, y) : HEART.moveTo(x, y);
    }
    HEART.closePath();

    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      c.width = W * dpr; c.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    addEventListener("resize", resize);
    resize();

    function floatHeart() {
      parts.push({ kind: "float", x: rand(0, W), y: H + 20, vy: -rand(16, 42), s: rand(8, 22), a: rand(0.22, 0.55),
        ph: rand(0, 6.28), sw: rand(10, 28), col: pick(colors), rot: rand(-0.35, 0.35) });
    }

    function burst(x = W / 2, y = H / 2, n = 80, power = 1) {
      for (let i = 0; i < n; i++) {
        const ang = rand(0, Math.PI * 2);
        const sp = rand(80, 480) * power;
        parts.push({ kind: "burst", x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 140 * power,
          s: rand(7, 20) * (0.6 + 0.4 * power), col: pick(colors), rot: rand(-0.6, 0.6), age: 0, life: rand(1.3, 2.6), g: 300 });
      }
    }

    function loop(t) {
      const dt = Math.min((t - last) / 1000, 0.05);
      last = t;
      acc += dt * rate;
      while (acc > 1) { acc--; floatHeart(); }
      ctx.clearRect(0, 0, W, H);
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        let alpha;
        if (p.kind === "float") {
          p.y += p.vy * dt; p.ph += dt * 1.2; p.x += Math.sin(p.ph) * p.sw * dt;
          if (p.y < -40) { parts.splice(i, 1); continue; }
          alpha = p.a * Math.min(1, (H + 20 - p.y) / 140) * Math.min(1, (p.y + 40) / 160);
        } else {
          p.age += dt; p.vy += p.g * dt; p.vx *= 0.985; p.vy *= 0.985;
          p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.age > p.life) { parts.splice(i, 1); continue; }
          alpha = 1 - p.age / p.life;
        }
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(p.s / 32, p.s / 32);
        ctx.fillStyle = `rgba(${p.col},${alpha.toFixed(3)})`;
        ctx.fill(HEART);
        ctx.restore();
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
    return { burst, setRate: (r) => (rate = r) };
  })();

  /* ---------- music ---------- */
  const bgm = $("#bgm");
  const musicBtn = $("#musicBtn");
  let fadeRaf = 0, ducked = false;
  function fadeTo(vol, ms = 1500, then) {
    cancelAnimationFrame(fadeRaf);
    const start = bgm.volume, t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / ms);
      bgm.volume = Math.max(0, Math.min(1, start + (vol - start) * k));
      if (k < 1) fadeRaf = requestAnimationFrame(step); else if (then) then();
    };
    fadeRaf = requestAnimationFrame(step);
  }
  function playMusic(fadeMs = 2500) {
    bgm.volume = 0;
    const p = bgm.play();
    if (p) p.catch(() => {});
    fadeTo(ducked ? 0.12 : MUSIC_VOLUME, fadeMs);
  }
  bgm.addEventListener("play", () => musicBtn.classList.add("playing"));
  bgm.addEventListener("pause", () => musicBtn.classList.remove("playing"));
  musicBtn.addEventListener("click", () => {
    if (bgm.paused) playMusic(1200);
    else fadeTo(0, 600, () => bgm.pause());
  });
  function duck(on) {
    ducked = on;
    if (!bgm.paused) fadeTo(on ? 0.12 : MUSIC_VOLUME, 800);
  }

  /* ---------- screens ---------- */
  function show(id) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.toggle("show", s.id === id));
  }

  /* ---------- the envelope ---------- */
  let opened = false;
  $("#openBtn").addEventListener("click", () => {
    if (opened) return;
    opened = true;
    playMusic(3000);                     // must start inside the tap (browser autoplay rules)
    body.classList.add("started");
    $("#openBtn").classList.add("open");
    const r = $("#openBtn").getBoundingClientRect();
    fx.burst(r.left + r.width / 2, r.top + r.height / 2, 70, 0.9);
    setTimeout(() => { show("story"); playStory(); }, 2000);
    // warm up the first memories while the story plays
    MEMORIES.filter((m) => m.type === "photo").slice(0, 4).forEach((m) => { new Image().src = "assets/photos/" + m.file; });
  });

  /* ---------- the story ---------- */
  const scenes = [...document.querySelectorAll(".scene")];
  let storyToken = 0, wake = null, burstTimers = [];
  const sleep = (ms) => new Promise((res) => {
    const id = setTimeout(done, ms);
    function done() { clearTimeout(id); wake = null; res(); }
    wake = done;
  });

  async function playStory(from = 0) {
    const tok = ++storyToken;
    fx.setRate(0.3);
    for (const sc of scenes.slice(from)) {
      sc.classList.remove("out");
      void sc.offsetWidth;               // restart CSS animations on replay
      sc.classList.add("on");
      body.dataset.sky = sc.dataset.sky;
      if (sc.dataset.burst) {
        const at = +sc.dataset.burst;
        burstTimers.push(setTimeout(() => fx.burst(innerWidth / 2, innerHeight * 0.42, 130, 1.15), at));
        burstTimers.push(setTimeout(() => fx.burst(innerWidth * 0.25, innerHeight * 0.5, 50, 0.8), at + 500));
        burstTimers.push(setTimeout(() => fx.burst(innerWidth * 0.75, innerHeight * 0.5, 50, 0.8), at + 800));
      }
      await sleep(+sc.dataset.dur);
      if (tok !== storyToken) return;
      sc.classList.add("out");
      await sleep(1000);
      sc.classList.remove("on", "out");
      if (tok !== storyToken) return;
    }
    startJourney();
  }

  function endStory() {
    storyToken++;
    if (wake) wake();
    burstTimers.forEach(clearTimeout); burstTimers = [];
    scenes.forEach((s) => s.classList.remove("on", "out"));
  }

  $("#skipBtn").addEventListener("click", () => { endStory(); startJourney(); });

  /* ---------- the journey ---------- */
  const stage = $("#stage"), board = $("#board"), track = $("#track"), traveler = $("#traveler");
  const playBtn = $("#playBtn");
  const posters = {};                     // captured video frames for the storyboard
  let order = [], idx = -1, current = null, journeyStarted = false, journeyActive = false;
  let paused = false, elapsed = 0, stall = 0, lastVT = -1, lastTick = performance.now();

  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const fmtDate = (d) => { if (!d) return ""; const [y, m, dd] = d.split("-"); return `${+dd} ${MONTHS[+m - 1]} ${y}`; };

  function buildOrder(avoidFirst) {
    order = shuffle(MEMORIES.slice());
    if (avoidFirst && order[0] === avoidFirst && order.length > 1) [order[0], order[1]] = [order[1], order[0]];
    track.querySelectorAll(".thumb").forEach((t) => t.remove());
    order.forEach((m, i) => {
      const t = document.createElement("button");
      t.className = "thumb" + (m.type === "video" ? " video" : "");
      t.dataset.file = m.file;
      t.setAttribute("aria-label", m.caption);
      t.style.setProperty("--r", rand(-7, 7).toFixed(1) + "deg");
      t.style.setProperty("--sd", (-rand(0, 4)).toFixed(2) + "s");
      t.style.setProperty("--sw", rand(3, 5.5).toFixed(2) + "s");
      const src = m.type === "photo" ? "assets/thumbs/" + m.file : posters[m.file];
      t.innerHTML = `<span class="ti">${src ? `<img src="${src}" alt="" loading="lazy">` : ""}</span>`;
      t.addEventListener("click", () => { if (i !== idx) goTo(i, i > idx ? 1 : -1); });
      track.appendChild(t);
    });
  }
  const thumbs = () => track.querySelectorAll(".thumb");

  function fit(m) {
    const r = stage.getBoundingClientRect();
    const padX = 22, padY = 11 + 56;
    const maxW = Math.min(r.width * 0.9, 780) - padX;
    const maxH = r.height * 0.92 - padY;
    const ar = m.w && m.h ? m.w / m.h : 9 / 16;
    let w = maxW, h = w / ar;
    if (h > maxH) { h = maxH; w = h * ar; }
    w = Math.max(120, w); h = Math.max(120, h);
    return { w, h, left: (r.width - (w + padX)) / 2, top: (r.height - (h + padY)) / 2 + 6 };
  }
  function layout(el, m) {
    const f = fit(m);
    el.style.left = f.left + "px";
    el.style.top = f.top + "px";
    const media = el.querySelector(".media");
    media.style.width = f.w + "px";
    media.style.height = f.h + "px";
  }

  function makePolaroid(m) {
    const el = document.createElement("div");
    el.className = "polaroid";
    el._rot = rand(-4, 4);
    el.innerHTML = `<span class="tape"></span><div class="media"></div><div class="cap"><span class="txt"></span><span class="dt"></span></div>`;
    el.querySelector(".txt").textContent = m.caption || "";
    el.querySelector(".dt").textContent = fmtDate(m.date);
    const media = el.querySelector(".media");
    const state = { el, m, video: null, blocked: false };

    if (m.type === "photo") {
      const img = new Image();
      img.alt = m.caption || "";
      img.src = "assets/photos/" + m.file;
      img.style.setProperty("--ox", rand(25, 75).toFixed(0) + "%");
      img.style.setProperty("--oy", rand(25, 60).toFixed(0) + "%");
      img.style.setProperty("--kb", PHOTO_MS + 1800 + "ms");
      media.appendChild(img);
    } else {
      const v = document.createElement("video");
      v.muted = true; v.defaultMuted = true; v.playsInline = true;
      v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("webkit-playsinline", "");
      v.preload = "auto";
      v.src = "assets/videos/" + m.file;
      if (posters[m.file]) v.poster = posters[m.file];
      media.appendChild(v);
      state.video = v;

      const snd = document.createElement("button");
      snd.className = "snd";
      snd.textContent = "🔈 Tap for sound";
      snd.addEventListener("click", (e) => {
        e.stopPropagation();
        if (state.blocked) { tryPlay(state); return; }
        v.muted = !v.muted;
        snd.textContent = v.muted ? "🔈 Tap for sound" : "🔊 Sound on";
        duck(!v.muted);
      });
      media.appendChild(snd);
      state.snd = snd;

      v.addEventListener("loadedmetadata", () => {
        if (v.videoWidth) { m.w = v.videoWidth; m.h = v.videoHeight; layout(el, m); }
      });
      v.addEventListener("ended", () => { if (current === state) next(); });
      v.addEventListener("error", () => { if (current === state) setTimeout(() => current === state && next(), 1200); });
      v.addEventListener("timeupdate", () => { if (!posters[m.file] && v.currentTime > 0.8) capturePoster(v, m.file); });
      tryPlay(state);
    }
    layout(el, m);
    stage.appendChild(el);
    return state;
  }

  function tryPlay(state) {
    const v = state.video;
    if (!v || paused) return;
    const p = v.play();
    if (p) p.then(() => {
      state.blocked = false;
      if (state.snd && v.muted) state.snd.textContent = "🔈 Tap for sound";
    }).catch(() => {
      // e.g. iPhone low-power mode: let her tap to play, otherwise move on after a while
      state.blocked = true;
      if (state.snd) state.snd.textContent = "▶ Tap to play";
    });
  }

  function capturePoster(v, file) {
    try {
      const s = 180, c = document.createElement("canvas");
      c.width = c.height = s;
      const vw = v.videoWidth, vh = v.videoHeight;
      if (!vw) return;
      const side = Math.min(vw, vh);
      c.getContext("2d").drawImage(v, (vw - side) / 2, (vh - side) / 2, side, side, 0, 0, s, s);
      posters[file] = c.toDataURL("image/jpeg", 0.75);
      track.querySelectorAll(`.thumb[data-file="${CSS.escape(file)}"] .ti`).forEach((ti) => {
        if (!ti.querySelector("img")) ti.innerHTML = `<img src="${posters[file]}" alt="">`;
      });
    } catch (e) { /* ignore */ }
  }

  // quietly grab a frame from each video so the storyboard looks complete
  async function preloadPosters() {
    for (const m of MEMORIES.filter((x) => x.type === "video")) {
      if (posters[m.file]) continue;
      await new Promise((res) => {
        const v = document.createElement("video");
        v.muted = true; v.playsInline = true; v.preload = "auto";
        const done = () => { clearTimeout(to); v.removeAttribute("src"); v.load(); res(); };
        const to = setTimeout(done, 9000);
        v.addEventListener("loadeddata", () => { v.currentTime = Math.min(1, (v.duration || 2) / 3); }, { once: true });
        v.addEventListener("seeked", () => { capturePoster(v, m.file); done(); }, { once: true });
        v.addEventListener("error", done, { once: true });
        v.src = "assets/videos/" + m.file;
      });
    }
  }

  function enter(el, dir) {
    const r = stage.getBoundingClientRect();
    const rot = el._rot;
    const fx0 = dir * r.width * 0.75, fy0 = r.height * 0.3;
    el.animate([
      { transform: `translate(${fx0}px, ${fy0}px) rotate(${rot + dir * 22}deg) scale(.45)`, opacity: 0 },
      { transform: `translate(${fx0 * 0.28}px, ${-r.height * 0.07}px) rotate(${rot + dir * 7}deg) scale(.92)`, opacity: 1, offset: 0.62 },
      { transform: `translate(0px, 0px) rotate(${rot}deg) scale(1)`, opacity: 1 }
    ], { duration: 1500, easing: "cubic-bezier(.25,.8,.3,1)", fill: "forwards" });
  }

  function leave(state, thumbIdx) {
    const el = state.el;
    if (state.video) { state.video.pause(); }
    if (ducked) duck(false);
    const th = thumbs()[thumbIdx];
    const er = el.getBoundingClientRect();
    let dx = 0, dy = innerHeight * 0.4, sc = 0.15;
    if (th) {
      const tr = th.getBoundingClientRect();
      dx = tr.left + tr.width / 2 - (er.left + er.width / 2);
      dy = tr.top + tr.height / 2 - (er.top + er.height / 2);
      sc = Math.max(0.08, tr.width / el.offsetWidth);
    }
    const rot = el._rot;
    const anim = el.animate([
      { transform: `translate(0px,0px) rotate(${rot}deg) scale(1)`, opacity: 1 },
      { transform: `translate(${dx * 0.35}px, ${dy * 0.2 - 30}px) rotate(${rot - 9}deg) scale(${(1 + sc) / 2})`, opacity: 0.95, offset: 0.45 },
      { transform: `translate(${dx}px, ${dy}px) rotate(${rot - 4}deg) scale(${sc})`, opacity: 0 }
    ], { duration: 1200, easing: "cubic-bezier(.55,0,.3,1)", fill: "forwards" });
    anim.onfinish = () => {
      if (state.video) { state.video.removeAttribute("src"); state.video.load(); }
      el.remove();
    };
    el.style.zIndex = 0;
  }

  function updateTrack() {
    const ts = thumbs();
    ts.forEach((t, j) => t.classList.toggle("current", j === idx));
    const th = ts[idx];
    if (!th) return;
    th.classList.add("seen");
    const cx = th.offsetLeft + th.offsetWidth / 2;
    traveler.style.left = cx + "px";
    board.scrollTo({ left: cx - board.clientWidth / 2, behavior: "smooth" });
  }

  function goTo(i, dir = 1) {
    const prev = current, prevIdx = idx;
    if (prev) leave(prev, prevIdx);
    if (i >= order.length) {                // a full journey done: reshuffle and travel again
      buildOrder(order[order.length - 1]);
      i = 0;
      fx.burst(innerWidth / 2, innerHeight * 0.4, 60, 0.8);
    }
    if (i < 0) i = order.length - 1;
    idx = i;
    elapsed = 0; stall = 0; lastVT = -1;
    current = makePolaroid(order[i]);
    enter(current.el, dir);
    updateTrack();
    const nx = order[i + 1];
    if (nx && nx.type === "photo") new Image().src = "assets/photos/" + nx.file;
  }
  const next = () => goTo(idx + 1, 1);
  const prev = () => goTo(idx - 1, -1);

  function tick(t) {
    const dt = Math.min(t - lastTick, 100);
    lastTick = t;
    if (journeyActive && !paused && current && !letterOpen) {
      if (current.m.type === "photo" || current.blocked) {
        elapsed += dt;
        if (elapsed >= (current.blocked ? 9000 : PHOTO_MS)) next();
      } else if (current.video) {
        const v = current.video;
        if (v.currentTime === lastVT) stall += dt; else stall = 0;
        lastVT = v.currentTime;
        if (stall > 10000) next();         // never get stuck on a video that won't load
      }
    }
    requestAnimationFrame(tick);
  }

  function setPaused(p) {
    paused = p;
    playBtn.classList.toggle("paused", p);
    if (!current) return;
    const img = current.el.querySelector(".media img");
    if (img) img.style.animationPlayState = p ? "paused" : "running";
    if (current.video) p ? current.video.pause() : tryPlay(current);
  }

  function startJourney() {
    show("journey");
    body.dataset.sky = "rose";
    fx.setRate(0.16);
    journeyActive = true;
    if (!journeyStarted) {
      journeyStarted = true;
      buildOrder();
      setTimeout(() => goTo(0, 1), 900);
      requestAnimationFrame((t) => { lastTick = t; tick(t); });
      startCounter();
      setTimeout(preloadPosters, 4000);
    } else {
      setPaused(false);
      setTimeout(next, 700);
    }
  }

  /* controls */
  $("#nextBtn").addEventListener("click", next);
  $("#prevBtn").addEventListener("click", prev);
  playBtn.addEventListener("click", () => setPaused(!paused));
  $("#replayBtn").addEventListener("click", () => {
    journeyActive = false;
    if (current && current.video) current.video.pause();
    if (ducked) duck(false);
    show("story");
    setTimeout(() => playStory(), 600);
  });

  // swipe between memories
  let sx = null, sy = null;
  stage.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  stage.addEventListener("touchend", (e) => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) dx < 0 ? next() : prev();
    sx = null;
  });
  addEventListener("keydown", (e) => {
    if (!journeyActive) return;
    if (e.key === "ArrowRight") next();
    else if (e.key === "ArrowLeft") prev();
    else if (e.key === " ") { e.preventDefault(); setPaused(!paused); }
    else if (e.key === "Escape") closeLetter();
  });
  addEventListener("resize", () => { if (current) layout(current.el, current.m); updateTrack(); });

  /* ---------- counter ---------- */
  function startCounter() {
    const el = $("#counter");
    const upd = () => {
      let s = Math.max(0, Math.floor((Date.now() - TOGETHER_SINCE) / 1000));
      const d = Math.floor(s / 86400); s -= d * 86400;
      const h = Math.floor(s / 3600); s -= h * 3600;
      const m = Math.floor(s / 60); s -= m * 60;
      el.innerHTML = `Together for <b>${d}</b> days, <b>${h}</b>h <b>${m}</b>m <b>${s}</b>s ❤`;
    };
    upd();
    setInterval(upd, 1000);
  }

  /* ---------- the letter ---------- */
  const letter = $("#letter");
  let letterOpen = false;
  function openLetter() {
    letterOpen = true;
    letter.classList.add("open");
    letter.setAttribute("aria-hidden", "false");
    if (current && current.video) current.video.pause();
    fx.burst(innerWidth / 2, innerHeight / 2, 40, 0.7);
  }
  function closeLetter() {
    if (!letterOpen) return;
    letterOpen = false;
    letter.classList.remove("open");
    letter.setAttribute("aria-hidden", "true");
    if (current && current.video && !paused) tryPlay(current);
  }
  $("#letterBtn").addEventListener("click", openLetter);
  $("#closeLetter").addEventListener("click", closeLetter);
  letter.addEventListener("click", (e) => { if (e.target === letter) closeLetter(); });

  /* ---------- little hearts wherever she taps ---------- */
  document.addEventListener("pointerdown", (e) => {
    if (!body.classList.contains("started")) return;
    if (e.target.closest("button, .polaroid, .board, .letter")) return;
    fx.burst(e.clientX, e.clientY, 14, 0.45);
  });

  /* ---------- shortcuts: ?j jumps to the memories, ?s=3 starts the story at scene 3 ---------- */
  const qs = new URLSearchParams(location.search);
  if (qs.has("j") || qs.has("s")) {
    opened = true;
    body.classList.add("started");
    if (qs.has("j")) startJourney();
    else { show("story"); playStory(Math.max(0, (+qs.get("s") || 1) - 1)); }
  }
})();
