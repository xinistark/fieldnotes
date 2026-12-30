/* Knowledge v33 · premium natural motion */
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover:hover) and (pointer:fine)').matches;

  const progress = document.createElement('div');
  progress.className = 'motion-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.append(progress);

  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
  };
  updateProgress();
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress, { passive: true });

  const revealTargets = document.querySelectorAll([
    '.pf-section-head', '.pf-about-copy', '.pf-profile-visual', '.pf-skill',
    '.pf-work-card', '.pf-gallery-card', '.post-card', '.side-card',
    '.work-card', '.shelf-card', '.project-card', '.page-head h1',
    '.page-head p', '.article-title', '.article-summary', '.updates-list article'
  ].join(','));
  revealTargets.forEach((el, index) => {
    el.classList.add('motion-reveal');
    el.style.setProperty('--motion-delay', `${(index % 4) * 80}ms`);
  });
  if (reduced || !('IntersectionObserver' in window)) {
    revealTargets.forEach(el => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      }
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealTargets.forEach(el => observer.observe(el));
  }

  if (!finePointer || reduced) return;

  const glow = document.createElement('div');
  glow.className = 'motion-glow';
  glow.setAttribute('aria-hidden', 'true');
  document.body.append(glow);
  let glowX = -600, glowY = -600, targetX = -600, targetY = -600;
  window.addEventListener('pointermove', event => {
    targetX = event.clientX;
    targetY = event.clientY;
    document.body.classList.add('motion-pointer');
  }, { passive: true });
  const animateGlow = () => {
    glowX += (targetX - glowX) * 0.08;
    glowY += (targetY - glowY) * 0.08;
    glow.style.transform = `translate(${glowX - 260}px, ${glowY - 260}px)`;
    requestAnimationFrame(animateGlow);
  };
  requestAnimationFrame(animateGlow);

  const tiltTargets = document.querySelectorAll('.pf-work-card,.pf-gallery-card,.post-card,.work-card,.project-card');
  tiltTargets.forEach(card => {
    card.addEventListener('pointermove', event => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-6px)`;
    }, { passive: true });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });

  const heroCopy = document.querySelector('.ocean-hero');
  const hero = document.querySelector('.pf-hero');
  if (hero && heroCopy) {
    hero.addEventListener('pointermove', event => {
      const rect = hero.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      heroCopy.style.transform = `translate3d(${(x * -10).toFixed(1)}px, ${(y * -7).toFixed(1)}px, 0)`;
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { heroCopy.style.transform = ''; });
  }
})();
