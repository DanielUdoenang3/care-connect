'use client';

import { useEffect } from 'react';

export default function CareConnectBehavior() {
  useEffect(() => {
    const reveals = document.querySelectorAll('.reveal');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('show');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.15 });
    reveals.forEach((el) => io.observe(el));

    const progressBar = document.getElementById('progressBar');
    function updateProgress() {
      const h = document.documentElement;
      const scrolled = h.scrollTop;
      const max = h.scrollHeight - h.clientHeight;
      if (progressBar) progressBar.style.width = max > 0 ? (scrolled / max) * 100 + '%' : '0%';
    }
    document.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();

    const navToggle = document.getElementById('navToggle');
    const mobileDrawer = document.getElementById('mobileDrawer');
    function onToggleClick() {
      const isOpen = mobileDrawer?.classList.toggle('open');
      navToggle?.classList.toggle('open', !!isOpen);
      navToggle?.setAttribute('aria-expanded', String(!!isOpen));
    }
    navToggle?.addEventListener('click', onToggleClick);
    const drawerLinks = mobileDrawer?.querySelectorAll('a') ?? [];
    const closeDrawer = () => {
      mobileDrawer?.classList.remove('open');
      navToggle?.classList.remove('open');
      navToggle?.setAttribute('aria-expanded', 'false');
    };
    drawerLinks.forEach((a) => a.addEventListener('click', closeDrawer));

    const navLinks = document.querySelectorAll('.nav-links a');
    const sections = Array.from(navLinks)
      .map((a) => document.querySelector(a.getAttribute('href') || ''))
      .filter(Boolean) as Element[];
    const navIO = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const link = document.querySelector(`.nav-links a[href="#${entry.target.id}"]`);
        if (!link) return;
        if (entry.isIntersecting) {
          navLinks.forEach((a) => a.classList.remove('active'));
          link.classList.add('active');
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach((s) => navIO.observe(s));

    function animateCount(el: Element) {
      const text = el.textContent || '';
      const match = text.match(/^([<>]?)([\d.]+)(.*)$/);
      if (!match) return;
      const [, prefix, numStr, suffix] = match;
      const target = parseFloat(numStr);
      const decimals = (numStr.split('.')[1] || '').length;
      const duration = 1100;
      const start = performance.now();
      function tick(now: number) {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        const val = (target * eased).toFixed(decimals);
        el.textContent = prefix + val + suffix;
        if (p < 1) requestAnimationFrame(tick);
        else el.textContent = text;
      }
      requestAnimationFrame(tick);
    }
    const countTargets = document.querySelectorAll('.stat-row .num, .stat-card .big');
    const countIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          animateCount(e.target);
          countIO.unobserve(e.target);
        }
      });
    }, { threshold: 0.6 });
    countTargets.forEach((el) => countIO.observe(el));

    const faqItems = document.querySelectorAll('.faq-item');
    const faqHandlers: Array<() => void> = [];
    faqItems.forEach((item) => {
      const q = item.querySelector('.faq-q');
      const handler = () => {
        const willOpen = !item.classList.contains('open');
        document.querySelectorAll('.faq-item.open').forEach((o) => o.classList.remove('open'));
        if (willOpen) item.classList.add('open');
      };
      q?.addEventListener('click', handler);
      faqHandlers.push(() => q?.removeEventListener('click', handler));
    });

    const toTop = document.getElementById('toTop');
    function onScrollTop() {
      toTop?.classList.toggle('show', window.scrollY > 700);
    }
    document.addEventListener('scroll', onScrollTop, { passive: true });
    function onToTopClick() {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    toTop?.addEventListener('click', onToTopClick);

    return () => {
      io.disconnect();
      navIO.disconnect();
      countIO.disconnect();
      document.removeEventListener('scroll', updateProgress);
      document.removeEventListener('scroll', onScrollTop);
      navToggle?.removeEventListener('click', onToggleClick);
      drawerLinks.forEach((a) => a.removeEventListener('click', closeDrawer));
      faqHandlers.forEach((off) => off());
      toTop?.removeEventListener('click', onToTopClick);
    };
  }, []);

  return null;
}