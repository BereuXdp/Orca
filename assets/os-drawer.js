/* Orçandoo — gaveta de detalhes da OS (produção)
   Abre os detalhes da OS na própria tela, sem levar para o quadro.
   Intercepta links "fabrica.html#ID" nas telas da fábrica. */
(function () {
  const P = window.Producao; if (!P) return;
  const esc = P.esc, initials = P.initials;
  let S = P.load(), openId = null, changed = false, t;

  document.body.insertAdjacentHTML('beforeend', `
<div class="drawer-bg" id="osBg"></div>
<aside class="drawer" id="osDrawer" role="dialog" aria-modal="true" aria-labelledby="osTitle" aria-hidden="true">
  <div class="dr-head">
    <div><h2 id="osTitle">OS</h2><p id="osSub"></p></div>
    <button type="button" class="dr-close" id="osClose" aria-label="Fechar"><svg class="i" data-i="x"></svg></button>
  </div>
  <div class="dr-body">
    <div><h3>Etapa</h3><div class="stage-pick" id="osStages"></div></div>
    <div class="dr-two">
      <div><h3>Prazo de entrega</h3><input type="date" class="fab-input" id="osDue" style="width:100%"><div class="dr-due" id="osDueTag"></div></div>
      <div><h3>Responsável (vendedor)</h3><div class="dr-owner" id="osOwner"></div></div>
    </div>
    <div><h3>Itens para produzir</h3><div class="dr-items" id="osItems"></div></div>
    <div><h3>Materiais necessários</h3><div class="fab-list" id="osMat"></div></div>
    <div><h3>Observação da produção</h3><textarea class="dr-note" id="osNote" placeholder="Ex.: aguardando peça, cor especial, prazo combinado..."></textarea><div class="dr-saved" id="osSaved"></div></div>
    <div><h3>Histórico</h3><div class="hist" id="osHist"></div></div>
  </div>
  <div class="dr-foot">
    <a class="btn" id="osBoard" href="fabrica.html"><svg class="i" data-i="kanban"></svg>Ver no quadro</a>
    <a class="btn hide-fabrica" id="osSale" href="venda.html"><svg class="i" data-i="external"></svg>Abrir venda/OS</a>
  </div>
</aside>`);
  const $ = id => document.getElementById(id);
  const itemHTML = i => `<div class="kc-item"><div class="th">${i.photo ? `<img src="${i.photo}" alt="">` : '<svg class="i" data-i="box"></svg>'}</div><span>${esc(i.name)}</span><small class="cell-sub" style="margin-left:6px">${i.kind}</small><em>x${i.qty}</em></div>`;

  function render() {
    const o = P.ORDERS.find(x => x.id === openId), s = S.orders[openId];
    const cur = P.STAGES.findIndex(x => x.id === s.stage);
    $('osTitle').textContent = 'OS #' + o.id + ' · ' + o.client;
    $('osSub').textContent = 'Vendedor: ' + o.seller + ' · venda em ' + o.date;
    $('osStages').innerHTML = P.STAGES.map((x, i) => `<button type="button" data-st="${x.id}" class="${i === cur ? 'cur' : i < cur ? 'done' : ''}"${i === cur ? ' aria-current="step"' : ''}><svg class="i" data-i="${i < cur ? 'check' : x.icon}"></svg>${x.label}</button>`).join('');
    $('osItems').innerHTML = o.items.map(itemHTML).join('');
    if (document.activeElement !== $('osNote')) $('osNote').value = s.note || '';
    if (document.activeElement !== $('osDue')) $('osDue').value = s.due || '';
    const ds = P.dueStatus(s);
    $('osDueTag').innerHTML = `<span class="due ${ds.kind}">${ds.label}</span>`;
    $('osOwner').innerHTML = `<span class="av-xs">${initials(o.seller)}</span><span>${esc(o.seller)}</span>`;
    $('osHist').innerHTML = s.history.slice().reverse().map(h => `<div><i></i><span>${P.stageOf(h.stage).label}</span><small>${P.fmt(h.at)}</small></div>`).join('');
    const need = P.materialsFor(o), ids = Object.keys(need);
    $('osMat').innerHTML = ids.length ? ids.map(id => { const m = S.materials.find(x => x.id === id); if (!m) return ''; const ok = m.stock >= need[id];
      return `<div class="fab-row"><div class="grow"><b>${esc(m.name)}</b><small>Precisa de ${need[id]} ${m.unit} · estoque ${m.stock}</small></div><span class="badge ${ok ? 'green' : 'red'}">${ok ? 'Tem' : 'Falta ' + (need[id] - m.stock)}</span></div>`; }).join('')
      : '<div class="fab-empty">Nenhum material cadastrado para estes produtos.</div>';
    $('osBoard').href = 'fabrica.html#' + o.id;
    $('osSale').href = o.href || 'venda.html';
    window.Orca && Orca.paintIcons($('osDrawer'));
  }
  function notify() { changed = true; window.dispatchEvent(new CustomEvent('producao:change')); }
  let lastFocus = null;
  function open(id) {
    if (!P.ORDERS.some(o => o.id === id)) return;
    S = P.load(); openId = id; changed = false; lastFocus = document.activeElement;
    render(); $('osSaved').textContent = '';
    $('osDrawer').classList.add('open'); $('osBg').classList.add('open'); $('osDrawer').setAttribute('aria-hidden', 'false');
    setTimeout(() => $('osClose').focus(), 50);
  }
  function close() {
    if (!openId) return;
    openId = null;
    $('osDrawer').classList.remove('open'); $('osBg').classList.remove('open'); $('osDrawer').setAttribute('aria-hidden', 'true');
    lastFocus && lastFocus.focus && lastFocus.focus();
    // Telas sem atualização ao vivo recarregam para mostrar a mudança
    if (changed && !OSDrawer.live) location.reload();
  }
  $('osStages').addEventListener('click', e => { const b = e.target.closest('button[data-st]'); if (b && P.move(S, openId, b.dataset.st)) { render(); notify(); } });
  $('osDue').addEventListener('change', e => { P.set(S, openId, { due: e.target.value || null }); render(); notify(); });
  $('osNote').addEventListener('input', e => { S.orders[openId].note = e.target.value; clearTimeout(t); t = setTimeout(() => { P.save(S); $('osSaved').textContent = 'Observação salva'; notify(); }, 400); });
  $('osClose').addEventListener('click', close);
  $('osBg').addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && openId) close(); });

  // Links e linhas que levavam ao quadro agora abrem a gaveta aqui
  document.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.target.closest('#osDrawer, select, input, textarea, button')) return;
    const el = e.target.closest('a[href^="fabrica.html#"], tr[data-href^="fabrica.html#"]');
    if (!el) return;
    e.preventDefault(); e.stopPropagation();
    open((el.getAttribute('href') || el.dataset.href).split('#')[1]);
  }, true);

  window.OSDrawer = { open, close, live: false };
})();
