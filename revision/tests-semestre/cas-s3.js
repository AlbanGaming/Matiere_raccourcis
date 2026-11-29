/* ====== CAS PRATIQUES GÉNÉRÉS — S3 ======
   Situations tirées au hasard à chaque passage : on apprend la méthode, pas la réponse. */
(function () {
  const S = window.TESTS.S3, add = q => S.questions.push(Object.assign(q, { cas: true }));
  const uniq = a => a.filter((x, i) => a.indexOf(x) === i);
  const qcm = (q, good, bad, e, code) => ({ t: 'qcm', q, o: uniq([good, ...bad.filter(b => b !== good)]).slice(0, 4), a: 0, e, code });
  const mix = (a, R) => R.shuffle(a);
  const r2 = x => Math.round(x * 100) / 100;
  const comb = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };

  /* ---------------- COO / UML ---------------- */
  add({ m: 'coo', gen: R => {
    const C = R.pick([
      ['Pour <b>Payer sa commande</b>, le client doit obligatoirement <b>S\'authentifier</b>.', 'Payer sa commande', 'S\'authentifier', 'inc'],
      ['Pendant <b>Passer une commande</b>, le client peut éventuellement <b>Ajouter un code promo</b>.', 'Passer une commande', 'Ajouter un code promo', 'ext'],
      ['<b>Retirer de l\'argent</b> exige toujours de <b>Vérifier le code PIN</b>.', 'Retirer de l\'argent', 'Vérifier le code PIN', 'inc'],
      ['Lors de <b>Réserver un vol</b>, l\'utilisateur peut, s\'il le souhaite, <b>Choisir son siège</b>.', 'Réserver un vol', 'Choisir son siège', 'ext'],
      ['<b>Emprunter un livre</b> passe toujours par <b>Vérifier l\'abonnement</b>.', 'Emprunter un livre', 'Vérifier l\'abonnement', 'inc'],
      ['En cas de stock insuffisant, <b>Valider le panier</b> peut déclencher <b>Proposer un produit similaire</b>.', 'Valider le panier', 'Proposer un produit similaire', 'ext'],
      ['<b>Payer par carte</b> est une façon particulière de <b>Payer</b>.', 'Payer', 'Payer par carte', 'gen'],
    ]);
    const [txt, base, sub, k] = C, F = {
      inc: `« include » : flèche de ${base} vers ${sub}`, ext: `« extend » : flèche de ${sub} vers ${base}`, gen: `Généralisation : ${sub} hérite de ${base}`,
      inc2: `« include » : flèche de ${sub} vers ${base}`, ext2: `« extend » : flèche de ${base} vers ${sub}` };
    return qcm(txt + ' Comment le modéliser dans le diagramme de cas d\'utilisation ?', F[k], R.shuffle(Object.keys(F).filter(x => x !== k)).map(x => F[x]), 'include : le sous-cas est TOUJOURS exécuté (flèche du cas de base vers le cas inclus). extend : comportement OPTIONNEL (flèche de l\'extension vers le cas de base). Généralisation : variante d\'un même cas.');
  } });
  add({ m: 'coo', gen: R => {
    const P = R.pick([['Client', 'Commande'], ['Enseignant', 'Module'], ['Auteur', 'Livre'], ['Joueur', 'Partie'], ['Médecin', 'Consultation'], ['Agence', 'Voiture']]), M = R.pick([['0..1', 'au plus un(e)'], ['1', 'exactement un(e)'], ['0..*', 'zéro, un(e) ou plusieurs'], ['1..*', 'au moins un(e)']]);
    return qcm(`« Un${'Enseignant Auteur Joueur Médecin Client'.includes(P[0]) ? '' : 'e'} ${P[0]} est lié${'Enseignant Auteur Joueur Médecin Client'.includes(P[0]) ? '' : 'e'} à <b>${M[1]}</b> ${P[1]}. » Quelle multiplicité écrit-on, et à quelle extrémité de l'association ?`, `${M[0]} côté ${P[1]}`, [`${M[0]} côté ${P[0]}`, ...['0..1', '1', '0..*', '1..*'].filter(x => x !== M[0]).map(x => `${x} côté ${P[1]}`)], 'En UML, la multiplicité se lit à l\'extrémité opposée : on écrit côté ' + P[1] + ' combien de ' + P[1] + ' sont liés à UN ' + P[0] + '. (C\'est l\'inverse des cardinalités Merise.)');
  } });

  /* ---------------- RÉSEAU R3.06 ---------------- */
  const mask = p => [0, 1, 2, 3].map(i => 256 - 2 ** (8 - Math.max(0, Math.min(8, p - 8 * i)))).map(x => x === 256 ? 0 : x).join('.');
  const wild = p => mask(p).split('.').map(x => 255 - x).join('.');
  add({ m: 'res', gen: R => {
    const p = R.pick([24, 25, 26, 27, 28, 29, 30]), a = R.rnd(1, 30), b = R.rnd(0, 255), size = 2 ** (32 - p), net = p >= 24 ? R.rnd(0, 256 / size - 1) * size : 0, nh = `10.${a}.${(b + 1) % 256}.2`, R2 = R.pick(['R2', 'R3', 'RB']);
    return { t: 'fill', q: `Sur R1, ajoute une route statique vers le réseau <b>192.168.${b}.${net}/${p}</b>, joignable par le routeur ${R2} (${nh}).`, code: `R1(config)# [[ip route]] 192.168.${b}.${net} [[${mask(p)}]] [[${nh}]]`, e: 'ip route <réseau> <masque> <adresse du prochain saut>.' };
  } });
  add({ m: 'res', gen: R => {
    const p = R.pick([8, 16, 24, 26, 27, 28, 30]), id = R.rnd(1, 99), area = R.pick([0, 0, 1, 2]), net = p === 8 ? `10.0.0.0` : p === 16 ? `172.${R.rnd(16, 31)}.0.0` : `192.168.${R.rnd(0, 255)}.${p === 24 ? 0 : R.rnd(0, 256 / 2 ** (32 - p) - 1) * 2 ** (32 - p)}`;
    return { t: 'fill', q: `Active OSPF (processus ${id}) sur le réseau <b>${net}/${p}</b>, aire ${area}.`, code: `R1(config)# router ospf ${id}\nR1(config-router)# [[network]] ${net} [[${wild(p)}]] [[area]] [[${area}]]`, e: 'OSPF utilise le masque inversé : 255.255.255.255 − masque.' };
  } });
  add({ m: 'res', gen: R => {
    const C = R.pick([['O', 'apprise par OSPF', 110], ['S', 'statique', 1], ['C', 'directement connectée', 0], ['R', 'apprise par RIP', 120]]), n = `192.168.${R.rnd(0, 255)}.0/24`, nh = `10.0.${R.rnd(0, 9)}.${R.rnd(1, 9)}`, met = R.rnd(2, 200);
    const line = C[0] === 'C' ? `C    ${n} is directly connected, GigabitEthernet0/${R.rnd(0, 2)}` : `${C[0]}    ${n} [${C[2]}/${C[0] === 'S' ? 0 : met}] via ${nh}, GigabitEthernet0/${R.rnd(0, 2)}`;
    const ask = C[0] === 'C' ? 'type' : R.pick(['type', 'ad']);
    return ask === 'type'
      ? qcm('Dans <code>show ip route</code>, comment cette route a-t-elle été apprise ?', C[1], ['apprise par OSPF', 'statique', 'directement connectée', 'apprise par RIP', 'route par défaut'].filter(x => x !== C[1]).slice(0, 3), 'C connectée · S statique · O OSPF · R RIP · * candidate par défaut.', line)
      : { t: 'num', q: 'Quelle est la distance administrative de cette route ?', code: line, a: C[2], tol: 0, e: 'Entre crochets : [distance administrative / métrique].' };
  } });
  add({ m: 'res', gen: R => {
    const C = R.pick([['le serveur web (HTTPS)', '443/tcp|443|https'], ['les connexions SSH', '22/tcp|22|ssh'], ['le serveur DNS', '53|53/udp|dns'], ['le serveur web non chiffré', '80/tcp|80|http'], ['le serveur MySQL', '3306/tcp|3306|mysql']]), act = R.pick([['Autorise', 'allow'], ['Bloque', 'deny']]);
    return { t: 'fill', q: `${act[0]} ${C[0]} dans le pare-feu ufw.`, code: `sudo ufw [[${act[1]}]] [[${C[1]}]]` };
  } });

  /* ---------------- PROBABILITÉS ---------------- */
  add({ m: 'proba', gen: R => {
    const prev = R.pick([0.5, 1, 2, 5, 10]), se = R.pick([90, 95, 98, 99]), sp = R.pick([90, 95, 97, 99]), ctx = R.pick(['Un test de dépistage d\'une maladie', 'Un antivirus (le « malade » est un fichier infecté)', 'Un filtre anti-spam (le « malade » est un spam)', 'Un détecteur de fraude bancaire (le « malade » est une fraude)']);
    const p = prev / 100, s = se / 100, f = 1 - sp / 100, post = s * p / (s * p + f * (1 - p));
    return { t: 'num', u: '%', q: `${ctx} : ${prev} % des cas sont positifs en réalité. Le test détecte ${se} % des vrais positifs et donne ${100 - sp} % de fausses alertes sur les négatifs. Le test sonne : probabilité que ce soit <b>vraiment</b> un positif ? (en %, arrondi à 0,1)`, a: Math.round(post * 1000) / 10, tol: 0.1, e: `Bayes : P(M|+) = ${s}×${p} / (${s}×${p} + ${r2(f)}×${r2(1 - p)}) ≈ ${(post * 100).toFixed(1)} %. Avec une maladie rare, la plupart des alertes sont fausses.` };
  } });
  add({ m: 'proba', gen: R => {
    const C = R.pick([
      [`On lance ${R.rnd(5, 20)} fois un dé et on compte les 6.`, 'Binomiale'], [`Sur ${R.rnd(20, 50)} pièces dont ${R.rnd(2, 8)} défectueuses, on en prélève ${R.rnd(3, 6)} <b>sans remise</b> et on compte les défectueuses.`, 'Hypergéométrique'],
      [`On compte le nombre d'appels reçus par un standard en une heure (en moyenne ${R.rnd(3, 15)}).`, 'Poisson'], ['On tire une carte au hasard dans un jeu et on regarde si c\'est un cœur (une seule épreuve).', 'Bernoulli'],
      [`On compte les requêtes en erreur parmi ${R.rnd(100, 1000)} requêtes indépendantes, chacune échouant avec probabilité ${R.pick([0.01, 0.02, 0.05])}.`, 'Binomiale'],
      [`On choisit au hasard un nombre entier entre 1 et ${R.rnd(6, 20)}, chaque valeur ayant la même chance.`, 'Uniforme discrète'],
    ]);
    return qcm(C[0] + ' Quelle loi suit la variable ?', C[1], ['Binomiale', 'Hypergéométrique', 'Poisson', 'Bernoulli', 'Uniforme discrète'].filter(x => x !== C[1]).sort(() => Math.random() - .5).slice(0, 3), 'Binomiale : n épreuves indépendantes identiques (avec remise). Hypergéométrique : tirages sans remise. Poisson : nombre d\'événements rares sur une durée. Bernoulli : une seule épreuve.');
  } });
  add({ m: 'proba', gen: R => {
    const n = R.rnd(4, 10), k = R.rnd(1, Math.min(4, n)), p = R.pick([0.1, 0.2, 0.25, 0.3, 0.5]), ctx = R.pick(['un QCM où l\'on répond au hasard', 'des pièces produites indépendamment', 'des tirs au but', 'des paquets réseau envoyés']);
    const v = comb(n, k) * p ** k * (1 - p) ** (n - k);
    return { t: 'num', q: `X suit B(${n} ; ${String(p).replace('.', ',')}) (${ctx}). Calcule P(X = ${k}) (arrondi à 0,001).`, a: Math.round(v * 1000) / 1000, tol: 0.001, e: `C(${n},${k}) × ${p}^${k} × ${r2(1 - p)}^${n - k} = ${comb(n, k)} × … ≈ ${v.toFixed(4)}.` };
  } });
  add({ m: 'proba', gen: R => {
    const N = R.rnd(10, 20), K = R.rnd(3, 6), n = R.rnd(2, 4), k = R.rnd(0, Math.min(n, K)), ctx = R.pick([[`${N} clés USB dont ${K} sont vérolées`, 'vérolées'], [`${N} étudiants dont ${K} redoublants`, 'redoublants'], [`${N} ampoules dont ${K} défectueuses`, 'défectueuses']]);
    const v = comb(K, k) * comb(N - K, n - k) / comb(N, n);
    return { t: 'num', q: `Parmi ${ctx[0]}, on en choisit ${n} au hasard, sans remise. Probabilité d'en avoir exactement ${k} ${k > 1 ? ctx[1] : ctx[1].replace(/s$/, '')} ? (arrondi à 0,001)`, a: Math.round(v * 1000) / 1000, tol: 0.001, e: `Hypergéométrique : C(${K},${k}) × C(${N - K},${n - k}) / C(${N},${n}) = ${comb(K, k)} × ${comb(N - K, n - k)} / ${comb(N, n)}.` };
  } });

  /* ---------------- PL/SQL ---------------- */
  add({ m: 'plsql', gen: R => {
    const C = R.pick([
      ['Avant chaque modification d\'un produit, refuser un prix négatif (RAISE_APPLICATION_ERROR).', 'BEFORE', 'UPDATE', true, 'produit'],
      ['Après chaque nouvelle commande insérée, ajouter une ligne dans la table historique.', 'AFTER', 'INSERT', true, 'commande'],
      ['Avant toute insertion d\'un client, mettre son nom en majuscules (:NEW.nom := UPPER(:NEW.nom)).', 'BEFORE', 'INSERT', true, 'client'],
      ['Après chaque suppression d\'un employé, archiver ses anciennes valeurs (:OLD).', 'AFTER', 'DELETE', true, 'employe'],
      ['Une seule fois par requête UPDATE sur la table salaire, écrire « mise à jour faite » dans un journal.', 'AFTER', 'UPDATE', false, 'salaire'],
      ['Avant chaque modification d\'une note, vérifier qu\'elle reste entre 0 et 20.', 'BEFORE', 'UPDATE', true, 'note'],
      ['Après chaque insertion d\'une ligne de vente, diminuer le stock du produit vendu.', 'AFTER', 'INSERT', true, 'ligne_vente'],
    ]);
    return { t: 'fill', q: 'Écris l\'en-tête du trigger : ' + C[0], code: `CREATE OR REPLACE TRIGGER trg_${C[4]}\n[[${C[1]}]] [[${C[2]}]] ON ${C[4]}\n${C[3] ? '[[FOR EACH ROW]]' : '-- (niveau instruction : pas de FOR EACH ROW)'}\nBEGIN ... END;`, e: 'BEFORE pour vérifier ou modifier :NEW avant l\'écriture ; AFTER pour réagir (journal, historique, autre table). FOR EACH ROW dès qu\'on agit ligne par ligne ou qu\'on lit :NEW / :OLD.' };
  } });
  add({ m: 'plsql', gen: R => {
    const C = R.pick([
      [`<code>SELECT ${R.pick(['nom', 'email', 'prix', 'libelle'])} INTO v_x FROM ${R.pick(['client', 'produit', 'fournisseur'])} WHERE id = ${R.rnd(900, 9999)};</code> (aucune ligne n'a cet id)`, 'NO_DATA_FOUND'],
      [`<code>SELECT nom INTO v_nom FROM ${R.pick(['client', 'etudiant', 'employe'])} WHERE ville = '${R.pick(['Reims', 'Troyes', 'Épernay', 'Lille'])}';</code> (${R.rnd(2, 80)} lignes correspondent)`, 'TOO_MANY_ROWS'],
      [`<code>v_moy := v_total / v_nb;</code> alors que v_nb vaut 0 (aucune ${R.pick(['note', 'vente', 'commande'])} trouvée)`, 'ZERO_DIVIDE'],
      [`<code>INSERT INTO ${R.pick(['client', 'produit', 'compte'])}(id, …) VALUES (${R.rnd(1, 500)}, …);</code> alors que cet id existe déjà (clé primaire)`, 'DUP_VAL_ON_INDEX'],
      [`<code>SELECT prix INTO v_prix FROM produit WHERE categorie = '${R.pick(['clavier', 'souris', 'écran'])}';</code> sur une table qui contient ${R.rnd(0, 1) ? 'plusieurs produits de cette catégorie' : 'zéro produit de cette catégorie'}`, null],
      ['<code>v_n := TO_NUMBER(\'douze\');</code>', 'VALUE_ERROR|INVALID_NUMBER'],
    ]);
    if (!C[1]) C[1] = C[0].includes('plusieurs produits') ? 'TOO_MANY_ROWS' : 'NO_DATA_FOUND';
    const al = C[1].split('|');
    return { t: 'fill', q: `Quelle exception est levée par : ${C[0]} ?`, code: `EXCEPTION\n  WHEN [[${C[1]}]] THEN\n    DBMS_OUTPUT.PUT_LINE('Erreur gérée');`, e: `Ici : ${al[0]}. NO_DATA_FOUND : aucune ligne · TOO_MANY_ROWS : plusieurs lignes pour un INTO · ZERO_DIVIDE · DUP_VAL_ON_INDEX : doublon sur clé unique.` };
  } });
  add({ m: 'plsql', gen: R => {
    const u = R.pick(['dupont', 'stagiaire', 'app_web', 'compta']), t = R.pick(['produit', 'facture', 'client', 'commande']), P = R.pick([['lire', 'SELECT'], ['ajouter des lignes dans', 'INSERT'], ['modifier', 'UPDATE'], ['supprimer des lignes de', 'DELETE']]), give = R.pick([true, false]);
    return { t: 'fill', q: `${give ? 'Donne' : 'Retire'} à l'utilisateur <b>${u}</b> le droit de ${P[0]} la table <b>${t}</b>.`, code: `[[${give ? 'GRANT' : 'REVOKE'}]] [[${P[1]}]] ON ${t} [[${give ? 'TO' : 'FROM'}]] ${u};`, e: 'GRANT … ON … TO … · REVOKE … ON … FROM …' };
  } });

  /* ---------------- SYMFONY / DOCTRINE ---------------- */
  add({ m: 'symfony', gen: R => {
    const C = R.pick([
      ['Plusieurs <b>Articles</b> appartiennent à une même <b>Catégorie</b>.', 'Article', 'ManyToOne'], ['Une <b>Catégorie</b> regroupe plusieurs <b>Articles</b>.', 'Catégorie', 'OneToMany'],
      ['Un <b>Étudiant</b> suit plusieurs <b>Cours</b> et un cours a plusieurs étudiants.', 'Étudiant', 'ManyToMany'], ['Un <b>Utilisateur</b> a exactement un <b>Profil</b>, et un profil appartient à un seul utilisateur.', 'Utilisateur', 'OneToOne'],
      ['Chaque <b>Commentaire</b> est écrit par un seul <b>Utilisateur</b>, qui peut en écrire beaucoup.', 'Commentaire', 'ManyToOne'], ['Un <b>Film</b> a plusieurs <b>Acteurs</b>, qui jouent dans plusieurs films.', 'Film', 'ManyToMany'],
      ['Une <b>Commande</b> contient plusieurs <b>Lignes</b> ; chaque ligne appartient à une commande.', 'Commande', 'OneToMany'],
    ]);
    return qcm(C[0] + ` Côté entité <b>${C[1]}</b>, quel type de relation choisir dans make:entity ?`, C[2], ['ManyToOne', 'OneToMany', 'ManyToMany', 'OneToOne'].filter(x => x !== C[2]), 'On lit depuis l\'entité où l\'on se place : « plusieurs de moi pour un de l\'autre » = ManyToOne (c\'est ce côté qui porte la clé étrangère).');
  } });
  add({ m: 'symfony', gen: R => {
    const ent = R.pick(['produit', 'article', 'film', 'joueur']), id = R.rnd(1, 999), slug = R.pick(['clavier-rgb', 'mon-premier-post', 'inception', 'zidane']), form = R.pick(['id', 'slug', 'edit']);
    const route = form === 'id' ? `/${ent}/{id}` : form === 'slug' ? `/${ent}/{id}/{slug}` : `/${ent}/{id}/edit`, url = form === 'id' ? `/${ent}/${id}` : form === 'slug' ? `/${ent}/${id}/${slug}` : `/${ent}/${id}/edit`;
    return qcm(`Contrôleur : <code>#[Route('${route}', name: '${ent}_${form === 'edit' ? 'edit' : 'show'}')]</code>. Quelle URL déclenche cette action ?`, url, [`/${ent}_${form === 'edit' ? 'edit' : 'show'}/${id}`, `/${ent}?id=${id}`, `/${ent}s/${id}${form === 'id' ? '' : form === 'slug' ? '/' + slug : '/edit'}`, `/${ent}/{${id}}`], 'Le chemin de la route est l\'URL ; les {paramètres} sont remplacés par des valeurs. Le name ne sert qu\'à générer des liens avec path().');
  } });

  /* ---------------- DÉVELOPPEMENT EFFICACE ---------------- */
  add({ m: 'deveff', gen: R => {
    const C = R.pick([
      ['for (i = 0; i < n; i++)\n  for (j = 0; j < n; j++)\n    s += t[i][j];', 'O(n²)'], ['for (i = 0; i < n; i++)\n  for (j = 0; j < 10; j++)\n    s += t[i] * j;', 'O(n)'],
      ['i = n;\nwhile (i > 1)\n  i = i / 2;', 'O(log n)'], ['for (i = 0; i < n; i++) {\n  j = 1;\n  while (j < n) j = j * 2;\n}', 'O(n log n)'],
      ['x = t[0] + t[n - 1];', 'O(1)'], ['for (i = 0; i < n; i++)\n  for (j = i; j < n; j++)\n    if (t[i] > t[j]) swap(t, i, j);', 'O(n²)'],
      ['for (i = 0; i < n; i++)\n  for (j = 0; j < n; j++)\n    for (k = 0; k < n; k++)\n      c[i][j] += a[i][k] * b[k][j];', 'O(n³)'],
    ]);
    return qcm('Complexité en temps de ce code ?', C[1], ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(n³)'].filter(x => x !== C[1]).sort(() => Math.random() - .5).slice(0, 3), 'Boucles imbriquées dépendant de n : on multiplie. Une boucle qui divise/multiplie par 2 : log n. Une boucle de taille constante ne compte pas.', C[0]);
  } });
  add({ m: 'deveff', gen: R => {
    const vals = uniq(Array.from({ length: 9 }, () => R.rnd(1, 60))).slice(0, R.rnd(5, 7));
    const root = null, ins = (n, v) => !n ? { v, l: null, r: null } : (v < n.v ? (n.l = ins(n.l, v), n) : (n.r = ins(n.r, v), n));
    let t = root; vals.forEach(v => t = ins(t, v));
    const pre = n => n ? [n.v, ...pre(n.l), ...pre(n.r)] : [], post = n => n ? [...post(n.l), ...post(n.r), n.v] : [], h = n => n ? 1 + Math.max(h(n.l), h(n.r)) : 0;
    const kind = R.pick(['pre', 'post', 'h']);
    if (kind === 'h') return { t: 'num', q: `On insère dans cet ordre dans un ABR vide : <b>${vals.join(', ')}</b>. Hauteur de l'arbre (une feuille seule a une hauteur de 1) ?`, a: h(t), tol: 0, e: `Parcours préfixe : ${pre(t).join(', ')}.` };
    const good = (kind === 'pre' ? pre(t) : post(t)).join(', '), sorted = vals.slice().sort((a, b) => a - b).join(', ');
    return qcm(`On insère dans cet ordre dans un ABR vide : <b>${vals.join(', ')}</b>. Parcours <b>${kind === 'pre' ? 'préfixe' : 'postfixe'}</b> ?`, good, [sorted, (kind === 'pre' ? post(t) : pre(t)).join(', '), vals.join(', '), vals.slice().reverse().join(', ')], 'Préfixe : racine, gauche, droite. Infixe : gauche, racine, droite (= ordre trié). Postfixe : gauche, droite, racine.');
  } });

  /* ---------------- DROIT ---------------- */
  add({ m: 'droit', gen: R => {
    const C = R.pick([
      ['Un vendeur affirme qu\'un PC portable est neuf alors qu\'il sait qu\'il est reconditionné.', 'Dol'], ['Un client achète un tableau qu\'il croit d\'un peintre célèbre ; c\'est une copie, et personne ne le savait.', 'Erreur'],
      ['Un fournisseur menace de diffuser des photos privées si le client ne signe pas.', 'Violence'], ['Une start-up profite de la dépendance économique d\'un freelance pour lui imposer un contrat très déséquilibré.', 'Violence (abus de dépendance)'],
      ['Un collectionneur achète une console présentée comme « d\'époque » par un vendeur qui le croyait sincèrement ; c\'est une réédition.', 'Erreur'],
      ['Une agence web publie de faux avis clients pour convaincre une PME de signer.', 'Dol'],
      ['Un salarié signe une rupture conventionnelle après avoir été menacé d\'une fausse plainte.', 'Violence'],
      ['Un vendeur cache volontairement que la voiture a déjà eu un gros accident, information déterminante pour l\'acheteur.', 'Dol (réticence dolosive)'],
    ]);
    return qcm(C[0] + ' Quel vice du consentement ?', C[1], ['Dol', 'Erreur', 'Violence', 'Aucun : le contrat est valable'].filter(x => !C[1].startsWith(x)), 'Erreur : on se trompe tout seul. Dol : on est trompé volontairement (mensonge, manœuvre ou silence). Violence : contrainte physique, morale ou abus de dépendance.');
  } });
  add({ m: 'droit', gen: R => {
    const C = R.pick([
      ['Un site e-commerce utilise l\'adresse du client pour livrer sa commande.', 'Exécution d\'un contrat'], ['Une entreprise conserve les factures 10 ans car la loi l\'y oblige.', 'Obligation légale'],
      ['Une newsletter publicitaire envoyée à des particuliers qui ont coché une case.', 'Consentement'], ['Une entreprise filme son entrepôt pour prévenir les vols (avec information des salariés).', 'Intérêt légitime'],
      ['Un hôpital traite les données d\'un patient inconscient pour le soigner en urgence.', 'Sauvegarde des intérêts vitaux'], ['Une mairie gère l\'inscription à la cantine scolaire.', 'Mission d\'intérêt public'],
    ]);
    return qcm(C[0] + ' Quelle base légale RGPD ?', C[1], ['Exécution d\'un contrat', 'Obligation légale', 'Consentement', 'Intérêt légitime', 'Sauvegarde des intérêts vitaux', 'Mission d\'intérêt public'].filter(x => x !== C[1]).sort(() => Math.random() - .5).slice(0, 3), 'Six bases légales (art. 6 RGPD). Le consentement n\'est qu\'une base parmi d\'autres.');
  } });
  add({ m: 'droit', gen: R => {
    const C = R.pick([
      ['Un développeur <b>salarié</b> crée un logiciel dans le cadre de ses missions.', 'L\'employeur'], ['Un <b>freelance</b> développe une appli pour un client ; le contrat ne contient aucune clause de cession de droits.', 'Le freelance'],
      ['Un <b>stagiaire</b> (non salarié) code un outil pendant son stage, sans convention de cession.', 'Le stagiaire'], ['Un salarié développe chez lui, le week-end, un jeu sans rapport avec son travail et sans les moyens de l\'entreprise.', 'Le salarié'],
      ['Un freelance développe un site ; le contrat prévoit la cession des droits patrimoniaux au client.', 'Le client'],
    ]);
    const who = C[0].match(/freelance/) ? ['Le freelance', 'Le client'] : C[0].match(/stagiaire/) ? ['Le stagiaire', 'L\'entreprise d\'accueil'] : ['Le salarié', 'L\'employeur'];
    return qcm(C[0] + ' Qui détient les droits patrimoniaux sur le logiciel ?', C[1] === 'L\'employeur' ? 'L\'employeur' : C[1], [...who, 'Les deux à parts égales', 'Personne : le logiciel est libre de droits'], 'Seul le salarié qui crée dans ses fonctions voit les droits patrimoniaux dévolus à l\'employeur. Freelances et stagiaires gardent leurs droits sauf cession écrite.');
  } });

  /* ---------------- MANAGEMENT DES SI ---------------- */
  add({ m: 'msi', gen: R => {
    const C = R.pick([
      ['un emprunt bancaire remboursable sur 7 ans', 'Ressources stables'], ['le capital apporté par les associés', 'Ressources stables'], ['les amortissements cumulés des machines', 'Ressources stables'],
      ['un serveur informatique acheté pour 5 ans', 'Emplois stables'], ['un logiciel acquis (immobilisation incorporelle)', 'Emplois stables'],
      ['les factures clients pas encore encaissées', 'Actif circulant d\'exploitation'], ['le stock de marchandises', 'Actif circulant d\'exploitation'],
      ['les factures fournisseurs à payer', 'Passif circulant d\'exploitation'], ['un découvert bancaire (concours bancaire courant)', 'Trésorerie passive'], ['l\'argent sur le compte en banque', 'Trésorerie active'],
    ]);
    return qcm(`Bilan fonctionnel : où classer ${C[0]} ?`, C[1], ['Ressources stables', 'Emplois stables', 'Actif circulant d\'exploitation', 'Passif circulant d\'exploitation', 'Trésorerie active', 'Trésorerie passive'].filter(x => x !== C[1]).sort(() => Math.random() - .5).slice(0, 3), 'Stables : ce qui dure (> 1 an). Circulant : le cycle d\'exploitation (stocks, clients, fournisseurs). Trésorerie : banque, caisse, découverts.');
  } });
  add({ m: 'msi', gen: R => {
    const fr = R.rnd(-8, 12) * 10, bf = R.rnd(-6, 12) * 10, tn = fr - bf;
    const D = ['Trésorerie positive : le FRNG suffit à financer le BFR', 'Trésorerie négative : le FRNG est positif mais ne couvre pas tout le BFR (recours aux découverts)', 'Trésorerie négative : le FRNG est lui-même négatif, des investissements durables sont financés à court terme', 'Trésorerie positive malgré un FRNG négatif : le BFR négatif (ressource d\'exploitation) compense'];
    const good = fr >= 0 ? (tn >= 0 ? D[0] : D[1]) : (tn >= 0 ? D[3] : D[2]);
    return qcm(`Une entreprise a un FRNG de <b>${fr} k€</b> et un BFR de <b>${bf} k€</b>. Quel diagnostic ?`, good, D, `Trésorerie nette = FRNG − BFR = ${tn} k€. Le signe du FRNG dit si les emplois stables sont bien financés par des ressources stables.`);
  } });
  add({ m: 'msi', gen: R => {
    const prod = R.pick(['abonnements logiciels', 'box internet', 'repas', 'licences de jeu', 'vélos électriques']), pv = R.rnd(12, 90) * 5, cvu = Math.round(pv * R.rnd(30, 70) / 100), cf = R.rnd(20, 150) * 1000, q = Math.ceil(cf / (pv - cvu));
    return { t: 'num', u: 'unités', q: `Une entreprise vend des ${prod} à ${pv} € HT pièce, avec un coût variable de ${cvu} € par unité et ${R.fmt(cf)} € de charges fixes par an. Combien d'unités vendre au minimum pour ne pas perdre d'argent ?`, a: q, tol: 0, e: `Marge sur coût variable unitaire = ${pv - cvu} €. Seuil en quantité = ${R.fmt(cf)} / ${pv - cvu} ≈ ${(cf / (pv - cvu)).toFixed(2)}, arrondi à l'unité supérieure.` };
  } });

  /* ---------------- C++ ---------------- */
  add({ m: 'cpp', gen: R => {
    const a = R.rnd(1, 20), b = R.rnd(1, 9), mode = R.pick(['val', 'ref', 'ptr']);
    const sig = mode === 'val' ? 'int x' : mode === 'ref' ? 'int& x' : 'int* x', body = mode === 'ptr' ? `*x += ${b};` : `x += ${b};`, call = mode === 'ptr' ? 'f(&n);' : 'f(n);';
    return { t: 'num', q: 'Qu\'affiche ce programme C++ ?', code: `#include <iostream>\n\nvoid f(${sig}) { ${body} }\n\nint main() {\n    int n = ${a};\n    ${call}\n    std::cout << n;\n}`, a: mode === 'val' ? a : a + b, tol: 0, e: mode === 'val' ? 'Passage par valeur : f travaille sur une copie, n ne change pas.' : mode === 'ref' ? 'Passage par référence : x est un autre nom de n.' : 'Passage par pointeur : *x modifie la variable pointée, donc n.' };
  } });
  add({ m: 'cpp', gen: R => {
    const t = Array.from({ length: 5 }, () => R.rnd(1, 30)), k = R.rnd(0, 2), d = R.rnd(1, 2);
    return { t: 'num', q: 'Qu\'affiche ce programme C++ ?', code: `int t[5] = {${t.join(', ')}};\nint* p = t + ${k};\np += ${d};\nstd::cout << *p + 1;`, a: t[k + d] + 1, tol: 0, e: `p pointe sur t[${k + d}] = ${t[k + d]} ; *p + 1 = ${t[k + d] + 1} (le * passe avant le +).` };
  } });
})();
