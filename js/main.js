/* ============================================================
   EMITELEC — main.js
   Fonctionnalités : scroll animations, compteurs, menu burger,
   sélection service, validation formulaire, smooth scroll
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ---- 1. NAVBAR — scroll + burger ---- */
  const navbar   = document.querySelector('.navbar');
  const burger   = document.querySelector('.burger');
  const mobileMenu = document.querySelector('.mobile-menu');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  burger?.addEventListener('click', () => {
    burger.classList.toggle('open');
    mobileMenu.classList.toggle('open');
    document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
  });

  // Fermer menu mobile au clic sur un lien
  mobileMenu?.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      burger.classList.remove('open');
      mobileMenu.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  /* ---- 2. SMOOTH SCROLL sur toutes les ancres ---- */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const offset = 76; // hauteur navbar
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* ---- 3. INTERSECTION OBSERVER — révélation au scroll ---- */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  /* ---- 4. COMPTEURS ANIMÉS (section stats) ---- */
  const counters = document.querySelectorAll('[data-count]');

  const animateCounter = (el) => {
    const target   = parseInt(el.getAttribute('data-count'), 10);
    const duration = 2000; // ms
    const start    = performance.now();
    const suffix   = el.dataset.suffix || '';

    const update = (now) => {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Easing: ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const value  = Math.floor(eased * target);
      el.textContent = value + suffix;
      if (progress < 1) requestAnimationFrame(update);
    };
    requestAnimationFrame(update);
  };

  const statsObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          statsObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach(el => statsObserver.observe(el));

  /* ---- 5. SÉLECTION DE SERVICE → pré-remplissage formulaire ---- */
  const serviceSelect = document.getElementById('service-select');
  const formSection   = document.getElementById('contact');
  const chips         = document.querySelectorAll('.chip');

  // Boutons "Demander ce service" sur les cartes
  document.querySelectorAll('.service-btn[data-service]').forEach(btn => {
    btn.addEventListener('click', () => {
      const service = btn.getAttribute('data-service');

      // Mettre à jour le <select> du formulaire
      if (serviceSelect) {
        serviceSelect.value = service;
      }

      // Activer le chip correspondant
      chips.forEach(c => c.classList.toggle('active', c.dataset.service === service));

      // Scroll vers le formulaire
      if (formSection) {
        const offset = 76;
        const top = formSection.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  // Chips du formulaire → synchronisation select
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      chips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      if (serviceSelect) serviceSelect.value = chip.dataset.service;
    });
  });

  // Synchroniser chips ↔ select
  serviceSelect?.addEventListener('change', () => {
    chips.forEach(c => c.classList.toggle('active', c.dataset.service === serviceSelect.value));
  });

  /* ---- 6. VALIDATION FORMULAIRE ---- */
  const contactForm = document.getElementById('contact-form');
  const formSuccess = document.querySelector('.form-success');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;

      // Effacer erreurs
      contactForm.querySelectorAll('.form-error').forEach(el => el.classList.remove('show'));
      contactForm.querySelectorAll('input, textarea').forEach(el => el.classList.remove('error'));

      // Nom
      const nomEl = document.getElementById('nom');
      if (!nomEl.value.trim()) {
        showError(nomEl, 'Veuillez entrer votre nom.');
        valid = false;
      }

      // Téléphone
      const telEl = document.getElementById('telephone');
      if (!telEl.value.trim()) {
        showError(telEl, 'Veuillez entrer votre numéro de téléphone.');
        valid = false;
      } else if (!/^[+\d\s\-()]{7,20}$/.test(telEl.value.trim())) {
        showError(telEl, 'Numéro de téléphone invalide.');
        valid = false;
      }

      // Email
      const emailEl = document.getElementById('email');
      if (!emailEl.value.trim()) {
        showError(emailEl, 'Veuillez entrer votre email.');
        valid = false;
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEl.value.trim())) {
        showError(emailEl, 'Adresse email invalide.');
        valid = false;
      }

      // Message
      const msgEl = document.getElementById('message');
      if (!msgEl.value.trim() || msgEl.value.trim().length < 10) {
        showError(msgEl, 'Veuillez décrire votre besoin (min. 10 caractères).');
        valid = false;
      }

      if (valid) {
        // Simuler envoi
        contactForm.style.opacity = '0.5';
        setTimeout(() => {
          contactForm.style.display = 'none';
          formSuccess.classList.add('show');
        }, 800);
      }
    });
  }

  function showError(input, message) {
    input.classList.add('error');
    const errorEl = input.parentElement.querySelector('.form-error');
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.classList.add('show');
    }
  }

  /* ---- 7. PARALLAX LÉGER sur le hero ---- */
  const heroBg = document.querySelector('.hero-bg');
  if (heroBg) {
    window.addEventListener('scroll', () => {
      const scroll = window.scrollY;
      heroBg.style.transform = `translateY(${scroll * 0.3}px)`;
    }, { passive: true });
  }

});
