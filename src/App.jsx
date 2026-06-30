import { useEffect } from 'react';
import { kavlaneHtml } from './kavlaneHtml';
import './styles.css';

function initKavlanePage() {
  const timers = [];
  const observers = [];
  let stepTimer = null;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const initSmoothScroll = () => {
    if (reduce) return () => {};
    document.documentElement.style.scrollBehavior = 'auto';
    const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const animateTo = (top) => {
      const start = window.scrollY;
      const dist = top - start;
      if (Math.abs(dist) < 2) return;
      const dur = Math.min(1100, Math.max(420, Math.abs(dist) * 0.55));
      let s0 = null;
      const step = (now) => {
        if (s0 === null) s0 = now;
        const p = Math.min(1, (now - s0) / dur);
        window.scrollTo(0, start + dist * ease(p));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const onAnchor = (e) => {
      const a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a) return;
      const href = a.getAttribute('href');
      if (!href || href.length < 2) return;
      const el = document.getElementById(href.slice(1));
      if (!el) return;
      e.preventDefault();
      const nav = document.querySelector('nav');
      const offset = nav ? nav.offsetHeight + 10 : 14;
      const top = el.getBoundingClientRect().top + window.scrollY - offset;
      animateTo(top);
    };
    document.addEventListener('click', onAnchor);
    return () => document.removeEventListener('click', onAnchor);
  };

  const initButtonFX = () => {
    if (reduce) return () => {};
    const cleanups = [];
    document.querySelectorAll('a[href], button').forEach(b => {
      b.style.transition = (b.style.transition ? b.style.transition + ', ' : '') + 'scale .14s ease';
      const down = () => { b.style.scale = '0.95'; };
      const up = () => { b.style.scale = '1'; };
      b.addEventListener('pointerdown', down);
      b.addEventListener('pointerup', up);
      b.addEventListener('pointerleave', up);
      b.addEventListener('pointercancel', up);
      cleanups.push(() => {
        b.removeEventListener('pointerdown', down);
        b.removeEventListener('pointerup', up);
        b.removeEventListener('pointerleave', up);
        b.removeEventListener('pointercancel', up);
      });
    });
    return () => cleanups.forEach(fn => fn());
  };

  const initReveal = () => {
    if (reduce) return;
    const secs = Array.from(document.querySelectorAll('section')).filter(s => s.id !== 'top');
    secs.forEach(s => {
      const hasSticky = /position:\s*sticky/.test(s.getAttribute('style') || '') || !!s.querySelector('[style*="sticky"]');
      s.style.opacity = '0';
      if (!hasSticky) s.style.transform = 'translateY(30px)';
      s.style.transition = 'opacity .85s cubic-bezier(.22,.61,.36,1), transform .85s cubic-bezier(.22,.61,.36,1)';
      s.style.willChange = 'opacity, transform';
    });
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.style.opacity = '1';
          e.target.style.transform = 'none';
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -8% 0px' });
    secs.forEach(s => io.observe(s));
    observers.push(io);
  };

  const initCounters = () => {
    const els = Array.from(document.querySelectorAll('[data-count]'));
    if (!els.length) return;
    const ease = t => 1 - Math.pow(1 - t, 3);
    const fmt = (el, v) => {
      const dec = parseInt(el.getAttribute('data-decimals')) || 0;
      el.textContent = (el.getAttribute('data-prefix') || '') + v.toFixed(dec) + (el.getAttribute('data-suffix') || '');
    };
    const run = el => {
      const target = parseFloat(el.getAttribute('data-num'));
      if (reduce) { fmt(el, target); return; }
      const dur = 1500, start = performance.now();
      const tick = now => {
        const p = Math.min(1, (now - start) / dur);
        fmt(el, target * ease(p));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.4 });
    els.forEach(el => io.observe(el));
    observers.push(io);
  };

  const initFeed = () => {
    const wrap = document.querySelector('[data-feed]');
    const counter = document.querySelector('[data-feed-count]');
    if (!wrap) return;
    const events = [
      ['Meeting booked', 'Veridian Health', '#62c08a'],
      ['Reply received', 'Atlas Freight', '#C9A84C'],
      ['Call confirmed', 'Northwind', '#62c08a'],
      ['New lead qualified', 'Lumen Labs', '#C9A84C'],
      ['Demo scheduled', 'Forge Systems', '#62c08a'],
      ['Reply received', 'Cedar & Co', '#C9A84C'],
    ];
    let n = 0, count = 128;
    const add = () => {
      const ev = events[n % events.length]; n++;
      const row = document.createElement('div');
      row.style.cssText = 'display:flex; align-items:center; gap:10px; font-size:13px;';
      row.style.animation = reduce ? 'none' : 'feedIn .5s ease both';
      row.innerHTML = '<span style="width:6px;height:6px;border-radius:50%;background:' + ev[2] + ';flex:none;"></span>' +
        '<span style="color:#d3cdc1;font-weight:500;">' + ev[0] + '</span>' +
        '<span style="color:#7c766b;margin-left:auto;white-space:nowrap;">' + ev[1] + '</span>';
      wrap.insertBefore(row, wrap.firstChild);
      const extra = Array.from(wrap.children).slice(3).filter(el => !el.hasAttribute('data-dying'));
      extra.forEach(last => {
        if (reduce) { last.remove(); }
        else { last.setAttribute('data-dying', '1'); last.style.animation = 'feedOut .4s ease both'; setTimeout(() => last.remove(), 380); }
      });
      if (counter) { count += Math.floor(Math.random() * 2) + 1; counter.textContent = count; }
    };
    add(); add(); add();
    if (reduce) return;
    const t = setInterval(add, 2800);
    timers.push(t);
  };

  const initSteps = () => {
    const steps = Array.from(document.querySelectorAll('[data-step]'));
    const visNum = document.querySelector('[data-vis-num]');
    const visTitle = document.querySelector('[data-vis-title]');
    if (!steps.length) return () => {};
    const titles = [
      'We identify your exact buyers.',
      'We build the outreach system.',
      'We run everything.',
      'Meetings land. You close.',
    ];
    let active = 0;
    const setActive = (i) => {
      active = i;
      steps.forEach((s, k) => {
        const on = k === i;
        s.style.opacity = on ? '1' : '0.4';
        const bar = s.querySelector('[data-step-bar]');
        const body = s.querySelector('[data-step-body]');
        if (bar) bar.style.height = on ? '100%' : '0%';
        if (body) { body.style.gridTemplateRows = on ? '1fr' : '0fr'; body.style.marginTop = on ? '18px' : '0'; }
      });
      if (visNum) visNum.textContent = '0' + (i + 1);
      if (visTitle) visTitle.textContent = titles[i] || '';
      document.querySelectorAll('[data-vis-info]').forEach(el => {
        const on = parseInt(el.getAttribute('data-vis-info')) === i;
        el.style.opacity = on ? '1' : '0';
        el.style.pointerEvents = on ? 'auto' : 'none';
      });
    };
    const advance = () => setActive((active + 1) % steps.length);
    const startAuto = () => {
      if (reduce) return;
      clearInterval(stepTimer);
      stepTimer = setInterval(advance, 3800);
      timers.push(stepTimer);
    };
    const cleanups = [];
    steps.forEach((s, k) => {
      const onClick = () => { setActive(k); startAuto(); };
      const onEnter = () => { setActive(k); clearInterval(stepTimer); };
      s.addEventListener('click', onClick);
      s.addEventListener('mouseenter', onEnter);
      s.addEventListener('mouseleave', startAuto);
      cleanups.push(() => {
        s.removeEventListener('click', onClick);
        s.removeEventListener('mouseenter', onEnter);
        s.removeEventListener('mouseleave', startAuto);
      });
    });
    setActive(0);
    startAuto();
    return () => cleanups.forEach(fn => fn());
  };

  const initFaq = () => {
    const items = Array.from(document.querySelectorAll('[data-faq]'));
    if (!items.length) return () => {};
    const close = (it) => {
      it.setAttribute('data-open', '0');
      const a = it.querySelector('[data-faq-a]');
      const line = it.querySelector('[data-faq-line]');
      const icon = it.querySelector('[data-faq-icon]');
      if (a) { a.style.maxHeight = '0px'; a.style.opacity = '0'; }
      if (line) line.style.width = '0px';
      if (icon) icon.textContent = '+';
    };
    const open = (it) => {
      it.setAttribute('data-open', '1');
      const a = it.querySelector('[data-faq-a]');
      const line = it.querySelector('[data-faq-line]');
      const icon = it.querySelector('[data-faq-icon]');
      if (a) { a.style.maxHeight = a.scrollHeight + 'px'; a.style.opacity = '1'; }
      if (line) line.style.width = '48px';
      if (icon) icon.textContent = '–';
    };
    const cleanups = [];
    items.forEach(it => {
      const btn = it.querySelector('[data-faq-q]');
      if (!btn) return;
      const onClick = () => {
        const isOpen = it.getAttribute('data-open') === '1';
        items.forEach(o => { if (o !== it) close(o); });
        if (isOpen) close(it); else open(it);
      };
      btn.addEventListener('click', onClick);
      cleanups.push(() => btn.removeEventListener('click', onClick));
    });
    items.forEach(close);
    return () => cleanups.forEach(fn => fn());
  };

  initCounters();
  initFeed();
  const removeSteps = initSteps();
  const removeFaq = initFaq();
  const removeSmooth = initSmoothScroll();
  const removeButtonFX = initButtonFX();
  initReveal();

  return () => {
    timers.forEach(t => clearInterval(t));
    observers.forEach(io => io.disconnect());
    removeSteps();
    removeFaq();
    removeSmooth();
    removeButtonFX();
  };
}

export default function App() {
  useEffect(() => initKavlanePage(), []);

  return <div dangerouslySetInnerHTML={{ __html: kavlaneHtml }} />;
}
