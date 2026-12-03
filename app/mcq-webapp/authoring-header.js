/* Shared navigation for the local authoring editors. */
(() => {
  const title = document.getElementById('authoringTitle');
  const link = document.getElementById('authoringIndex');
  const language = document.querySelector('#uiLanguageSelect, #uiLanguage, #language');
  const style = document.createElement('style');
  style.textContent = `
    header.topbar,body>header,#appHeader{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
    header #authoringTitle{font-size:1.15rem;white-space:nowrap;margin:0}
    header .actions,header .header-actions,header nav{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
    header .actions,header .header-actions,#appHeader>nav{margin-left:auto;justify-content:flex-end}
    header #authoringIndex{white-space:nowrap;color:inherit;font:inherit;padding:7px;border:1px solid #b6c8ce;border-radius:5px;text-decoration:none}
    header details{position:relative}
    header details>div.menu-items,body>header nav>details>button{background:white}
    header details:not([open])>.menu-items{display:none}
    header details>.menu-items{position:absolute;right:0;top:100%;z-index:40;min-width:7em;width:max-content;padding:6px;border:1px solid #b6c8ce;border-radius:7px;box-shadow:0 5px 18px #0002}
    header details>.menu-items>button{display:block;width:100%;text-align:left;white-space:nowrap}
    header details{margin:0;padding:0}
    header details>summary{padding:7px;border:1px solid #b6c8ce;border-radius:5px}
    header nav{min-width:0;flex:0 1 auto}
    header .actions,header .header-actions{max-width:100%}
    body>header nav>details[open]{z-index:10}
    header #saveClose[hidden]{display:none}
    @media(max-width:700px){header #authoringTitle{white-space:normal}}
  `;
  document.head.append(style);
  window.refreshAuthoringHeader = () => {
    const locale = language.value === 'en' ? 'en' : 'ja';
    if (window.generalEditor) return;
    title.textContent = title.dataset[locale];
    document.title = title.textContent;
    link.textContent = link.dataset[locale];
  };
  window.refreshAuthoringHeader();
  language.addEventListener('change', () => queueMicrotask(window.refreshAuthoringHeader));
  window.addEventListener('mcq-language-change', window.refreshAuthoringHeader);
  document.addEventListener('click', event => {
    for (const menu of document.querySelectorAll('header details[open]')) {
      if (!menu.contains(event.target) || event.target.closest('button')) menu.open = false;
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') for (const menu of document.querySelectorAll('header details[open]')) menu.open = false;
  });
  const params = new URL(location.href).searchParams;
  const updateLink = base => {
    const url = new URL('authoring.html', base.endsWith('/') ? base : base + '/');
    if (url.protocol !== location.protocol || !['localhost', '127.0.0.1', location.hostname].includes(url.hostname)) return;
    for (const key of ['mcq','tf','parsons','prt','stack']) {
      if (params.has(key)) url.searchParams.set(key,params.get(key));
    }
    const app = document.querySelector('header #newQuestion') ? (document.getElementById('truth') ? 'tf' : 'parsons') : document.getElementById('fileMenus') ? (window.generalEditor ? 'stack' : 'prt') : 'mcq';
    url.searchParams.set(app,location.port || (location.protocol === 'https:' ? '443' : '80'));
    link.href = url.href;
  };
  if (document.getElementById('uiLanguageSelect')) updateLink(location.origin);
  else fetch('/api/health').then(r=>r.json()).then(data=>updateLink(data.authoringBase)).catch(()=>{});
})();
