/* Ajouts à la copie du site de l'AJDE : cartes d'activités cliquables, liens externes dans un nouvel onglet. */
(function () {
  var CARTES = {
    'framer-gkxwfk': 'formation',
    'framer-1emyy18': 'exposition-vente',
    'framer-15voj44': 'sorties-detentes',
    'framer-1c06bnk': 'journee-sportive-bien-etre',
    'framer-1bhbfx2': 'activite-de-visibilite',
    'framer-7kagb3': 'action-caritative'
  };
  var sel = Object.keys(CARTES).map(function (c) { return '.' + c; }).join(',');
  var style = document.createElement('style');
  style.textContent = sel + '{cursor:pointer;transition:transform .2s ease,box-shadow .2s ease}' +
    sel.split(',').map(function (s) { return s + ':hover'; }).join(',') + '{transform:translateY(-4px);box-shadow:0 14px 34px rgba(92,49,21,.12)}';
  style.textContent += '[data-ajde-logo]{background:url(/marque/ajde-logo.png) left center/contain no-repeat!important;width:150px!important;height:48px!important;flex:none!important}' +
    '[data-ajde-logo]>*{visibility:hidden!important}' +
    '[data-ajde-logo="grand"]{width:min(380px,80vw)!important;height:auto!important;aspect-ratio:1200/380;margin:0 auto!important;background-color:#fff!important;background-origin:content-box!important;padding:18px 26px!important;border-radius:24px!important;box-sizing:content-box!important}' +
    'a[data-framer-name="logo"] div:has(>div>img[src*="a5BxPtE4VvokWXb0ELcr8xcOys"]){display:none!important}';
  document.head.appendChild(style);

  function carteDe(el) {
    while (el && el !== document) {
      if (el.classList) for (var c in CARTES) if (el.classList.contains(c)) return CARTES[c];
      el = el.parentNode;
    }
    return null;
  }
  document.addEventListener('click', function (e) {
    var slug = carteDe(e.target);
    if (slug) { e.preventDefault(); window.location.href = '/activites/' + slug + '/'; return; }
    var a = e.target.closest && e.target.closest('a[href]');
    if (a && a.host === location.host && (a.pathname.indexOf('/activites/') === 0 || a.pathname.indexOf('/femcash-express') === 0 || a.pathname.indexOf('/soutenir-ajde') === 0 || a.pathname.indexOf('/presidente') === 0 || a.pathname.indexOf('/devenir-membre') === 0)) { e.preventDefault(); e.stopPropagation(); window.location.href = a.href; return; }
    if (a && a.host && a.host !== location.host && /^https?:/.test(a.protocol)) {
      e.preventDefault(); e.stopPropagation(); window.open(a.href, '_blank', 'noopener');
    }
  }, true);

  function marquer() {
    document.querySelectorAll('[data-framer-component-type="RichTextContainer"]:not([data-ajde-logo])').forEach(function (el) {
      if (el.textContent.trim() !== 'AJDE') return;
      var grand = /Lustria/.test(el.innerHTML) || el.closest('[data-framer-name="head"]');
      el.setAttribute('data-ajde-logo', grand ? 'grand' : 'petit');
      el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'AJDE – Association des Jeunes Dames Entreprenantes');
    });
    document.querySelectorAll(sel).forEach(function (el) {
      if (!el.hasAttribute('role')) { el.setAttribute('role', 'link'); el.setAttribute('tabindex', '0'); }
    });
    if (!document.getElementById('activites')) {
      var t = Array.prototype.find.call(document.querySelectorAll('h1,h2,h3,p'), function (e) { return e.textContent.trim() === 'Explorez nos activités'; });
      if (t) { t.id = 'activites'; t.style.scrollMarginTop = '120px'; if (location.hash === '#activites') t.scrollIntoView(); }
    }
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { var s = carteDe(e.target); if (s) window.location.href = '/activites/' + s + '/'; }
  });

  /* Lien FEMCASH EXPRESS dans le menu du haut (ordinateur et menu mobile), ajouté après l'hydratation de Framer. */
  var pret = false;
  var AJOUTS = [['/femcash-express/', 'FEMCASH EXPRESS'], ['/soutenir-ajde/', 'Soutenir l\u2019AJDE']];
  function menuFemcash() {
    if (!pret) return;
    document.querySelectorAll('nav [data-framer-name="Links"]').forEach(function (liens) {
      if (liens.querySelector('[data-ajde-femcash]')) return;
      var modele = Array.prototype.find.call(liens.children, function (c) {
        var a = c.querySelector('a'); return a && a.textContent.trim() === 'Contact';
      });
      if (!modele) return;
      var apres = modele;
      AJOUTS.forEach(function (l) {
        var copie = modele.cloneNode(true);
        copie.setAttribute('data-ajde-femcash', '');
        var a = copie.querySelector('a');
        a.setAttribute('href', l[0]);
        a.textContent = l[1];
        a.removeAttribute('data-framer-page-link-current');
        if (location.pathname.indexOf(l[0]) === 0) a.setAttribute('aria-current', 'page');
        copie.style.whiteSpace = 'nowrap';
        apres.parentNode.insertBefore(copie, apres.nextSibling);
        apres = copie;
      });
      var nav = liens.closest('nav'); if (nav) nav.setAttribute('data-ajde-menu', '');
    });
  }
  var cssMenu = document.createElement('style');
  cssMenu.textContent = 'nav[data-ajde-menu][data-framer-name="Desktop"]{width:max-content!important;max-width:calc(100vw - 32px)}' +
    '*:has(> nav[data-ajde-menu][data-framer-name="Desktop"]){width:max-content!important;flex:0 0 auto!important;max-width:calc(100vw - 32px)}' +
    'nav[data-ajde-menu][data-framer-name="Desktop"] [data-framer-name="Icon and Label"]{flex:0 0 auto!important;min-width:150px;margin-right:48px}' +
    '@media (max-width:1240px){nav[data-ajde-menu][data-framer-name="Desktop"] [data-framer-name="Links"]{gap:24px!important}nav[data-ajde-menu][data-framer-name="Desktop"] [data-framer-name="Icon and Label"]{margin-right:24px}}' +
    '@media (max-width:980px){nav[data-ajde-menu][data-framer-name="Desktop"] [data-framer-name="Links"]{gap:16px!important}nav[data-ajde-menu][data-framer-name="Desktop"] [data-framer-name="Links"] p{font-size:15px!important}nav[data-ajde-menu][data-framer-name="Desktop"] [data-framer-name="Icon and Label"]{margin-right:14px;min-width:120px}nav[data-ajde-menu] [data-ajde-logo]{width:120px!important;height:40px!important}nav[data-ajde-menu][data-framer-name="Desktop"]{padding-left:14px!important;padding-right:18px!important}}';
  cssMenu.textContent += 'nav[data-ajde-menu][data-framer-name="Mobile-Open"]{padding-bottom:22px!important;height:auto!important}';
  document.head.appendChild(cssMenu);
  function demarrer() { setTimeout(function () { pret = true; menuFemcash(); }, 600); }
  if (document.readyState === 'complete') demarrer(); else window.addEventListener('load', demarrer);

  /* Accueil, téléphone : le carrousel Framer des articles ne réagit pas au doigt. On le remplace par une rangée
     qui défile nativement (glisser horizontalement), avec les mêmes articles. */
  var cssBlog = document.createElement('style');
  cssBlog.textContent = '[data-ajde-blog]>:not(.ajde-blog):not(.ajde-blog-points){display:none!important}[data-ajde-blog]{z-index:1!important}' +
    /* Rangée de photos « Start » : figée sur téléphone, on la rend défilable au doigt. */
    '@media (max-width:809.98px){.framer-44q37y .framer-5dlizc{overflow-x:auto!important;justify-content:flex-start!important;scroll-snap-type:x mandatory;scrollbar-width:none;-webkit-overflow-scrolling:touch;touch-action:pan-x pan-y}' +
    '.framer-44q37y .framer-5dlizc::-webkit-scrollbar{display:none}' +
    '.framer-44q37y .framer-10ik2lr{transform:none!important;display:flex!important;gap:14px;width:max-content!important;padding:0 24px;flex:0 0 auto!important}' +
    '.framer-44q37y .framer-10ik2lr>*{position:relative!important;inset:auto!important;left:auto!important;right:auto!important;top:auto!important;transform:none!important;flex:0 0 78vw!important;width:78vw!important;max-width:320px;height:360px!important;scroll-snap-align:center;border-radius:24px;overflow:hidden}}' +
    '.ajde-blog{position:absolute;inset:0;left:-30px;right:-30px;display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;padding:4px 30px 18px;scroll-padding:0 30px;-webkit-overflow-scrolling:touch;scrollbar-width:none;touch-action:pan-x pan-y}' +
    '.ajde-blog::-webkit-scrollbar{display:none}' +
    '.ajde-blog a{flex:0 0 84%;scroll-snap-align:start;display:flex;flex-direction:column;background:#fff;border-radius:22px;padding:10px;text-decoration:none;box-shadow:0 8px 26px rgba(92,49,21,.10);font-family:"General Sans","Inter",Arial,sans-serif}' +
    '.ajde-blog .im{border-radius:16px;overflow:hidden;flex:0 0 230px}.ajde-blog img{width:100%;height:100%;object-fit:cover;display:block}' +
    '.ajde-blog .cat{margin:18px 8px 10px;padding-left:12px;border-left:3px solid #e5aa32;color:#e5aa32;font-size:16px;font-weight:500}' +
    '.ajde-blog h3{margin:0 8px;color:#5c3115;font-size:19px;line-height:1.3;font-weight:500}' +
    '.ajde-blog .date{margin:auto 8px 8px;padding-top:14px;color:#c9a979;font-size:14px}' +
    '.ajde-blog-points{position:absolute;left:0;right:0;bottom:-22px;display:flex;justify-content:center;gap:8px}' +
    '.ajde-blog-points i{width:8px;height:8px;border-radius:50%;background:#ecd6ad;transition:background .2s,width .2s}.ajde-blog-points i.on{background:#cf9324;width:22px;border-radius:6px}';
  document.head.appendChild(cssBlog);
  function blogMobile() {
    document.querySelectorAll('[data-framer-name="slideshow-mobile"]:not([data-ajde-blog])').forEach(function (bloc) {
      var vus = {}, items = [];
      bloc.querySelectorAll('a[href]').forEach(function (a) {
        var h = a.getAttribute('href'); if (vus[h]) return; vus[h] = 1;
        var t = Array.prototype.map.call(a.querySelectorAll('p,h1,h2,h3,h4'), function (x) { return x.textContent.trim(); });
        var img = a.querySelector('img');
        items.push({ h: a.href, img: img ? img.currentSrc || img.src : '', cat: t[0] || '', titre: t[1] || '', date: t.slice(2).join(' · ') });
      });
      if (items.length < 2) return;
      bloc.setAttribute('data-ajde-blog', '');
      var rang = document.createElement('div'); rang.className = 'ajde-blog';
      items.forEach(function (it) {
        var a = document.createElement('a'); a.href = it.h;
        a.innerHTML = '<div class="im"><img alt="" loading="lazy"></div><p class="cat"></p><h3></h3><p class="date"></p>';
        a.querySelector('img').src = it.img; a.querySelector('img').alt = it.titre;
        a.querySelector('.cat').textContent = it.cat; a.querySelector('h3').textContent = it.titre; a.querySelector('.date').textContent = it.date;
        rang.appendChild(a);
      });
      var points = document.createElement('div'); points.className = 'ajde-blog-points'; points.setAttribute('aria-hidden', 'true');
      items.forEach(function (_, i) { var b = document.createElement('i'); if (!i) b.className = 'on'; points.appendChild(b); });
      rang.addEventListener('scroll', function () {
        var w = rang.firstChild.getBoundingClientRect().width + 14, n = Math.round(rang.scrollLeft / w);
        Array.prototype.forEach.call(points.children, function (b, i) { b.className = i === n ? 'on' : ''; });
      }, { passive: true });
      if (getComputedStyle(bloc).position === 'static') bloc.style.position = 'relative';
      bloc.appendChild(rang); bloc.appendChild(points);
    });
  }

  /* Accueil : bloc de présentation de la présidente, placé après « Qui sommes-nous ». */
  var cssPres = document.createElement('style');
  cssPres.textContent = '.ajde-pres{width:100%;padding:40px 24px 96px;box-sizing:border-box;font-family:"General Sans","Inter",Arial,sans-serif}' +
    '.ajde-pres *{box-sizing:border-box}' +
    '.ajde-pres-in{max-width:1180px;margin:0 auto;display:grid;grid-template-columns:.85fr 1.15fr;gap:56px;align-items:center;background:#fdf7ea;border-radius:48px;padding:48px;position:relative;overflow:hidden}' +
    '.ajde-pres-in:after{content:"";position:absolute;right:-70px;top:-70px;width:220px;height:220px;border-radius:50%;background:rgba(229,170,50,.18)}' +
    '.ajde-pres-ph{position:relative;z-index:1;border-radius:36px;overflow:hidden;aspect-ratio:1/1;box-shadow:0 22px 50px rgba(92,49,21,.16)}' +
    '.ajde-pres-ph img{width:100%;height:100%;object-fit:cover;display:block}' +
    '.ajde-pres-prix{position:absolute;left:16px;right:16px;bottom:16px;background:#fff;border-radius:16px;padding:12px 16px;font-size:14px;font-weight:600;color:#5c3115;display:flex;gap:8px;align-items:center}' +
    '.ajde-pres-prix i{font-style:normal;color:#e5aa32;font-size:18px}' +
    '.ajde-pres .sur{margin:0 0 12px;color:#e5aa32;font-weight:600;font-size:20px}' +
    '.ajde-pres h2{margin:0 0 10px;font-family:"Bespoke Serif",Georgia,serif;font-weight:700;font-size:48px;line-height:1.08;color:#5c3115}' +
    '.ajde-pres .role{margin:0 0 20px;font-weight:600;font-size:16px;line-height:1.5;color:#9b5420}' +
    '.ajde-pres p.txt{margin:0 0 16px;font-size:17px;line-height:1.7;color:#7a4a22}' +
    '.ajde-pres a.btn{display:inline-flex;align-items:center;gap:8px;margin-top:10px;border-radius:999px;padding:15px 26px;font-size:16px;font-weight:500;text-decoration:none;color:#fff;background:linear-gradient(100deg,#5c3115,#9b5420 55%,#b8732e);box-shadow:0 10px 26px rgba(155,84,32,.4);position:relative;z-index:1}' +
    '@media (max-width:900px){.ajde-pres-in{grid-template-columns:1fr;gap:32px;padding:28px;border-radius:32px}.ajde-pres h2{font-size:34px}.ajde-pres .role{font-size:15px}.ajde-pres{padding:24px 16px 72px}}';
  document.head.appendChild(cssPres);
  /* Bloc retiré pour le moment (décembre 2026) : passer AFFICHER_PRESIDENTE à true pour le remettre. */
  var AFFICHER_PRESIDENTE = false;
  function blocPresidente() {
    if (!AFFICHER_PRESIDENTE) return;
    if (location.pathname !== '/' && location.pathname !== '/index.html') return;
    if (document.querySelector('.ajde-pres')) return;
    var apropos = document.querySelector('#main [data-framer-name="About me"]');
    if (!apropos || !apropos.parentNode) return;
    var s = document.createElement('section');
    s.className = 'ajde-pres'; s.setAttribute('aria-label', 'La présidente de l’AJDE');
    s.style.order = getComputedStyle(apropos).order;
    s.innerHTML = '<div class="ajde-pres-in"><div class="ajde-pres-ph"><img src="/framerusercontent.com-mirror/images/woQAKXUTyV5Kfxly37t9HSoS3Qo.jpg?width=1280&height=1207" alt="Bénédicte ARRA, présidente de l’AJDE" loading="lazy"><span class="ajde-pres-prix"><i>★</i> Prix du Leadership Féminin Engagé 2025</span></div>' +
      '<div><p class="sur">Notre présidente</p><h2>Bénédicte ARRA</h2>' +
      '<p class="role">Fondatrice et présidente de l’AJDE · Fondatrice d’AvOne Côte d’Ivoire · Formatrice en intelligence artificielle générative</p>' +
      '<p class="txt">Entrepreneure engagée, elle a fondé l’AJDE avec une conviction forte : les femmes doivent avoir les moyens de prendre leur place dans l’économie, de développer leurs activités et de participer pleinement à la création de richesse.</p>' +
      '<p class="txt">Aujourd’hui, elle place aussi l’intelligence artificielle au cœur de son engagement, pour donner aux femmes entrepreneures, aux jeunes et aux entreprises africaines les compétences qui façonneront demain.</p>' +
      '<a class="btn" href="/presidente/">Découvrir son parcours <span aria-hidden="true">→</span></a></div></div>';
    apropos.parentNode.insertBefore(s, apropos.nextSibling);
  }
  new MutationObserver(function () { marquer(); menuFemcash(); blogMobile(); blocPresidente(); }).observe(document.documentElement, { childList: true, subtree: true });
  marquer(); blogMobile(); blocPresidente();
})();
