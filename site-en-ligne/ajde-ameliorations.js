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

  /* Accueil, « Parce que chaque action compte » : les cartes d’articles défilent sans arrêt de droite à gauche
     (ordinateur et téléphone), à la place des carrousels Framer. Mêmes articles, mêmes liens. */
  /* Nouveaux articles du blog, du plus récent au plus ancien (pages générées par blog-articles.py). */
  var NOUVEAUX = [
    { h: '/blog/diner-des-femmes-d-impact-2026', img: '/blog/diner-des-femmes-d-impact-2026/photos/01.jpg', cat: 'Réseautage', titre: 'Dîner des Femmes d\u2019Impact 2026', date: '20 juin 2026', lecture: '2 min de lecture' },
    { h: '/blog/meet-and-talk-2026', img: '/blog/meet-and-talk-2026/photos/01.jpg', cat: 'Conférence', titre: 'Meet & Talk 2026', date: '25 avr. 2026', lecture: '3 min de lecture' },
    { h: '/blog/women-business-picnic-2025', img: '/blog/women-business-picnic-2025/photos/01.jpg', cat: '\u00c9v\u00e9nement', titre: 'Women Business Picnic 2025', date: '29 nov. 2025', lecture: '4 min de lecture' },
    { h: '/blog/octobre-rose-2025', img: '/blog/octobre-rose-2025/photos/01.jpg', cat: 'Sensibilisation', titre: 'Octobre Rose 2025 : campagne Pink Hope', date: '1 oct. 2025', lecture: '2 min de lecture' },
    { h: '/blog/journee-de-la-solidarite-feminine-2025', img: '/blog/journee-de-la-solidarite-feminine-2025/photos/01.jpg', cat: 'Solidarit\u00e9', titre: 'Journ\u00e9e de la Solidarit\u00e9 F\u00e9minine 2025', date: '31 mai 2025', lecture: '3 min de lecture' },
    { h: '/blog/celebration-de-l-impact-feminin-2025', img: '/blog/celebration-de-l-impact-feminin-2025/photos/01.jpg', cat: 'C\u00e9l\u00e9bration', titre: 'C\u00e9l\u00e9bration de l\u2019Impact F\u00e9minin 2025', date: '15 mars 2025', lecture: '2 min de lecture' },
    { h: '/blog/rencontre-ajde-treichville-2024', img: '/blog/rencontre-ajde-treichville-2024/photos/01.jpg', cat: 'Formation', titre: 'Rencontre AJDE du 16 mars 2024 \u00e0 Treichville', date: '16 mars 2024', lecture: '2 min de lecture' }
  ];
  var cssBlog = document.createElement('style');
  cssBlog.textContent = '[data-ajde-blog]>:not(.ajde-blog-cadre){display:none!important}' +
    /* Accueil sur téléphone : pastilles de la photo « Qui sommes nous » masquées (elles couvraient des visages). */
    '[data-framer-name="rec"].ajde-cit{bottom:auto!important;height:auto!important;width:auto!important;max-width:230px!important;padding:10px 16px!important;border-radius:16px!important;gap:0!important}[data-framer-name="rec"].ajde-cit p{--framer-font-size:14px!important;font-size:14px!important;line-height:20px!important}' +
    '@media (max-width:809.98px){html[data-ajde-accueil] [data-framer-name="50&90"]{background:#fff!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;box-shadow:0 14px 34px rgba(92,49,21,.14)!important}}' +
    '@media (max-width:809.98px){html[data-ajde-accueil] [data-framer-name="right"] [data-framer-name="results"],html[data-ajde-accueil] [data-framer-name="right"] [data-framer-name="holistic"],html[data-ajde-accueil] [data-framer-name="right"] [data-framer-name="10 years"]{display:none!important}}' +
    /* Cartes du blog sur téléphone : pas de grand vide entre le titre et la date. */
    '@media (max-width:809.98px){[data-framer-name="Blog posts"] a[data-framer-name="desktop"],[data-framer-name="Blog posts"] a.ajde-nouv{height:auto!important}[data-framer-name="Blog posts"] [data-framer-name="sub+title"]{height:auto!important;padding-bottom:0!important;margin-bottom:0!important}[data-framer-name="Blog posts"] [data-framer-name="content"]{height:auto!important;gap:14px!important}[data-framer-name="Blog posts"] [class*="-container"]{height:auto!important}}' +
    /* Rangée de photos « Start » : figée sur téléphone, on la rend défilable au doigt. */
    '@media (max-width:809.98px){.framer-44q37y .framer-5dlizc{overflow-x:auto!important;justify-content:flex-start!important;scroll-snap-type:x mandatory;scrollbar-width:none;-webkit-overflow-scrolling:touch;touch-action:pan-x pan-y}' +
    '.framer-44q37y .framer-5dlizc::-webkit-scrollbar{display:none}' +
    '.framer-44q37y .framer-10ik2lr{transform:none!important;display:flex!important;gap:14px;width:max-content!important;padding:0 24px;flex:0 0 auto!important}' +
    '.framer-44q37y .framer-10ik2lr>*{position:relative!important;inset:auto!important;left:auto!important;right:auto!important;top:auto!important;transform:none!important;flex:0 0 78vw!important;width:78vw!important;max-width:320px;height:360px!important;scroll-snap-align:center;border-radius:24px;overflow:hidden}}' +
    '[data-ajde-blog]{display:block!important;height:auto!important;position:relative!important;z-index:1!important;overflow:visible!important}' +
    '.ajde-blog-cadre{width:100vw;margin-left:calc(50% - 50vw);overflow:hidden;padding:10px 0 30px}' +
    '.ajde-blog{display:flex;width:max-content;animation:ajde-defile 60s linear infinite}' +
    '.ajde-blog a{flex:0 0 auto;width:380px;margin:0 10px;display:flex;flex-direction:column;background:#fff;border-radius:22px;padding:9px;text-decoration:none;box-shadow:0 8px 26px rgba(92,49,21,.10);font-family:"General Sans","Inter",Arial,sans-serif}' +
    '.ajde-blog .im{border-radius:16px;overflow:hidden;height:300px}.ajde-blog img{width:100%;height:100%;object-fit:cover;display:block}' +
    '.ajde-blog .cat{margin:26px 10px 14px;padding-left:12px;border-left:3px solid #e5aa32;color:#e5aa32;font-size:18px;font-weight:500}' +
    '.ajde-blog h3{margin:0 10px;color:#5c3115;font-size:20px;line-height:1.3;font-weight:500;min-height:52px}' +
    '.ajde-blog .date{margin:auto 10px 14px;padding-top:22px;color:#c9a979;font-size:15px}' +
    '@media (max-width:809.98px){.ajde-blog{animation-duration:40s}.ajde-blog a{width:280px;margin:0 7px}.ajde-blog .im{height:220px}.ajde-blog .cat{margin:18px 8px 10px;font-size:16px}.ajde-blog h3{font-size:18px;margin:0 8px}.ajde-blog .date{margin:auto 8px 8px;padding-top:14px;font-size:14px}}';
  document.head.appendChild(cssBlog);
  function blocsArticles() {
    var blocs = [];
    document.querySelectorAll('[data-framer-name="latest"] ul').forEach(function (ul) {
      if (ul.querySelectorAll('a[href*="blog/"]').length < 3) return;
      var sec = ul.closest('section'); var bloc = sec && sec.parentElement && sec.parentElement.closest('[class*="-container"]');
      if (bloc && blocs.indexOf(bloc) < 0) blocs.push(bloc);
    });
    document.querySelectorAll('[data-framer-name="slideshow-mobile"]').forEach(function (b) { if (blocs.indexOf(b) < 0) blocs.push(b); });
    return blocs;
  }
  function blogMobile() {
    blocsArticles().forEach(function (bloc) {
      if (bloc.hasAttribute('data-ajde-blog') || bloc.closest('[data-ajde-blog]')) return;
      var vus = {}, items = [];
      NOUVEAUX.forEach(function (n) { vus[n.h] = 1; items.push({ h: n.h, img: n.img, cat: n.cat, titre: n.titre, date: n.date + ' · ' + n.lecture }); });
      bloc.querySelectorAll('a[href]').forEach(function (a) {
        var h = a.getAttribute('href'); if (vus[h]) return; vus[h] = 1;
        if (ARTICLES_MODELE.some(function (s) { return h.indexOf('blog/' + s) >= 0; })) return;
        var t = Array.prototype.map.call(a.querySelectorAll('p,h1,h2,h3,h4'), function (x) { return x.textContent.trim(); }).filter(Boolean);
        var img = a.querySelector('img');
        items.push({ h: a.href, img: img ? img.currentSrc || img.src : '', cat: t[0] || '', titre: t[1] || '', date: t.slice(2).join(' · ') });
      });
      if (items.length < 2) return;
      bloc.setAttribute('data-ajde-blog', '');
      var cadre = document.createElement('div'); cadre.className = 'ajde-blog-cadre';
      var rang = document.createElement('div'); rang.className = 'ajde-blog';
      /* deux tours de cartes (×2 pour une boucle sans saut) ; les copies sont masquées aux lecteurs d’écran */
      for (var k = 0; k < 4; k++) items.forEach(function (it) {
        var a = document.createElement('a'); a.href = it.h;
        a.innerHTML = '<div class="im"><img alt="" loading="lazy"></div><p class="cat"></p><h3></h3><p class="date"></p>';
        a.querySelector('img').src = it.img; a.querySelector('img').alt = it.titre;
        a.querySelector('.cat').textContent = it.cat; a.querySelector('h3').textContent = it.titre; a.querySelector('.date').textContent = it.date;
        if (k) { a.setAttribute('aria-hidden', 'true'); a.tabIndex = -1; }
        rang.appendChild(a);
      });
      cadre.appendChild(rang); bloc.appendChild(cadre);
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
  function blocPresidente() {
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
  /* ===== Refonte « Devenir membre » (accueil) =====
     - photo du haut : photo de groupe devant la bannière AJDE ;
     - photo de « Qui sommes nous » : remplacée dès que PHOTO_QUI est renseignée ;
     - bouton du haut « Devenir membre » et liens d’adhésion vers /devenir-membre/ (le prix n’apparaît que sur cette page) ;
     - photos qui défilent sans arrêt de droite à gauche ;
     - FAQ et liste de diffusion en bas de l’accueil. */
  var PHOTO_HAUT = '/activites/img/groupe-ajde.jpg';
  var PHOTO_QUI = '/marque/photo-qui-sommes-nous.jpg';
  /* Liste de diffusion : le bouton ouvre le Google Form dans un nouvel onglet (le formulaire demande une connexion Google). */
  var FORM_LISTE = 'https://forms.gle/tuMk2hW3g63XzXJYA';
  /* Envoi direct des inscriptions au Google Form (…/formResponse) et identifiants des champs (entry.XXXX).
     Tant que action est vide, le bloc affiche seulement un bouton vers le formulaire. */
  var ENVOI_LISTE = { action: 'https://docs.google.com/forms/d/e/1FAIpQLScWdzsNvTY7Jx8Tf_dtHdVMEtrroeFQFeg2VPEfwgS8XNgkgQ/formResponse', nom: 'entry.833750924', entreprise: 'entry.175045778', email: 'entry.1802425378', accord: '', accordValeur: '' };
  var FORM_ADHESION = 'forms.gle/kf5gBJeaJQotkPE29';
  var TEXTES = [
    ['Rejoignez notre Association', 'Devenir membre'],
    ['Payez votre droit d\u2019adhésion', 'Réglez votre cotisation'],
    ['Le droit d\u2019adhésion est de 5 000 FCFA, à payer une seule fois.', 'Le montant de la cotisation annuelle est indiqué sur la page « Devenir membre ».']
  ];
  var FAQ = [
    ['Qui peut rejoindre l\u2019AJDE ?', 'L\u2019AJDE accueille les femmes entrepreneures et e-commerçantes qui veulent structurer, financer et développer leur activité, et s\u2019entourer de femmes ambitieuses et solidaires.'],
    ['Comment devenir membre ?', 'Rendez-vous sur la page <a href="/devenir-membre/">Devenir membre</a> : remplissez le formulaire d\u2019adhésion en ligne, réglez votre cotisation, puis rejoignez le groupe WhatsApp de l\u2019AJDE.'],
    ['Combien coûte l\u2019adhésion ?', 'L\u2019adhésion se fait par une cotisation annuelle. Son montant et ce qu\u2019elle comprend sont détaillés sur la page <a href="/devenir-membre/">Devenir membre</a>.'],
    ['Qu\u2019est-ce que l\u2019adhésion m\u2019apporte ?', 'Un réseau solide et inspirant, un espace d\u2019expression et de leadership, un soutien continu dans votre parcours, une visibilité accrue et une ouverture vers de nouvelles opportunités.'],
    ['Quelles activités organisez-vous ?', 'Des formations, des expositions-ventes, des sorties détentes, des journées sportives et bien-être, des activités de visibilité pour les membres et des actions caritatives.'],
    ['Où se trouve l\u2019AJDE et comment vous contacter ?', 'L\u2019AJDE est basée à Bingerville, chefferie Adjin (Côte d\u2019Ivoire). Écrivez-nous à <a href="mailto:ajdeleadership@gmail.com">ajdeleadership@gmail.com</a> ou sur <a href="https://wa.me/2250759333307">WhatsApp au +225 07 59 33 33 07</a>.']
  ];
  function accueil() { return location.pathname === '/' || location.pathname === '/index.html'; }

  var cssRefonte = document.createElement('style');
  cssRefonte.textContent =
    /* Photos qui défilent : mêmes tuiles que la rangée d’origine (300 × 348, décalées), sur toute la largeur de l’écran */
    '[data-ajde-defile]>:not(.ajde-defile-cadre){display:none!important}' +
    '[data-ajde-defile]{overflow:visible!important;display:block!important;height:auto!important}' +
    '.ajde-defile-cadre{width:100vw;margin-left:calc(50% - 50vw);overflow:hidden;padding:20px 0 60px}' +
    '.ajde-defile{display:flex;width:max-content;align-items:flex-start;animation:ajde-defile 45s linear infinite}' +
    '.ajde-defile figure{margin:0 8px;flex:0 0 auto;width:300px;height:348px;border-radius:12px;overflow:hidden}' +
    '.ajde-defile figure:nth-child(odd){transform:translateY(40px)}' +
    '.ajde-defile img{width:100%;height:100%;object-fit:cover;display:block}' +
    '@keyframes ajde-defile{from{transform:translateX(0)}to{transform:translateX(-50%)}}' +
    '@media (max-width:809.98px){.ajde-defile{animation-duration:30s}.ajde-defile figure{width:210px;height:244px;margin:0 6px}.ajde-defile figure:nth-child(odd){transform:translateY(28px)}}' +
    /* Photo du haut */
    'img[data-ajde-photo]{object-fit:cover!important;object-position:center!important}' +
    '[data-framer-name="About me"] img[data-ajde-photo]{object-position:50% 70%!important}' +
    /* FAQ et liste de diffusion */
    '.ajde-bas{font-family:"General Sans","Inter",Arial,sans-serif;padding:24px 24px 96px;position:relative;z-index:2}' +
    '.ajde-bas *{box-sizing:border-box}' +
    '.ajde-faq{max-width:900px;margin:0 auto}' +
    '.ajde-bas .sur{margin:0 0 12px;color:#e5aa32;font-weight:600;font-size:20px;text-align:center}' +
    '.ajde-bas h2{margin:0 0 36px;font-family:"Bespoke Serif",Georgia,serif;font-weight:700;font-size:44px;line-height:1.12;color:#5c3115;text-align:center}' +
    '.ajde-faq details{background:#fff;border-radius:22px;margin:0 0 14px;box-shadow:0 8px 26px rgba(92,49,21,.07);border:1px solid #f6ead2}' +
    '.ajde-faq summary{list-style:none;cursor:pointer;padding:22px 64px 22px 26px;font-size:18px;font-weight:600;color:#5c3115;position:relative}' +
    '.ajde-faq summary::-webkit-details-marker{display:none}' +
    '.ajde-faq summary:after{content:"+";position:absolute;right:20px;top:50%;transform:translateY(-50%);width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg,#f9da43,#e5aa32);color:#5c3115;display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:500;transition:transform .2s}' +
    '.ajde-faq details[open] summary:after{content:"\u2212"}' +
    '.ajde-faq details p{margin:0;padding:0 26px 22px;font-size:16px;line-height:1.7;color:#9b5420}' +
    '.ajde-faq details a{color:#5c3115;text-decoration:underline}' +
    '.ajde-liste{max-width:1180px;margin:72px auto 0;display:grid;grid-template-columns:1fr 1.1fr;gap:32px;align-items:center;background:#fdf7ea;border-radius:40px;padding:44px 48px}' +
    '.ajde-liste h2{text-align:left;font-size:34px;margin:0 0 10px}.ajde-liste .sur{text-align:left;font-size:17px;margin:0 0 8px}' +
    '.ajde-liste p.txt{margin:0;font-size:16px;line-height:1.6;color:#9b5420}' +
    '.ajde-liste form{display:grid;grid-template-columns:1fr 1fr;gap:12px 14px}.ajde-liste form>.large,.ajde-liste form>label.ok,.ajde-liste form>button{grid-column:1/-1}.ajde-liste form>button{justify-self:start}' +
    '@media(max-width:640px){.ajde-liste form{grid-template-columns:1fr}}' +
    '.ajde-liste label.ch{display:grid;gap:6px;font-size:14px;font-weight:600;color:#5c3115}' +
    '.ajde-liste label.ch i{font-style:normal;color:#cf9324}' +
    '.ajde-liste input[type=text],.ajde-liste input[type=email]{width:100%;border:1.5px solid #ecd6ad;background:#fff;border-radius:14px;padding:14px 18px;font:inherit;font-size:16px;font-weight:400;color:#5c3115;outline:none}' +
    '.ajde-liste input[type=text]:focus,.ajde-liste input[type=email]:focus{border-color:#e5aa32;box-shadow:0 0 0 3px rgba(229,170,50,.2)}' +
    '.ajde-liste label.ok{display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.5;color:#7a4a22;cursor:pointer;margin:4px 0}' +
    '.ajde-liste label.ok input{flex:0 0 20px;width:20px;height:20px;margin:1px 0 0;accent-color:#9b5420}' +
    '.ajde-liste button{justify-self:start;display:inline-flex;align-items:center;gap:10px;border:0;cursor:pointer;border-radius:999px;padding:15px 28px;font:inherit;white-space:nowrap;font-size:16px;font-weight:600;color:#fff;background:linear-gradient(100deg,#5c3115,#9b5420 55%,#b8732e);box-shadow:0 10px 26px rgba(155,84,32,.35);transition:transform .2s}' +
    '.ajde-liste button:hover{transform:translateY(-2px)}.ajde-liste button:disabled{opacity:.6;cursor:wait}' +
    '.ajde-liste button svg,.ajde-liste a.btn svg{width:18px;height:18px;flex:none}.ajde-liste a.btn{white-space:nowrap}' +
    '.ajde-liste .merci{margin:0;padding:18px 20px;border-radius:16px;background:#fff;font-weight:600;color:#5c3115}' +
        '.ajde-liste a.btn{justify-self:end;display:inline-flex;align-items:center;gap:8px;text-decoration:none;border-radius:999px;padding:15px 26px;font-size:16px;font-weight:500;color:#fff;background:linear-gradient(100deg,#5c3115,#9b5420 55%,#b8732e);box-shadow:0 10px 26px rgba(155,84,32,.35)}' +
    '@media (max-width:900px){.ajde-liste a.btn{justify-self:start}.ajde-bas h2{font-size:32px}.ajde-liste{grid-template-columns:1fr;padding:32px 24px;border-radius:32px}.ajde-faq summary{font-size:16px;padding:18px 58px 18px 20px}.ajde-faq details p{padding:0 20px 18px}}';
  document.head.appendChild(cssRefonte);

  function remplacerPhoto(img, src) {
    if (!img || img.getAttribute('data-ajde-photo') === src) return;
    img.removeAttribute('srcset'); img.removeAttribute('sizes');
    img.src = src; img.setAttribute('data-ajde-photo', src);
  }
  function photos() {
    document.querySelectorAll('[data-framer-name="hero-section"] img[src*="woQAKXUTyV5Kfxly37t9HSoS3Qo"], [data-framer-name="hero-section"] img[data-ajde-photo]').forEach(function (img) {
      img.alt = 'Les membres de l\u2019AJDE réunies devant la bannière de l\u2019association';
      remplacerPhoto(img, PHOTO_HAUT);
    });
    if (PHOTO_QUI) document.querySelectorAll('[data-framer-name="About me"] img[src*="A7BLYue8bCpOKwxIAsdrXyRtUk"], [data-framer-name="About me"] img[data-ajde-photo]').forEach(function (img) {
      img.alt = 'Les membres de l\u2019AJDE';
      remplacerPhoto(img, PHOTO_QUI);
    });
  }
  function liensAdhesion() {
    document.querySelectorAll('a[href*="' + FORM_ADHESION + '"]').forEach(function (a) {
      a.setAttribute('href', '/devenir-membre/'); a.removeAttribute('target'); a.removeAttribute('rel');
    });
  }
  function textes() {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n, liste = [];
    while ((n = w.nextNode())) liste.push(n);
    liste.forEach(function (n) {
      var v = n.nodeValue.trim(); if (!v) return;
      TEXTES.forEach(function (t) { if (v === t[0]) n.nodeValue = n.nodeValue.replace(t[0], t[1]); });
      if (v.indexOf('24 mars 2023') >= 0) n.nodeValue = n.nodeValue.replace('24 mars 2023', '15 mars 2023');
    });
  }
  /* Ancienne rangée « Start » en défilement automatique : retirée à sa demande (fonction gardée, plus appelée). */
  function defile() {
    document.querySelectorAll('.framer-44q37y .framer-5dlizc:not([data-ajde-defile])').forEach(function (zone) {
      var vus = {}, srcs = [];
      zone.querySelectorAll('img').forEach(function (img) { var s = img.getAttribute('src'); if (s && !vus[s]) { vus[s] = 1; srcs.push(s); } });
      if (srcs.length < 2) return;
      zone.setAttribute('data-ajde-defile', '');
      var cadre = document.createElement('div'); cadre.className = 'ajde-defile-cadre';
      var piste = document.createElement('div'); piste.className = 'ajde-defile'; piste.setAttribute('aria-hidden', 'true');
      var html = srcs.map(function (s) { return '<figure><img src="' + s + '" alt="" loading="lazy"></figure>'; }).join('');
      /* plusieurs copies pour remplir les grands écrans ; l’animation parcourt la moitié de la piste */
      piste.innerHTML = html + html + html + html;
      cadre.appendChild(piste); zone.appendChild(cadre);
    });
  }
  function blocBas() {
    if (!accueil() || document.querySelector('.ajde-bas')) return;
    var pied = document.querySelector('.ap'); if (!pied || !pied.parentNode) return;
    var s = document.createElement('section'); s.className = 'ajde-bas'; s.setAttribute('aria-label', 'Questions fréquentes et liste de diffusion');
    var h = '<div class="ajde-faq"><p class="sur">FAQ</p><h2>Questions fréquentes</h2>' +
      FAQ.map(function (q) { return '<details><summary>' + q[0] + '</summary><p>' + q[1] + '</p></details>'; }).join('') + '</div>';
    var envoi = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>';
    h += '<div class="ajde-liste"><div><p class="sur">Newsletter</p><h2>Rejoignez notre liste de diffusion</h2><p class="txt">Recevez nos actualités, nos prochaines activités et les opportunités pour les femmes entrepreneures.</p></div>' +
      (ENVOI_LISTE.action
        ? '<form novalidate><label class="ch"><span>Nom <i>*</i></span><input type="text" name="nom" autocomplete="name" required></label>' +
          '<label class="ch"><span>Entreprise <i>*</i></span><input type="text" name="entreprise" autocomplete="organization" required></label>' +
          '<label class="ch large"><span>E-mail <i>*</i></span><input type="email" name="email" autocomplete="email" required></label>' +
          '<label class="ok"><input type="checkbox" name="accord" required><span>J\u2019accepte de recevoir les communications de l\u2019AJDE et que mes données soient utilisées à cette fin.</span></label>' +
          '<button type="submit">Je m\u2019inscris ' + envoi + '</button></form>'
        : '<a class="btn" href="' + FORM_LISTE + '" target="_blank" rel="noopener">Je m\u2019inscris ' + envoi + '</a>') + '</div>';
    s.innerHTML = h;
    pied.parentNode.insertBefore(s, pied);
    var f = s.querySelector('.ajde-liste form');
    if (f) f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!f.reportValidity()) return;
      var d = new FormData();
      d.append(ENVOI_LISTE.nom, f.nom.value.trim());
      if (ENVOI_LISTE.entreprise) d.append(ENVOI_LISTE.entreprise, f.entreprise.value.trim());
      d.append(ENVOI_LISTE.email, f.email.value.trim());
      if (ENVOI_LISTE.accord) d.append(ENVOI_LISTE.accord, ENVOI_LISTE.accordValeur);
      f.querySelector('button').disabled = true;
      fetch(ENVOI_LISTE.action, { method: 'POST', mode: 'no-cors', body: d }).then(function () {
        f.outerHTML = '<p class="merci">Merci ! Votre inscription à la liste de diffusion de l\u2019AJDE est bien enregistrée.</p>';
      }, function () {
        f.querySelector('button').disabled = false;
        alert('L\u2019inscription n\u2019a pas pu être envoyée. Vérifiez votre connexion et réessayez.');
      });
    });
  }
  /* Étape « Choisissez votre type d’adhésion » (membre premium / membre active) retirée : une seule adhésion annuelle. */
  function etapeType() {
    document.querySelectorAll('[data-framer-name="puzzle"]:not([data-ajde-retire])').forEach(function (el) {
      if (/membre premium|Choisissez votre type d\u2019adhésion/.test(el.textContent)) { el.setAttribute('data-ajde-retire', ''); el.style.setProperty('display', 'none', 'important'); }
    });
  }
  /* ===== Accueil : « Explorez nos avantages » et « Découvrez-nous / FEMME BOOST+ » retirés ; flèche ↗ sur « Devenir membre ». ===== */
  var cssOrdre = document.createElement('style');
  cssOrdre.textContent =
    'html[data-ajde-accueil] #main [data-framer-name="Explore offers"],html[data-ajde-accueil] #main [data-framer-name="Explore me"],html[data-ajde-accueil] #main [data-framer-name="Procédure simple"]{display:none!important}' +
    '.ajde-fleche{display:inline-flex;margin-left:8px;vertical-align:-3px}.ajde-fleche svg{width:18px;height:18px}' +
    '';
  document.head.appendChild(cssOrdre);
  function echapper(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function flecheHero() {
    document.querySelectorAll('[data-framer-name="hero-section"] a[href="/devenir-membre/"]').forEach(function (a) {
      if (a.querySelector('.ajde-fleche')) return;
      var cible = Array.prototype.find.call(a.querySelectorAll('p,span,div'), function (e) { return e.children.length === 0 && /Devenir membre/.test(e.textContent); });
      if (!cible) return;
      var f = document.createElement('span'); f.className = 'ajde-fleche'; f.setAttribute('aria-hidden', 'true');
      f.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>';
      cible.appendChild(f);
    });
  }
  /* Nos partenaires : logos qui défilent sans arrêt, juste avant « Rejoignez nous / Devenez membre ». */
  var PARTENAIRES = [['Elles Unies International', 'elles-unies'], ['Valoris Conseil', 'valoris'], ['Fondation EBF', 'fondation-ebf'], ['EeCIV', 'eeciv'],
    ['Nativa', 'nativa'], ['La Ruche Health', 'la-ruche-health'], ['Adec', 'adec'], ['Agence MI', 'mi'], ['SMARTFIN', 'smartfin'], ['ONG MC', 'ong-mc'],
    ['Association Agir contre l\u2019endométriose', 'agir-contre-endometriose'], ['AdoreLife', 'adorelife'], ['Objectif', 'objectif'], ['Fondation SunRise', 'sunrise'],
    ['Jfée Précieuse', 'jfee-precieuse'], ['Fondation Magdala', 'magdala']];
  var cssPart = document.createElement('style');
  cssPart.textContent = '.ajde-part{width:100%;box-sizing:border-box;padding:88px 0 72px;font-family:"General Sans","Inter",Arial,sans-serif;position:relative;z-index:1}' +
    '.ajde-part .sur{margin:0 0 12px;color:#e5aa32;font-weight:600;font-size:20px;text-align:center}' +
    '.ajde-part h2{margin:0 auto 14px;padding:0 24px;font-family:"Bespoke Serif",Georgia,serif;font-weight:700;font-size:48px;line-height:1.1;color:#5c3115;text-align:center}' +
    '.ajde-part .chapo{margin:0 auto 44px;padding:0 24px;max-width:640px;font-size:17px;line-height:1.7;color:#9b5420;text-align:center}' +
    '.ajde-part .cadre{overflow:hidden;padding:10px 0 20px}' +
    '.ajde-part .piste{display:flex;width:max-content;animation:ajde-defile 50s linear infinite}' +
    '.ajde-part figure{margin:0 9px;flex:0 0 auto;width:190px;height:110px;background:#fff;border-radius:22px;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;box-shadow:0 6px 22px rgba(92,49,21,.08);border:1px solid #f6ead2}' +
    '.ajde-part img{max-width:100%;max-height:70px;object-fit:contain;display:block}' +
    '@media (max-width:809.98px){.ajde-part{padding:64px 0 48px}.ajde-part h2{font-size:34px}.ajde-part .chapo{font-size:16px;margin-bottom:30px}.ajde-part .piste{animation-duration:35s}.ajde-part figure{width:150px;height:90px;margin:0 7px;border-radius:18px}.ajde-part img{max-height:56px}}';
  document.head.appendChild(cssPart);
  function partenaires() {
    if (document.querySelector('.ajde-part')) return;
    var rej = document.querySelector('#main [data-framer-name="improvement"]');
    if (!rej || !rej.parentNode) return;
    var s = document.createElement('section'); s.className = 'ajde-part'; s.setAttribute('aria-label', 'Nos partenaires');
    s.style.order = getComputedStyle(rej).order;
    var logos = PARTENAIRES.map(function (x) { return '<figure title="' + x[0] + '"><img src="/activites/img/logo-' + x[1] + '.png" alt="' + x[0] + '" loading="lazy"></figure>'; }).join('');
    var copie = logos.replace(/alt="[^"]*"/g, 'alt=""');
    s.innerHTML = '<p class="sur">Nos partenaires</p><h2>Ils nous font confiance</h2>' +
      '<p class="chapo">Merci à toutes les structures qui ont cru en nous et ont accompagné nos actions.</p>' +
      '<div class="cadre"><div class="piste">' + logos + '<span style="display:contents" aria-hidden="true">' + copie + '</span></div></div>';
    rej.parentNode.insertBefore(s, rej);
  }

  /* ===== Accueil : « Notre mission » et « Notre histoire », après « Qui sommes nous » (textes des présentations AJDE). ===== */
  var VALEURS = [
    ['Solidarité', 'La force du collectif et l\u2019entraide entre membres.', '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'],
    ['Excellence', 'La qualité dans tout ce que nous entreprenons.', '<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>'],
    ['Innovation', 'La créativité et les nouvelles approches entrepreneuriales.', '<path d="M9 18h6"/><path d="M10 22h4"/><path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"/>']
  ];
  var ANNEES = [
    ['2023', 'Naissance de l\u2019AJDE', 'Face aux difficultés d\u2019accès aux financements, aux réseaux et aux connaissances, l\u2019AJDE voit le jour. Dès septembre, la première sortie officielle rassemble les membres, suivie d\u2019une journée sportive en octobre et d\u2019une action caritative dans un orphelinat en décembre.'],
    ['2024', 'Former et rassembler', 'L\u2019AJDE renforce son pôle formation et organise, le 21 septembre 2024, une session en ligne animée par des experts sur le thème « Entrepreneuriat et vie de famille », pour aider ses membres à concilier vie professionnelle et familiale.'],
    ['2025', 'Célébrer et monter en compétences', 'Le 15 mars 2025, la Célébration de l\u2019Impact Féminin réunit des femmes entreprenantes autour d\u2019un moment fort et inspirant. Le 26 juillet, la Masterclass en gestion financière, à Bingerville, transmet les bases du budget, de l\u2019épargne et de l\u2019investissement.'],
    ['2026', 'Se renforcer et rayonner', 'L\u2019AJDE lance le programme Femme Boost + et se renforce encore. Le 25 avril 2026, le Meet & Talk réunit les femmes entreprenantes autour d\u2019échanges inspirants, puis le 20 juin 2026, le Dîner des Femmes d\u2019Impact célèbre leur parcours et leur réussite.']
  ];
  var PHOTOS_HISTOIRE = ['sortie-officielle-1', 'caritative-1', 'impact-feminin-1', 'formation-masterclass-1'];
  var cssMH = document.createElement('style');
  cssMH.textContent = '.ajde-mh{width:100%;box-sizing:border-box;padding:24px 24px 72px;font-family:"General Sans","Inter",Arial,sans-serif;position:relative;z-index:1}' +
    '.ajde-mh .sur{margin:0 0 12px;color:#e5aa32;font-weight:600;font-size:20px;text-align:center}' +
    '.ajde-mh h2{margin:0 auto 18px;font-family:"Bespoke Serif",Georgia,serif;font-weight:700;font-size:48px;line-height:1.1;color:#5c3115;text-align:center}' +
    '.ajde-mission .grille{max-width:1180px;margin:0 auto;display:grid;grid-template-columns:1.15fr 1fr;gap:64px;align-items:center}' +
    '.ajde-mission .sur{text-align:left;letter-spacing:.12em;text-transform:uppercase;font-size:15px}' +
    '.ajde-mission h2{text-align:left;font-size:56px;line-height:1.08;margin:0 0 28px}.ajde-mission h2 em{font-style:normal;color:#cf9324}' +
    '.ajde-mission .txt{margin:0 0 18px;font-size:17px;line-height:1.75;color:#7a4a22}' +
    '.ajde-mission .phrase{margin:30px 0 26px;font-family:"Bespoke Serif",Georgia,serif;font-weight:700;font-size:28px;line-height:1.3;color:#cf9324}' +
    '.ajde-mission .pastilles{display:flex;flex-wrap:wrap;gap:12px}' +
    '.ajde-mission .pastilles span{display:inline-flex;align-items:center;gap:8px;padding:11px 20px;border-radius:999px;border:1.5px solid #ecd6ad;background:#fdf7ea;font-weight:600;font-size:15px;color:#5c3115}' +
    '.ajde-mission .pastilles svg{width:18px;height:18px;color:#cf9324}' +
    '.ajde-mission figure{margin:0;position:relative;border-radius:32px;overflow:hidden;aspect-ratio:4/5;box-shadow:0 18px 44px rgba(92,49,21,.22)}' +
    '.ajde-mission figure img{width:100%;height:100%;object-fit:cover;object-position:50% 50%;display:block}' +
    '.ajde-mission figure:after{content:"";position:absolute;inset:45% 0 0;background:linear-gradient(transparent,rgba(60,30,10,.78))}' +
    '.ajde-mission figcaption{position:absolute;left:26px;bottom:24px;z-index:1;color:#fff}.ajde-mission figcaption b{display:block;font-family:"Bespoke Serif",Georgia,serif;font-size:46px;line-height:1;color:#f3c56a}.ajde-mission figcaption span{font-size:15px;font-weight:600}' +
    '.ajde-mission figure a{position:absolute;right:22px;bottom:22px;z-index:1;width:54px;height:54px;border-radius:50%;background:#e5aa32;color:#5c3115;display:flex;align-items:center;justify-content:center;transition:transform .2s}.ajde-mission figure a:hover{transform:scale(1.08)}.ajde-mission figure a svg{width:22px;height:22px}' +
    '.ajde-histoire .grille{max-width:1180px;margin:0 auto;display:grid;grid-template-columns:1fr 1.15fr;gap:64px;align-items:start}' +
    '.ajde-histoire .gauche .sur,.ajde-histoire .gauche h2{text-align:left}.ajde-histoire .gauche h2{font-size:50px;margin:0 0 32px}' +
    '.ajde-histoire .photos{display:grid;grid-template-columns:1fr 1fr;gap:14px}' +
    '.ajde-histoire .photos img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:20px;display:block;box-shadow:0 6px 22px rgba(92,49,21,.12)}' +
    '.ajde-histoire ol{list-style:none;margin:0;padding:0}' +
    '.ajde-histoire li{display:grid;grid-template-columns:110px 1fr;gap:28px;padding:30px 0;border-bottom:1px solid #ecd6ad}' +
    '.ajde-histoire li:first-child{padding-top:4px}.ajde-histoire li:last-child{border-bottom:0}' +
    '.ajde-histoire .quand{font-family:"Bespoke Serif",Georgia,serif;font-weight:700;font-size:30px;color:#cf9324;line-height:1.1}' +
    '.ajde-histoire h3{margin:0 0 10px;font-family:"Bespoke Serif",Georgia,serif;font-size:24px;color:#5c3115}' +
    '.ajde-histoire li p{margin:0;font-size:16px;line-height:1.7;color:#9b5420}' +
    '@media (max-width:809.98px){.ajde-mh{padding:16px 20px 56px}.ajde-mh h2{font-size:34px}.ajde-mission .grille{grid-template-columns:1fr;gap:32px}.ajde-mission h2{font-size:36px;margin-bottom:20px}.ajde-mission .txt{font-size:16px}.ajde-mission .phrase{font-size:23px;margin:22px 0 20px}.ajde-mission figure{border-radius:24px}.ajde-mission figcaption b{font-size:38px}' +
    '.ajde-histoire .grille{grid-template-columns:1fr;gap:28px}.ajde-histoire .gauche h2{font-size:34px;margin-bottom:22px}.ajde-histoire .photos{gap:10px}.ajde-histoire .photos img{border-radius:16px}.ajde-histoire li{grid-template-columns:1fr;gap:6px;padding:24px 0}.ajde-histoire .quand{font-size:26px}}';
  document.head.appendChild(cssMH);
  function missionHistoire() {
    if (document.querySelector('.ajde-mission')) return;
    var qui = document.querySelector('#main [data-framer-name="About me"]');
    if (!qui || !qui.parentNode) return;
    var ordre = getComputedStyle(qui).order;
    var m = document.createElement('section'); m.className = 'ajde-mh ajde-mission'; m.setAttribute('aria-label', 'Notre mission'); m.style.order = ordre;
    m.innerHTML = '<div class="grille"><div><p class="sur">Notre mission</p>' +
      '<h2>Accompagner chaque femme entrepreneure vers une <em>réussite durable.</em></h2>' +
      '<p class="txt">Beaucoup de femmes entrepreneures et e-commerçantes manquent de formations adaptées, d\u2019accès au financement, de clientèle et de structure. L\u2019AJDE leur offre un écosystème complet de soutien, de formation et d\u2019opportunités, car lorsque les femmes réussissent en affaires, c\u2019est toute la communauté qui en bénéficie.</p>' +
      '<p class="txt">L\u2019AJDE est un espace où chaque femme entrepreneure trouve le soutien, les ressources et les compétences dont elle a besoin pour faire prospérer son activité.</p>' +
      '<p class="phrase">« Je suis une Jeune Dame Entreprenante, et toi ? »</p>' +
      '<div class="pastilles">' + VALEURS.map(function (v) { return '<span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + v[2] + '</svg>' + v[0] + '</span>'; }).join('') + '</div></div>' +
      '<figure><img src="/activites/img/impact-feminin-6.jpg" alt="Les membres de l\u2019AJDE à la Célébration de l\u2019Impact Féminin" loading="lazy">' +
      '<figcaption><b>100+</b><span>femmes formées · Côte d\u2019Ivoire</span></figcaption>' +
      '<a href="/devenir-membre/" aria-label="Devenir membre"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg></a></figure></div>';
    var h = document.createElement('section'); h.className = 'ajde-mh ajde-histoire'; h.setAttribute('aria-label', 'Notre histoire'); h.style.order = ordre;
    h.innerHTML = '<div class="grille"><div class="gauche"><p class="sur">Notre histoire</p><h2>D\u2019une idée à une communauté de femmes qui avancent ensemble.</h2>' +
      '<div class="photos">' + PHOTOS_HISTOIRE.map(function (f) { return '<img src="/activites/img/' + f + '.jpg" alt="" loading="lazy">'; }).join('') + '</div></div>' +
      '<ol>' + ANNEES.map(function (d) { return '<li><span class="quand">' + d[0] + '</span><div><h3>' + d[1] + '</h3><p>' + d[2] + '</p></div></li>'; }).join('') + '</ol></div>';
    qui.parentNode.insertBefore(h, qui.nextSibling);
    qui.parentNode.insertBefore(m, h);
  }

  /* ===== Accueil : galerie « En images » (mosaïque) à la place de l'ancienne rangée de photos du bas (Framer « Start »). ===== */
  var GALERIE = ['/framerusercontent.com-mirror/images/PjQC7THIQXTPecfob7dGQpOaak.jpg'].concat(['impact-feminin-4', 'formation-certificats', 'sortie-officielle-2', 'impact-feminin-5', 'sport-1', 'impact-feminin-2', 'caritative-2', 'sortie-officielle-3'].map(function (f) { return '/activites/img/' + f + '.jpg'; }));
  var cssGal = document.createElement('style');
  cssGal.textContent = 'html[data-ajde-accueil] #main [data-framer-name="Start"]{display:none!important}' +
    '.ajde-gal{width:100%;box-sizing:border-box;padding:72px 24px 40px;font-family:"General Sans","Inter",Arial,sans-serif;position:relative;z-index:1}' +
    '.ajde-gal .sur{margin:0 0 12px;color:#e5aa32;font-weight:600;font-size:20px;text-align:center}' +
    '.ajde-gal h2{margin:0 auto 14px;font-family:"Bespoke Serif",Georgia,serif;font-weight:700;font-size:48px;line-height:1.1;color:#5c3115;text-align:center}' +
    '.ajde-gal .chapo{margin:0 auto 40px;max-width:640px;font-size:17px;line-height:1.7;color:#9b5420;text-align:center}' +
    '.ajde-gal .mosaique{max-width:1180px;margin:0 auto;display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:230px;gap:14px}' +
    '.ajde-gal figure{margin:0;overflow:hidden;border-radius:22px;box-shadow:0 8px 26px rgba(92,49,21,.14);background:#fbefd6}' +
    '.ajde-gal figure:first-child{grid-column:span 2;grid-row:span 2}' +
    '.ajde-gal img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .5s ease}' +
    '.ajde-gal figure:hover img{transform:scale(1.05)}' +
    '.ajde-gal figure:first-child img{object-position:50% 8%}' +
    '@media (max-width:809.98px){.ajde-gal{padding:56px 16px 24px}.ajde-gal h2{font-size:34px}.ajde-gal .chapo{font-size:16px;margin-bottom:28px}.ajde-gal .mosaique{grid-template-columns:1fr 1fr;grid-auto-rows:150px;gap:10px}.ajde-gal figure{border-radius:16px}}';
  document.head.appendChild(cssGal);
  function galerie() {
    if (document.querySelector('.ajde-gal')) return;
    var st = document.querySelector('#main [data-framer-name="Start"]');
    if (!st || !st.parentNode) return;
    var g = document.createElement('section'); g.className = 'ajde-gal'; g.setAttribute('aria-label', 'L\u2019AJDE en images');
    g.style.order = getComputedStyle(st).order;
    g.innerHTML = '<p class="sur">En images</p><h2>Rencontres, projets, connexions</h2><p class="chapo">Quelques moments forts de la vie de l\u2019AJDE.</p>' +
      '<div class="mosaique">' + GALERIE.map(function (u) { return '<figure><img src="' + u + '" alt="" loading="lazy"></figure>'; }).join('') + '</div>';
    st.parentNode.insertBefore(g, st);
  }

  /* ===== Accueil : photos des actualités (sans texte) qui défilent juste sous le haut de page, puis les chiffres clés ; ancienne section « Actualités » masquée. ===== */
  var PHOTOS_DEFIL = ['naO57ScgDhA0YlWmy5q1jKjo.jpg?width=1280&height=853', '6hrVuOpJ6Y6RRsznRxiiBAWn9A.jpg?width=1280&height=916', 'DklJWsn25dSidTdrR7SbWMKOyg.jpg?width=1080&height=810', 'hpaeQZdCbk2ibNUVCYnH2qgw4.jpg?width=1280&height=853', 'vrO9iyoAFb8UibjlCxDVr4IfjS0.jpeg?width=1280&height=700'].map(function (f) { return '/framerusercontent.com-mirror/images/' + f; });
  var CHIFFRES = [
    ['200', 'Membres', '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'],
    ['4000+', 'Femmes nous suivent', '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>'],
    ['100+', 'Femmes formées', '<path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>'],
    ['15+', 'Événements organisés', '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>']
  ];
  var cssDefil = document.createElement('style');
  cssDefil.textContent = 'html[data-ajde-accueil] #main [data-framer-name="latest"]{display:none!important}[data-ajde-masque]{display:none!important}' +
    '.ajde-defil{width:100%;box-sizing:border-box;padding:40px 0 0;position:relative;z-index:1;font-family:"General Sans","Inter",Arial,sans-serif}' +
    '.ajde-defil .cadre{overflow:hidden}' +
    '.ajde-defil .piste{display:flex;width:max-content;animation:ajde-defile 45s linear infinite}' +
    '.ajde-defil figure{margin:0 8px;flex:0 0 auto;width:560px;height:400px;border-radius:26px;overflow:hidden;background:#fbefd6}' +
    '.ajde-defil figure img{width:100%;height:100%;object-fit:cover;display:block}' +
    '.ajde-chiffres{max-width:1180px;margin:56px auto 0;display:grid;grid-template-columns:repeat(4,1fr);padding:44px 24px 8px;box-sizing:border-box;border-top:1px solid #ecd6ad}' +
    '.ajde-chiffres div{text-align:center;padding:0 16px;border-left:1px solid #ecd6ad}.ajde-chiffres div:first-child{border-left:0}' +
    '.ajde-chiffres svg{width:26px;height:26px;color:#cf9324;margin-bottom:10px}' +
    '.ajde-chiffres b{display:block;font-family:"Bespoke Serif",Georgia,serif;font-weight:700;font-size:56px;line-height:1.05;color:#cf9324}' +
    '.ajde-chiffres span{display:block;margin-top:8px;font-size:16px;font-weight:600;color:#5c3115}' +
    '@media (max-width:809.98px){.ajde-defil{padding-top:24px}.ajde-defil figure{width:280px;height:210px;margin:0 6px;border-radius:18px}.ajde-defil .piste{animation-duration:32s}' +
    '.ajde-chiffres{margin:28px 16px 0;grid-template-columns:1fr 1fr;row-gap:22px;padding:24px 0 36px;align-items:center}.ajde-chiffres div{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 8px}.ajde-chiffres div:nth-child(3){border-left:0}.ajde-chiffres b{font-size:30px;line-height:1}.ajde-chiffres svg{width:22px;height:22px;margin-bottom:4px}.ajde-chiffres span{font-size:13px;line-height:1.2;margin-top:4px}}';
  document.head.appendChild(cssDefil);
  var cssFonds = document.createElement('style');
  cssFonds.textContent = 'html[data-ajde-accueil] #main [data-framer-name="About me"]{background-color:#f6e7cb!important}' +
    '.ajde-mh.ajde-mission{padding-top:88px}' +
    '.ajde-mh.ajde-histoire{background:#fbf1df;padding-top:88px;padding-bottom:88px}' +
    '.ajde-part{background:#fbf1df}' +
    '.ajde-liste{background:#f6e7cb!important}' +
    '@media (max-width:809.98px){.ajde-mh.ajde-mission,.ajde-mh.ajde-histoire{padding-top:56px}.ajde-mh.ajde-histoire{padding-bottom:56px}}';
  document.head.appendChild(cssFonds);
  function photosDefil() {
    if (document.querySelector('.ajde-defil')) return;
    var haut = document.querySelector('#main [data-framer-name="hero-section"]');
    if (!haut || !haut.parentNode) return;
    var d = document.createElement('section'); d.className = 'ajde-defil'; d.setAttribute('aria-label', 'L\u2019AJDE en chiffres');
    d.style.order = getComputedStyle(haut).order;
    var ph = PHOTOS_DEFIL.map(function (u) { return '<figure><img src="' + u + '" alt=""></figure>'; }).join('');
    d.innerHTML = '<div class="cadre"><div class="piste">' + ph + ph + '<span style="display:contents" aria-hidden="true">' + ph + ph + '</span></div></div>' +
      '<div class="ajde-chiffres">' + CHIFFRES.map(function (c) { return '<div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + c[2] + '</svg><b>' + c[0] + '</b><span>' + c[1] + '</span></div>'; }).join('') + '</div>';
    haut.parentNode.insertBefore(d, haut.nextSibling);
  }
  /* « Qui sommes nous » : sur-titre « Apprenons à nous connaître » et bouton « En savoir plus » retirés. */
  function quiAlleger() {
    var a = document.querySelector('#main [data-framer-name="About me"]'); if (!a) return;
    a.querySelectorAll('p:not([data-ajde-vu])').forEach(function (e) {
      var t = e.textContent.trim();
      if (t === 'Apprenons à nous connaître') { e.setAttribute('data-ajde-vu', ''); (e.closest('[data-framer-name="Almost before we knew it, we had left the ground."]') || e).setAttribute('data-ajde-masque', ''); }
      else if (/^En savoir plus/.test(t)) { e.setAttribute('data-ajde-vu', ''); (e.closest('[class*="-container"]') || e).setAttribute('data-ajde-masque', ''); }
      else if (/^Créée le .*2023/.test(t)) { e.setAttribute('data-ajde-vu', ''); e.setAttribute('data-ajde-masque', ''); }
      else if (t === 'Linkedin' || t === 'On') { e.setAttribute('data-ajde-vu', ''); (e.closest('[data-framer-name="cta+txt"] > *') || e).setAttribute('data-ajde-masque', ''); }
      else if (/^2 années d.expérience$/.test(t)) { e.setAttribute('data-ajde-vu', ''); e.textContent = '3 ans d\u2019expérience'; }
      else if (t.indexOf('Entreprenantes (AJDE) est une organisation') >= 0) {
        e.setAttribute('data-ajde-vu', '');
        var w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), n;
        while ((n = w.nextNode())) if (n.nodeValue.indexOf('(AJDE) est une') >= 0) { n.nodeValue = n.nodeValue.replace('(AJDE) est une', '(AJDE), créée le 15 mars 2023 par Mme Bénédicte Arra, est une'); break; }
      }
    });
  }

  /* Blog : articles d'exemple du modèle Framer (journal, ennéagramme, méditation…) retirés partout ; seuls les vrais articles de l'AJDE restent. */
  var ARTICLES_MODELE = ['the-benefits-of-journaling-for-self-reflection', 'understanding-the-enneagram-personality-system', 'embracing-change-and-uncertainty', 'finding-your-life-purpose', 'mindfulness-meditation-for-stress-reduction', 'boosting-self-confidence'];
  function articlesModele() {
    ARTICLES_MODELE.forEach(function (slug) {
      document.querySelectorAll('a[href*="blog/' + slug + '"]:not([data-ajde-masque])').forEach(function (a) {
        a.setAttribute('data-ajde-masque', '');
        var li = a.closest('li'); if (li) li.setAttribute('data-ajde-masque', '');
        var c = a.parentElement; if (c && c.children.length === 1 && /-container/.test(c.className)) c.setAttribute('data-ajde-masque', '');
      });
    });    /* Cartes sans lien (carrousel « Dernières nouvelles » des articles) : repérées par leur titre. */
    document.querySelectorAll('h1,h2,h3,p').forEach(function (h) { if (h.textContent.trim() === 'From the Blog' && h.children.length === 0) h.textContent = 'Nos derniers articles'; });
    var re = /^(Les bienfaits du journal|Comprendre l\u2019Ennéagramme|Accueillir le changement|Trouver le sens de sa vie|La méditation de pleine conscience|Renforcer la confiance en soi)/;
    document.querySelectorAll('h1,h2,h3,h4,h5,h6,p').forEach(function (h) {
      if (!re.test(h.textContent.trim())) return;
      var c = h.closest('li') || h.closest('a'); if (c && !c.hasAttribute('data-ajde-masque')) c.setAttribute('data-ajde-masque', '');
    });
  }
  /* Blog : nouveaux articles (pages statiques /blog/<slug>/). Le plus récent prend la place « à la une »,
     les autres s’ajoutent aux cartes ; cartes clonées (sans les liens internes de Framer), originaux masqués. */
  function remplirCarte(a, art) {
    a.classList.add('ajde-nouv'); a.setAttribute('href', art.h); a.removeAttribute('data-framer-page-link-current');
    var img = a.querySelector('img');
    if (img) { img.removeAttribute('srcset'); img.removeAttribute('sizes'); img.src = art.img; img.alt = art.titre; img.style.objectFit = 'cover'; }
    var w = document.createTreeWalker(a, NodeFilter.SHOW_TEXT), n, t = [art.cat, art.titre, art.date, art.lecture], i = 0;
    while ((n = w.nextNode())) if (n.nodeValue.trim() && i < t.length) n.nodeValue = t[i++];
    return a;
  }
  /* Articles plus anciens que ceux de Framer : en fin de grille */
  var APRES = [
    { h: '/blog/ceremonie-master-class-mc-2023', img: '/blog/ceremonie-master-class-mc-2023/photos/01.jpg', cat: 'Partenariat', titre: 'C\u00e9r\u00e9monie de remise de dipl\u00f4mes de Master Class MC International', date: '16 sept. 2023', lecture: '1 min de lecture' },
    { h: '/blog/le-pouvoir-aux-mains-des-femmes-entreprenantes-2023', img: '/blog/le-pouvoir-aux-mains-des-femmes-entreprenantes-2023/photos/01.jpg', cat: 'Rencontre', titre: '\u00ab Le pouvoir aux mains des femmes entreprenantes \u00bb', date: '9 sept. 2023', lecture: '1 min de lecture' }
  ];
  var SPORT = { h: '/blog/activite-sportive-bien-etre', img: '/framerusercontent.com-mirror/images/naO57ScgDhA0YlWmy5q1jKjo.jpg?width=1280&height=853', cat: 'Sport', titre: 'Activité Sportive – Bien-être', date: '21 oct. 2023', lecture: '5 min de lecture' };
  function blogListe() {
    if (location.pathname.replace(/\/$/, '') !== '/blog') return;
    /* À la une */
    document.querySelectorAll('[data-framer-name="hero-section"] a[href*="activite-sportive-bien-etre"]:not(.ajde-nouv):not([data-ajde-masque])').forEach(function (a) {
      var c = remplirCarte(a.cloneNode(true), NOUVEAUX[0]);
      a.setAttribute('data-ajde-masque', ''); a.parentNode.insertBefore(c, a.nextSibling);
    });
    /* Grille : nouveaux en tête (sauf celui à la une), Activité sportive à la fin */
    document.querySelectorAll('[data-framer-name="Blog posts"] a[href*="action-caritative-ajde"]:not(.ajde-nouv)').forEach(function (a) {
      var boite = a.parentElement, grille = boite && boite.parentElement;
      if (!grille || grille.querySelector('.ajde-nouv')) return;
      NOUVEAUX.slice(1).reverse().forEach(function (art) {
        var b = boite.cloneNode(true); remplirCarte(b.querySelector('a'), art); grille.insertBefore(b, grille.firstChild);
      });
      var s = boite.cloneNode(true); remplirCarte(s.querySelector('a'), SPORT); grille.appendChild(s);
      APRES.forEach(function (art) { var b = boite.cloneNode(true); remplirCarte(b.querySelector('a'), art); grille.appendChild(b); });
    });
  }
  /* Galeries « En images » ajoutées au bas de 2 articles Framer existants */
  var GALERIES = {
    '/blog/action-caritative-ajde': { d: 'action-caritative-2023', n: 3, t: 'Action caritative AJDE' },
    '/blog/activite-sportive-bien-etre': { d: 'sport-2023', n: 12, t: 'Activit\u00e9 sportive \u2013 Bien-\u00eatre', p: 'Merci aux femmes de l\u2019AJDE qui ont effectu\u00e9 le d\u00e9placement le samedi 21 octobre 2023 au golf pour la sensibilisation et le fitness contre le cancer du sein.' },
    '/blog/visite-ajde-sara-2023': { d: 'sara-2023', n: 8, t: 'Visite de l\u2019AJDE au SARA 2023' },
    '/blog/conf\u00e9rence-confiance-en-soi-au-sein-du-couple': { d: 'conference-2023', n: 5, t: 'Conf\u00e9rence sur la confiance en soi au sein du couple' }
  };
  function galerieArticle() {
    var chemin; try { chemin = decodeURIComponent(location.pathname).replace(/\/$/, ''); } catch (e) { chemin = location.pathname; }
    var g = GALERIES[chemin];
    document.querySelectorAll('.ajde-ga').forEach(function (x) { if (!g || x.getAttribute('data-d') !== g.d) x.remove(); });
    if (!g || document.querySelector('.ajde-ga')) return;
    var h6 = document.querySelectorAll('h6.framer-text'); if (!h6.length) return;
    var texte = h6[h6.length - 1].parentElement; if (!texte || !texte.parentNode) return;
    if (!document.getElementById('ajde-ga-css')) {
      var st = document.createElement('style'); st.id = 'ajde-ga-css';
      st.textContent = '.ajde-ga{position:relative;z-index:5;width:100%;max-width:820px;margin:48px auto 0;font-family:"General Sans",sans-serif;color:#5a2e0e}.ajde-ga .sep{text-align:center;letter-spacing:.3em;color:#d4a24c;margin:0 0 28px}.ajde-ga h2{font-size:28px;font-weight:500;margin:0 0 20px;color:#5a2e0e}.ajde-ga .intro{font-size:17px;line-height:1.6;margin:-6px 0 22px}.ajde-ga .gr{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.ajde-ga button{all:unset;cursor:zoom-in;display:block;aspect-ratio:1;border-radius:12px;overflow:hidden;background:#f6e7cb}.ajde-ga img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .3s}.ajde-ga button:hover img{transform:scale(1.04)}@media(max-width:700px){.ajde-ga .gr{grid-template-columns:repeat(2,1fr)}.ajde-ga h2{font-size:24px}}' +
        '.ajde-ga-lb{position:fixed;inset:0;z-index:99999;background:rgba(20,10,4,.92);display:none;align-items:center;justify-content:center}.ajde-ga-lb.ouvert{display:flex}.ajde-ga-lb img{max-width:92vw;max-height:88vh;border-radius:8px}.ajde-ga-lb button{all:unset;cursor:pointer;position:absolute;color:#fff;font-size:44px;line-height:1;padding:10px 16px}.ajde-ga-lb .x{top:10px;right:14px}.ajde-ga-lb .g{left:6px;top:50%;transform:translateY(-50%)}.ajde-ga-lb .d{right:6px;top:50%;transform:translateY(-50%)}';
      document.head.appendChild(st);
    }
    var base = '/blog/galeries/' + g.d + '/', srcs = [], h = '';
    for (var i = 1; i <= g.n; i++) { var u = base + (i < 10 ? '0' : '') + i + '.jpg'; srcs.push(u); h += '<button type="button" aria-label="Agrandir la photo ' + i + '"><img src="' + u + '" alt="' + g.t + ' \u2013 photo ' + i + '" loading="lazy"></button>'; }
    var bloc = document.createElement('section'); bloc.className = 'ajde-ga'; bloc.setAttribute('data-d', g.d);
    bloc.innerHTML = '<p class="sep" aria-hidden="true">////////</p><h2>En images</h2>' + (g.p ? '<p class="intro">' + g.p + '</p>' : '') + '<div class="gr">' + h + '</div>';
    texte.parentNode.insertBefore(bloc, texte.nextSibling);
    var lb = document.querySelector('.ajde-ga-lb');
    if (!lb) {
      lb = document.createElement('div'); lb.className = 'ajde-ga-lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true');
      lb.innerHTML = '<img alt=""><button class="x" type="button" aria-label="Fermer">\u00d7</button><button class="g" type="button" aria-label="Photo pr\u00e9c\u00e9dente">\u2039</button><button class="d" type="button" aria-label="Photo suivante">\u203a</button>';
      document.body.appendChild(lb);
      lb.addEventListener('click', function (e) {
        var l = lb._l || [], k = lb._i || 0;
        if (e.target === lb || e.target.classList.contains('x')) { lb.classList.remove('ouvert'); return; }
        if (e.target.classList.contains('g')) k = (k - 1 + l.length) % l.length; else if (e.target.classList.contains('d')) k = (k + 1) % l.length; else return;
        lb._i = k; lb.querySelector('img').src = l[k];
      });
      document.addEventListener('keydown', function (e) {
        if (!lb.classList.contains('ouvert')) return;
        if (e.key === 'Escape') lb.classList.remove('ouvert');
        if (e.key === 'ArrowLeft') lb.querySelector('.g').click();
        if (e.key === 'ArrowRight') lb.querySelector('.d').click();
      });
    }
    bloc.querySelectorAll('button').forEach(function (b, k) {
      b.addEventListener('click', function () { lb._l = srcs; lb._i = k; lb.querySelector('img').src = srcs[k]; lb.classList.add('ouvert'); });
    });
  }
  /* Dates de l'article Activité sportive corrigées à sa demande : 21 octobre 2023 */
  var DATES = [['25 oct. 2023', '21 oct. 2023'], ['25 Octobre 2023', '21 octobre 2023'], ['Le 8 septembre 2023, l\u2019Association', 'Le samedi 21 octobre 2023, l\u2019Association'], ['Si\u00e8ge AJDE / Espace vert \u2013 Abidjan', 'Golf \u2013 Abidjan']];
  function corrigerDates() {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { return (n.nodeValue.indexOf('2023') > -1 || n.nodeValue.indexOf('Espace vert') > -1) ? 1 : 3; } }), n, l = [];
    while ((n = w.nextNode())) l.push(n);
    l.forEach(function (n) { var v = n.nodeValue, v2 = v; DATES.forEach(function (d) { if (v2.indexOf(d[0]) > -1) v2 = v2.split(d[0]).join(d[1]); }); if (v2 !== v) n.nodeValue = v2; });
  }
  /* Blog : la citation du modèle Framer remplacée par la phrase de l'AJDE */
  function citationBlog() {
    document.querySelectorAll('p').forEach(function (e) {
      if (e.children.length) return;
      var t = e.textContent.trim();
      if (t.indexOf('La vie, c') > -1 && t.indexOf('90 %') > -1) e.textContent = '\u00ab Je suis une Jeune Dame Entreprenante, et toi ? \u00bb';
      else if (t === 'Charles R. Swindoll' || t === 'Association des Jeunes Dames Entreprenantes') {
        var au = e.closest('[data-framer-name="author"]'); if (au && au.closest('[data-framer-name="rec"]')) { au.setAttribute('data-ajde-masque', ''); au.closest('[data-framer-name="rec"]').classList.add('ajde-cit'); }
      }
    });
  }
  /* Chiffres qui comptent de 0 jusqu'à leur valeur quand ils arrivent à l'écran. */
  var vuCompte = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (!e.isIntersecting) return; vuCompte.unobserve(e.target); lancerCompte(e.target); });
  }, { threshold: 0.4 }) : null;
  function lancerCompte(el) {
    var m = /^(\D*)(\d+)(.*)$/.exec(el.getAttribute('data-ajde-compte')); if (!m) return;
    var fin = +m[2], t0 = null, d = 1800;
    function pas(t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / d); k = 1 - Math.pow(1 - k, 3);
      el.textContent = m[1] + Math.round(fin * k) + m[3]; if (k < 1) requestAnimationFrame(pas); }
    requestAnimationFrame(pas);
  }
  function compteurs() {
    var cibles = [].slice.call(document.querySelectorAll('.ajde-chiffres b,.ajde-mission figcaption b'));
    document.querySelectorAll('[data-framer-name="50&90"] p').forEach(function (e) { if (!e.children.length && /^\d+\+?$/.test(e.textContent.trim())) cibles.push(e); });
    cibles.forEach(function (el) {
      if (el.hasAttribute('data-ajde-compte')) return;
      var v = el.textContent.trim(); if (!/\d/.test(v)) return;
      el.setAttribute('data-ajde-compte', v);
      if (!vuCompte) return;
      el.textContent = v.replace(/\d+/, '0'); vuCompte.observe(el);
    });
  }
  function refonte() {
    blogListe(); galerieArticle(); corrigerDates(); citationBlog();
    if (!accueil()) {
      document.documentElement.removeAttribute('data-ajde-accueil');
      /* Navigation interne de Framer : retirer les blocs ajoutés pour l'accueil (FAQ, newsletter, mission, etc.). */
      document.querySelectorAll('.ajde-bas,.ajde-defil,.ajde-mh,.ajde-gal,.ajde-part').forEach(function (x) { x.remove(); });
      liensAdhesion(); articlesModele(); return;
    }
    document.documentElement.setAttribute('data-ajde-accueil', '');
    photos(); liensAdhesion(); textes(); photosDefil(); quiAlleger(); etapeType(); flecheHero(); missionHistoire(); galerie(); partenaires(); blocBas(); articlesModele(); compteurs();
  }
  var refontePrevue = false;
  function refonteBientot() { if (refontePrevue) return; refontePrevue = true; requestAnimationFrame(function () { refontePrevue = false; refonte(); }); }

  /* Bloc de la présidente retiré de l’accueil pour l’instant (fonction gardée, plus appelée). */
  new MutationObserver(function () { marquer(); menuFemcash(); blogMobile(); refonteBientot(); }).observe(document.documentElement, { childList: true, subtree: true });
  /* Changement de page interne (Framer) : relancer la mise à jour même si la page ne bouge pas encore. */
  var cheminVu = location.pathname;
  setInterval(function () { if (location.pathname !== cheminVu) { cheminVu = location.pathname; refonteBientot(); } }, 300);
  window.addEventListener('popstate', refonteBientot);
  marquer(); blogMobile(); refonte();
})();
