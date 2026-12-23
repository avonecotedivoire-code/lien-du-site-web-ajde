/* Assistant Business de FEMCASH EXPRESS (application de l'AJDE).
   La fenêtre de discussion interroge /api/assistant (intelligence artificielle) quand ce service est configuré
   sur l'hébergement. Sinon, l'assistant répond avec ses fiches conseils intégrées, adaptées aux chiffres de l'utilisatrice. */
(function () {
  'use strict';
  var racine = document.getElementById('fx');
  var boite = racine && racine.querySelector('[data-chat]');
  if (!boite) return;
  var fil = boite.querySelector('[data-chat-fil]'), form = boite.querySelector('[data-chat-form]');
  var sugg = boite.querySelector('[data-chat-sugg]'), statut = boite.querySelector('[data-chat-statut]');
  var F = window.FEMCASH || {};
  var CLE = 'femcash:discussion';
  var historique = [];
  try { historique = JSON.parse(sessionStorage.getItem(CLE) || '[]'); } catch (e) { historique = []; }
  var modeIA = null; // null = pas encore essayé, true = service IA disponible, false = réponses intégrées
  var occupe = false, avant = null;

  function compte() { return F.compte ? F.compte() : null; }
  function prenom() { var c = compte(); return c && F.prenom ? F.prenom(c.nom) : ''; }
  function fcfa(n) { return F.fcfa ? F.fcfa(n) : String(Math.round(n)); }
  function sauver() { try { sessionStorage.setItem(CLE, JSON.stringify(historique.slice(-30))); } catch (e) {} }

  /* ---------- Chiffres de l'utilisatrice ---------- */
  function chiffres() {
    var c = compte(); if (!c || !F.donnees) return null;
    var d = F.donnees(), revenus = 0, clientes = {};
    d.commandes.forEach(function (o) { revenus += Number(o.montant) || 0; clientes[o.cliente.trim().toLowerCase()] = 1; });
    var tri = d.produits.slice().sort(function (a, b) { return b.ventes - a.ventes; });
    return {
      produits: d.produits, commandes: d.commandes, revenus: revenus, nbClientes: Object.keys(clientes).length,
      star: tri.filter(function (p) { return p.ventes > 0; })[0] || null,
      dormants: d.produits.filter(function (p) { return p.ventes === 0; }),
      bas: d.produits.filter(function (p) { return p.stock < 10; })
    };
  }
  function contexte() {
    var c = compte(), k = chiffres();
    if (!c || !k) return '';
    var lignes = ['Prénom : ' + F.prenom(c.nom), 'Revenus enregistrés : ' + fcfa(k.revenus) + ' FCFA', 'Commandes : ' + k.commandes.length, 'Clientes différentes : ' + k.nbClientes];
    k.produits.slice(0, 20).forEach(function (p) { lignes.push('Produit « ' + p.nom + ' » : prix ' + fcfa(p.prix) + ' FCFA, stock ' + p.stock + ', ventes ' + p.ventes); });
    return lignes.join('\n');
  }

  /* ---------- Réponses intégrées (sans intelligence artificielle) ---------- */
  var CONTACT = 'ajdeleadership@gmail.com ou le +225 07 59 33 33 07 (appel et WhatsApp)';
  var FICHES = [
    { mots: ['bonjour', 'bonsoir', 'salut', 'coucou', 'hello', 'bjr'], rep: function () {
      return 'Bonjour' + (prenom() ? ' ' + prenom() : '') + ' ! 😊 Je suis là pour t’aider à vendre plus et mieux gérer ton business. Pose-moi ta question : prix, clientes, publicité, stock, bénéfice, financement…'; } },
    { mots: ['merci', 'super', 'parfait', 'génial', 'genial', 'top'], rep: function () {
      return 'Avec plaisir ! 💛 N’hésite pas si tu as une autre question. Petit conseil : enregistre chaque vente dans ton tableau de bord, même les petites, pour voir ta vraie progression.'; } },
    { mots: ['analys', 'mes ventes', 'mon business', 'mes chiffres', 'bilan', 'comment je vais', 'situation', 'mes produits'], rep: function () {
      var k = chiffres();
      if (!k) return 'Pour analyser tes ventes, crée ton compte gratuit (bouton « Crée ton compte ») puis ajoute tes produits et tes ventes. Je pourrai alors te dire ce qui marche le mieux et quoi améliorer.';
      if (!k.produits.length) return prenom() + ', ton espace est encore vide. Ajoute d’abord tes produits avec « Nouveau produit » (nom, prix, stock). Ensuite, chaque fois que tu vends, clique sur « Vendre » : je pourrai analyser tes chiffres.';
      var t = 'Voici ton bilan, ' + prenom() + ' :\n• Revenus enregistrés : ' + fcfa(k.revenus) + ' FCFA\n• Commandes : ' + k.commandes.length + '\n• Clientes différentes : ' + k.nbClientes + '\n• Produits : ' + k.produits.length;
      if (k.star) t += '\n\n⭐ Ton produit star : « ' + k.star.nom + ' » (' + k.star.ventes + ' vente' + (k.star.ventes > 1 ? 's' : '') + '). Mets-le en avant dans tes statuts WhatsApp et fais-en ton produit d’appel.';
      if (k.dormants.length) t += '\n\n💤 Pas encore vendu : ' + k.dormants.slice(0, 3).map(function (p) { return '« ' + p.nom + ' »'; }).join(', ') + '. Essaie un pack avec ton produit star ou une vidéo qui montre son utilisation.';
      if (k.bas.length) t += '\n\n📦 Stock à surveiller : ' + k.bas.slice(0, 3).map(function (p) { return '« ' + p.nom + ' » (' + p.stock + ')'; }).join(', ') + '. Réapprovisionne avant de lancer une promo.';
      if (k.commandes.length && k.nbClientes < k.commandes.length) t += '\n\n💛 Certaines clientes reviennent : remercie-les et propose-leur une petite surprise pour les fidéliser.';
      return t; } },
    { mots: ['prix', 'tarif', 'combien vendre', 'fixer', 'cher', 'marge'], rep: function () {
      return 'Pour fixer un bon prix, fais ce calcul simple :\n1. Additionne tous tes coûts pour un produit : achat ou matières, emballage, transport, part de la livraison.\n2. Ajoute ta marge : vise au moins 30 à 50 % du coût pour vivre de ton travail.\n3. Compare avec les prix du marché autour de toi : si tu es plus chère, explique pourquoi (qualité, fait main, livraison rapide…).\n\nExemple : coût 3 000 FCFA + 50 % de marge = 4 500 FCFA → tu peux afficher 4 500 ou 5 000 FCFA.\n\n👉 Utilise l’outil « Calcul du bénéfice » de ton tableau de bord pour vérifier ton gain.'; } },
    { mots: ['bénéfice', 'benefice', 'profit', 'gagner', 'rentab', 'perte'], rep: function () {
      return 'Ton bénéfice = prix de vente − tous tes coûts (achat, emballage, transport, livraison, publicité).\n\nPour l’augmenter :\n• vends des packs (2 ou 3 produits) pour augmenter le panier moyen ;\n• achète en plus grande quantité pour payer moins cher ;\n• évite les remises trop fortes : préfère offrir un petit cadeau ;\n• note aussi tes dépenses pour connaître ton vrai gain.\n\n👉 L’outil « Calcul du bénéfice » de ton tableau de bord te donne le résultat en un clic.'; } },
    { mots: ['client', 'plus de client', 'nouvelles client', 'vendre plus', 'attirer', 'trouver', 'prospect', 'acheteu'], rep: function () {
      var k = chiffres();
      return 'Pour trouver plus de clientes :\n1. Publie chaque jour dans tes statuts WhatsApp : photo nette, prix, et « écris-moi pour commander ».\n2. Demande à tes clientes satisfaites un témoignage (photo ou vocal) et partage-le.\n3. Propose une petite récompense quand une cliente te recommande à une amie.\n4. Rejoins les groupes Facebook de ton quartier ou de ta ville et présente tes produits.\n5. Réponds vite aux messages : une cliente qui attend va ailleurs.' +
        (k && k.star ? '\n\n⭐ Commence par mettre en avant « ' + k.star.nom + ' », c’est ce qui se vend le mieux chez toi.' : ''); } },
    { mots: ['fidél', 'fidel', 'revenir', 'garder'], rep: function () {
      return 'Pour que tes clientes reviennent :\n• enregistre leur nom à chaque vente (bouton « Vendre ») pour savoir qui revient ;\n• envoie un petit message de remerciement après l’achat ;\n• offre un bonus à la 5e commande (échantillon, livraison gratuite) ;\n• préviens tes meilleures clientes en premier quand tu as des nouveautés ;\n• souhaite-leur leur anniversaire si tu le connais 🎂.'; } },
    { mots: ['post', 'publication', 'facebook', 'instagram', 'tiktok', 'réseaux', 'reseaux', 'statut', 'whatsapp', 'publicité', 'publicite', 'pub', 'marketing', 'communic'], rep: function () {
      var k = chiffres(), p = k && (k.star || k.produits[0]);
      var texte = p ? '✨ « ' + p.nom + ' » est disponible à ' + fcfa(p.prix) + ' FCFA !\nQuantités limitées, réserve le tien dès maintenant 🛍️\n📲 Écris-moi en privé pour commander.' : '✨ NOUVEAUTÉ ✨\n[Nom du produit] est disponible à [prix] FCFA !\nQuantités limitées, réserve le tien 🛍️\n📲 Écris-moi en privé pour commander.';
      return 'Voici un post prêt à publier sur WhatsApp, Facebook ou Instagram :\n\n' + texte + '\n\nConseils :\n• une photo nette, à la lumière du jour ;\n• publie le soir entre 18 h et 21 h, quand les gens sont sur leur téléphone ;\n• alterne : produit, témoignage, coulisses, astuce utile ;\n• une courte vidéo attire plus qu’une photo.'; } },
    { mots: ['stock', 'rupture', 'approvision', 'inventaire', 'marchandise'], rep: function () {
      var k = chiffres();
      return 'Pour bien gérer ton stock :\n• note ton stock dans FEMCASH EXPRESS : il baisse tout seul à chaque vente ;\n• la cloche 🔔 te prévient quand il reste moins de 10 pièces ;\n• recommande en priorité ce qui se vend le plus ;\n• évite de stocker beaucoup un produit qui ne bouge pas : fais d’abord une promo.' +
        (k && k.bas.length ? '\n\n📦 En ce moment, surveille : ' + k.bas.slice(0, 3).map(function (p) { return '« ' + p.nom + ' » (' + p.stock + ')'; }).join(', ') + '.' : ''); } },
    { mots: ['financ', 'crédit', 'credit', 'prêt', 'pret', 'capital', 'investi', 'subvention', 'banque', 'microfinance', 'argent pour'], rep: function () {
      return 'Pistes pour financer ton activité :\n• commence petit et réinvestis une partie de chaque bénéfice ;\n• les tontines et l’épargne en groupe aident à constituer un capital ;\n• les institutions de microfinance proposent des petits crédits aux femmes entrepreneures ;\n• surveille les appels à projets et programmes d’accompagnement pour femmes.\n\nAvant un crédit, montre des chiffres clairs : tes ventes enregistrées dans FEMCASH EXPRESS sont une bonne base.\n\nL’AJDE partage aussi des opportunités de financement et de visibilité : ' + CONTACT + '.'; } },
    { mots: ['mobile money', 'paiement', 'payer', 'orange money', 'mtn', 'moov', 'wave', 'encaisser'], rep: function () {
      return 'Pour encaisser facilement :\n• propose plusieurs moyens : espèces, Orange Money, MTN MoMo, Moov Money, Wave ;\n• demande un acompte (par exemple 50 %) pour les commandes sur mesure ;\n• garde la preuve de chaque paiement reçu ;\n• enregistre la vente dans FEMCASH EXPRESS dès que l’argent est reçu.'; } },
    { mots: ['livr', 'expédi', 'expedi', 'colis', 'transport'], rep: function () {
      return 'Pour la livraison :\n• travaille avec un ou deux livreurs de confiance et fixe un prix par zone ;\n• annonce clairement les frais et les délais avant la commande ;\n• demande le paiement avant l’envoi ou à la livraison selon la confiance ;\n• un emballage soigné donne envie de recommander.'; } },
    { mots: ['commencer', 'démarrer', 'demarrer', 'lancer', 'idée de business', 'idee de business', 'quoi vendre', 'débuter', 'debuter'], rep: function () {
      return 'Pour lancer ton business :\n1. Pars de ce que tu sais faire et de ce que les gens autour de toi achètent souvent.\n2. Teste avec un petit stock avant d’investir beaucoup.\n3. Fixe tes prix avec tous tes coûts + ta marge.\n4. Fais-toi connaître : statuts WhatsApp, bouche-à-oreille, groupes Facebook.\n5. Note chaque vente dès le premier jour dans FEMCASH EXPRESS.\n\nL’AJDE accompagne les femmes entrepreneures avec des formations et un réseau : ' + CONTACT + '.'; } },
    { mots: ['dépense', 'depense', 'compta', 'gérer mon argent', 'gerer mon argent', 'épargn', 'epargn', 'budget'], rep: function () {
      return 'Pour bien gérer ton argent :\n• sépare l’argent du business et l’argent de la maison ;\n• verse-toi un « salaire » fixe plutôt que de piocher dans la caisse ;\n• note toutes tes dépenses (achats, transport, crédit téléphone pour le business) ;\n• mets de côté une partie de chaque bénéfice pour réinvestir.\n\nFEMCASH EXPRESS suit tes ventes ; garde tes dépenses dans un carnet à côté.'; } },
    { mots: ['ajde', 'association', 'adhésion', 'adhesion', 'adhérer', 'adherer', 'rejoindre', 'membre', 'formation'], rep: function () {
      return 'L’AJDE (Association des Jeunes Dames Entreprenantes) accompagne les femmes entrepreneures : formations, expositions-ventes, visibilité et réseau.\n\nLe droit d’adhésion est de 5 000 FCFA, à payer une seule fois, puis tu intègres le groupe WhatsApp de l’AJDE. Clique sur « Nous rejoindre » sur la page d’accueil du site.\n\nContact : ' + CONTACT + '.'; } },
    { mots: ['application', 'appli', 'utiliser', 'ajouter un produit', 'enregistrer', 'comment marche', 'sauvegard', 'mot de passe', 'code secret', 'compte'], rep: function () {
      return 'Utiliser FEMCASH EXPRESS :\n• « Nouveau produit » : ajoute nom, prix et stock ;\n• « Vendre » : enregistre une vente (le stock baisse tout seul) ;\n• les 4 chiffres en haut montrent tes revenus, produits, commandes et clientes ;\n• « Calcul du bénéfice » et « Idées pour vendre » t’aident au quotidien ;\n• tes données restent sur ton téléphone : télécharge une sauvegarde de temps en temps.\n\nCode oublié ? Il ne peut pas être récupéré : crée un nouveau compte et importe ta dernière sauvegarde.'; } },
    { mots: ['contact', 'téléphone', 'telephone', 'numéro', 'numero', 'joindre', 'appeler', 'humain'], rep: function () {
      return 'Tu peux joindre l’équipe de l’AJDE : ' + CONTACT + '.'; } }
  ];
  function reponseLocale(q) {
    var t = q.toLowerCase(), meilleure = null, score = 0;
    FICHES.forEach(function (f) {
      var s = f.mots.reduce(function (n, m) { return n + (t.indexOf(m) > -1 ? m.length : 0); }, 0);
      if (s > score) { score = s; meilleure = f; }
    });
    if (meilleure) return meilleure.rep();
    return 'Je n’ai pas toutes les informations pour bien répondre à ça. Je peux t’aider sur : les prix et le bénéfice, trouver et fidéliser des clientes, les posts pour WhatsApp et Facebook, le stock, le financement, la livraison et l’utilisation de FEMCASH EXPRESS.\n\nPour une question précise, l’équipe de l’AJDE est joignable : ' + CONTACT + '.';
  }

  /* ---------- Affichage ---------- */
  function bulle(role, texte) {
    var b = document.createElement('div');
    b.className = 'fx-msg ' + (role === 'user' ? 'moi' : 'bot');
    b.textContent = texte;
    fil.appendChild(b); fil.scrollTop = fil.scrollHeight;
    return b;
  }
  var SUGG = ['Analyse mes ventes', 'Comment fixer mes prix ?', 'Comment trouver plus de clientes ?', 'Écris-moi un post WhatsApp', 'Comment gérer mon stock ?', 'Comment financer mon activité ?', 'Comment rejoindre l’AJDE ?'];
  function suggestions() {
    sugg.innerHTML = '';
    SUGG.forEach(function (s) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = s;
      b.addEventListener('click', function () { envoyer(s); });
      sugg.appendChild(b);
    });
  }
  function accueil() {
    return 'Bonjour' + (prenom() ? ' ' + prenom() : '') + ' ! 👋 Je suis l’assistant business de FEMCASH EXPRESS. Pose-moi tes questions sur tes prix, tes clientes, tes publications, ton stock ou le financement de ton activité.' +
      (compte() ? ' Je peux aussi analyser les ventes de ton tableau de bord.' : '');
  }
  function remplir() {
    fil.innerHTML = '';
    bulle('assistant', accueil());
    historique.forEach(function (m) { bulle(m.role, m.content); });
  }
  function ouvrir() {
    avant = document.activeElement;
    remplir(); suggestions();
    boite.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    setTimeout(function () { form.q.focus(); }, 50);
  }
  function fermer() {
    boite.hidden = true;
    document.documentElement.style.overflow = '';
    if (avant && avant.focus) avant.focus();
  }

  /* ---------- Envoi ---------- */
  function demanderIA() {
    var ctrl = window.AbortController ? new AbortController() : null;
    var minuteur = ctrl ? setTimeout(function () { ctrl.abort(); }, 30000) : null;
    return fetch('/api/assistant', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctrl ? ctrl.signal : undefined,
      body: JSON.stringify({ messages: historique.slice(-12), contexte: contexte() })
    }).then(function (r) {
      clearTimeout(minuteur);
      if (r.status === 429) return { limite: true };
      if (!r.ok) throw new Error('indisponible');
      return r.json();
    }).catch(function (e) { clearTimeout(minuteur); throw e; });
  }
  function envoyer(texte) {
    texte = String(texte || '').trim().slice(0, 800);
    if (!texte || occupe) return;
    occupe = true;
    historique.push({ role: 'user', content: texte }); sauver();
    bulle('user', texte);
    form.q.value = '';
    var attente = bulle('assistant', 'J’écris…'); attente.classList.add('ecrit');
    var fin = function (rep) {
      attente.remove(); bulle('assistant', rep);
      historique.push({ role: 'assistant', content: rep }); sauver();
      occupe = false; form.q.focus();
    };
    var local = function () { setTimeout(function () { fin(reponseLocale(texte)); }, 500); };
    if (modeIA === false) return local();
    demanderIA().then(function (d) {
      if (d && d.limite) return fin('Tu as posé beaucoup de questions d’un coup 😊 Patiente quelques minutes, puis réessaie.');
      if (d && d.reponse) { modeIA = true; statut.textContent = 'Assistant IA en ligne · répond à tes questions business'; return fin(d.reponse); }
      throw new Error('vide');
    }).catch(function () { modeIA = false; local(); });
  }

  form.addEventListener('submit', function (e) { e.preventDefault(); envoyer(form.q.value); });
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-chat-ouvrir]');
    if (t) { e.preventDefault(); ouvrir(); return; }
    if (e.target.closest('[data-chat-fermer]') || e.target === boite) fermer();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !boite.hidden) fermer(); });
  if (location.hash === '#assistant') ouvrir();
})();
