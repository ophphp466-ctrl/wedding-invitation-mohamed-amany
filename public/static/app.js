/* ============================================================
   Mohamed & Amany — Cinematic Wedding Invitation
   Genesis Ultimate · app.js  (ES module)
   ============================================================ */
import * as THREE from 'three';

'use strict';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isCoarse = window.matchMedia('(pointer:coarse)').matches;

/* ============================================================
   1) PRELOADER (simulated progressive loading)
   ============================================================ */
const preloader = document.getElementById('preloader');
const plBar = document.getElementById('pl-bar');
const plPct = document.getElementById('pl-pct');
const ringFg = document.querySelector('.ring-fg');
const RING_LEN = 377;
document.body.classList.add('locked');

let progress = 0;
const loadTimer = setInterval(() => {
  progress += Math.random() * 16 + 4;
  if (progress >= 100) { progress = 100; clearInterval(loadTimer); setTimeout(showEnvelope, 450); }
  plBar.style.width = progress + '%';
  plPct.textContent = Math.floor(progress) + '%';
  ringFg.style.strokeDashoffset = RING_LEN - (RING_LEN * progress / 100);
}, 180);

/* ============================================================
   2) ENVELOPE INTRO
   ============================================================ */
const envStage = document.getElementById('envelope-stage');
const envelope = document.getElementById('envelope');
let envOpened = false;

function showEnvelope() {
  preloader.classList.add('hidden');
  envStage.classList.add('show');
}

envelope.addEventListener('click', () => {
  if (envOpened) return;
  envOpened = true;
  envelope.classList.add('open');
  setTimeout(() => {
    envStage.classList.add('opened');
    document.body.classList.remove('locked');
    startExperience();
  }, 1500);
});
// keyboard accessibility
envelope.setAttribute('tabindex', '0');
envelope.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') envelope.click(); });

/* ============================================================
   3) CUSTOM CURSOR
   ============================================================ */
if (!isCoarse) {
  const cursor = document.getElementById('cursor');
  const dot = cursor.querySelector('.cursor-dot');
  const ring = cursor.querySelector('.cursor-ring');
  let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;

  window.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.left = mx + 'px'; dot.style.top = my + 'px';
  }, { passive: true });

  (function loop() {
    rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
    ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
    requestAnimationFrame(loop);
  })();

  const hoverSel = 'a,button,.event-card,.gal-item,.radio-pill,input,select,textarea,.nav-dots .dot,.envelope';
  document.addEventListener('mouseover', e => { if (e.target.closest(hoverSel)) cursor.classList.add('hovering'); });
  document.addEventListener('mouseout', e => { if (e.target.closest(hoverSel)) cursor.classList.remove('hovering'); });
  document.addEventListener('mousedown', () => cursor.classList.add('pressing'));
  document.addEventListener('mouseup', () => cursor.classList.remove('pressing'));
}

/* ============================================================
   4) SCROLL PROGRESS + NAV DOTS
   ============================================================ */
const progressBar = document.getElementById('scroll-progress');
window.addEventListener('scroll', () => {
  const h = document.documentElement;
  const scrolled = h.scrollTop / (h.scrollHeight - h.clientHeight || 1);
  progressBar.style.width = (scrolled * 100) + '%';
}, { passive: true });

const navDots = Array.from(document.querySelectorAll('.nav-dots .dot'));
const sections = navDots.map(d => document.querySelector(d.getAttribute('href')));
navDots.forEach(d => d.addEventListener('click', e => {
  e.preventDefault();
  document.querySelector(d.getAttribute('href'))?.scrollIntoView({ behavior: 'smooth' });
}));
const navObserver = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (en.isIntersecting) {
      const i = sections.indexOf(en.target);
      navDots.forEach(d => d.classList.remove('active'));
      if (navDots[i]) navDots[i].classList.add('active');
    }
  });
}, { threshold: 0.5 });
sections.forEach(s => s && navObserver.observe(s));

/* ============================================================
   5) GSAP — Hero + scroll reveals
   ============================================================ */
if (window.gsap) gsap.registerPlugin(ScrollTrigger);

function startExperience() {
  init3D();
  if (!window.gsap) {
    document.querySelectorAll('[data-reveal]').forEach(el => { el.style.opacity = 1; el.style.transform = 'none'; });
    return;
  }

  // Hero florals
  gsap.to('.floral-tl', { opacity: 1, duration: 1.6, ease: 'power2.out', delay: .2 });
  gsap.to('.floral-br', { opacity: 1, duration: 1.6, ease: 'power2.out', delay: .4 });
  gsap.fromTo('.hero-frame', { scale: .92, opacity: 0, y: 20 }, { scale: 1, opacity: 1, y: 0, duration: 1.3, ease: 'power3.out' });

  const items = gsap.utils.toArray('#hero .reveal');
  gsap.to(items, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', stagger: .12, delay: .35 });

  // gentle float
  gsap.to('.floral-tl', { y: '+=14', duration: 6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  gsap.to('.floral-br', { y: '-=14', duration: 7, ease: 'sine.inOut', yoyo: true, repeat: -1 });

  initScrollReveals();
}

function initScrollReveals() {
  gsap.utils.toArray('[data-reveal]').forEach(el => {
    if (el.closest('#hero')) return;
    gsap.to(el, { opacity: 1, y: 0, duration: .95, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%' } });
  });

  // parallax florals
  gsap.to('.floral-tl', { yPercent: -28, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.floral-br', { yPercent: -18, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });

  // event cards pop
  gsap.utils.toArray('.event-card').forEach((c, i) => {
    gsap.fromTo(c, { y: 50, scale: .96 }, { y: 0, scale: 1, duration: .9, ease: 'power3.out',
      scrollTrigger: { trigger: c, start: 'top 86%' }, delay: i * .1 });
  });

  // timeline cards slide from sides
  gsap.utils.toArray('.tl-item').forEach((it, i) => {
    gsap.fromTo(it, { x: i % 2 === 0 ? 40 : -40 }, { x: 0, duration: 1, ease: 'power3.out',
      scrollTrigger: { trigger: it, start: 'top 88%' } });
  });

  // gallery stagger
  gsap.fromTo('.gal-item', { scale: .85, opacity: 0 }, {
    scale: 1, opacity: 1, duration: .7, ease: 'back.out(1.4)', stagger: .08,
    scrollTrigger: { trigger: '.gallery-grid', start: 'top 85%' }
  });
}

/* Mouse parallax on hero frame (desktop) */
const hero = document.getElementById('hero');
const heroFrame = document.getElementById('hero-frame');
if (hero && !isCoarse && window.gsap) {
  hero.addEventListener('mousemove', e => {
    const cx = (e.clientX / innerWidth) - .5;
    const cy = (e.clientY / innerHeight) - .5;
    gsap.to(heroFrame, { rotationY: cx * 6, rotationX: -cy * 6, x: cx * 14, duration: .8, ease: 'power2.out', transformPerspective: 1000 });
  });
  hero.addEventListener('mouseleave', () => gsap.to(heroFrame, { rotationY: 0, rotationX: 0, x: 0, duration: 1, ease: 'power2.out' }));
}

/* Card tilt (events) */
document.querySelectorAll('[data-tilt]').forEach(card => {
  if (isCoarse) return;
  card.addEventListener('mousemove', e => {
    const r = card.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    card.style.setProperty('--mx', px * 100 + '%');
    card.style.setProperty('--my', py * 100 + '%');
    if (window.gsap) gsap.to(card, { rotationY: (px - .5) * 10, rotationX: -(py - .5) * 10, duration: .4, transformPerspective: 800, ease: 'power2.out' });
  });
  card.addEventListener('mouseleave', () => { if (window.gsap) gsap.to(card, { rotationY: 0, rotationX: 0, duration: .6, ease: 'power2.out' }); });
});

/* ============================================================
   6) COUNTDOWN
   ============================================================ */
const WEDDING = new Date('2026-06-25T21:00:00+02:00').getTime();
const elDays = document.getElementById('cd-days');
const elHours = document.getElementById('cd-hours');
const elMins = document.getElementById('cd-mins');
const elSecs = document.getElementById('cd-secs');
const celebrate = document.getElementById('cd-celebrate');
const prev = { d: null, h: null, m: null, s: null };

const pad = n => String(n).padStart(2, '0');
function setUnit(el, val, key) {
  const str = pad(val);
  if (prev[key] !== str) {
    prev[key] = str;
    el.textContent = str;
    el.classList.remove('flip'); void el.offsetWidth; el.classList.add('flip');
  }
}
function tick() {
  let diff = Math.max(0, WEDDING - Date.now());
  if (diff === 0 && celebrate) { celebrate.hidden = false; }
  const d = Math.floor(diff / 86400000); diff -= d * 86400000;
  const h = Math.floor(diff / 3600000); diff -= h * 3600000;
  const m = Math.floor(diff / 60000); diff -= m * 60000;
  const s = Math.floor(diff / 1000);
  setUnit(elDays, d, 'd'); setUnit(elHours, h, 'h'); setUnit(elMins, m, 'm'); setUnit(elSecs, s, 's');
}
tick();
setInterval(tick, 1000);

/* ============================================================
   7) PETALS (2D canvas)
   ============================================================ */
(function petals() {
  const canvas = document.getElementById('petals-canvas');
  const ctx = canvas.getContext('2d');
  let W, H, list = [];
  const COLORS = ['#FBF8F2', '#EFE7D8', '#E4DCCB', '#D9C295', '#D9D2C5'];
  function resize() { W = canvas.width = innerWidth; H = canvas.height = innerHeight; }
  resize(); addEventListener('resize', resize);
  function make() {
    return { x: Math.random() * W, y: Math.random() * -H, r: 5 + Math.random() * 7,
      color: COLORS[(Math.random() * COLORS.length) | 0], speed: .35 + Math.random() * 1,
      sway: Math.random() * Math.PI * 2, swaySpeed: .008 + Math.random() * .018,
      rot: Math.random() * Math.PI * 2, rotSpeed: (Math.random() - .5) * .03, op: .45 + Math.random() * .4 };
  }
  const N = reduceMotion ? 0 : (innerWidth < 600 ? 14 : 28);
  for (let i = 0; i < N; i++) list.push(make());
  function draw(p) {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = p.op; ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.bezierCurveTo(p.r, -p.r, p.r, p.r, 0, p.r * 1.6);
    ctx.bezierCurveTo(-p.r, p.r, -p.r, -p.r, 0, 0); ctx.fill(); ctx.restore();
  }
  function anim() {
    ctx.clearRect(0, 0, W, H);
    for (const p of list) {
      p.y += p.speed; p.sway += p.swaySpeed; p.x += Math.sin(p.sway) * .6; p.rot += p.rotSpeed;
      if (p.y > H + 20) { p.y = -20; p.x = Math.random() * W; }
      draw(p);
    }
    requestAnimationFrame(anim);
  }
  if (N) anim();
})();

/* ============================================================
   8) THREE.JS — Cinematic 3D background
   ============================================================ */
let three = {};
function init3D() {
  if (reduceMotion) return;
  const canvas = document.getElementById('bg-3d');
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0xF7F1E6, 0.05);

  const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 100);
  camera.position.set(0, 0, 14);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);

  // ---- Golden particle field (depth) ----
  const COUNT = innerWidth < 600 ? 700 : 1500;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(COUNT * 3);
  const phase = new Float32Array(COUNT);
  const sizeArr = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    pos[i * 3] = (Math.random() - .5) * 44;
    pos[i * 3 + 1] = (Math.random() - .5) * 30;
    pos[i * 3 + 2] = (Math.random() - .5) * 30 - 4;
    phase[i] = Math.random() * Math.PI * 2;
    sizeArr[i] = 0.05 + Math.random() * 0.16;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizeArr, 1));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1));

  // Soft round glowing sprite
  const sprite = makeGlowTexture();
  const mat = new THREE.PointsMaterial({
    size: 0.32, map: sprite, transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending, color: new THREE.Color(0xCBB07B), opacity: 0.9
  });
  const points = new THREE.Points(geo, mat);
  scene.add(points);

  // ---- Floating golden hearts (instanced shapes) ----
  const heartGroup = new THREE.Group();
  const heartShape = makeHeartGeometry();
  const heartMat = new THREE.MeshStandardMaterial({
    color: 0xC9A86B, metalness: .6, roughness: .35,
    emissive: 0x6e5418, emissiveIntensity: .25, transparent: true, opacity: .85
  });
  const HEARTS = innerWidth < 600 ? 6 : 12;
  for (let i = 0; i < HEARTS; i++) {
    const m = new THREE.Mesh(heartShape, heartMat);
    m.position.set((Math.random() - .5) * 26, (Math.random() - .5) * 18, (Math.random() - .5) * 10 - 6);
    const s = 0.5 + Math.random() * 0.8; m.scale.setScalar(s);
    m.rotation.z = Math.PI; m.userData = { spin: (Math.random() - .5) * .01, floatPhase: Math.random() * 6.28, floatAmp: .4 + Math.random() * .8, baseY: m.position.y };
    heartGroup.add(m);
  }
  scene.add(heartGroup);

  // ---- Soft ring (rings of marriage) ----
  const ringGeo = new THREE.TorusGeometry(2.4, 0.06, 16, 80);
  const ringMat = new THREE.MeshStandardMaterial({ color: 0xD9C295, metalness: .8, roughness: .2, emissive: 0x4a3a16, emissiveIntensity: .3, transparent: true, opacity: .5 });
  const ring1 = new THREE.Mesh(ringGeo, ringMat);
  const ring2 = new THREE.Mesh(ringGeo, ringMat);
  ring1.position.set(-1, 0, -10); ring2.position.set(1.4, .4, -10);
  ring1.rotation.x = ring2.rotation.x = Math.PI / 2.6;
  scene.add(ring1, ring2);

  // ---- Lights ----
  scene.add(new THREE.AmbientLight(0xfff4e0, 0.9));
  const key = new THREE.PointLight(0xffd9a0, 1.2, 60); key.position.set(8, 10, 14); scene.add(key);
  const fill = new THREE.PointLight(0xb89c72, 0.8, 60); fill.position.set(-10, -6, 8); scene.add(fill);

  // ---- Interaction state ----
  let tmx = 0, tmy = 0, cmx = 0, cmy = 0;
  window.addEventListener('mousemove', e => {
    tmx = (e.clientX / innerWidth - .5);
    tmy = (e.clientY / innerHeight - .5);
  }, { passive: true });
  if (isCoarse) {
    window.addEventListener('deviceorientation', e => {
      tmx = (e.gamma || 0) / 60; tmy = (e.beta || 0) / 90;
    });
  }
  let scrollY = 0;
  window.addEventListener('scroll', () => { scrollY = window.scrollY; }, { passive: true });

  function resize3D() {
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  }
  window.addEventListener('resize', resize3D);

  const clock = new THREE.Clock();
  function render() {
    const t = clock.getElapsedTime();
    // smooth pointer
    cmx += (tmx - cmx) * 0.04; cmy += (tmy - cmy) * 0.04;

    // particle gentle drift
    points.rotation.y = t * 0.02 + cmx * 0.3;
    points.rotation.x = cmy * 0.2;

    // hearts float & spin
    heartGroup.children.forEach(m => {
      m.rotation.y += m.userData.spin;
      m.position.y = m.userData.baseY + Math.sin(t * 0.6 + m.userData.floatPhase) * m.userData.floatAmp;
    });
    heartGroup.rotation.y = cmx * 0.25;

    // rings slow rotation
    ring1.rotation.z += 0.0025; ring2.rotation.z -= 0.002;

    // cinematic camera: handheld + parallax + scroll dolly
    camera.position.x += ((cmx * 3) - camera.position.x) * 0.05;
    camera.position.y += ((-cmy * 2 - scrollY * 0.004) - camera.position.y) * 0.05;
    camera.position.z = 14 + Math.sin(t * 0.3) * 0.3;
    camera.rotation.z = Math.sin(t * 0.25) * 0.012;
    camera.lookAt(0, -scrollY * 0.002, 0);

    renderer.render(scene, camera);
    three.raf = requestAnimationFrame(render);
  }
  render();
  canvas.classList.add('ready');
  three = { scene, camera, renderer, heartGroup, points };
}

function makeGlowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,240,210,1)');
  grad.addColorStop(0.3, 'rgba(232,207,154,0.8)');
  grad.addColorStop(1, 'rgba(232,207,154,0)');
  g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c); tex.needsUpdate = true; return tex;
}

function makeHeartGeometry() {
  const x = 0, y = 0;
  const shape = new THREE.Shape();
  shape.moveTo(x + .5, y + .5);
  shape.bezierCurveTo(x + .5, y + .5, x + .4, y, x, y);
  shape.bezierCurveTo(x - .6, y, x - .6, y + .7, x - .6, y + .7);
  shape.bezierCurveTo(x - .6, y + 1.1, x - .3, y + 1.54, x + .5, y + 1.9);
  shape.bezierCurveTo(x + 1.2, y + 1.54, x + 1.6, y + 1.1, x + 1.6, y + .7);
  shape.bezierCurveTo(x + 1.6, y + .7, x + 1.6, y, x + 1, y);
  shape.bezierCurveTo(x + .7, y, x + .5, y + .5, x + .5, y + .5);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: .2, bevelEnabled: true, bevelThickness: .06, bevelSize: .06, bevelSegments: 2, steps: 1 });
  geo.center(); geo.scale(.6, .6, .6);
  return geo;
}

/* ============================================================
   9) AUDIO — Cinematic Wedding Theme
   ============================================================ */
const audioToggle = document.getElementById('audio-toggle');
let audio = null, audioOn = false;

function initAudio() {
  audio = new Audio('/static/wedding_theme.mp3');
  audio.loop = true;
  audio.volume = 0;
}

function fadeAudio(target, dur = 2000) {
  if (!audio) return;
  const startVol = audio.volume;
  const steps = 20;
  const interval = dur / steps;
  let currentStep = 0;

  const fadeInterval = setInterval(() => {
    currentStep++;
    audio.volume = startVol + (target - startVol) * (currentStep / steps);
    if (currentStep >= steps) {
      audio.volume = target;
      clearInterval(fadeInterval);
      if (target === 0) audio.pause();
    }
  }, interval);
}

audioToggle.addEventListener('click', () => {
  if (!audio) initAudio();
  audioOn = !audioOn;
  audioToggle.classList.toggle('playing', audioOn);
  
  if (audioOn) {
    audio.play().catch(e => console.log("Audio play blocked", e));
    fadeAudio(0.4, 2000);
  } else {
    fadeAudio(0, 1500);
  }
});

// chime on successful RSVP
function playChime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f;
      const g = ctx.createGain();
      const t0 = ctx.currentTime + i * 0.12;
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(0.12, t0 + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 1.1);
      o.connect(g); g.connect(ctx.destination); o.start(t0); o.stop(t0 + 1.2);
    });
  } catch (e) { console.error("Chime failed", e); }
}

/* ============================================================
   10) RSVP FORM + WISHES WALL
   ============================================================ */
const form = document.getElementById('rsvp-form');
const status = document.getElementById('form-status');
const wishesList = document.getElementById('wishes-list');

function timeAgo(ts) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return 'الآن';
  const m = Math.floor(s / 60); if (m < 60) return `منذ ${m} دقيقة`;
  const h = Math.floor(m / 60); if (h < 24) return `منذ ${h} ساعة`;
  const d = Math.floor(h / 24); return `منذ ${d} يوم`;
}
function escapeHtml(str) {
  return (str || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function renderWish(w, prepend = false) {
  if (!w.message) return; // only show ones with a message
  const card = document.createElement('div');
  card.className = 'wish-card';
  card.innerHTML = `
    <i class="fa-solid fa-quote-right wq"></i>
    <p class="wish-name"><i class="fa-solid fa-heart heart"></i>${escapeHtml(w.name)}</p>
    <p class="wish-msg">${escapeHtml(w.message)}</p>
    <div class="wish-meta">
      <span class="tag">${escapeHtml(w.attendance)}</span>
      ${w.event ? `<span class="tag">${escapeHtml(w.event)}</span>` : ''}
      <span>${timeAgo(w.at)}</span>
    </div>`;
  if (prepend) wishesList.prepend(card); else wishesList.appendChild(card);
}
async function loadWishes() {
  try {
    const r = await fetch('/api/wishes');
    const d = await r.json();
    wishesList.innerHTML = '';
    (d.wishes || []).forEach(w => renderWish(w));
  } catch (e) { /* ignore */ }
}
loadWishes();

form.addEventListener('submit', async e => {
  e.preventDefault();
  const btn = form.querySelector('.submit-btn');
  const fd = new FormData(form);
  const payload = {
    name: fd.get('guest_name'),
    attendance: fd.get('attendance'),
    event: fd.get('event'),
    guests: fd.get('guests_count'),
    message: fd.get('message')
  };
  if (!payload.name || !payload.name.trim()) {
    status.textContent = 'من فضلك اكتب اسمك الكريم 🌿';
    status.className = 'form-status error';
    return;
  }
  btn.disabled = true; status.textContent = 'جارٍ الإرسال...'; status.className = 'form-status';
  try {
    const r = await fetch('/api/rsvp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const d = await r.json();
    if (d.ok) {
      status.textContent = '🤍 تم تأكيد ردّك — شكراً لمشاركتنا فرحتنا!';
      status.className = 'form-status success';
      if (d.wish) renderWish(d.wish, true);
      playChime();
      burstConfetti();
      form.reset();
    } else {
      status.textContent = 'حدث خطأ، حاول مرة أخرى.';
      status.className = 'form-status error';
    }
  } catch (err) {
    status.textContent = 'تعذّر الاتصال بالخادم، حاول لاحقاً.';
    status.className = 'form-status error';
  } finally {
    btn.disabled = false;
  }
});

/* ============================================================
   11) CONFETTI (petals burst) on RSVP success
   ============================================================ */
function burstConfetti() {
  const colors = ['#D9C295', '#B89C72', '#94793F', '#E8CF9A', '#FBF8F2'];
  const n = 70;
  for (let i = 0; i < n; i++) {
    const p = document.createElement('span');
    const size = 6 + Math.random() * 8;
    p.style.cssText = `position:fixed;z-index:9500;left:50%;top:60%;width:${size}px;height:${size}px;
      background:${colors[(Math.random() * colors.length) | 0]};border-radius:${Math.random() > .5 ? '50%' : '2px 8px'};
      pointer-events:none;will-change:transform,opacity`;
    document.body.appendChild(p);
    const angle = Math.random() * Math.PI * 2;
    const dist = 120 + Math.random() * 260;
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist - 120;
    if (window.gsap) {
      gsap.to(p, { x: dx, y: dy, rotation: Math.random() * 720, opacity: 0, duration: 1.4 + Math.random(), ease: 'power2.out',
        onComplete: () => p.remove() });
    } else { setTimeout(() => p.remove(), 1500); }
  }
}

/* ============================================================
   12) Dynamic title when tab hidden
   ============================================================ */
const baseTitle = document.title;
document.addEventListener('visibilitychange', () => {
  document.title = document.hidden ? '🤍 محمد و أماني — في انتظار حضوركم' : baseTitle;
});
