/* Orçandoo — shell compartilhado (menu, topo, fundo e ícones)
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
  if (fabrica) document.body.classList.add('perfil-fabrica');
  document.body.classList.add('perfil-' + account.perfil);
  const pageId = document.body.dataset.page || '';
  const subId = document.body.dataset.sub ? 'fab:' + document.body.dataset.sub : '';
  // Perfil sem acesso a esta tela: vai para a tela inicial dele
  const allowed = fabrica ? pageId === 'producao' || !pageId : !(account.perfil === 'vendedor' && HIDE_VENDEDOR.includes(pageId));
  if (!allowed && document.querySelector('.app')) { location.replace(account.home); return; }
  const page = document.body.dataset.page || '';
  const title = document.body.dataset.title || 'Orçandoo';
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
      <aside class="sidebar" id="sidebar">
        <button class="icon-btn side-close" id="sideClose" aria-label="Fechar menu"><svg class="i" data-i="x"></svg></button>
        <a href="${account.home}" class="brand side-brand"><div class="brand-name wordmark">orçand<span class="brand-dot"><svg class="inf" viewBox="0 0 100 50" role="img" aria-label="oo" style="display:inline-block;height:.516em;width:1.032em;vertical-align:0;overflow:visible;margin-left:.03em"><path d="M27 7.25C39 7.25 42 12.75 50 12.75S61 7.25 73 7.25C82.94 7.25 92.75 15.06 92.75 25S82.94 42.75 73 42.75C61 42.75 58 37.25 50 37.25S39 42.75 27 42.75C17.06 42.75 7.25 34.94 7.25 25S17.06 7.25 27 7.25Z" fill="none" stroke="currentColor" stroke-width="14.5" stroke-linejoin="round"/></svg></span>.</div></a>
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
          <button type="button" class="side-logout" id="logoutBtn"><svg class="i" data-i="logout"></svg>Sair do sistema</button>
          <a class="side-dm" href="https://devmais.com" target="_blank" rel="noopener" aria-label="Um produto Dev+, abrir o site da Dev+">um produto <svg class="dm-logo" viewBox="203 453 674 173" role="img" aria-label="Dev+"><defs><linearGradient id="dmg-side" x1="0" y1="470" x2="0" y2="608" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#0ae087"/><stop offset=".55" stop-color="#14935c"/><stop offset="1" stop-color="#112a22"/></linearGradient></defs><g fill="currentColor" stroke="currentColor" stroke-width="6" stroke-linejoin="round"><path d="M210 460H275A79.5 79.5 0 0 1 275 619H210Z"/><path d="M376 460H496V495H415V521H487V558H415V583H496V619H376Z"/><path d="M519 460H560L606 562L652 460H695L627 619H588Z"/></g><g fill="url(#dmg-side)"><path d="M786 470H821C819 500 812 525 795 537C780 550 760 556 722 552L729 518C750 525 770 525 778 518C787 510 788 490 786 470Z"/><path d="M809 608H774C776 578 783 553 800 541C815 528 835 522 873 526L866 560C845 553 825 553 817 560C808 568 807 588 809 608Z"/></g></svg></a>
        </div>
      </aside>`);

    main.insertAdjacentHTML('afterbegin', `
      <div class="topbar">
        <button class="icon-btn menu-btn" id="menuBtn" aria-label="Abrir menu" aria-controls="sidebar" aria-expanded="false"><svg class="i" data-i="menu"></svg></button>
        <div class="crumb"><b>${title}</b><small>SUPORTE+</small></div>
        <div class="top-actions">
          <button class="icon-btn" id="bellBtn" title="Notificações" aria-label="Notificações"><svg class="i" data-i="bell"></svg></button>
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
    logout:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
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
    menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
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
  // Celular: barra de abas embaixo, como aplicativo
  if (app && main) {
    const TABS = fabrica
      ? [['fab:dashboard','Início','home','fabrica-dashboard.html'],['fab:quadro','Quadro','kanban','fabrica.html'],['fab:lista','Lista','note','fabrica-lista.html'],['fab:agenda','Agenda','calendar','fabrica-agenda.html']]
      : [['dashboard','Início','home','dashboard.html'],['orcamentos','Orçamentos','file','orcamentos.html'],['novo','Novo','plus','orcamento-novo.html'],['vendas','Vendas','cart','vendas.html']];
    const cur = subId || page;
    const inTabs = TABS.some(([id]) => id === cur) || (!fabrica && location.pathname.endsWith('orcamento-novo.html'));
    const tabHtml = TABS.map(([id, label, icon, href]) => {
      const on = id === cur || (id === 'novo' && location.pathname.endsWith('orcamento-novo.html'));
      return id === 'novo'
        ? `<a href="${href}" class="tab-new${on ? ' on' : ''}" aria-label="Novo orçamento"><span><svg class="i" data-i="plus"></svg></span></a>`
        : `<a href="${href}"${on ? ' class="on" aria-current="page"' : ''}><svg class="i" data-i="${icon}"></svg><small>${label}</small></a>`;
    }).join('');
    document.body.insertAdjacentHTML('beforeend', `<nav class="tabbar" aria-label="Navegação principal">${tabHtml}<button type="button" id="tabMore"${inTabs ? '' : ' class="on"'} aria-label="Mais opções" aria-controls="sidebar"><svg class="i" data-i="menu"></svg><small>Mais</small></button></nav>`);
    // Telas de detalhe e cadastro: seta de voltar no topo
    const backA = [...main.querySelectorAll('a')].find(a => /^←/.test(a.textContent.trim()) || a.classList.contains('back') || /^voltar$/i.test(a.textContent.trim()));
    if (backA) {
      main.querySelector('.topbar').insertAdjacentHTML('afterbegin', `<a class="icon-btn app-back" href="${backA.getAttribute('href')}" aria-label="Voltar"><svg class="i" data-i="chevLeft"></svg></a>`);
      document.body.classList.add('has-back');
    }
  }

  // Celular: menu lateral vira gaveta
  const menuBtn = document.getElementById('menuBtn'), sidebar = document.getElementById('sidebar');
  if (menuBtn && sidebar) {
    const shade = document.createElement('div');
    shade.className = 'nav-shade';
    document.body.appendChild(shade);
    const setNav = open => {
      document.body.classList.toggle('nav-open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
      if (open) sidebar.querySelector('a, button')?.focus();
    };
    menuBtn.addEventListener('click', () => setNav(true));
    document.getElementById('tabMore')?.addEventListener('click', () => setNav(true));
    document.getElementById('sideClose').addEventListener('click', () => { setNav(false); menuBtn.focus(); });
    shade.addEventListener('click', () => setNav(false));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('nav-open')) { setNav(false); menuBtn.focus(); } });
    matchMedia('(min-width: 901px)').addEventListener('change', e => { if (e.matches) setNav(false); });
  }

  // Celular: cada célula das tabelas ganha o nome da coluna (vira card no CSS)
  function labelTables(root) {
    (root || document).querySelectorAll('table').forEach(t => {
      const heads = [...t.querySelectorAll('thead th')].map(th => th.textContent.trim());
      if (!heads.length) return;
      t.classList.add('rt');
      t.querySelectorAll('tbody tr').forEach(tr => {
        let col = 0;
        [...tr.children].forEach(td => {
          if (heads[col] && !td.hasAttribute('data-label')) td.setAttribute('data-label', heads[col]);
          col += td.colSpan || 1;
        });
      });
    });
  }
  labelTables();
  let lt;
  new MutationObserver(() => { clearTimeout(lt); lt = setTimeout(() => labelTables(), 60); })
    .observe(document.body, { childList: true, subtree: true });
  window.Orca = Object.assign(window.Orca || {}, { labelTables });

  // Celular: filtros recolhidos atrás de um botão
  document.querySelectorAll("main .filters, main .toolbar").forEach(f => {
    if (f.querySelectorAll(".field").length < 3) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn-ghost filters-toggle";
    btn.setAttribute("aria-expanded", "false");
    btn.innerHTML = "<svg class=\"i\" data-i=\"filter\"></svg>Filtros<svg class=\"i chev\" data-i=\"chevDown\"></svg>";
    f.before(btn);
    f.classList.add("collapsible");
    btn.addEventListener("click", () => { const o = f.classList.toggle("open"); btn.setAttribute("aria-expanded", String(o)); });
  });

  // ===== Ações do protótipo: todo botão dá um retorno =====
  const toastBox = document.createElement('div');
  toastBox.className = 'toasts'; toastBox.setAttribute('role', 'status'); toastBox.setAttribute('aria-live', 'polite');
  document.body.appendChild(toastBox);
  function toast(msg, kind) {
    const t = document.createElement('div');
    t.className = 'toast' + (kind ? ' ' + kind : '');
    t.innerHTML = '<svg class="i" data-i="' + (kind === 'warn' ? 'alert' : 'check') + '"></svg><span></span>';
    t.querySelector('span').textContent = msg;
    paintIcons(t); toastBox.appendChild(t);
    setTimeout(() => t.classList.add('out'), 2600);
    setTimeout(() => t.remove(), 3000);
  }
  const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
  const firstTable = () => document.querySelector('main table');
  const listHref = () => { const a = [...document.querySelectorAll('main a')].find(a => /^←|voltar|cancelar/i.test(a.textContent.trim()) && a.getAttribute('href') && a.getAttribute('href') !== '#'); return a ? a.getAttribute('href') : null; };
  const go = (href, delay) => setTimeout(() => { location.href = href; }, delay == null ? 700 : delay);

  // Filtros: texto e seleções filtram as linhas da tabela
  function applyFilters(scope) {
    const t = firstTable(); if (!t) return;
    const terms = [...scope.querySelectorAll('input[type=search], input:not([type]), input[type=text], select')]
      .map(el => el.tagName === 'SELECT' ? (el.selectedIndex > 0 ? el.value : '') : el.value)
      .map(norm).filter(Boolean);
    let shown = 0;
    t.querySelectorAll('tbody tr').forEach(tr => {
      if (tr.classList.contains('empty-row')) return;
      const txt = norm(tr.textContent);
      const ok = terms.every(x => txt.includes(x));
      tr.hidden = !ok; if (ok) shown++;
    });
    setEmpty(t, shown);
    toast(shown ? shown + (shown === 1 ? ' resultado' : ' resultados') : 'Nenhum resultado para esse filtro', shown ? '' : 'warn');
  }
  function setEmpty(t, shown) {
    let er = t.querySelector('tr.empty-row');
    if (!shown && !er) {
      const cols = t.querySelectorAll('thead th').length || 1;
      t.querySelector('tbody').insertAdjacentHTML('beforeend', '<tr class="empty-row"><td colspan="' + cols + '" style="text-align:center;color:#8a8a8a;padding:28px">Nada encontrado. <a href="#" data-clear style="color:var(--primary);font-weight:600">Limpar filtros</a></td></tr>');
    } else if (shown && er) er.remove();
  }
  // Abas de status (Todos, Rascunho, Pago...)
  document.querySelectorAll('main nav.tabs a[href="#"], main nav.tabs a[href$=".html"]').forEach(a => {
    const nav = a.closest('nav.tabs'); if (nav.classList.contains('fab-tabs')) return;
    const all = nav.querySelector('a');
    if (a.getAttribute('href') !== '#' && a !== all) return;
    a.addEventListener('click', e => {
      e.preventDefault();
      nav.querySelectorAll('a').forEach(x => { x.classList.toggle('active', x === a); x.removeAttribute('aria-current'); });
      a.setAttribute('aria-current', 'true');
      const t = firstTable(); if (!t) return;
      const label = norm(a.childNodes[0].textContent);
      let shown = 0;
      t.querySelectorAll('tbody tr').forEach(tr => {
        if (tr.classList.contains('empty-row')) return;
        const st = [...tr.querySelectorAll('.badge')].map(b => norm(b.textContent));
        const ok = a === all || st.some(s => s === label);
        tr.hidden = !ok; if (ok) shown++;
      });
      setEmpty(t, shown);
    });
  });
  document.addEventListener('click', e => {
    const c = e.target.closest('[data-clear]'); if (!c) return;
    e.preventDefault();
    document.querySelectorAll('main .filters input, main .toolbar input').forEach(i => { if (i.type !== 'date') i.value = ''; else i.value = ''; });
    document.querySelectorAll('main .filters select, main .toolbar select').forEach(s => s.selectedIndex = 0);
    const all = document.querySelector('main nav.tabs:not(.fab-tabs) a'); if (all) all.click();
    const t = firstTable(); if (t) { t.querySelectorAll('tbody tr').forEach(tr => tr.hidden = false); t.querySelector('tr.empty-row')?.remove(); }
  });
  document.querySelectorAll('main .filters input, main .toolbar input').forEach(inp => inp.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); applyFilters(inp.closest('.filters, .toolbar')); }
  }));

  // Regras por texto do botão (só botões sem comportamento próprio)
  const RULES = [
    [/^(aplicar|aplicar filtros|buscar)$/, b => applyFilters(b.closest('.filters, .toolbar, .card') || document)],
    [/^(excluir|revogar|remover)$/, b => {
      const row = b.closest('tr, .row-item, li, .card');
      if (!confirm('Tem certeza? Essa ação não pode ser desfeita.')) return;
      if (row && row.tagName === 'TR') { row.style.transition = 'opacity .25s'; row.style.opacity = '0'; setTimeout(() => row.remove(), 250); }
      toast(/revogar/.test(norm(b.textContent)) ? 'Convite revogado' : 'Excluído');
    }],
    [/^(desativar|ativar)$/, b => {
      const on = norm(b.textContent) === 'desativar';
      const row = b.closest('tr');
      const badge = row && [...row.querySelectorAll('.badge')].find(x => /ativo|inativo/i.test(x.textContent));
      if (badge) { badge.textContent = on ? 'Inativo' : 'Ativo'; badge.className = 'badge ' + (on ? 'neutral' : 'green'); }
      b.lastChild.textContent = on ? 'Ativar' : 'Desativar';
      toast(on ? 'Vendedor desativado' : 'Vendedor ativado');
    }],
    [/^salvar rascunho$/, () => { toast('Rascunho salvo'); go('orcamentos.html'); }],
    [/^enviar link$/, () => { toast('Orçamento criado e link enviado'); go('orcamento.html'); }],
    [/^(salvar|adicionar produto|adicionar metodo)$/, b => {
      const form = b.closest('form') || document.querySelector('main form');
      let req = form ? [...form.querySelectorAll('[required]')].find(i => !i.value.trim()) : null;
      if (!req && /-novo\.html$/.test(location.pathname)) { const first = document.querySelector('main input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=file]):not([type=search])'); if (first && !first.value.trim()) req = first; }
      if (req) { req.focus(); req.reportValidity?.(); return toast('Preencha os campos obrigatórios', 'warn'); }
      if (/adicionar/.test(norm(b.textContent))) return toast('Adicionado');
      toast('Salvo com sucesso');
      const back = listHref(); if (back && /-novo\.html$/.test(location.pathname)) go(back);
    }],
    [/^convidar$/, b => {
      const em = b.closest('.card, form, div').querySelector('input[type=email], input');
      if (em && !em.value.trim()) { em.focus(); return toast('Digite o e-mail de quem vai ser convidado', 'warn'); }
      toast('Convite enviado' + (em ? ' para ' + em.value.trim() : '')); if (em) em.value = '';
    }],
    [/^registrar pagamento$/, b => {
      const form = b.closest('form'); const v = form && form.querySelector('input');
      if (v && !v.value.trim()) { v.focus(); return toast('Informe o valor do pagamento', 'warn'); }
      toast('Pagamento registrado'); form && form.reset();
    }],
    [/^whatsapp$/, () => { window.open('https://wa.me/?text=' + encodeURIComponent('Olá! Segue o seu orçamento: ' + location.origin + '/proposta.html'), '_blank', 'noopener'); }],
    [/^e-?mail$/, () => { location.href = 'mailto:?subject=' + encodeURIComponent('Seu orçamento') + '&body=' + encodeURIComponent('Olá! Segue o link do seu orçamento: ' + location.origin + '/proposta.html'); }],
    [/^duplicar$/, () => { toast('Orçamento duplicado'); go('orcamento-novo.html'); }],
    [/^regenerar$/, () => {
      const pub = document.getElementById('pub');
      const tok = Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 10);
      if (pub) { if ('value' in pub && pub.tagName === 'INPUT') pub.value = pub.value.replace(/[^/]+$/, tok); else pub.textContent = pub.textContent.replace(/[^/]+$/, tok); }
      toast('Novo link gerado. O link antigo parou de funcionar.');
    }],
    [/^atualizar status$/, b => { const s = b.closest('.card, form, div').querySelector('select'); toast('Status atualizado' + (s ? ' para ' + s.value : '')); }],
    [/^copiar$/, b => {
      const box = b.closest('.card, div'); const src = box && box.querySelector('input, code, .mono');
      const txt = src ? (src.value || src.textContent) : '';
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast('Copiado'), () => toast('Copiado'));
    }],
  ];
  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || !b.closest('main') || b.id || Object.keys(b.dataset).length || b.classList.contains('filters-toggle') || b.closest('.drawer, .catalog')) return;
    const label = norm(b.textContent || b.getAttribute('aria-label'));
    const rule = RULES.find(([re]) => re.test(label));
    if (!rule) return;
    e.preventDefault();
    rule[1](b);
  });
  document.getElementById('bellBtn')?.addEventListener('click', () => toast('Nenhuma notificação nova'));
  window.Orca = Object.assign(window.Orca || {}, { toast });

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
  // Sair do sistema: volta para a landing
  document.getElementById('logoutBtn')?.addEventListener('click', () => {
    if (!confirm('Deseja sair do sistema?')) return;
    localStorage.removeItem(ACC_KEY);
    location.href = 'index.html';
  });
  // Botão do monitor: abre a página de status (TV). A bolinha fica vermelha se houver algo urgente.
  const liveBtn = document.getElementById('liveBtn');
  if (liveBtn) {
    const mark = () => { const Pd = window.Producao; if (!Pd) return; const S = Pd.load(), needs = Pd.openNeeds(S);
      liveBtn.classList.toggle('has-alert', Pd.ORDERS.some(o => Pd.dueStatus(S.orders[o.id]).kind === 'late') || S.materials.some(m => (needs[m.id] || 0) > m.stock)); };
    window.addEventListener('load', () => { if (window.Producao) return mark(); const sc = document.createElement('script'); sc.src = 'assets/producao.js'; sc.onload = mark; document.head.appendChild(sc); });
  }
  window.Orca = Object.assign(window.Orca || {}, { paintIcons, icons: P, account });
  paintIcons();
})();
