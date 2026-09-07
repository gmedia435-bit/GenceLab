/* ============================================================
   GENCE LAB — INTERACTIVE SCRIPT
   ============================================================ */

/**
 * HERO STATS CONFIGURATION
 * Edit verified numbers or add future verified case studies here.
 */
const HERO_CONFIG = {
  // Speed to lead on reactivated quotes (seconds)
  speedToLeadSeconds: 60,
  speedCounterDurationMs: 1400,

  // Performance model: $0 upfront
  upfrontCost: 0,

  /**
   * FUTURE VERIFIED CASE STUDY PLACEHOLDER:
   * When verified client revenue data is available, populate this object:
   * verifiedCaseStudy: {
   *   revenueRecoveredThousands: 32, // e.g. $32k
   *   clientName: "Midwest Storm Solutions",
   *   days: 30
   * }
   */
  verifiedCaseStudy: null
};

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

  // ——————————————————————————————
  // 4b. Hero Stats Counter Animation (Fires once, eased, ~1.4s)
  // ——————————————————————————————
  const heroStatsEl = document.getElementById('hero-stats');
  if (heroStatsEl) {
    let animated = false;

    const animateCounters = () => {
      if (animated) return;
      animated = true;

      const numEls = heroStatsEl.querySelectorAll('.hero__stat-num');
      numEls.forEach(el => {
        const target = parseInt(el.getAttribute('data-target') || '60', 10);
        const duration = HERO_CONFIG.speedCounterDurationMs || 1400;
        const startTime = performance.now();

        // Ease-out cubic animation function
        const easeOutCubic = t => (--t) * t * t + 1;

        const updateCount = currentTime => {
          const elapsed = currentTime - startTime;
          const progress = Math.min(elapsed / duration, 1);
          const easedProgress = easeOutCubic(progress);
          const currentVal = Math.round(easedProgress * target);

          el.textContent = currentVal;

          if (progress < 1) {
            requestAnimationFrame(updateCount);
          } else {
            el.textContent = target;
          }
        };

        requestAnimationFrame(updateCount);
      });
    };

    // If hero is already in viewport, trigger after brief entry stagger;
    // otherwise, trigger via IntersectionObserver
    const statsObserver = new IntersectionObserver(([entry], obs) => {
      if (entry.isIntersecting) {
        // Respect prefers-reduced-motion
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (prefersReducedMotion) {
          heroStatsEl.querySelectorAll('.hero__stat-num').forEach(el => {
            el.textContent = el.getAttribute('data-target') || '60';
          });
        } else {
          setTimeout(animateCounters, 250);
        }
        obs.unobserve(entry.target);
      }
    }, { threshold: 0.2 });

    statsObserver.observe(heroStatsEl);
  }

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

  // ——————————————————————————
  // 7. Sticky mobile CTA — show after hero CTA scrolls past
  // ——————————————————————————
  const stickyCta = document.getElementById('sticky-cta');
  const heroCta = document.getElementById('hero-cta');
  const finalCta = document.getElementById('main-cta');

  if (stickyCta && heroCta) {
    const stickyObserver = new IntersectionObserver(([entry]) => {
      // When hero CTA is NOT visible (scrolled past), show sticky bar
      if (!entry.isIntersecting && window.scrollY > 200) {
        stickyCta.classList.add('is-visible');
      } else {
        stickyCta.classList.remove('is-visible');
      }
    }, { threshold: 0 });

    stickyObserver.observe(heroCta);

    // Also hide sticky bar when final CTA is in view to avoid duplicate buttons
    if (finalCta) {
      const finalObserver = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) {
          stickyCta.classList.remove('is-visible');
        } else if (window.scrollY > 300) {
          stickyCta.classList.add('is-visible');
        }
      }, { threshold: 0.1 });

      finalObserver.observe(finalCta);
    }
  }

  // ——————————————————————————
  // 8. Floating CTA Banner Toast (Algoscale-style)
  //    Fires once per session after 10s of time-on-page.
  //    Suppressed if dismissed or if visitor converted.
  // ——————————————————————————
  const floatingBanner = document.getElementById('floating-banner');
  const bannerCloseBtn = document.getElementById('floating-banner-close');
  const bannerCtaBtn   = document.getElementById('floating-banner-cta');

  if (floatingBanner && bannerCloseBtn) {
    const STORAGE_DISMISSED_KEY = 'gencelab_toast_dismissed';
    const STORAGE_CONVERTED_KEY = 'gencelab_user_converting';

    // Track clicks on primary booking links so we don't interrupt active conversions
    const trackConversionClick = () => {
      try {
        sessionStorage.setItem(STORAGE_CONVERTED_KEY, 'true');
      } catch (e) {}
      dismissBanner();
    };

    document.querySelectorAll('a[href*="calendly.com"]').forEach(link => {
      link.addEventListener('click', trackConversionClick);
    });

    const isDismissed = () => {
      try {
        return sessionStorage.getItem(STORAGE_DISMISSED_KEY) === 'true' ||
               sessionStorage.getItem(STORAGE_CONVERTED_KEY) === 'true';
      } catch (e) {
        return false;
      }
    };

    const showBanner = () => {
      if (isDismissed()) return;
      floatingBanner.classList.remove('is-dismissing');
      floatingBanner.classList.add('is-visible');
      floatingBanner.setAttribute('aria-hidden', 'false');
    };

    const dismissBanner = () => {
      try {
        sessionStorage.setItem(STORAGE_DISMISSED_KEY, 'true');
      } catch (e) {}

      if (floatingBanner.classList.contains('is-visible')) {
        floatingBanner.classList.remove('is-visible');
        floatingBanner.classList.add('is-dismissing');
        floatingBanner.setAttribute('aria-hidden', 'true');

        setTimeout(() => {
          floatingBanner.classList.remove('is-dismissing');
        }, 450);
      }
    };

    // Close button click
    bannerCloseBtn.addEventListener('click', e => {
      e.stopPropagation();
      dismissBanner();
    });

    // Keyboard dismiss: Escape key closes the toast
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && floatingBanner.classList.contains('is-visible')) {
        dismissBanner();
      }
    });

    // Fire once after 10 seconds of time-on-page
    setTimeout(() => {
      showBanner();
    }, 10000);
  }

});


