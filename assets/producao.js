/* Produção (fábrica) — dados e regras compartilhadas pelas telas da fábrica
   (dashboard, quadro, lista, agenda, responsáveis e materiais) e pela tela da venda.
   Protótipo: tudo fica guardado no navegador (localStorage).
   No sistema real, etapa, prazo, responsável e histórico ficam salvos na venda/OS,
   e materiais em cadastro próprio. O responsável de cada OS é o vendedor da venda. */
(function () {
  const KEY = 'orca.producao.v2';

  const STAGES = [
    { id: 'faturado',   label: 'Faturado',              short: 'Faturado',   icon: 'note' },
    { id: 'aguardando', label: 'Aguardando produção',   short: 'Aguardando', icon: 'clock' },
    { id: 'producao',   label: 'Em produção',           short: 'Produção',   icon: 'factory' },
    { id: 'qualidade',  label: 'Controle de qualidade', short: 'Qualidade',  icon: 'check' },
    { id: 'pronto',     label: 'Pronto para entrega',   short: 'Pronto',     icon: 'box' },
    { id: 'entregue',   label: 'Entregue',              short: 'Entregue',   icon: 'truck' },
  ];
  const OPEN = ['faturado', 'aguardando', 'producao', 'qualidade'];   // ainda consomem material

  // Vendas/OS do sistema (dados reais do protótipo)
  const MONITOR = 'Monitor Gamer ASUS TUF 24.5", Full HD, 200HZ';
  const ITEMS = [
    { name: MONITOR, qty: 1, kind: 'Produto', photo: 'assets/produto-monitor.webp' },
    { name: 'SUPORTE TÉCNICO', qty: 1, kind: 'Serviço' },
  ];
  const ORDERS = [
    { id: '0002', quote: '0002', client: 'Gabriel Oliveira', seller: 'Daniel Roberto Marques de Melo',
      date: '10/12/2026', paid: false, items: ITEMS, href: 'venda.html',
      start: { stage: 'faturado', due: '2026-12-17' } },
    { id: '0001', quote: '0001', client: 'Gabriel Oliveira', seller: 'Tarcisio',
      date: '05/10/2026', paid: true, items: ITEMS, href: 'venda.html',
      start: { stage: 'producao', due: '2026-12-09' } },
  ];

  // Exemplos para a fábrica começar (podem ser editados na tela de Materiais)
  const MATERIALS = [
    { id: 'm1', name: 'Painel LED 24,5" Full HD', unit: 'un', stock: 4, min: 3 },
    { id: 'm2', name: 'Base metálica', unit: 'un', stock: 2, min: 3 },
    { id: 'm3', name: 'Cabo HDMI 1,5 m', unit: 'un', stock: 20, min: 10 },
    { id: 'm4', name: 'Fonte de alimentação 12 V', unit: 'un', stock: 6, min: 4 },
    { id: 'm5', name: 'Caixa de embalagem', unit: 'un', stock: 1, min: 5 },
  ];
  // Materiais usados para produzir 1 unidade de cada produto
  const BOM = { [MONITOR]: [['m1', 1], ['m2', 1], ['m3', 1], ['m4', 1], ['m5', 1]] };

  const clone = x => JSON.parse(JSON.stringify(x));

  function load() {
    let s;
    try { s = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { s = {}; }
    s.orders = s.orders || {};
    ORDERS.forEach(o => {
      const cur = s.orders[o.id];
      if (!cur || !STAGES.some(st => st.id === cur.stage)) {
        s.orders[o.id] = Object.assign({ note: '', history: [{ stage: o.start.stage, at: Date.now() }] }, clone(o.start));
      }
    });
    if (!Array.isArray(s.materials)) s.materials = clone(MATERIALS);
    return s;
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} }

  function move(s, id, stage) {
    const o = s.orders[id];
    if (!o || o.stage === stage) return false;
    o.stage = stage;
    o.history.push({ stage, at: Date.now() });
    save(s);
    return true;
  }
  function set(s, id, patch) { Object.assign(s.orders[id], patch); save(s); }

  // Datas
  const pad = n => String(n).padStart(2, '0');
  const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const todayISO = () => iso(new Date());
  const parseISO = v => { const [y, m, d] = v.split('-').map(Number); return new Date(y, m - 1, d); };
  const fmtDate = v => v ? v.split('-').reverse().join('/') : '—';
  const fmt = ts => new Date(ts).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const daysTo = v => Math.round((parseISO(v) - parseISO(todayISO())) / 86400000);

  // Situação do prazo: atrasada, hoje, em breve (até 3 dias), no prazo, entregue, sem prazo
  function dueStatus(st) {
    if (st.stage === 'entregue') return { kind: 'done', label: 'Entregue' };
    if (!st.due) return { kind: 'none', label: 'Sem prazo' };
    const d = daysTo(st.due);
    if (d < 0) return { kind: 'late', label: 'Atrasada ' + (-d) + (d === -1 ? ' dia' : ' dias'), days: d };
    if (d === 0) return { kind: 'today', label: 'Entrega hoje', days: d };
    if (d <= 3) return { kind: 'soon', label: 'Em ' + d + (d === 1 ? ' dia' : ' dias'), days: d };
    return { kind: 'ok', label: 'No prazo', days: d };
  }

  // Materiais necessários para uma OS e para todas as OS ainda em produção
  function materialsFor(o) {
    const need = {};
    o.items.forEach(i => (BOM[i.name] || []).forEach(([m, q]) => { need[m] = (need[m] || 0) + q * i.qty; }));
    return need;
  }
  function openNeeds(s) {
    const need = {};
    ORDERS.forEach(o => {
      if (!OPEN.includes(s.orders[o.id].stage)) return;
      const n = materialsFor(o);
      Object.keys(n).forEach(m => { need[m] = (need[m] || 0) + n[m]; });
    });
    return need;
  }
  const lowStock = s => s.materials.filter(m => m.stock <= m.min);

  const stageOf = id => STAGES.find(s => s.id === id);
  // Responsável pela OS = vendedor da venda
  const owner = o => ({ name: o.seller, role: 'Vendedor' });
  const SELLERS = [...new Set(ORDERS.map(o => o.seller))];
  const initials = n => String(n).split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  const esc = v => String(v == null ? '' : v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const uid = p => p + Math.random().toString(36).slice(2, 8);

  window.Producao = {
    KEY, STAGES, OPEN, ORDERS, BOM, load, save, move, set,
    stageOf, owner, SELLERS, initials, esc, uid, fmt, fmtDate, todayISO, parseISO, iso, daysTo,
    dueStatus, materialsFor, openNeeds, lowStock,
  };
})();
