/* Orçandoo — botão "voltar ao topo"
   Aparece depois que a pessoa rola um pouco a página e leva de volta ao início. */
(function () {
  // Ao atualizar a página (F5), volta sempre para o início, sem pular para a âncora
  const nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (nav && nav.type === 'reload') {
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    scrollTo(0, 0);
    addEventListener('load', () => scrollTo(0, 0));
  }
  if (document.getElementById('toTop')) return;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'toTop';
  btn.className = 'to-top';
  btn.setAttribute('aria-label', 'Voltar ao início da página');
  btn.title = 'Voltar ao início';
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  document.body.appendChild(btn);

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let ticking = false;
  const update = () => { btn.classList.toggle('show', scrollY > Math.min(600, innerHeight * 0.8)); ticking = false; };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();

  btn.addEventListener('click', () => {
    scrollTo({ top: 0, behavior: reduce.matches ? 'auto' : 'smooth' });
    // Leva o foco para o topo, para quem navega pelo teclado
    const first = document.querySelector('a.logo, .topbar a, .topbar button, main h1');
    if (first) setTimeout(() => first.focus({ preventScroll: true }), reduce.matches ? 0 : 450);
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  });
})();
