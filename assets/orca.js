/* Orça Mais — shell compartilhado (menu, topo, fundo e ícones)
   Uso: <body data-page="orcamentos" data-title="Orçamentos">
          <div class="app"><main> ...conteúdo da página... </main></div>
        <script src="assets/orca.js"></script> */
(function () {
  const NAV = [
    { group: 'OPERAÇÃO', items: [
      ['dashboard', 'Dashboard', 'home', 'dashboard.html'],
      ['orcamentos', 'Orçamentos', 'file', 'orcamentos.html'],
      ['vendas', 'Vendas/OS', 'cart', 'vendas.html'],
      ['producao', 'Produção', 'factory', 'fabrica-dashboard.html'],
      ['clientes', 'Clientes', 'users', 'clientes.html'],
      ['vendedores', 'Vendedores', 'userCheck', 'vendedores.html'],
      ['produtos', 'Produtos', 'box', 'produtos.html'],
      ['servicos', 'Serviços', 'wrench', 'servicos.html'],
    ]},
    { group: 'SISTEMA', items: [
      ['configuracoes', 'Configurações', 'settings', 'configuracoes.html'],
    ]},
  ];

  // Contas do protótipo — cada perfil vê um menu diferente
  const ACCOUNTS = [
    { id: 'daniel',   name: 'Daniel',   role: 'Administrador', initial: 'D', perfil: 'admin',    home: 'dashboard.html' },
    { id: 'tarcisio', name: 'Tarcisio', role: 'Vendedor',      initial: 'T', perfil: 'vendedor', home: 'dashboard.html' },
    { id: 'fabrica',  name: 'Fábrica',  role: 'Produção',      initial: 'F', perfil: 'fabrica',  home: 'fabrica-dashboard.html' },
  ];
  const NAV_FABRICA = [
    { group: 'FÁBRICA', items: [
      ['fab:dashboard', 'Dashboard', 'home', 'fabrica-dashboard.html'],
      ['fab:quadro', 'Quadro', 'kanban', 'fabrica.html'],
      ['fab:lista', 'Lista de produção', 'note', 'fabrica-lista.html'],
      ['fab:agenda', 'Agenda', 'calendar', 'fabrica-agenda.html'],
      ['fab:responsaveis', 'Responsáveis', 'users', 'fabrica-responsaveis.html'],
      ['fab:materiais', 'Materiais', 'layers', 'fabrica-materiais.html'],
    ]},
  ];
  const HIDE_VENDEDOR = ['vendedores', 'configuracoes'];
  const ACC_KEY = 'orca.conta';
  if (new URLSearchParams(location.search).get('perfil') === 'fabrica') localStorage.setItem(ACC_KEY, 'fabrica');
  const account = ACCOUNTS.find(a => a.id === localStorage.getItem(ACC_KEY)) || ACCOUNTS[0];
  const fabrica = account.perfil === 'fabrica';
  document.body.classList.add('perfil-' + account.perfil);
  const pageId = document.body.dataset.page || '';
  const subId = document.body.dataset.sub ? 'fab:' + document.body.dataset.sub : '';
  // Perfil sem acesso a esta tela: vai para a tela inicial dele
  const allowed = fabrica ? pageId === 'producao' || !pageId : !(account.perfil === 'vendedor' && HIDE_VENDEDOR.includes(pageId));
  if (!allowed && document.querySelector('.app')) { location.replace(account.home); return; }
  const page = document.body.dataset.page || '';
  const title = document.body.dataset.title || 'Orça Mais';
  const app = document.querySelector('.app');
  const main = app && app.querySelector('main');

  // Fundo com orbes + gradiente do anel
  document.body.insertAdjacentHTML('afterbegin', `
    <div class="orbs" aria-hidden="true">
      <span class="blob b1"></span><span class="blob b2"></span><span class="blob b3"></span>
      <span class="sphere s1"></span><span class="sphere s2"></span><span class="sphere s3"></span>
    </div>
    <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
      <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D9C3AB"/><stop offset="1" stop-color="#C24100"/></linearGradient>
    </defs></svg>`);

  if (app && main) {
    const navGroups = fabrica ? NAV_FABRICA : NAV.map(g => ({ group: g.group, items: g.items.filter(([id]) => account.perfil !== 'vendedor' || !HIDE_VENDEDOR.includes(id)) })).filter(g => g.items.length);
    const nav = navGroups.map(g => `
      <div class="nav-label">${g.group}</div>
      <nav class="nav">${g.items.map(([id, label, icon, href]) =>
        `<a href="${href}"${id === page || id === subId ? ' class="active" aria-current="page"' : ''}><svg class="i" data-i="${icon}"></svg>${label}</a>`).join('')}
      </nav>`).join('');

    app.insertAdjacentHTML('afterbegin', `
      <aside class="sidebar">
        <a href="${account.home}" class="brand side-brand"><div class="brand-name">Orça Mais<span class="brand-dot">.</span></div></a>
        ${nav}
        <div class="sidebar-foot">
          <div class="acc-wrap">
            <div class="acc-menu" id="accMenu" role="menu" hidden>
              <div class="acc-title">Trocar de conta</div>
              ${ACCOUNTS.map(a => `<button class="acc-opt${a.id === account.id ? ' on' : ''}" role="menuitemradio" aria-checked="${a.id === account.id}" data-acc="${a.id}"><span class="avatar sm">${a.initial}</span><span class="acc-txt"><b>${a.name}</b><small>${a.role} · SUPORTE+</small></span>${a.id === account.id ? '<svg class="i" data-i="check"></svg>' : ''}</button>`).join('')}
            </div>
            <button class="me" id="accBtn" aria-haspopup="menu" aria-expanded="false">
              <div class="avatar">${account.initial}</div>
              <div><b>${account.name}</b><small>${account.role} · SUPORTE+</small></div>
              <span class="acc-switch"><svg class="i" data-i="refresh"></svg>Trocar conta</span>
            </button>
          </div>
          <a href="#" class="collapse"><svg class="i" data-i="chevLeft"></svg>Recolher</a>
        </div>
      </aside>`);

    main.insertAdjacentHTML('afterbegin', `
      <div class="topbar">
        <div class="crumb"><b>${title}</b><small>SUPORTE+</small></div>
        <div class="top-actions">
          <button class="icon-btn" title="Notificações"><svg class="i" data-i="bell"></svg></button>
          <a class="icon-btn live-btn" id="liveBtn" href="status.html" target="_blank" rel="noopener" title="Status geral (abrir na TV)" aria-label="Status geral, abre em nova aba"><svg class="i" data-i="monitor"></svg><span class="live-dot" aria-hidden="true"></span></a>
          </div>
        </div>
      </div>`);

    // Telas da fábrica vistas por quem não é da fábrica: abas para navegar entre elas
    if (page === 'producao' && !fabrica) {
      main.querySelector('.topbar').insertAdjacentHTML('afterend', `<nav class="tabs fab-tabs" aria-label="Fábrica">${NAV_FABRICA[0].items.map(([id, label, icon, href]) =>
        `<a href="${href}"${id === subId ? ' class="active" aria-current="page"' : ''}><svg class="i" data-i="${icon}"></svg>${label}</a>`).join('')}</nav>`);
    }
  }

  // Ícones (traço, estilo Lucide)
  const P = {
    home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    file:'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
    cart:'<path d="M6 7h15l-1.5 8H7.5z"/><path d="M6 7 5 3H2"/><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/>',
    users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.5 3.3-5.5 6.5-5.5s5.9 2 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 14.8c1.7.8 2.8 2.6 3 5.2"/>',
    user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4 4-6.5 8-6.5s7.2 2.5 8 6.5"/>',
    userCheck:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.5 3.3-5.5 6.5-5.5 1.6 0 3 .5 4.2 1.3"/><path d="m16 18 2 2 4-4"/>',
    userX:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.5 3.3-5.5 6.5-5.5 1.6 0 3 .5 4.2 1.3"/><path d="m17 15 4 4m0-4-4 4"/>',
    userPlus:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.5 3.3-5.5 6.5-5.5 1.6 0 3 .5 4.2 1.3"/><path d="M19 14v6m-3-3h6"/>',
    box:'<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
    wrench:'<path d="M14.5 4.5a4.5 4.5 0 0 0-5.6 5.6L3 16v5h5l5.9-5.9a4.5 4.5 0 0 0 5.6-5.6l-2.8 2.8-2.8-.7-.7-2.8z"/>',
    settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    chevLeft:'<path d="m15 18-6-6 6-6"/>',
    chevRight:'<path d="m9 18 6-6-6-6"/>',
    chevDown:'<path d="m6 9 6 6 6-6"/>',
    arrowLeft:'<path d="M19 12H5M11 6l-6 6 6 6"/>',
    arrowRight:'<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowDown:'<path d="M12 5v14M6 13l6 6 6-6"/>',
    search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    bell:'<path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
    monitor:'<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    minus:'<path d="M5 12h14"/>',
    x:'<path d="M18 6 6 18M6 6l12 12"/>',
    check:'<path d="m5 12 5 5L20 7"/>',
    filter:'<path d="M3 5h18l-7 8.5V19l-4 2v-7.5z"/>',
    trend:'<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    trendDown:'<path d="m3 7 6 6 4-4 8 8"/><path d="M15 17h6v-6"/>',
    wallet:'<path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3"/><path d="M21 9h-5a3 3 0 0 0 0 6h5z"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
    alert:'<circle cx="12" cy="12" r="9"/><path d="M12 8v4.5M12 16h.01"/>',
    calc:'<rect x="5" y="2.5" width="14" height="19" rx="2"/><path d="M8 6.5h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 18.5h8"/>',
    hourglass:'<path d="M6 2h12M6 22h12M7 2v4a5 5 0 0 0 10 0V2M7 22v-4a5 5 0 0 1 10 0v4"/>',
    card:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
    eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    trash:'<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/>',
    printer:'<path d="M6 9V2h12v7"/><rect x="2" y="9" width="20" height="9" rx="2"/><path d="M6 14h12v8H6z"/>',
    download:'<path d="M12 3v12M6 11l6 6 6-6"/><path d="M4 21h16"/>',
    copy:'<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
    link:'<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    external:'<path d="M14 3h7v7M10 14 21 3"/><path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"/>',
    refresh:'<path d="M21 12a9 9 0 0 1-15.5 6.2L3 16M3 12A9 9 0 0 1 18.5 5.8L21 8"/><path d="M21 3v5h-5M3 21v-5h5"/>',
    whatsapp:'<path d="M3.5 20.5 5 16a8.5 8.5 0 1 1 3.2 3.1z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.2-1.4-2-1-.9.8a4 4 0 0 1-2.2-2.2l.8-.9-1-2z"/>',
    mail:'<rect x="2.5" y="4.5" width="19" height="15" rx="2"/><path d="m3 6 9 7 9-7"/>',
    phone:'<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2"/>',
    duplicate:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
    send:'<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/>',
    save:'<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/>',
    image:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
    upload:'<path d="M12 15V3M6 9l6-6 6 6"/><path d="M4 21h16"/>',
    layers:'<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 12 10 5 10-5M2 17l10 5 10-5"/>',
    tag:'<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    percent:'<path d="M19 5 5 19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
    calendar:'<rect x="3" y="4.5" width="18" height="17" rx="2"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>',
    building:'<rect x="4" y="2.5" width="16" height="19" rx="2"/><path d="M9 21.5v-4h6v4M8 7h.01M12 7h.01M16 7h.01M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01"/>',
    palette:'<path d="M12 22a10 10 0 1 1 10-10c0 2.8-2.2 4-4 4h-2a2 2 0 0 0-1.5 3.3A1.7 1.7 0 0 1 12 22z"/><circle cx="7.5" cy="10.5" r="1"/><circle cx="12" cy="7" r="1"/><circle cx="16.5" cy="10.5" r="1"/>',
    shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    note:'<path d="M15.5 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.5z"/><path d="M15 3v6h6"/>',
    money:'<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
    power:'<path d="M12 2v10"/><path d="M18.4 6.6a9 9 0 1 1-12.8 0"/>',
    ban:'<circle cx="12" cy="12" r="9"/><path d="m5.7 5.7 12.6 12.6"/>',
    flag:'<path d="M4 22V4s2-1 5-1 5 2 8 2 3-1 3-1v11s-1 1-3 1-5-2-8-2-5 1-5 1"/>',
    grip:'<circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/>',
    factory:'<path d="M2 20V9l6 4V9l6 4V4h6v16z"/><path d="M2 20h20M7 16h2M12 16h2M17 16h2"/>',
    truck:'<path d="M2 6h11v10H2zM13 9h4l4 4v3h-8z"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    kanban:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 7v7M12 7v4M16 7v9"/>',
    sparkle:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
  };
  function paintIcons(root) {
    (root || document).querySelectorAll('svg[data-i]').forEach(s => {
      s.setAttribute('viewBox', '0 0 24 24');
      s.innerHTML = P[s.dataset.i] || '';
    });
  }
  // Linhas das listas: clicar em qualquer parte da linha abre o mesmo destino do botão "Abrir"
  document.querySelectorAll("tbody tr").forEach(tr => {
    if (tr.hasAttribute("onclick")) return;
    const a = tr.querySelector("a.mini:not(.neutral), a.open-btn");
    if (!a) return;
    tr.classList.add("link-row");
    tr.dataset.href = a.getAttribute("href");
  });
  document.addEventListener("click", e => {
    const tr = e.target.closest("tr.link-row[data-href]");
    if (!tr || e.target.closest("a, button, input, select, textarea, label")) return;
    if (e.ctrlKey || e.metaKey) window.open(tr.dataset.href, "_blank");
    else location.href = tr.dataset.href;
  });
  // Seletor de conta
  const accBtn = document.getElementById('accBtn'), accMenu = document.getElementById('accMenu');
  if (accBtn && accMenu) {
    const toggle = open => { accMenu.hidden = !open; accBtn.setAttribute('aria-expanded', String(open)); };
    accBtn.addEventListener('click', e => { e.stopPropagation(); toggle(accMenu.hidden); });
    document.addEventListener('click', e => { if (!accMenu.hidden && !e.target.closest('.acc-wrap')) toggle(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !accMenu.hidden) { toggle(false); accBtn.focus(); } });
    accMenu.addEventListener('click', e => {
      const b = e.target.closest('[data-acc]');
      if (b) {
        const a = ACCOUNTS.find(x => x.id === b.dataset.acc);
        if (a.id === account.id) return toggle(false);
        localStorage.setItem(ACC_KEY, a.id);
        location.href = a.home;
      }
    });
  }
  // Botão do monitor: abre a página de status (TV). A bolinha fica vermelha se houver algo urgente.
  const liveBtn = document.getElementById('liveBtn');
  if (liveBtn) {
    const mark = () => { const Pd = window.Producao; if (!Pd) return; const S = Pd.load(), needs = Pd.openNeeds(S);
      liveBtn.classList.toggle('has-alert', Pd.ORDERS.some(o => Pd.dueStatus(S.orders[o.id]).kind === 'late') || S.materials.some(m => (needs[m.id] || 0) > m.stock)); };
    window.addEventListener('load', () => { if (window.Producao) return mark(); const sc = document.createElement('script'); sc.src = 'assets/producao.js'; sc.onload = mark; document.head.appendChild(sc); });
  }
  window.Orca = { paintIcons, icons: P, account };
  paintIcons();
})();
