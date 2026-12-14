/* main.js — часы, сезоны, частицы V2, меню, язык */

(function () {
  'use strict';

  /* ---------- Часы ---------- */
  const clockEl = document.getElementById('clock');
  function tickClock() {
    if (!clockEl) return;
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    clockEl.textContent = hh + ':' + mm;
  }
  tickClock();
  setInterval(tickClock, 1000 * 30);

  /* ---------- Бургер-меню ---------- */
  const menuToggle = document.getElementById('menu-toggle');
  const nav = document.getElementById('main-nav');

  if (menuToggle && nav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  }

  if (nav) {
    nav.addEventListener('click', (e) => {
      if (e.target.tagName === 'A') {
        nav.classList.remove('open');
        if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- Сезоны ---------- */
  const SEASONS = ['rain', 'winter', 'spring', 'summer', 'darkfantasy'];
  const SEASON_ICONS = { rain: '🌧️', winter: '❄️', spring: '🌸', summer: '☀️', darkfantasy: '💀' };
  const STORAGE_SEASON = 'hing-season';

  const seasonToggle = document.getElementById('season-toggle');

  function getSeason() {
    const saved = localStorage.getItem(STORAGE_SEASON);
    if (saved && SEASONS.includes(saved)) return saved;
    return 'rain';
  }

  function applySeason(season) {
    document.body.classList.remove(
      'season-rain', 'season-winter', 'season-spring', 'season-summer', 'season-darkfantasy'
    );
    document.body.classList.add('season-' + season);
    if (seasonToggle) seasonToggle.textContent = SEASON_ICONS[season];
    localStorage.setItem(STORAGE_SEASON, season);
    renderParticles(season);
  }

  if (seasonToggle) {
    seasonToggle.addEventListener('click', () => {
      const current = getSeason();
      const next = SEASONS[(SEASONS.indexOf(current) + 1) % SEASONS.length];
      applySeason(next);
    });
  }

  /* ---------- Язык (заглушка) ---------- */
  const langToggle = document.getElementById('lang-toggle');
  const STORAGE_LANG = 'hing-lang';

  function applyLang(lang) {
    if (langToggle) langToggle.textContent = lang.toUpperCase();
    localStorage.setItem(STORAGE_LANG, lang);
    document.documentElement.lang = lang === 'ua' ? 'uk' : 'ru';
  }

  if (langToggle) {
    langToggle.addEventListener('click', () => {
      const current = (localStorage.getItem(STORAGE_LANG) || 'ru').toLowerCase();
      applyLang(current === 'ru' ? 'ua' : 'ru');
    });
  }

  /* ---------- Частицы V2 ---------- */
  const particlesEl = document.getElementById('particles');

  function clearParticles() {
    if (particlesEl) particlesEl.innerHTML = '';
  }

  function spawnParticle(season) {
    if (!particlesEl) return;
    const p = document.createElement('div');
    p.className = 'particle particle--' + season;
    p.style.left = (Math.random() * 100).toFixed(1) + 'vw';

    if (season === 'rain') {
      const dur = 0.65 + Math.random() * 0.7;
      p.style.setProperty('--w', (1 + Math.random() * 1.2).toFixed(1) + 'px');
      p.style.setProperty('--h', (18 + Math.random() * 26).toFixed(1) + 'px');
      p.style.setProperty('--dur', dur.toFixed(2) + 's');
      p.style.setProperty('--delay', (-Math.random() * dur).toFixed(2) + 's');
      p.style.setProperty('--drift', (2 + Math.random() * 6).toFixed(1) + 'vw');
      p.style.setProperty('--op', (0.35 + Math.random() * 0.5).toFixed(2));
    } else if (season === 'winter') {
      const dur = 7 + Math.random() * 7;
      p.style.setProperty('--size', (3 + Math.random() * 5).toFixed(1) + 'px');
      p.style.setProperty('--dur', dur.toFixed(2) + 's');
      p.style.setProperty('--delay', (-Math.random() * dur).toFixed(2) + 's');
      p.style.setProperty('--sway', (-6 + Math.random() * 12).toFixed(1) + 'vw');
      p.style.setProperty('--op', (0.55 + Math.random() * 0.4).toFixed(2));
    } else if (season === 'spring') {
      const dur = 8 + Math.random() * 8;
      p.style.setProperty('--size', (8 + Math.random() * 8).toFixed(1) + 'px');
      p.style.setProperty('--dur', dur.toFixed(2) + 's');
      p.style.setProperty('--delay', (-Math.random() * dur).toFixed(2) + 's');
      p.style.setProperty('--sway', (-10 + Math.random() * 20).toFixed(1) + 'vw');
      p.style.setProperty('--op', (0.7 + Math.random() * 0.25).toFixed(2));
    } else if (season === 'summer') {
      const dur = 8 + Math.random() * 8;
      p.style.setProperty('--size', (3 + Math.random() * 4).toFixed(1) + 'px');
      p.style.setProperty('--dur', dur.toFixed(2) + 's');
      p.style.setProperty('--delay', (-Math.random() * dur).toFixed(2) + 's');
      p.style.setProperty('--sway', (-6 + Math.random() * 12).toFixed(1) + 'vw');
    } else if (season === 'darkfantasy') {
      const isAsh = Math.random() < 0.45;
      if (isAsh) {
        const dur = 9 + Math.random() * 7;
        p.classList.add('particle--ash');
        p.style.setProperty('--size', (2.5 + Math.random() * 3.5).toFixed(1) + 'px');
        p.style.setProperty('--dur', dur.toFixed(2) + 's');
        p.style.setProperty('--delay', (-Math.random() * dur).toFixed(2) + 's');
        p.style.setProperty('--sway', (-7 + Math.random() * 14).toFixed(1) + 'vw');
      } else {
        const dur = 6 + Math.random() * 7;
        p.classList.add('particle--ember');
        p.style.setProperty('--size', (2.5 + Math.random() * 4).toFixed(1) + 'px');
        p.style.setProperty('--dur', dur.toFixed(2) + 's');
        p.style.setProperty('--delay', (-Math.random() * dur).toFixed(2) + 's');
        p.style.setProperty('--sway', (-4 + Math.random() * 8).toFixed(1) + 'vw');
      }
    }

    particlesEl.appendChild(p);
  }

  function renderParticles(season) {
    clearParticles();
    if (!particlesEl) return;

    let count = 30;
    if (season === 'rain') count = 55;
    if (season === 'winter') count = 42;
    if (season === 'spring') count = 26;
    if (season === 'summer') count = 30;
    if (season === 'darkfantasy') count = 38;

    for (let i = 0; i < count; i++) {
      spawnParticle(season);
    }
  }

  /* ---------- Инициализация ---------- */
  applyLang(localStorage.getItem(STORAGE_LANG) || 'ru');
  applySeason(getSeason());

})();