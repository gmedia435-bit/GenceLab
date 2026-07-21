/* ============================================================
   GENCE LAB — INTERACTIVE SCRIPT
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ——————————————————————————————
  // 1. Nav scroll background transition
  // ——————————————————————————————
  const nav = document.getElementById('nav');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('nav--scrolled', window.scrollY > 20);
  });

  // ——————————————————————————————
  // 2. Collect ALL .fade-up elements
  //    (includes hero elements marked up in HTML,
  //     plus card/step elements we add via JS)
  // ——————————————————————————————

  // Add fade-up to scroll-triggered grid elements that don't have it yet
  document.querySelectorAll(
    '.pain__card, .pillar__card, .step, .stat__card'
  ).forEach(el => {
    if (!el.classList.contains('fade-up')) {
      el.classList.add('fade-up');
    }
  });

  // ——————————————————————————————
  // 3. IntersectionObserver — fires for ALL .fade-up elements
  // ——————————————————————————————
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.08,
    rootMargin: '0px 0px -20px 0px'
  });

  document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));

  // ——————————————————————————————
  // 4. Hero stagger — elements already in viewport on load
  //    need a small push since IntersectionObserver may not re-fire
  //    for things already visible before the observer attaches.
  //    We schedule them with a cascading delay.
  // ——————————————————————————————
  const heroEls = document.querySelectorAll('.hero .fade-up');
  heroEls.forEach((el, i) => {
    setTimeout(() => {
      el.classList.add('is-visible');
    }, 120 + i * 140);
  });

  // ——————————————————————————
  // 5. Hamburger / mobile drawer toggle
  // ——————————————————————————
  const hamburger = document.getElementById('nav-hamburger');
  const drawer    = document.getElementById('nav-drawer');

  function closeDrawer() {
    hamburger.setAttribute('aria-expanded', 'false');
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
  }

  if (hamburger && drawer) {
    hamburger.addEventListener('click', () => {
      const isOpen = hamburger.getAttribute('aria-expanded') === 'true';
      hamburger.setAttribute('aria-expanded', String(!isOpen));
      drawer.classList.toggle('is-open', !isOpen);
      drawer.setAttribute('aria-hidden', String(isOpen));
    });

    // Close drawer when any mobile link is tapped
    drawer.querySelectorAll('.nav__mobile-link').forEach(link => {
      link.addEventListener('click', closeDrawer);
    });

    // Close drawer on outside click
    document.addEventListener('click', e => {
      if (!nav.contains(e.target)) closeDrawer();
    });
  }

  // ——————————————————————————
  // 6. Active nav link — highlight current section on scroll
  // ——————————————————————————
  const sections = ['the-problem', 'what-we-build', 'how-it-works', 'results']
    .map(id => document.getElementById(id))
    .filter(Boolean);

  const navLinks = document.querySelectorAll('.nav__link');

  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(link => {
          link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, { rootMargin: '-30% 0px -60% 0px', threshold: 0 });

  sections.forEach(sec => sectionObserver.observe(sec));

});

