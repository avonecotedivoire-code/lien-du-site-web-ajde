/* FEMCASH EXPRESS — application de l'AJDE.
   Tout fonctionne dans le navigateur : les comptes et les données sont enregistrés
   sur l'appareil (localStorage). Aucune donnée n'est envoyée à un serveur. */
(function () {
  'use strict';
  var racine = document.getElementById('fx');
  if (!racine) return;
  var $ = function (s, r) { return (r || racine).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || racine).querySelectorAll(s)); };

  /* ---------- Stockage ---------- */
  var CLE_COMPTES = 'femcash:comptes', CLE_SESSION = 'femcash:session', CLE_DONNEES = 'femcash:donnees:';
  /* Si le navigateur refuse le stockage (certains navigateurs intégrés d'applications), on garde les données
     en mémoire pour que l'espace s'ouvre quand même, et on prévient l'utilisatrice. */
  var memoire = {}, averti = false;
  function lire(cle, defaut) {
    var v = null;
    try { v = localStorage.getItem(cle); } catch (e) { v = null; }
    if (v === null && Object.prototype.hasOwnProperty.call(memoire, cle)) v = memoire[cle];
    try { return v ? JSON.parse(v) : defaut; } catch (e) { return defaut; }
  }
  function ecrire(cle, v) {
    var s = JSON.stringify(v);
    memoire[cle] = s;
    try { localStorage.setItem(cle, s); }
    catch (e) {
      if (!averti) { averti = true; setTimeout(function () { toast('Ce navigateur ne garde pas les données : ouvre le site dans Chrome ou Safari pour conserver ton espace.', 7000); }, 1200); }
    }
    return true;
  }
  function comptes() { return lire(CLE_COMPTES, []); }
  function idSession() { return lire(CLE_SESSION, null); }
  function compteActif() {
    var id = idSession();
    return id ? comptes().filter(function (c) { return c.id === id; })[0] || null : null;
  }
  function donnees() {
    var c = compteActif();
    var d = c ? lire(CLE_DONNEES + c.id, null) : null;
    return d && d.produits && d.commandes ? d : { produits: [], commandes: [] };
  }
  function enregistrer(d) { var c = compteActif(); return c ? ecrire(CLE_DONNEES + c.id, d) : false; }
  function nouvelId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function normaliser(contact) {
    contact = String(contact || '').trim().toLowerCase();
    if (contact.indexOf('@') > -1) return contact;
    var chiffres = contact.replace(/\D/g, '');
    if (chiffres.length === 13 && chiffres.indexOf('225') === 0) chiffres = chiffres.slice(3);
    return chiffres;
  }
  function hacher(texte) {
    if (window.crypto && crypto.subtle && window.TextEncoder) {
      return crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte)).then(function (b) {
        return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
      });
    }
    var h = 5381; for (var i = 0; i < texte.length; i++) h = ((h << 5) + h + texte.charCodeAt(i)) >>> 0;
    return Promise.resolve('d' + h.toString(16));
  }

  /* ---------- Outils d'affichage ---------- */
  function fcfa(n) { return Math.round(Number(n) || 0).toLocaleString('fr-FR'); }
  function echapper(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function prenom(nom) { return String(nom || 'Utilisatrice').trim().split(/\s+/)[0]; }
  function initiales(nom) {
    return String(nom || '').trim().split(/\s+/).map(function (m) { return m.charAt(0); }).join('').toUpperCase().slice(0, 2) || 'FE';
  }
  var minuteurToast;
  function toast(msg, duree) {
    var t = document.querySelector('.fx-toast');
    if (!t) { t = document.createElement('div'); t.className = 'fx-toast'; t.setAttribute('role', 'status'); racine.appendChild(t); }
    t.textContent = msg; t.hidden = false;
    clearTimeout(minuteurToast); minuteurToast = setTimeout(function () { t.hidden = true; }, duree || 3600);
  }
  function icone(d, s) {
    return '<svg width="' + (s || 24) + '" height="' + (s || 24) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  }
  var I = {
    argent: '<path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
    colis: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/>',
    sac: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
    clientes: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    poubelle: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>'
  };

  /* ---------- Fenêtres (remplacent prompt/confirm) ---------- */
  function fenetre(html, large) {
    var m = document.createElement('div');
    m.className = 'fx-modal' + (large ? ' large' : '');
    m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    m.innerHTML = '<div>' + html + '</div>';
    var avant = document.activeElement;
    function fermer() { m.remove(); document.removeEventListener('keydown', echap); if (avant && avant.focus) avant.focus(); }
    function echap(e) { if (e.key === 'Escape') fermer(); }
    m.addEventListener('click', function (e) { if (e.target === m || e.target.closest('[data-fermer]')) fermer(); });
    document.addEventListener('keydown', echap);
    racine.appendChild(m);
    var f = m.querySelector('input, button:not([data-fermer])') || m.querySelector('button');
    if (f) f.focus();
    return { el: m, fermer: fermer };
  }

  /* ---------- Navigation entre les écrans ---------- */
  var vue = 'accueil';
  function afficher(v, defiler) {
    var c = compteActif();
    if (v === 'tableau' && !c) v = 'inscription';
    vue = v;
    var ancre = v === 'tableau' ? '#mon-espace' : v === 'inscription' ? '#inscription' : '';
    if (location.hash !== ancre && !(v === 'accueil' && !/^#(mon-espace|inscription)$/.test(location.hash))) {
      try { history.pushState(null, '', location.pathname + ancre); } catch (e) {}
    }
    $$('[data-ecran]').forEach(function (e) { e.hidden = e.getAttribute('data-ecran') !== v; });
    $$('[data-pour]').forEach(function (e) {
      var pour = e.getAttribute('data-pour').split(' ');
      e.hidden = v === 'tableau' ? pour.indexOf('tableau') < 0 : pour.indexOf(c ? 'membre' : 'invitee') < 0;
    });
    $$('[data-commencer]').forEach(function (b) {
      if (b.closest('.fx-pied') || b.closest('.fx-hero') || b.closest('.fx-cta') || b.closest('.fx-sombre')) return;
      b.textContent = c ? 'Mon espace' : 'Commencer';
    });
    if (c) {
      $$('[data-nom]').forEach(function (e) { e.textContent = c.nom; });
      $$('[data-initiales]').forEach(function (e) { e.textContent = initiales(c.nom); });
    }
    fermerMenu();
    if (v === 'tableau') rendreTableau();
    if (defiler !== false) window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function commencer() { afficher(compteActif() ? 'tableau' : 'inscription'); }
  function allerA(id) {
    var aller = function () { var cible = document.getElementById(id); if (cible) cible.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    if (vue !== 'accueil') { afficher('accueil', false); setTimeout(aller, 30); } else aller();
  }
  function fermerMenu() { var m = $('[data-mob]'); m.classList.remove('ouvert'); $('[data-burger]').setAttribute('aria-expanded', 'false'); }

  racine.addEventListener('click', function (e) {
    var t = e.target.closest('button, a');
    if (!t || !racine.contains(t)) return;
    if (t.hasAttribute('data-commencer')) { e.preventDefault(); commencer(); }
    else if (t.hasAttribute('data-ancre')) { e.preventDefault(); fermerMenu(); allerA(t.getAttribute('href').slice(1)); }
    else if (t.getAttribute('data-vue') === 'accueil') { afficher('accueil'); }
    else if (t.hasAttribute('data-burger')) {
      var m = $('[data-mob]'), ouvert = !m.classList.contains('ouvert');
      m.classList.toggle('ouvert', ouvert); t.setAttribute('aria-expanded', String(ouvert));
    }
    else if (t.hasAttribute('data-deconnexion')) { ecrire(CLE_SESSION, null); afficher('accueil'); toast('Tu es déconnectée. À bientôt !'); }
    else if (t.hasAttribute('data-legal')) { legal(t.getAttribute('data-legal')); }
    else if (t.hasAttribute('data-premier')) { var pa = $('[data-panneau-ajout]'); if (pa.hidden) $('[data-nouveau]').click(); pa.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  });

  /* ---------- Inscription / connexion ---------- */
  $$('[data-onglet]').forEach(function (b) {
    b.addEventListener('click', function () { onglet(b.getAttribute('data-onglet')); });
  });
  function erreur(form, msg) {
    var p = $('[data-err]', form); p.textContent = msg; p.hidden = !msg;
    if (msg) { p.scrollIntoView({ behavior: 'smooth', block: 'center' }); toast(msg, 5000); }
  }
  function occupe(form, oui) {
    var b = $('button[type=submit]', form);
    if (!b.dataset.texte) b.dataset.texte = b.innerHTML;
    b.disabled = oui; b.innerHTML = oui ? 'Un instant…' : b.dataset.texte;
  }
  function onglet(o) {
    $$('[data-onglet]').forEach(function (x) { x.setAttribute('aria-selected', String(x.getAttribute('data-onglet') === o)); });
    $('[data-form="creer"]').hidden = o !== 'creer';
    $('[data-form="connexion"]').hidden = o !== 'connexion';
  }
  function ouvrirEspace(c, message) {
    ecrire(CLE_SESSION, c.id);
    afficher('tableau');
    if (message) toast(message, 4500);
  }

  $('[data-form="creer"]').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target, nom = f.nom.value.trim(), brut = f.contact.value, contact = normaliser(brut), code = f.code.value.trim();
    if (nom.length < 2) return erreur(f, 'Indique ton nom complet.');
    if (!(contact.indexOf('@') > 0 || contact.length >= 8)) return erreur(f, 'Indique ton numéro de téléphone (au moins 8 chiffres) ou ton email.');
    if (code.length < 4) return erreur(f, 'Choisis un code secret d’au moins 4 chiffres.');
    erreur(f, ''); occupe(f, true);
    hacher(contact + ':' + code).then(function (h) {
      var existant = comptes().filter(function (c) { return c.contact === contact; })[0];
      if (existant) {
        occupe(f, false);
        if (existant.code === h) { f.reset(); return ouvrirEspace(existant, 'Tu avais déjà un compte : bienvenue dans ton espace, ' + prenom(existant.nom) + ' !'); }
        onglet('connexion');
        var fc = $('[data-form="connexion"]'); fc.contact.value = brut;
        return erreur(fc, 'Un compte existe déjà avec ce numéro sur cet appareil. Entre ton code secret pour te connecter.');
      }
      var c = { id: nouvelId(), nom: nom, contact: contact, code: h, creeLe: new Date().toISOString() };
      var liste = comptes(); liste.push(c);
      ecrire(CLE_COMPTES, liste);
      ecrire(CLE_DONNEES + c.id, { produits: [], commandes: [] });
      occupe(f, false); f.reset();
      ouvrirEspace(c, 'Bienvenue ' + prenom(nom) + ' ! Ton espace est prêt 🎉');
    }).catch(function () { occupe(f, false); erreur(f, 'Une erreur est survenue. Réessaie.'); });
  });
  $('[data-form="connexion"]').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target, contact = normaliser(f.contact.value), code = f.code.value.trim();
    var c = comptes().filter(function (x) { return x.contact === contact; })[0];
    if (!c) return erreur(f, 'Aucun compte trouvé avec ce numéro ou cet email sur cet appareil. Crée ton compte avec l’onglet « Créer mon compte ».');
    occupe(f, true);
    hacher(contact + ':' + code).then(function (h) {
      occupe(f, false);
      if (h !== c.code) return erreur(f, 'Code secret incorrect.');
      erreur(f, ''); f.reset();
      ouvrirEspace(c, 'Content de te revoir, ' + prenom(c.nom) + ' !');
    }).catch(function () { occupe(f, false); erreur(f, 'Une erreur est survenue. Réessaie.'); });
  });

  /* ---------- Tableau de bord ---------- */
  var voirTout = false;
  function rendreTableau() {
    var c = compteActif(); if (!c) return;
    var d = donnees();
    $('[data-prenom]').textContent = prenom(c.nom);

    var revenus = d.commandes.reduce(function (s, o) { return s + (Number(o.montant) || 0); }, 0);
    var clientes = {};
    d.commandes.forEach(function (o) { clientes[o.cliente.trim().toLowerCase()] = 1; });
    var stats = [
      ['Revenus totaux', fcfa(revenus) + ' FCFA', I.argent, ''],
      ['Produits actifs', d.produits.length, I.colis, ' or'],
      ['Commandes', d.commandes.length, I.sac, ''],
      ['Clientes fidèles', Object.keys(clientes).length, I.clientes, ' or']
    ];
    $('[data-stats]').innerHTML = stats.map(function (s) {
      return '<div class="fx-stat"><div class="fx-ic' + s[3] + '">' + icone(s[2], 22) + '</div><small>' + s[0] + '</small><b>' + s[1] + '</b></div>';
    }).join('');

    var produits = d.produits.slice().sort(function (a, b) { return b.ventes - a.ventes || b.creeLe - a.creeLe; });
    var montres = voirTout ? produits : produits.slice(0, 5);
    $('[data-produits]').innerHTML = montres.map(function (p) {
      var cl = p.stock === 0 ? ' vide' : p.stock < 10 ? ' bas' : '';
      return '<tr data-id="' + p.id + '"><td><b>' + echapper(p.nom) + '</b></td><td>' + fcfa(p.prix) + ' FCFA</td>' +
        '<td><span class="fx-pastille' + cl + '">' + (p.stock === 0 ? 'Épuisé' : p.stock + ' en stock') + '</span></td>' +
        '<td>' + p.ventes + '</td><td class="fx-tot">' + fcfa(p.prix * p.ventes) + ' F</td>' +
        '<td class="fx-act"><button class="fx-vendre" type="button" data-vendre' + (p.stock === 0 ? ' disabled title="Stock épuisé"' : '') + '>Vendre</button>' +
        '<button class="fx-suppr" type="button" data-suppr aria-label="Supprimer ' + echapper(p.nom) + '">' + icone(I.poubelle, 18) + '</button></td></tr>';
    }).join('');
    $('[data-produits-vide]').hidden = d.produits.length > 0;
    $('[data-bienvenue]').hidden = d.produits.length > 0;
    var vt = $('[data-voir-tout]');
    vt.hidden = d.produits.length <= 5;
    vt.textContent = voirTout ? 'Voir moins' : 'Voir tout (' + d.produits.length + ')';

    var cmds = d.commandes.slice().sort(function (a, b) { return b.date - a.date; }).slice(0, 5);
    $('[data-commandes]').innerHTML = cmds.length ? cmds.map(function (o) {
      return '<div class="fx-cmd"><span class="fx-av">' + echapper(o.cliente.charAt(0).toUpperCase()) + '</span><div><b>' + echapper(o.cliente) + '</b><small>' +
        echapper(o.produit || '') + (o.produit ? ' · ' : '') + new Date(o.date).toLocaleDateString('fr-FR') + '</small></div><strong>+' + fcfa(o.montant) + ' F</strong></div>';
    }).join('') : '<p class="fx-vide" style="padding:8px 0">Aucune commande pour le moment.</p>';

    var bas = d.produits.filter(function (p) { return p.stock < 10; });
    $('[data-point]').hidden = bas.length === 0;
    $('[data-alertes]').innerHTML = '<h4>Alertes</h4>' + (bas.length ? bas.map(function (p) {
      return '<p>' + (p.stock === 0 ? '⚠️ <b>' + echapper(p.nom) + '</b> est épuisé.' : '📦 Plus que <b>' + p.stock + '</b> « ' + echapper(p.nom) + ' » en stock.') + '</p>';
    }).join('') : '<p>Aucune alerte. Ton stock est en ordre 👍</p>');

    var meilleur = produits.filter(function (p) { return p.ventes > 0; })[0];
    var conseil;
    if (!d.produits.length) conseil = prenom(c.nom) + ', commence par ajouter tes produits : tu verras tout de suite ton stock et tes ventes.';
    else if (!meilleur) conseil = prenom(c.nom) + ', tes produits sont en ligne. Enregistre ta première vente avec le bouton « Vendre » !';
    else if (bas.length) conseil = prenom(c.nom) + ', « ' + bas[0].nom + ' » est presque épuisé. Pense à réapprovisionner avant de lancer une promo.';
    else conseil = prenom(c.nom) + ', « ' + meilleur.nom + ' » est ton produit star avec ' + meilleur.ventes + ' vente' + (meilleur.ventes > 1 ? 's' : '') + '. Poste une vidéo sur tes réseaux pour garder cette tendance !';
    $('[data-conseil]').textContent = conseil;
  }

  $('[data-nouveau]').addEventListener('click', function () {
    var p = $('[data-panneau-ajout]'), ouvrir = p.hidden;
    p.hidden = !ouvrir;
    $('[data-nouveau] span').textContent = ouvrir ? 'Fermer' : 'Nouveau produit';
    if (ouvrir) $('[data-form="produit"] input').focus();
  });
  $('[data-form="produit"]').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target, nom = f.nom.value.trim();
    var prix = Math.max(0, Math.round(Number(f.prix.value))), stock = Math.max(0, Math.round(Number(f.stock.value)));
    var ventes = Math.max(0, Math.round(Number(f.ventes.value) || 0));
    if (!nom || f.prix.value === '' || f.stock.value === '' || isNaN(prix) || isNaN(stock)) { toast('Remplis le nom, le prix et le stock.'); return; }
    var d = donnees();
    d.produits.push({ id: nouvelId(), nom: nom, prix: prix, stock: stock, ventes: ventes, creeLe: Date.now() });
    if (enregistrer(d)) {
      f.reset(); $('[data-panneau-ajout]').hidden = true; $('[data-nouveau] span').textContent = 'Nouveau produit';
      rendreTableau(); toast('« ' + nom + ' » a été ajouté.');
    }
  });
  $('[data-voir-tout]').addEventListener('click', function () { voirTout = !voirTout; rendreTableau(); });

  $('[data-produits]').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var id = b.closest('tr').getAttribute('data-id');
    var d = donnees(), p = d.produits.filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    if (b.hasAttribute('data-vendre')) {
      var w = fenetre('<h3>Vendre « ' + echapper(p.nom) + ' »</h3><p>' + fcfa(p.prix) + ' FCFA · ' + p.stock + ' en stock</p>' +
        '<form><label class="fx-champ"><span>Nom de la cliente ?</span><input name="cliente" placeholder="Cliente Anonyme" autocomplete="off"></label>' +
        '<div class="fx-modal-b"><button class="bs" type="button" data-fermer>Annuler</button><button class="bp" type="submit">Enregistrer la vente</button></div></form>');
      w.el.querySelector('form').addEventListener('submit', function (ev) {
        ev.preventDefault();
        var cliente = ev.target.cliente.value.trim() || 'Cliente Anonyme';
        var d2 = donnees(), p2 = d2.produits.filter(function (x) { return x.id === id; })[0];
        if (!p2 || p2.stock <= 0) { w.fermer(); toast('Stock épuisé.'); return; }
        d2.commandes.push({ id: nouvelId(), cliente: cliente, montant: p2.prix, produit: p2.nom, statut: 'payé', date: Date.now() });
        p2.ventes += 1; p2.stock = Math.max(0, p2.stock - 1);
        if (enregistrer(d2)) { w.fermer(); rendreTableau(); toast('Vente enregistrée : +' + fcfa(p2.prix) + ' FCFA 🎉'); }
      });
    } else if (b.hasAttribute('data-suppr')) {
      var w2 = fenetre('<h3>Supprimer ce produit ?</h3><p>Es-tu sûre de vouloir supprimer « ' + echapper(p.nom) + ' » ? Les commandes déjà enregistrées sont conservées.</p>' +
        '<div class="fx-modal-b"><button class="bs" type="button" data-fermer>Annuler</button><button class="bp" type="button" data-ok>Supprimer</button></div>');
      w2.el.querySelector('[data-ok]').addEventListener('click', function () {
        var d3 = donnees(); d3.produits = d3.produits.filter(function (x) { return x.id !== id; });
        if (enregistrer(d3)) { w2.fermer(); rendreTableau(); toast('Produit supprimé.'); }
      });
    }
  });

  var cloche = $('[data-cloche]');
  cloche.addEventListener('click', function (e) {
    e.stopPropagation();
    var a = $('[data-alertes]'); a.hidden = !a.hidden; cloche.setAttribute('aria-expanded', String(!a.hidden));
  });
  document.addEventListener('click', function (e) {
    var a = $('[data-alertes]');
    if (!a.hidden && !a.contains(e.target)) { a.hidden = true; cloche.setAttribute('aria-expanded', 'false'); }
  });

  /* Calcul du bénéfice */
  $('[data-form="calcul"]').addEventListener('submit', function (e) {
    e.preventDefault();
    var r = $('[data-resultat]'), cout = e.target.cout.value, vente = e.target.vente.value;
    r.hidden = false;
    if (cout === '' || vente === '') { r.className = 'fx-res err'; r.textContent = 'Remplis tous les champs'; return; }
    var b = Number(vente) - Number(cout);
    r.className = 'fx-res' + (b < 0 ? ' perte' : '');
    r.textContent = (b < 0 ? 'Perte : ' : 'Bénéfice : ') + fcfa(b) + ' FCFA';
  });

  /* Idées pour vendre */
  var IDEES = [
    'Fais une promo limitée 24h sur ton produit le plus vendu 🔥',
    'Publie un témoignage client avec photo 📸',
    'Fais une vidéo « avant/après » de ton produit 🎥',
    'Montre les coulisses de ton business 👀',
    'Fais un pack promo (2 produits à prix réduit) 💰',
    'Organise un petit jeu concours sur tes réseaux sociaux 🎁',
    'Partage ton histoire : pourquoi as-tu lancé ce business ? ✨',
    'Fais un tutoriel rapide sur comment utiliser ton produit 💡',
    'Offre une petite réduction aux 5 premières clientes de la journée 🏃‍♀️',
    'Remercie publiquement une cliente fidèle aujourd’hui ❤️',
    'Demande l’avis de tes clientes sur un futur produit 🤔',
    'Fais un live shopping pour présenter tes nouveautés 📱',
    'Propose une offre « Achetez-en 1, le 2ème à -50% » 🏷️',
    'Partage un conseil utile lié à ton domaine d’activité 🧠',
    'Crée un sentiment d’urgence : « Plus que 3 articles en stock ! » ⏳',
    'Mets en avant les bénéfices de ton produit, pas juste ses caractéristiques 🌟',
    'Collabore avec une autre entrepreneure pour un post croisé 🤝',
    'Offre la livraison gratuite pour tout achat aujourd’hui 🚚',
    'Montre comment ton produit résout un problème précis ✅',
    'Fais une liste de tes 3 produits préférés du moment ⭐',
    'Partage une citation inspirante qui te motive au quotidien 💪',
    'Explique comment tes produits sont fabriqués ou sélectionnés 🛠️',
    'Crée un sondage en story pour engager ta communauté 📊',
    'Propose un bonus gratuit (échantillon, guide PDF) pour chaque commande 🎀',
    'Fais un récapitulatif de tes meilleures ventes du mois 📈'
  ];
  var derniereIdee = -1;
  $('[data-idee-btn]').addEventListener('click', function () {
    var b = this, z = $('[data-idee]');
    b.disabled = true; z.className = 'fx-idee attente'; z.textContent = 'Je cherche une idée pour toi…';
    setTimeout(function () {
      var i; do { i = Math.floor(Math.random() * IDEES.length); } while (i === derniereIdee && IDEES.length > 1);
      derniereIdee = i; z.className = 'fx-idee'; z.textContent = IDEES[i]; b.disabled = false;
    }, 600);
  });

  /* Assistant : post prêt à publier */
  var MODELES = [
    '✨ NOUVEAUTÉ CHEZ {boutique} ✨\n\nDécouvre « {produit} » à seulement {prix} FCFA !\nQuantités limitées, réserve le tien dès maintenant 🛍️\n\n📲 Écris-moi en message privé pour commander.',
    '🔥 Notre best-seller : « {produit} » 🔥\n\nDéjà adopté par nos clientes, il n’attend plus que toi !\nPrix : {prix} FCFA\n\n💬 Commande en message privé, livraison rapide 🚚',
    '💛 Merci à toutes nos clientes !\n\nPour vous remercier, « {produit} » est disponible à {prix} FCFA cette semaine.\nPartage ce post à une amie qui va adorer 😍\n\n📩 Commandes en message privé.',
    '⏳ Plus que quelques pièces !\n\n« {produit} » – {prix} FCFA\nNe tarde pas, le stock part vite 🏃‍♀️\n\n👉 Réserve en message privé dès aujourd’hui.'
  ];
  var dernierModele = -1;
  $('[data-post-btn]').addEventListener('click', function () {
    var c = compteActif(), d = donnees(), zone = $('[data-post]');
    var p = d.produits.slice().sort(function (a, b) { return b.ventes - a.ventes; })[0];
    if (!p) { zone.hidden = false; zone.textContent = 'Ajoute d’abord un produit : je préparerai un post prêt à publier avec son nom et son prix.'; return; }
    var i; do { i = Math.floor(Math.random() * MODELES.length); } while (i === dernierModele);
    dernierModele = i;
    var texte = MODELES[i].replace('{boutique}', prenom(c.nom).toUpperCase()).replace('{produit}', p.nom).replace('{prix}', fcfa(p.prix));
    zone.hidden = false;
    zone.innerHTML = '<span data-texte></span><button type="button" data-copier>Copier le texte</button>';
    zone.querySelector('[data-texte]').textContent = texte;
    zone.querySelector('[data-copier]').addEventListener('click', function () {
      var ok = function () { toast('Texte copié : colle-le sur WhatsApp, Facebook ou Instagram 📲'); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texte).then(ok, function () { toast('Sélectionne le texte pour le copier.'); });
      else toast('Sélectionne le texte pour le copier.');
    });
  });

  /* Sauvegarde et restauration */
  $('[data-export]').addEventListener('click', function () {
    var c = compteActif(); if (!c) return;
    var contenu = JSON.stringify({ application: 'FEMCASH EXPRESS', version: 1, nom: c.nom, exporteLe: new Date().toISOString(), donnees: donnees() }, null, 2);
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([contenu], { type: 'application/json' }));
    a.download = 'femcash-express-sauvegarde-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    toast('Sauvegarde téléchargée.');
  });
  var fichier = $('[data-fichier]');
  $('[data-import]').addEventListener('click', function () { fichier.click(); });
  fichier.addEventListener('change', function () {
    var f = fichier.files[0]; if (!f) return;
    var lecteur = new FileReader();
    lecteur.onload = function () {
      try {
        var s = JSON.parse(lecteur.result), d = s && s.donnees;
        if (!d || !Array.isArray(d.produits) || !Array.isArray(d.commandes)) throw new Error('format');
        var propre = {
          produits: d.produits.map(function (p) { return { id: String(p.id || nouvelId()), nom: String(p.nom || 'Produit'), prix: Math.max(0, Number(p.prix) || 0), stock: Math.max(0, Math.round(Number(p.stock) || 0)), ventes: Math.max(0, Math.round(Number(p.ventes) || 0)), creeLe: Number(p.creeLe) || Date.now() }; }),
          commandes: d.commandes.map(function (o) { return { id: String(o.id || nouvelId()), cliente: String(o.cliente || 'Cliente Anonyme'), montant: Math.max(0, Number(o.montant) || 0), produit: String(o.produit || ''), statut: 'payé', date: Number(o.date) || Date.now() }; })
        };
        var w = fenetre('<h3>Importer cette sauvegarde ?</h3><p>' + propre.produits.length + ' produit(s) et ' + propre.commandes.length + ' commande(s). Elles remplaceront les données actuelles de ton espace.</p>' +
          '<div class="fx-modal-b"><button class="bs" type="button" data-fermer>Annuler</button><button class="bp" type="button" data-ok>Importer</button></div>');
        w.el.querySelector('[data-ok]').addEventListener('click', function () { if (enregistrer(propre)) { w.fermer(); rendreTableau(); toast('Sauvegarde importée.'); } });
      } catch (e) { toast('Ce fichier n’est pas une sauvegarde FEMCASH EXPRESS.'); }
      fichier.value = '';
    };
    lecteur.readAsText(f);
  });

  /* Pages légales */
  var LEGAL = {
    conditions: ['Conditions d’utilisation', '<p>FEMCASH EXPRESS est un outil gratuit proposé par l’Association des Jeunes Dames Entreprenantes (AJDE) pour aider les femmes entrepreneures à suivre leurs produits, leurs ventes et leurs revenus.</p><h4>Ton compte</h4><p>Ton compte est créé sur l’appareil que tu utilises. Garde ton code secret pour toi : toute personne qui connaît ton numéro et ton code sur cet appareil peut ouvrir ton espace.</p><h4>Tes données</h4><p>Tu es seule responsable des informations que tu enregistres. Les idées et conseils proposés sont des suggestions et ne remplacent pas un accompagnement personnalisé.</p><h4>Disponibilité</h4><p>L’AJDE améliore régulièrement l’application et peut en faire évoluer les fonctions. Pense à télécharger une sauvegarde de tes données.</p>'],
    confidentialite: ['Politique de confidentialité', '<p>FEMCASH EXPRESS fonctionne entièrement dans ton navigateur.</p><h4>Ce qui est enregistré</h4><p>Ton nom, ton numéro ou ton email, une empreinte chiffrée de ton code secret, tes produits et tes commandes. Tout est conservé uniquement sur cet appareil (stockage local du navigateur).</p><h4>Ce qui n’est pas fait</h4><p>Tes comptes, produits et commandes ne sont envoyés ni à l’AJDE ni à un serveur, et rien n’est revendu.</p><h4>L’Assistant Business</h4><p>Quand tu poses une question à l’Assistant Business, ta question, la discussion en cours et un résumé de tes chiffres (ton prénom, tes produits, prix, stocks et ventes) sont envoyés au service d’intelligence artificielle Gemini de Google pour obtenir la réponse. Avec l’offre gratuite utilisée par l’AJDE, Google peut utiliser ces échanges pour améliorer ses services : n’y écris pas d’informations sensibles (code secret, code Mobile Money, pièce d’identité). Ton numéro, ton email et ton code secret ne sont jamais envoyés.</p><h4>Supprimer tes données</h4><p>Effacer les données de navigation de ce site supprime ton espace. Télécharge une sauvegarde avant si tu veux les garder.</p><p>Une question : <a href="mailto:ajdeleadership@gmail.com">ajdeleadership@gmail.com</a>.</p>'],
    mentions: ['Mentions légales', '<p><b>Éditeur :</b> Association des Jeunes Dames Entreprenantes (AJDE), Bingerville, Abidjan, Côte d’Ivoire.</p><p><b>Contact :</b> <a href="mailto:ajdeleadership@gmail.com">ajdeleadership@gmail.com</a> · <a href="tel:+2250759333307">+225 07 59 33 33 07</a> (appel et WhatsApp).</p><p><b>Hébergement :</b> Vercel Inc., San Francisco, États-Unis.</p><p>Les textes, photos et logos sont la propriété de l’AJDE et ne peuvent pas être réutilisés sans son accord.</p>']
  };
  function legal(k) {
    var l = LEGAL[k]; if (!l) return;
    fenetre('<h3>' + l[0] + '</h3>' + l[1] + '<div class="fx-modal-b"><button class="bp" type="button" data-fermer>Fermer</button></div>', true);
  }

  /* Démarrage : une utilisatrice déjà connectée arrive sur son tableau de bord, comme dans l'application d'origine. */
  function depuisAdresse() {
    var h = location.hash;
    if (h === '#mon-espace' || (h !== '#inscription' && compteActif() && !document.getElementById(h.slice(1)))) afficher(compteActif() ? 'tableau' : 'inscription', false);
    else if (h === '#inscription') afficher(compteActif() ? 'tableau' : 'inscription', false);
    else afficher('accueil', false);
  }
  window.addEventListener('popstate', depuisAdresse);
  window.FEMCASH = { compte: compteActif, donnees: donnees, prenom: prenom, fcfa: fcfa, toast: toast, ouvrirNouveau: function () { var p = $('[data-panneau-ajout]'); if (p.hidden) $('[data-nouveau]').click(); } };
  depuisAdresse();
  if (location.hash && vue === 'accueil' && document.getElementById(location.hash.slice(1))) allerA(location.hash.slice(1));
})();
