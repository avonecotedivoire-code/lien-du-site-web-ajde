/* Accueil de l'AJDE : photos du haut et de « Qui sommes nous », bouton « Devenir membre »,
   bande de photos qui défile sans arrêt, FAQ et inscription à la liste de diffusion. */
(function () {
  if (location.pathname !== '/' && location.pathname !== '/index.html') return;

  var PAGE_MEMBRE = '/devenir-membre/';
  var PHOTO_HAUT = '/framerusercontent.com-mirror/images/6hrVuOpJ6Y6RRsznRxiiBAWn9A.jpg?width=1280&height=916';
  var PHOTO_QUI = '/img/qui-sommes-nous.jpg';
  /* Adresse du formulaire Google de la liste de diffusion et numéros des questions (entry.xxx).
     Tant qu'elle est vide, le formulaire indique que l'inscription ouvre bientôt. */
  var LISTE = { action: '', nom: '', entreprise: '', email: '' };

  var css = document.createElement('style');
  css.textContent =
    /* Bande de photos qui défile de droite à gauche, sans arrêt */
    '[data-ajde-defile]>[data-framer-name="images"]{display:none!important}' +
    '.ajde-defile{width:100vw;max-width:100vw;margin-left:calc(50% - 50vw);overflow:hidden;align-self:center}' +
    '.ajde-defile-piste{display:flex;gap:22px;width:max-content;animation:ajdeDefile 40s linear infinite;padding:8px 0}' +
    '.ajde-defile-piste img{height:348px;width:300px;object-fit:cover;border-radius:24px;flex:none;box-shadow:0 14px 34px rgba(92,49,21,.12)}' +
    '.ajde-defile-piste img:nth-child(even){margin-top:40px;height:308px}' +
    '@keyframes ajdeDefile{to{transform:translateX(-50%)}}' +
    '@media (max-width:809.98px){.ajde-defile-piste img{width:240px;height:300px}.ajde-defile-piste img:nth-child(even){height:260px}}' +
    '@media (prefers-reduced-motion:reduce){.ajde-defile-piste{animation-duration:120s}}' +
    /* FAQ et liste de diffusion, dans le style des pages de l'AJDE */
    '.ajde-plus{font-family:"General Sans","Inter",Arial,sans-serif;color:#5c3115;position:relative;z-index:2}' +
    '.ajde-plus *{box-sizing:border-box}' +
    '.ajde-plus h2{font-family:"Bespoke Serif",Georgia,serif;font-weight:700;color:#5c3115;font-size:44px;line-height:1.12;margin:0 0 16px;letter-spacing:-.01em}' +
    '.ajde-plus .sur{color:#e5aa32;font-weight:600;font-size:20px;margin:0 0 14px}' +
    '.ajde-faq{background:#fdf7ea;padding:96px 24px}' +
    '.ajde-faq-in{max-width:1180px;margin:0 auto;display:grid;grid-template-columns:.8fr 1.2fr;gap:56px;align-items:start}' +
    '.ajde-faq p.txt{font-size:17px;line-height:1.7;color:#9b5420;margin:0 0 26px}' +
    '.ajde-faq details{background:#fff;border-radius:22px;margin:0 0 14px;box-shadow:0 10px 30px rgba(92,49,21,.06)}' +
    '.ajde-faq summary{cursor:pointer;list-style:none;padding:22px 64px 22px 26px;font-size:18px;font-weight:600;position:relative}' +
    '.ajde-faq summary::-webkit-details-marker{display:none}' +
    '.ajde-faq summary:after{content:"+";position:absolute;right:22px;top:50%;transform:translateY(-50%);width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg,#f9da43,#e5aa32);color:#5c3115;display:flex;align-items:center;justify-content:center;font-size:22px;line-height:1}' +
    '.ajde-faq details[open] summary:after{content:"\\2013"}' +
    '.ajde-faq details p{margin:0;padding:0 26px 22px;font-size:16px;line-height:1.7;color:#9b5420}' +
    '.ajde-btn{display:inline-flex;align-items:center;gap:9px;border-radius:999px;padding:15px 26px;font-size:16px;font-weight:500;text-decoration:none;color:#fff;background:linear-gradient(100deg,#5c3115,#9b5420 55%,#b8732e);box-shadow:0 10px 26px rgba(155,84,32,.45);border:0;cursor:pointer;font-family:inherit}' +
    '.ajde-btn:hover{transform:translateY(-2px)}' +
    '.ajde-liste{padding:96px 24px 40px;background:#fff}' +
    '.ajde-liste-in{max-width:1180px;margin:0 auto;display:grid;grid-template-columns:1fr 1.2fr;gap:48px;align-items:center;border-radius:44px;padding:56px 48px;background:linear-gradient(120deg,#5c3115,#9b5420);color:#fff;position:relative;overflow:hidden}' +
    '.ajde-liste-in:before{content:"";position:absolute;right:-60px;top:-60px;width:220px;height:220px;border-radius:50%;background:rgba(229,170,50,.35)}' +
    '.ajde-liste h2{color:#fff}.ajde-liste p.txt{color:rgba(255,255,255,.85);font-size:17px;line-height:1.6;margin:0}' +
    '.ajde-liste form{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:12px}' +
    '.ajde-liste input[type=text],.ajde-liste input[type=email]{width:100%;height:54px;border-radius:16px;border:0;background:#fdf7ea;color:#5c3115;padding:0 18px;font:16px "General Sans","Inter",Arial,sans-serif}' +
    '.ajde-liste input:focus-visible,.ajde-btn:focus-visible,.ajde-faq summary:focus-visible{outline:3px solid #f9da43;outline-offset:2px}' +
    '.ajde-liste .large{grid-column:1/-1}' +
    '.ajde-liste label.ok{grid-column:1/-1;display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.5;color:rgba(255,255,255,.85)}' +
    '.ajde-liste label.ok input{width:20px;height:20px;margin:1px 0 0;accent-color:#e5aa32;flex:none}' +
    '.ajde-liste .ajde-btn{grid-column:1/-1;justify-self:start;background:#e5aa32;color:#5c3115;box-shadow:0 10px 26px rgba(0,0,0,.2);font-weight:600}' +
    '.ajde-liste .msg{grid-column:1/-1;margin:0;font-weight:600;color:#f9da43;min-height:1.4em}' +
    '.ajde-cache{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}' +
    '@media (max-width:900px){.ajde-faq-in,.ajde-liste-in{grid-template-columns:1fr;gap:28px}.ajde-plus h2{font-size:32px}.ajde-faq,.ajde-liste{padding:64px 16px}.ajde-liste-in{padding:36px 22px;border-radius:32px}.ajde-liste form{grid-template-columns:1fr}}';
  document.head.appendChild(css);

  function photo(img, src) {
    if (!img || img.getAttribute('data-ajde-photo') === src) return;
    img.setAttribute('data-ajde-photo', src);
    img.removeAttribute('srcset'); img.removeAttribute('sizes');
    img.src = src;
    img.style.objectFit = 'cover';
  }

  function photos() {
    photo(document.querySelector('#main [data-framer-name="hero-section"] [data-framer-name="image"] img'), PHOTO_HAUT);
    var haut = document.querySelector('#main [data-framer-name="hero-section"] [data-framer-name="image"] img');
    if (haut) haut.alt = 'Des membres de l’AJDE réunies devant la bannière de l’association';
    var qui = document.querySelector('#main [data-framer-name="About me"] [data-framer-name="image"] img');
    photo(qui, PHOTO_QUI);
    if (qui) { qui.alt = 'Les membres de l’AJDE réunies'; qui.style.objectPosition = 'center 60%'; }
  }

  /* Tous les liens d'adhésion mènent à la page « Devenir membre » ; le bouton du haut prend ce nom. */
  function liens() {
    document.querySelectorAll('a[href*="forms.gle/kf5gBJeaJQotkPE29"]').forEach(function (a) {
      a.setAttribute('href', PAGE_MEMBRE);
      a.removeAttribute('target'); a.removeAttribute('rel');
    });
    var bouton = document.querySelector('#main [data-framer-name="hero-section"] a[href="' + PAGE_MEMBRE + '"]');
    if (bouton) {
      var w = document.createTreeWalker(bouton, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) if (/Rejoignez notre Association/i.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/Rejoignez notre Association/i, 'Devenir membre');
    }
  }

  function defile() {
    var bloc = document.querySelector('#main [data-framer-name="Start"] [data-framer-name="container"]');
    if (!bloc || bloc.hasAttribute('data-ajde-defile')) return;
    var imgs = bloc.querySelectorAll('[data-framer-name="images"] img');
    if (imgs.length < 2) return;
    var srcs = Array.prototype.map.call(imgs, function (i) { return i.currentSrc || i.src; }).reverse();
    bloc.setAttribute('data-ajde-defile', '');
    var zone = document.createElement('div'); zone.className = 'ajde-defile';
    zone.setAttribute('role', 'img'); zone.setAttribute('aria-label', 'Photos des activités de l’AJDE');
    var piste = document.createElement('div'); piste.className = 'ajde-defile-piste';
    /* La série est répétée pour remplir les grands écrans, puis doublée pour une boucle sans saut. */
    var serie = srcs.concat(srcs);
    serie.concat(serie).forEach(function (s) { var i = document.createElement('img'); i.src = s; i.alt = ''; piste.appendChild(i); });
    zone.appendChild(piste); bloc.appendChild(zone);
  }

  var FAQ = [
    ['Qui peut devenir membre ?', 'L’AJDE est ouverte aux femmes entrepreneures, aux e-commerçantes et aux femmes salariées qui ont un projet ou veulent rejoindre un réseau de femmes ambitieuses.'],
    ['Comment devenir membre ?', 'Cliquez sur « Devenir membre » : vous découvrez l’adhésion et ce qu’elle comprend, puis vous remplissez le formulaire en ligne.'],
    ['Que m’apporte l’adhésion ?', 'Un réseau solide, des formations, des expositions-ventes pour vendre vos produits, des activités de visibilité, des sorties détentes et des journées sport et bien-être.'],
    ['Où se trouve l’AJDE ?', 'À Bingerville, chefferie Adjin, en Côte d’Ivoire. Nos activités se déroulent dans le Grand Abidjan.'],
    ['Comment vous contacter ?', 'Par appel ou WhatsApp au +225 07 59 33 33 07, ou par e-mail à ajdeleadership@gmail.com.']
  ];

  function blocs() {
    var pied = document.getElementById('ajde-pied') || document.querySelector('.ap');
    if (!pied || document.querySelector('.ajde-faq')) return;
    var faq = document.createElement('section');
    faq.className = 'ajde-plus ajde-faq'; faq.setAttribute('aria-label', 'Questions fréquentes');
    faq.innerHTML = '<div class="ajde-faq-in"><div><p class="sur">Questions fréquentes</p><h2>Tout savoir avant de nous rejoindre</h2>' +
      '<p class="txt">Une autre question ? Écrivez-nous sur WhatsApp, nous vous répondons rapidement.</p>' +
      '<a class="ajde-btn" href="' + PAGE_MEMBRE + '">Devenir membre</a></div><div class="ajde-faq-l"></div></div>';
    var l = faq.querySelector('.ajde-faq-l');
    FAQ.forEach(function (q, i) {
      var d = document.createElement('details'); if (!i) d.open = true;
      var s = document.createElement('summary'); s.textContent = q[0];
      var p = document.createElement('p'); p.textContent = q[1];
      d.appendChild(s); d.appendChild(p); l.appendChild(d);
    });

    var liste = document.createElement('section');
    liste.className = 'ajde-plus ajde-liste'; liste.setAttribute('aria-label', 'Liste de diffusion');
    liste.innerHTML = '<div class="ajde-liste-in"><div><h2>Rejoignez notre liste de diffusion</h2>' +
      '<p class="txt">Actualités, événements et activités de l’AJDE, directement dans votre boîte mail.</p></div>' +
      '<form novalidate>' +
      '<label class="ajde-cache" for="ajde-nom">Nom</label><input id="ajde-nom" type="text" placeholder="Nom *" autocomplete="name" required>' +
      '<label class="ajde-cache" for="ajde-ent">Entreprise</label><input id="ajde-ent" type="text" placeholder="Entreprise *" autocomplete="organization" required>' +
      '<label class="ajde-cache" for="ajde-mail">E-mail</label><input id="ajde-mail" class="large" type="email" placeholder="E-mail *" autocomplete="email" required>' +
      '<label class="ok"><input id="ajde-ok" type="checkbox" required>J’accepte de recevoir les communications de l’AJDE et que mes données soient utilisées à cette fin.</label>' +
      '<button class="ajde-btn" type="submit">Je m’inscris</button><p class="msg" role="status"></p></form></div>';
    var f = liste.querySelector('form'), msg = liste.querySelector('.msg');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var nom = f.querySelector('#ajde-nom').value.trim(), ent = f.querySelector('#ajde-ent').value.trim(), mail = f.querySelector('#ajde-mail').value.trim();
      if (!nom || !ent || !/^\S+@\S+\.\S+$/.test(mail)) { msg.textContent = 'Merci de remplir votre nom, votre entreprise et un e-mail valide.'; return; }
      if (!f.querySelector('#ajde-ok').checked) { msg.textContent = 'Merci de cocher la case d’accord.'; return; }
      if (!LISTE.action) { msg.textContent = 'L’inscription à la liste de diffusion ouvre très bientôt.'; return; }
      var d = new FormData(); d.append(LISTE.nom, nom); d.append(LISTE.entreprise, ent); d.append(LISTE.email, mail);
      fetch(LISTE.action, { method: 'POST', mode: 'no-cors', body: d }).then(function () {
        msg.textContent = 'Merci ! Vous êtes inscrite à la liste de diffusion de l’AJDE.'; f.reset();
      }, function () { msg.textContent = 'L’envoi n’a pas abouti. Réessayez dans un instant.'; });
    });

    pied.parentNode.insertBefore(faq, pied);
    pied.parentNode.insertBefore(liste, pied);
  }

  function tout() { photos(); liens(); defile(); blocs(); }
  new MutationObserver(tout).observe(document.documentElement, { childList: true, subtree: true });
  tout();
})();
