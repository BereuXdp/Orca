/* =========================================================
   Animate on Scroll
   Mesma API da diretiva AnimateOnScroll do PrimeVue, em JS puro:

   <div data-aos-enter="animate-enter fade-in slide-in-from-l-8"
        data-aos-leave="animate-leave fade-out-0"
        data-aos-once                      (opcional: anima só uma vez)
        data-aos-threshold="0.2">          (opcional: quanto precisa aparecer)

   Ao entrar na tela recebe as classes de entrada; ao sair, as de saída.
   ========================================================= */
(function () {
  const split = s => (s || '').split(/\s+/).filter(Boolean);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function bind(el) {
    const enter = split(el.dataset.aosEnter);
    const leave = split(el.dataset.aosLeave);
    const once = el.hasAttribute('data-aos-once');
    const threshold = parseFloat(el.dataset.aosThreshold || '0.15');
    let visible = false;

    if (reduce) { el.classList.add('aos-shown'); return; }

    // Ao terminar a entrada, tira a animação para não brigar com o hover
    el.addEventListener('animationend', e => {
      if (e.target !== el) return;
      if (visible) { el.classList.remove(...enter); el.classList.add('aos-shown'); }
    });

    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !visible) {
          visible = true;
          el.classList.remove(...leave, 'aos-shown');
          void el.offsetWidth; // reinicia a animação
          el.classList.add(...enter);
          if (once) io.unobserve(el);
        } else if (!entry.isIntersecting && visible && !once) {
          visible = false;
          el.classList.remove(...enter, 'aos-shown');
          if (leave.length) { void el.offsetWidth; el.classList.add(...leave); }
        }
      });
    }, { threshold, rootMargin: '0px 0px -40px 0px' });

    io.observe(el);
  }

  function init(root) {
    (root || document).querySelectorAll('[data-aos-enter]').forEach(bind);
  }

  window.AnimateOnScroll = { init };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => init());
  else init();
})();
