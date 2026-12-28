// SubKit Studio — refined motion layer (progressive enhancement).
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const progress = document.createElement('div');
  progress.className = 'scroll-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.appendChild(progress);

  let ticking = false;
  const updateScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    document.querySelector('.site-header')?.classList.toggle('header-scrolled', window.scrollY > 18);
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { window.requestAnimationFrame(updateScroll); ticking = true; }
  }, { passive: true });
  updateScroll();
  if (reduceMotion) return;

  document.documentElement.classList.add('js-motion');
  const targets = document.querySelectorAll('.studio-section, .studio-card, .featured-project, .product-card, .process-step, .studio-contact, .concept-card');
  targets.forEach((el, index) => {
    el.classList.add('reveal');
    if (el.matches('.studio-card, .concept-card, .product-card, .process-step')) el.classList.add(`reveal-delay-${(index % 4) + 1}`);
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); currentObserver.unobserve(entry.target); }
      });
    }, { threshold: 0.10, rootMargin: '0px 0px -45px 0px' });
    targets.forEach(el => observer.observe(el));
  } else targets.forEach(el => el.classList.add('is-visible'));

  if (finePointer) {
    document.querySelectorAll('.studio-card, .product-card, .concept-card').forEach(card => {
      card.classList.add('pointer-card');
      card.addEventListener('pointermove', event => {
        const rect = card.getBoundingClientRect();
        const x = event.clientX - rect.left, y = event.clientY - rect.top;
        card.style.setProperty('--pointer-x', `${x}px`);
        card.style.setProperty('--pointer-y', `${y}px`);
        if (card.classList.contains('concept-card')) {
          card.style.setProperty('--tilt-x', `${((y / rect.height) - .5) * -3}deg`);
          card.style.setProperty('--tilt-y', `${((x / rect.width) - .5) * 4}deg`);
        }
      });
      card.addEventListener('pointerleave', () => {
        ['--pointer-x','--pointer-y','--tilt-x','--tilt-y'].forEach(key => card.style.removeProperty(key));
      });
    });
    document.querySelectorAll('.btn-primary, .nav-pro').forEach(button => {
      button.addEventListener('pointermove', event => {
        const rect = button.getBoundingClientRect();
        const dx = (event.clientX - rect.left - rect.width / 2) * .055;
        const dy = (event.clientY - rect.top - rect.height / 2) * .08;
        button.style.transform = `translate(${dx}px, ${dy}px)`;
      });
      button.addEventListener('pointerleave', () => button.style.removeProperty('transform'));
    });
  }


  // Prepare the customer's project brief in a direct Telegram chat.
  const projectForm = document.getElementById('project-form');
  if (projectForm) {
    projectForm.addEventListener('submit', event => {
      event.preventDefault();
      if (!projectForm.reportValidity()) return;
      const data = new FormData(projectForm);
      const message = [
        'Hello SubKit Studio! I would like to discuss a project.',
        '',
        `Name: ${data.get('name')}`,
        `Email: ${data.get('email') || 'Not provided'}`,
        `Project type: ${data.get('type')}`,
        `Estimated budget: ${data.get('budget') || 'Not specified'}`,
        '',
        'Project details:',
        data.get('details')
      ].join('\n');
      const telegramUrl = `https://t.me/subkitstudio?text=${encodeURIComponent(message)}`;
      const opened = window.open(telegramUrl, '_blank', 'noopener,noreferrer');
      const feedback = document.getElementById('form-feedback');
      if (feedback) feedback.textContent = opened === null
        ? 'If Telegram did not open, allow pop-ups or use the Telegram link in the footer.'
        : 'Telegram opened with your project brief. Review it there, then press Send.';
    });
  }
})();
