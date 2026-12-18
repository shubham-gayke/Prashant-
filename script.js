/* ==========================================================================
   Prashant Laxman Rahinj — Portfolio Interactivity
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const supportsFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // 1. Mouse-tracked spotlight glow on .glow-card elements
  if (supportsFinePointer && !prefersReducedMotion) {
    document.querySelectorAll('.glow-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
        card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
      });
    });
  }

  // 2. Native <dialog> fallback for browsers without closedby="any" (e.g., Safari)
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => {
        pressedOutside = isOutside(e, dialog);
      });
      dialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && isOutside(e, dialog)) {
          dialog.close();
        }
        pressedOutside = false;
      });
    });
  }

  // 3. Oracle Certificate Modal & Zoom Toggle
  const oracleDialog = document.getElementById('oracle-cert-dialog');
  const oracleTriggers = [
    document.getElementById('open-oracle-thumb'),
    document.getElementById('open-oracle-btn'),
  ].filter(Boolean);
  const oracleImgFrame = document.getElementById('oracle-img-frame');
  const zoomBtn = document.getElementById('toggle-zoom-btn');

  if (oracleDialog) {
    oracleTriggers.forEach((btn) => {
      btn.addEventListener('click', () => {
        oracleDialog.showModal();
      });
    });

    if (zoomBtn && oracleImgFrame) {
      zoomBtn.addEventListener('click', () => {
        const zoomed = oracleImgFrame.classList.toggle('is-zoomed');
        zoomBtn.setAttribute('aria-pressed', String(zoomed));
        zoomBtn.textContent = zoomed ? 'Reset Zoom' : 'Zoom In';
      });
    }

    oracleDialog.addEventListener('close', () => {
      oracleDialog.returnValue = '';
      if (oracleImgFrame && zoomBtn) {
        oracleImgFrame.classList.remove('is-zoomed');
        zoomBtn.setAttribute('aria-pressed', 'false');
        zoomBtn.textContent = 'Zoom In';
      }
    });
  }

  // 4. HackerRank SQL Verification Preview Modal (lazy iframe src)
  const sqlDialog = document.getElementById('sql-cert-dialog');
  const sqlTrigger = document.getElementById('open-sql-modal-btn');
  const sqlIframe = document.getElementById('sql-verify-iframe');

  if (sqlDialog && sqlTrigger) {
    sqlTrigger.addEventListener('click', () => {
      if (sqlIframe && !sqlIframe.src && sqlIframe.dataset.src) {
        sqlIframe.src = sqlIframe.dataset.src;
      }
      sqlDialog.showModal();
    });

    sqlDialog.addEventListener('close', () => {
      sqlDialog.returnValue = '';
    });
  }

  // 5. Work Experience Timeline: Expand / Collapse All Toggle
  const toggleAllBtn = document.getElementById('toggle-all-timeline');
  const timelineDetails = Array.from(document.querySelectorAll('.timeline-details'));

  if (toggleAllBtn && timelineDetails.length > 0) {
    const syncToggleAllButton = () => {
      const anyClosed = timelineDetails.some((detail) => !detail.open);
      const allOpen = !anyClosed;
      toggleAllBtn.setAttribute('aria-pressed', String(allOpen));
      toggleAllBtn.textContent = allOpen ? 'Collapse Details' : 'Expand All Details';
    };

    toggleAllBtn.addEventListener('click', () => {
      const shouldOpen = timelineDetails.some((detail) => !detail.open);
      timelineDetails.forEach((detail) => {
        detail.open = shouldOpen;
      });
      syncToggleAllButton();
    });

    timelineDetails.forEach((detail) => {
      detail.addEventListener('toggle', syncToggleAllButton);
    });
  }

  // 6. Skill Matrix Domain Filter
  const filterButtons = Array.from(document.querySelectorAll('.filter-pill'));
  const skillCards = Array.from(document.querySelectorAll('.skill-card'));

  if (filterButtons.length > 0 && skillCards.length > 0) {
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter || 'all';

        filterButtons.forEach((pill) => {
          const isSelected = pill === btn;
          pill.classList.toggle('is-active', isSelected);
          pill.setAttribute('aria-pressed', String(isSelected));
        });

        skillCards.forEach((card) => {
          const matches = filter === 'all' || card.dataset.category === filter;
          card.hidden = !matches;
          if (matches) {
            card.classList.add('is-revealed');
          }
        });
      });
    });
  }

  // 7. Mobile Navigation Drawer
  const mobileBtn = document.querySelector('.mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');

  if (mobileBtn && mobileDrawer) {
    const setMenuState = (open) => {
      mobileBtn.setAttribute('aria-expanded', String(open));
      mobileBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      mobileDrawer.hidden = !open;
    };

    mobileBtn.addEventListener('click', () => {
      const isOpen = mobileBtn.getAttribute('aria-expanded') === 'true';
      setMenuState(!isOpen);
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuState(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileBtn.getAttribute('aria-expanded') === 'true') {
        setMenuState(false);
        mobileBtn.focus();
      }
    });
  }

  // 8. Active Navigation Scroll-Spy & Reveal-on-Scroll
  const navLinks = Array.from(document.querySelectorAll('.primary-nav .nav-link'));
  const sections = Array.from(document.querySelectorAll('main > section[id]'));

  if ('IntersectionObserver' in window && sections.length > 0 && navLinks.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            const matches = link.getAttribute('href') === `#${id}`;
            link.classList.toggle('is-active', matches);
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );

    sections.forEach((section) => navObserver.observe(section));
  }

  const revealItems = Array.from(document.querySelectorAll('.reveal-item'));
  if (!prefersReducedMotion && 'IntersectionObserver' in window && revealItems.length > 0) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -60px 0px', threshold: 0.08 }
    );

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-revealed'));
  }

  // 9. Copy-to-Clipboard Contact Buttons + Accessible Toast
  const toastEl = document.getElementById('toast-announcer');
  let toastTimer = null;

  const showToast = (message) => {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2600);
  };

  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy;
      const label = btn.dataset.label || 'Value';
      if (!value) return;

      try {
        await navigator.clipboard.writeText(value);
        showToast(`${label} copied: ${value}`);
      } catch {
        // Fallback for restricted contexts (e.g., file://)
        const textarea = document.createElement('textarea');
        textarea.value = value;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        textarea.remove();
        showToast(`${label} copied: ${value}`);
      }
    });
  });

  // 10. Footer Year
  const yearEl = document.getElementById('footer-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
