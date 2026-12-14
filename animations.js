document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('current-year').textContent = new Date().getFullYear();

  const revealElements = document.querySelectorAll('.reveal');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));
  } else {
    revealElements.forEach(el => el.classList.add('is-visible'));
  }

  const navbar = document.getElementById('navbar');
  const scrollProgress = document.getElementById('scroll-progress');
  let scrollFrame = 0;
  const updateScrollEffects = () => {
    const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
    scrollProgress.style.transform = `scaleX(${progress})`;
    scrollProgress.setAttribute('aria-valuenow', Math.round(progress * 100));
    navbar.classList.toggle('nav-scrolled', window.scrollY > 24);
  };

  window.addEventListener('scroll', () => {
    if (scrollFrame) return;
    scrollFrame = requestAnimationFrame(() => {
      updateScrollEffects();
      scrollFrame = 0;
    });
  }, { passive: true });
  updateScrollEffects();

  const tiltCard = document.getElementById('hero-tilt-card');
  if (tiltCard && window.matchMedia('(pointer: fine)').matches) {
    tiltCard.addEventListener('mousemove', (e) => {
      const rect = tiltCard.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = ((y - centerY) / centerY) * -6;
      const rotateY = ((x - centerX) / centerX) * 6;

      tiltCard.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });

    tiltCard.addEventListener('mouseleave', () => {
      tiltCard.style.transform = 'rotateX(0deg) rotateY(0deg)';
    });
  }

  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const iconOpen = document.getElementById('menu-icon-open');
  const iconClose = document.getElementById('menu-icon-close');
  const mobileLinks = document.querySelectorAll('.mobile-link');

  function toggleMobileMenu() {
    const isHidden = mobileMenu.classList.contains('hidden');
    mobileMenu.classList.toggle('hidden');
    iconOpen.classList.toggle('hidden', isHidden);
    iconClose.classList.toggle('hidden', !isHidden);
  }

  mobileBtn.addEventListener('click', toggleMobileMenu);
  mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (!mobileMenu.classList.contains('hidden')) toggleMobileMenu();
    });
  });
});

const experienceFilterTimers = new WeakMap();

function filterExperience(category, clickedBtn) {
  document.querySelectorAll('.exp-filter-btn').forEach(btn => {
    btn.classList.remove('bg-white', 'text-revolut-dark');
    btn.classList.add('text-gray-300');
  });
  clickedBtn.classList.remove('text-gray-300');
  clickedBtn.classList.add('bg-white', 'text-revolut-dark');

  const cards = document.querySelectorAll('.exp-card');
  cards.forEach(card => {
    const cardCat = card.getAttribute('data-category');
    if (category === 'all' || cardCat === category) {
      const hideTimer = experienceFilterTimers.get(card);
      const wasHidden = card.classList.contains('is-filtered-out') || card.classList.contains('is-filtering-out');
      if (hideTimer) {
        clearTimeout(hideTimer);
        experienceFilterTimers.delete(card);
      }
      card.classList.remove('is-filtered-out');
      card.style.display = 'flex';
      if (wasHidden) {
        card.classList.add('is-filtering-out');
        requestAnimationFrame(() => {
          requestAnimationFrame(() => card.classList.remove('is-filtering-out'));
        });
      }
    } else {
      card.classList.add('is-filtering-out');
      const hideTimer = setTimeout(() => {
        card.classList.add('is-filtered-out');
        card.classList.remove('is-filtering-out');
        experienceFilterTimers.delete(card);
      }, 320);
      experienceFilterTimers.set(card, hideTimer);
    }
  });
}

function copyText(text, label) {
  const tempInput = document.createElement('input');
  tempInput.value = text;
  document.body.appendChild(tempInput);
  tempInput.select();
  document.execCommand('copy');
  document.body.removeChild(tempInput);

  showToast(`${label}: ${text}`);
}

function showToast(message) {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = 'bg-revolut-dark text-white px-5 py-3.5 rounded-full shadow-2xl border border-white/15 text-sm font-semibold flex items-center gap-2.5 transform translate-y-4 opacity-0 transition-all duration-300';
  toast.innerHTML = `
    <span class="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
    <span>${message}</span>
  `;
  container.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.remove('translate-y-4', 'opacity-0');
  });

  setTimeout(() => {
    toast.classList.add('translate-y-4', 'opacity-0');
    setTimeout(() => toast.remove(), 300);
  }, 2800);
}
