(() => {
  const cfg = window.ESCOLA_PROTEGE_CONFIG || {};
  const EVENT_ISO = cfg.eventIso || '2027-01-26T19:30:00-03:00';
  const PRESERVED_PARAMS = Array.isArray(cfg.preservedParams)
    ? cfg.preservedParams
    : ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'src', 'sck', 'fbclid', 'gclid', 'ttclid'];

  // 1. Preserve campaign parameters and wire CTA destinations safely
  function collectCampaignParams() {
    const current = new URLSearchParams(window.location.search);
    const out = new URLSearchParams();
    for (const key of PRESERVED_PARAMS) {
      const val = current.get(key);
      if (val) out.set(key, val);
    }
    return out;
  }

  function applyCtaLinks() {
    const checkoutUrl = typeof cfg.checkoutUrl === 'string' ? cfg.checkoutUrl.trim() : '';
    const campaignParams = collectCampaignParams();
    const ctas = document.querySelectorAll('[data-cta]');
    ctas.forEach(link => {
      if (checkoutUrl) {
        try {
          const target = new URL(checkoutUrl, window.location.origin);
          campaignParams.forEach((v, k) => {
            if (!target.searchParams.has(k)) target.searchParams.set(k, v);
          });
          link.setAttribute('href', target.toString());
          link.setAttribute('rel', 'noopener noreferrer');
        } catch {
          link.setAttribute('href', '#investimento');
        }
      } else {
        link.setAttribute('href', '#investimento');
      }
    });

    // Preserve campaign params on internal route links (e.g. /obrigado back link)
    if ([...campaignParams.keys()].length > 0) {
      document.querySelectorAll('a[data-preserve-params]').forEach(a => {
        const href = a.getAttribute('href');
        if (!href || href.startsWith('#')) return;
        try {
          const u = new URL(href, window.location.origin);
          campaignParams.forEach((v, k) => {
            if (!u.searchParams.has(k)) u.searchParams.set(k, v);
          });
          a.setAttribute('href', u.pathname + u.search + u.hash);
        } catch {}
      });
    }
  }

  // 2. Official countdown to 2027-01-26T19:30:00-03:00 (recomputed on tab return, stable at zero)
  function initCountdown() {
    const elDays = document.querySelector('[data-copy-dynamic="cd-days"]');
    const elHours = document.querySelector('[data-copy-dynamic="cd-hours"]');
    const elMinutes = document.querySelector('[data-copy-dynamic="cd-minutes"]');
    const elSeconds = document.querySelector('[data-copy-dynamic="cd-seconds"]');
    const endedMsg = document.querySelector('[data-countdown-ended]');
    if (!elDays || !elHours || !elMinutes || !elSeconds) return;

    const targetMs = Date.parse(EVENT_ISO);
    if (Number.isNaN(targetMs)) return;

    const pad = n => String(Math.max(0, Math.floor(n))).padStart(2, '0');
    let timerId = null;

    function tick() {
      const diff = targetMs - Date.now();
      if (diff <= 0) {
        elDays.textContent = '00';
        elHours.textContent = '00';
        elMinutes.textContent = '00';
        elSeconds.textContent = '00';
        if (endedMsg) endedMsg.hidden = false;
        if (timerId) {
          clearInterval(timerId);
          timerId = null;
        }
        return;
      }
      const totalSeconds = Math.floor(diff / 1000);
      const days = Math.floor(totalSeconds / 86400);
      const hours = Math.floor((totalSeconds % 86400) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      elDays.textContent = pad(days);
      elHours.textContent = pad(hours);
      elMinutes.textContent = pad(minutes);
      elSeconds.textContent = pad(seconds);
      if (endedMsg) endedMsg.hidden = true;
    }

    tick();
    timerId = setInterval(() => {
      if (!document.hidden) tick();
    }, 1000);

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) tick();
    });
  }

  // 3. Prepared one-shot masked word reveals (preserving exact spaces and semantic text)
  function prepareWordReveals() {
    const targets = document.querySelectorAll('[data-word-reveal]');
    targets.forEach(el => {
      const text = el.textContent;
      if (!text || !text.trim()) return;
      const isHero = el.dataset.wordReveal === 'hero';
      const dur = isHero ? 1100 : 1200;
      el.style.setProperty('--reveal-dur', `${dur}ms`);

      const tokens = text.split(/(\s+)/);
      const frag = document.createDocumentFragment();
      let wordIndex = 0;
      const maxStagger = 320;
      const stepMs = isHero ? 50 : 45;

      for (const token of tokens) {
        if (!token) continue;
        if (/^\s+$/.test(token)) {
          frag.appendChild(document.createTextNode(token));
        } else {
          const mask = document.createElement('span');
          mask.className = 'word-mask';
          const inner = document.createElement('span');
          inner.className = 'word-inner';
          const delay = Math.min(wordIndex * stepMs, maxStagger);
          inner.style.setProperty('--word-delay', `${delay}ms`);
          inner.textContent = token;
          mask.appendChild(inner);
          frag.appendChild(mask);
          wordIndex += 1;
        }
      }
      el.textContent = '';
      el.appendChild(frag);
      el.dataset.wordTotalMs = String(dur + Math.min(wordIndex * stepMs, maxStagger) + 80);
    });
  }

  function revealWords(el) {
    if (el.classList.contains('is-revealed')) return;
    el.classList.add('is-revealed');
    const totalMs = Number(el.dataset.wordTotalMs || 1400);
    window.setTimeout(() => {
      el.querySelectorAll('.word-mask').forEach(m => m.classList.add('is-settled'));
    }, totalMs);
  }

  // 4. One-shot decorative lot-price count-up (semantic HTML untouched, aria-hidden overlay)
  function runLotCountUp(amountEl) {
    if (amountEl.dataset.counted === '1') return;
    amountEl.dataset.counted = '1';

    const target = Number(amountEl.dataset.priceTarget);
    const finalText = amountEl.dataset.priceFinal || amountEl.textContent.trim();
    const wrap = amountEl.closest('.lot-price-wrap');
    const overlay = wrap ? wrap.querySelector('.lot-amount-overlay') : null;
    if (!Number.isFinite(target) || !overlay) return;

    const amountRect = amountEl.getBoundingClientRect();
    const wrapRect = wrap.getBoundingClientRect();
    overlay.style.left = `${amountRect.left - wrapRect.left}px`;
    overlay.style.top = `${amountRect.top - wrapRect.top}px`;

    const duration = 1100;
    let startTime = null;
    let hiddenStart = null;
    let pausedTotal = 0;
    let rafId = null;
    let settled = false;

    amountEl.classList.add('is-counting');
    overlay.textContent = 'R$ 0';

    function settle() {
      if (settled) return;
      settled = true;
      if (rafId) cancelAnimationFrame(rafId);
      overlay.textContent = '';
      amountEl.classList.remove('is-counting');
      document.removeEventListener('visibilitychange', onVis);
    }

    function onVis() {
      if (document.hidden) {
        hiddenStart = performance.now();
      } else if (hiddenStart !== null) {
        pausedTotal += performance.now() - hiddenStart;
        hiddenStart = null;
      }
    }
    document.addEventListener('visibilitychange', onVis);

    function step(now) {
      if (settled) return;
      if (document.hidden) {
        rafId = requestAnimationFrame(step);
        return;
      }
      if (startTime === null) startTime = now;
      const elapsed = now - startTime - pausedTotal;
      const progress = Math.min(1, Math.max(0, elapsed / duration));
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      if (progress >= 1) {
        overlay.textContent = finalText;
        settle();
        return;
      }
      overlay.textContent = `R$ ${current}`;
      rafId = requestAnimationFrame(step);
    }

    rafId = requestAnimationFrame(step);
    window.setTimeout(settle, duration + 900);
  }

  // 5. Scroll-filled syllabus vertical rail anchored to real DOM geometry
  function initSyllabusRail() {
    const wrap = document.querySelector('[data-syllabus-wrap]');
    const fill = document.querySelector('[data-syllabus-fill]');
    const items = Array.from(document.querySelectorAll('[data-syllabus-item]'));
    if (!wrap || !fill || !items.length) return;

    let ticking = false;
    function update() {
      ticking = false;
      const rect = wrap.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const triggerY = vh * 0.72;
      const progress = Math.min(1, Math.max(0, (triggerY - rect.top) / Math.max(1, rect.height)));
      fill.style.transform = `scaleY(${progress.toFixed(4)})`;

      items.forEach(item => {
        const ir = item.getBoundingClientRect();
        if (ir.top <= vh * 0.78) {
          item.classList.add('is-reached');
        }
      });
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();
  }

  // 6. Interactive Checklist 360 pillar visual explorer (Section 5)
  function initPillarExplorer() {
    const rows = Array.from(document.querySelectorAll('[data-pillar-row]'));
    if (!rows.length) return;
    rows.forEach(btn => {
      btn.addEventListener('click', () => {
        rows.forEach(r => r.classList.toggle('is-active', r === btn));
      });
    });
  }

  // 7. Accessible keyboard FAQ accordion (8 items)
  function initFaq() {
    const triggers = Array.from(document.querySelectorAll('[data-faq-trigger]'));
    if (!triggers.length) return;

    triggers.forEach((btn, idx) => {
      const panelId = btn.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;

      btn.addEventListener('click', () => {
        const expanded = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!expanded));
        if (panel) panel.hidden = expanded;
      });

      btn.addEventListener('keydown', ev => {
        if (ev.key === 'ArrowDown') {
          ev.preventDefault();
          triggers[(idx + 1) % triggers.length].focus();
        } else if (ev.key === 'ArrowUp') {
          ev.preventDefault();
          triggers[(idx - 1 + triggers.length) % triggers.length].focus();
        } else if (ev.key === 'Home') {
          ev.preventDefault();
          triggers[0].focus();
        } else if (ev.key === 'End') {
          ev.preventDefault();
          triggers[triggers.length - 1].focus();
        }
      });
    });
  }

  // 8. IntersectionObserver lifecycle + offscreen/hidden-tab suspension
  function initMotionObservers() {
    document.addEventListener('visibilitychange', () => {
      document.documentElement.classList.toggle('is-tab-hidden', document.hidden);
    });

    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('[data-word-reveal]').forEach(revealWords);
      document.querySelectorAll('[data-enter], [data-observe-visible]').forEach(el => el.classList.add('is-visible'));
      return;
    }

    const revealObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target;
        if (el.hasAttribute('data-word-reveal')) {
          revealWords(el);
        }
        if (el.hasAttribute('data-enter') || el.hasAttribute('data-observe-visible')) {
          el.classList.add('is-visible');
        }
        revealObserver.unobserve(el);
      }
    }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });

    document.querySelectorAll('[data-word-reveal], [data-enter], [data-observe-visible]').forEach(el => {
      if (el.dataset.wordReveal === 'hero') {
        requestAnimationFrame(() => revealWords(el));
      } else {
        revealObserver.observe(el);
      }
    });

    const priceObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const amounts = entry.target.querySelectorAll('[data-price-target]');
        amounts.forEach(runLotCountUp);
        priceObserver.unobserve(entry.target);
      }
    }, { threshold: 0.18 });

    const lotsSection = document.querySelector('[data-lots-grid]');
    if (lotsSection) priceObserver.observe(lotsSection);

    // Offscreen suspension for ambient portrait border sheen
    const ambientObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        entry.target.classList.toggle('is-inview', entry.isIntersecting);
      }
    }, { threshold: 0.05 });

    document.querySelectorAll('.portrait-frame--ambient').forEach(el => ambientObserver.observe(el));

    // Bounded fail-open safety net so no visible heading/card is ever trapped hidden
    window.setTimeout(() => {
      document.querySelectorAll('[data-word-reveal]').forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 1.1) revealWords(el);
      });
    }, 1800);
  }

  // Initialize cleanly
  applyCtaLinks();
  initCountdown();
  prepareWordReveals();
  initMotionObservers();
  initSyllabusRail();
  initPillarExplorer();
  initFaq();
})();
