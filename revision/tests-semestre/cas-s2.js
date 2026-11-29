/* ====== CAS PRATIQUES GÉNÉRÉS — S2 ======
   Situations tirées au hasard à chaque passage : on apprend la méthode, pas la réponse. */
(function () {
  const S = window.TESTS.S2, add = q => S.questions.push(Object.assign(q, { cas: true }));
  const uniq = a => a.filter((x, i) => a.indexOf(x) === i);
  const qcm = (q, good, bad, e, code) => ({ t: 'qcm', q, o: uniq([good, ...bad.filter(b => b !== good)]).slice(0, 4), a: 0, e, code });
  const r2 = x => Math.round(x * 100) / 100;

  /* ---------------- SQL ORACLE ---------------- */
  add({ m: 'sql', gen: R => {
    const C = R.pick([
      ['tous les clients, y compris ceux qui n\'ont jamais commandé, avec leurs commandes', 'LEFT JOIN', 'client c ', ' commande co'],
      ['uniquement les clients qui ont au moins une commande, avec ces commandes', 'INNER JOIN', 'client c ', ' commande co'],
      ['tous les employés, avec le nom de leur service s\'ils en ont un', 'LEFT JOIN', 'employe e ', ' service s'],
      ['tous les services, même ceux sans employé, avec leurs employés', 'RIGHT JOIN', 'employe e ', ' service s'],
      ['les produits qui ont déjà été vendus, avec leurs lignes de vente', 'INNER JOIN', 'produit p ', ' ligne_vente l'],
      ['tous les produits, même jamais vendus, avec leurs lignes de vente', 'LEFT JOIN', 'produit p ', ' ligne_vente l'],
    ]);
    return qcm(`Requête <code>SELECT … FROM ${C[2]}<b>???</b>${C[3]} ON …</code><br>On veut ${C[0]}. Quelle jointure ?`, C[1], ['INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'CROSS JOIN'], 'INNER : seulement les lignes qui ont une correspondance. LEFT : toutes les lignes de la table de gauche. RIGHT : toutes celles de droite.');
  } });
  add({ m: 'sql', gen: R => {
    const noms = R.shuffle(['Durand', 'Martin', 'Bernard', 'Petit', 'Robert', 'Richard', 'Moreau', 'Simon', 'Laurent']).slice(0, R.rnd(6, 8));
    const servs = R.shuffle(['COMPTA', 'INFO', 'RH', 'VENTE']).slice(0, R.rnd(3, 4));
    const rows = noms.map(n => [n, R.pick(servs), R.rnd(18, 45) * 100]);
    const k = R.rnd(2, 3), cnt = {}; rows.forEach(r => cnt[r[1]] = (cnt[r[1]] || 0) + 1);
    const res = Object.values(cnt).filter(c => c >= k).length;
    const table = 'nom      | service | salaire\n' + rows.map(r => r[0].padEnd(9) + '| ' + r[1].padEnd(8) + '| ' + r[2]).join('\n');
    return { t: 'num', q: `Table <code>employe</code> ci-dessous. Combien de <b>lignes</b> renvoie :<br><code>SELECT service, COUNT(*) FROM employe GROUP BY service HAVING COUNT(*) >= ${k};</code>`, code: table, a: res, tol: 0, e: `Effectifs par service : ${Object.entries(cnt).map(([s, c]) => s + ' ' + c).join(', ')}. On garde ceux qui ont au moins ${k} employés.` };
  } });
  add({ m: 'sql', gen: R => {
    const n = R.rnd(5, 8), rows = Array.from({ length: n }, (_, i) => [i + 1, R.rnd(0, 2) ? R.rnd(1, 9) * 50 : null]);
    const f = R.pick([['COUNT(*)', n], ['COUNT(commission)', rows.filter(r => r[1] !== null).length]]);
    const table = 'num_emp | commission\n' + rows.map(r => String(r[0]).padEnd(8) + '| ' + (r[1] === null ? 'NULL' : r[1])).join('\n');
    return { t: 'num', q: `Que renvoie <code>SELECT ${f[0]} FROM employe;</code> sur cette table ?`, code: table, a: f[1], tol: 0, e: 'COUNT(*) compte les lignes. COUNT(colonne) ignore les NULL.' };
  } });

  /* ---------------- PHP OBJET ---------------- */
  add({ m: 'php', gen: R => {
    const a = R.rnd(1, 9), b = R.rnd(1, 9), cl = R.pick([true, false]), nm = R.pick(['Compte', 'Compteur', 'Panier', 'Joueur']), p = { Compte: 'solde', Compteur: 'n', Panier: 'total', Joueur: 'score' }[nm];
    return { t: 'num', q: 'Qu\'affiche ce code PHP ?', code: `class ${nm} { public int $${p} = ${a}; }\n\n$x = new ${nm}();\n$y = ${cl ? 'clone $x' : '$x'};\n$y->${p} += ${b};\necho $x->${p};`, a: cl ? a : a + b, tol: 0, e: cl ? 'clone crée un nouvel objet : modifier $y ne touche pas $x.' : '$y = $x copie la référence : les deux variables désignent le même objet.' };
  } });
  add({ m: 'php', gen: R => {
    const n = R.rnd(2, 6), m = R.rnd(0, n - 1), nm = R.pick(['Etudiant', 'Produit', 'Commande', 'Voiture']);
    return { t: 'num', q: 'Qu\'affiche ce code PHP ?', code: `class ${nm} {\n    public static int $nb = 0;\n    public function __construct() { self::$nb++; }\n}\n\nfor ($i = 0; $i < ${n}; $i++) { new ${nm}(); }\n${m ? `$t = new ${nm}();\n`.repeat(m) : ''}echo ${nm}::$nb;`, a: n + m, tol: 0, e: 'Un attribut static est partagé par toute la classe : chaque construction l\'incrémente.' };
  } });
  add({ m: 'php', gen: R => {
    const A = R.pick([['Animal', 'Chien', 'cri', '...', 'Ouaf'], ['Forme', 'Carre', 'nom', 'forme', 'carré'], ['Employe', 'Manager', 'role', 'employé', 'manager']]), mode = R.pick(['over', 'parent', 'none']);
    const body = mode === 'over' ? `return "${A[4]}";` : mode === 'parent' ? `return parent::${A[2]}() . " ${A[4]}";` : null;
    const code = `class ${A[0]} {\n    public function ${A[2]}(): string { return "${A[3]}"; }\n}\nclass ${A[1]} extends ${A[0]} {\n${body ? `    public function ${A[2]}(): string { ${body} }\n` : '    // pas de redéfinition\n'}}\n\n$o = new ${A[1]}();\necho $o->${A[2]}();`;
    const good = mode === 'over' ? A[4] : mode === 'parent' ? `${A[3]} ${A[4]}` : A[3];
    return qcm('Qu\'affiche ce code PHP ?', good, [A[3], A[4], `${A[3]} ${A[4]}`, 'Erreur fatale'], 'La méthode de la classe fille remplace celle du parent ; parent:: appelle la version du parent.', code);
  } });

  /* ---------------- HTTP ---------------- */
  add({ m: 'http', gen: R => {
    const C = R.pick([
      ['Le formulaire d\'inscription a bien créé le nouvel utilisateur via POST.', '201'], ['La page demandée n\'existe pas sur le serveur.', '404'],
      ['L\'utilisateur est connecté mais n\'a pas le droit d\'accéder à la page admin.', '403'], ['L\'utilisateur n\'est pas connecté et la ressource demande une authentification.', '401'],
      ['La page a été déplacée définitivement vers une nouvelle URL.', '301'], ['Le script PHP plante (exception non gérée).', '500'],
      ['Le JSON envoyé par le client est mal formé.', '400'], ['La requête GET a réussi et la page est renvoyée.', '200'],
      ['Le navigateur a déjà la ressource en cache et elle n\'a pas changé.', '304'], ['On appelle DELETE sur une route qui n\'accepte que GET.', '405'],
    ]);
    return qcm(`${C[0]} Quel code de statut le serveur doit-il renvoyer ?`, C[1], R.shuffle(['200', '201', '301', '304', '400', '401', '403', '404', '405', '500'].filter(x => x !== C[1])).slice(0, 3), '2xx succès · 3xx redirection · 4xx erreur du client · 5xx erreur du serveur.');
  } });
  add({ m: 'http', gen: R => {
    const sch = R.pick(['http', 'https']), host = R.pick(['www.boutique.fr', 'api.meteo.com', 'shop.example.org', 'intra.ecole.fr']), port = R.pick([8080, 3000, 8443, 81]), path = R.pick(['/produits/liste.php', '/api/v1/villes', '/recherche', '/user/profil']), k = R.pick(['id', 'page', 'q', 'tri']), v = R.pick(['42', 'prix', 'clavier', '3']);
    return { t: 'fill', q: `Décompose l'URL <code>${sch}://${host}:${port}${path}?${k}=${v}</code>.`, code: `Protocole       : [[${sch}]]\nNom d'hôte      : [[${host}]]\nPort            : [[${port}]]\nChemin          : [[${path}]]\nValeur de ${k.padEnd(5)} : [[${v}]]`, e: 'protocole://hôte:port/chemin?paramètre=valeur' };
  } });

  /* ---------------- QUALITÉ : analyse aux limites ---------------- */
  add({ m: 'qualite', gen: R => {
    const C = R.pick([['un mot de passe doit faire entre {a} et {b} caractères', 'longueurs'], ['une note doit être comprise entre {a} et {b}', 'notes'], ['un âge est accepté de {a} à {b} ans inclus', 'âges'], ['une quantité commandée va de {a} à {b} articles', 'quantités']]);
    const a = R.rnd(1, 12), b = a + R.rnd(8, 40), txt = C[0].replace('{a}', a).replace('{b}', b);
    return qcm(`Règle métier : ${txt}. Avec l'analyse des valeurs limites, quelles ${C[1]} tester ?`, `${a - 1}, ${a}, ${b}, ${b + 1}`, [`${a}, ${b}`, `${a + 1}, ${Math.round((a + b) / 2)}, ${b - 1}`, `${a - 1}, ${Math.round((a + b) / 2)}, ${b + 1}`], 'On teste chaque borne et la valeur juste à l\'extérieur : là où se cachent les erreurs du type < au lieu de <=.');
  } });

  /* ---------------- RÉSEAU R2.04 ---------------- */
  add({ m: 'r204', gen: R => {
    const ctx = R.pick(['une salle de TP', 'le réseau Wi-Fi invités', 'un étage de bureaux', 'le VLAN des caméras', 'le réseau des serveurs']), n = R.rnd(5, 500);
    const p = 32 - Math.ceil(Math.log2(n + 2));
    return { t: 'num', q: `Il faut <b>${n}</b> adresses utilisables pour ${ctx}. Quel est le plus grand préfixe (/n) possible ?`, a: p, tol: 0, e: `Il faut 2^h − 2 ≥ ${n} : h = ${32 - p} bits d'hôte, donc /${p} (${2 ** (32 - p) - 2} hôtes).` };
  } });
  add({ m: 'r204', gen: R => {
    const p = R.pick([25, 26, 27, 28, 29, 30]), c = R.rnd(0, 255), same = R.pick([true, false]), size = 2 ** (32 - p), blocks = 256 / size;
    const host = b => b * size + R.rnd(1, size - 2), bA = R.rnd(0, blocks - 1), x = host(bA); let bB = bA, y;
    if (same) { do { y = host(bA); } while (y === x); } else { do { bB = R.rnd(0, blocks - 1); } while (bB === bA); y = host(bB); }
    return qcm(`Masque /${p}. Les machines <b>192.168.${c}.${x}</b> et <b>192.168.${c}.${y}</b> sont-elles dans le même sous-réseau ?`, same ? 'Oui' : 'Non', [same ? 'Non' : 'Oui', 'Impossible à savoir sans la passerelle'], `Un /${p} découpe le dernier octet en blocs de ${size} : réseau de .${x} = .${bA * size}, réseau de .${y} = .${bB * size}.`);
  } });
  add({ m: 'r204', gen: R => {
    const c = R.rnd(1, 200), me = R.rnd(10, 99), gw = 1, local = R.pick([true, false]), dst = local ? `192.168.${c}.${R.rnd(100, 200)}` : R.pick(['8.8.8.8', '10.0.5.12', '172.16.3.4', `192.168.${c + 1}.20`]);
    const good = local ? `L'adresse MAC de ${dst}` : `L'adresse MAC de la passerelle 192.168.${c}.${gw}`;
    return qcm(`PC 192.168.${c}.${me}/24, passerelle 192.168.${c}.${gw}. Il envoie un paquet à <b>${dst}</b> (cache ARP vide). Que demande sa requête ARP ?`, good, [local ? `L'adresse MAC de la passerelle 192.168.${c}.${gw}` : `L'adresse MAC de ${dst}`, `L'adresse IP de ${dst}`, 'Rien : ARP ne sert que pour le DHCP'], 'Destination dans le même réseau : ARP vers la machine. Sinon, la trame part vers la passerelle : ARP vers la passerelle.');
  } });

  /* ---------------- SERVICES RÉSEAU R2.05 ---------------- */
  add({ m: 'r205', gen: R => {
    const C = R.pick([['Un admin se connecte à distance au terminal d\'un serveur, de façon chiffrée.', 'SSH · 22'], ['Un navigateur charge un site sécurisé.', 'HTTPS · 443'], ['Un PC obtient automatiquement son adresse IP au démarrage.', 'DHCP · 67/68 (UDP)'], ['Le PC cherche l\'adresse IP de www.exemple.fr.', 'DNS · 53'], ['Un logiciel de messagerie envoie un e-mail au serveur.', 'SMTP · 25'], ['Un client dépose des fichiers sur un serveur avec un protocole ancien non chiffré.', 'FTP · 21'], ['Un site web non chiffré est chargé.', 'HTTP · 80']]);
    return qcm(C[0] + ' Quel protocole et quel port ?', C[1], R.shuffle(['SSH · 22', 'HTTPS · 443', 'DHCP · 67/68 (UDP)', 'DNS · 53', 'SMTP · 25', 'FTP · 21', 'HTTP · 80', 'Telnet · 23'].filter(x => x !== C[1])).slice(0, 3));
  } });
  add({ m: 'r205', gen: R => {
    const d = R.pick(['monsite.fr', 'asso-rugby.org', 'boutique-velo.com']), C = R.pick([[`associer www.${d} à l'adresse IPv4 51.15.20.3`, 'A'], [`associer www.${d} à une adresse IPv6`, 'AAAA'], [`indiquer le serveur qui reçoit les e-mails de ${d}`, 'MX'], [`faire de blog.${d} un alias de www.${d}`, 'CNAME'], [`déclarer les serveurs de noms faisant autorité pour ${d}`, 'NS'], ['retrouver le nom à partir d\'une adresse IP (résolution inverse)', 'PTR']]);
    return qcm(`Zone DNS : on veut ${C[0]}. Quel type d'enregistrement ?`, C[1], R.shuffle(['A', 'AAAA', 'MX', 'CNAME', 'NS', 'PTR'].filter(x => x !== C[1])).slice(0, 3));
  } });

  /* ---------------- GRAPHES ---------------- */
  add({ m: 'graphes', gen: R => {
    const V = ['A', 'B', 'C', 'D', 'E', 'F'].slice(0, R.rnd(5, 6)), E = [], has = (a, b) => E.some(e => (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a));
    for (let i = 1; i < V.length; i++) E.push([V[R.rnd(0, i - 1)], V[i], R.rnd(1, 9)]);
    for (let k = 0; k < R.rnd(2, 4); k++) { const a = R.pick(V), b = R.pick(V); if (a !== b && !has(a, b)) E.push([a, b, R.rnd(1, 9)]); }
    const dist = {}; V.forEach(v => dist[v] = Infinity); dist.A = 0; const done = new Set();
    while (done.size < V.length) { const u = V.filter(v => !done.has(v)).reduce((a, b) => dist[a] <= dist[b] ? a : b); done.add(u); E.forEach(([a, b, w]) => { if (a === u && dist[u] + w < dist[b]) dist[b] = dist[u] + w; if (b === u && dist[u] + w < dist[a]) dist[a] = dist[u] + w; }); }
    const t = V[V.length - 1];
    return { t: 'num', q: `Graphe non orienté pondéré. Longueur du plus court chemin de <b>A</b> à <b>${t}</b> ?`, code: E.map(e => `${e[0]} — ${e[1]} : ${e[2]}`).join('\n'), a: dist[t], tol: 0, e: `Dijkstra depuis A : ${V.map(v => v + ' = ' + dist[v]).join(', ')}.` };
  } });
  add({ m: 'graphes', gen: R => {
    const n = R.rnd(5, 7), deg = Array.from({ length: n }, () => R.rnd(1, 4)); let odd = deg.filter(d => d % 2).length; if (odd % 2) { deg[0] += deg[0] < 4 ? 1 : -1; odd = deg.filter(d => d % 2).length; }
    const V = 'ABCDEFG'.slice(0, n).split('');
    const good = odd === 0 ? 'Un cycle eulérien (donc aussi une chaîne)' : odd === 2 ? 'Une chaîne eulérienne mais pas de cycle' : 'Ni chaîne ni cycle eulérien';
    return qcm(`Graphe connexe, degrés : ${V.map((v, i) => v + ' = ' + deg[i]).join(', ')}. Que possède-t-il ?`, good, ['Un cycle eulérien (donc aussi une chaîne)', 'Une chaîne eulérienne mais pas de cycle', 'Ni chaîne ni cycle eulérien'], `${odd} sommet${odd > 1 ? 's' : ''} de degré impair. 0 → cycle eulérien ; 2 → chaîne seulement ; plus de 2 → aucun.`);
  } });

  /* ---------------- STATISTIQUES ---------------- */
  add({ m: 'stats', gen: R => {
    const ctx = R.pick([['Nombre de frères et sœurs', 'élèves'], ['Note sur 5 donnée à un film', 'spectateurs'], ['Nombre de connexions par jour', 'utilisateurs'], ['Nombre de bugs par module', 'modules']]);
    let xs; do { xs = uniq(Array.from({ length: R.rnd(4, 5) }, () => R.rnd(0, 6))).sort((a, b) => a - b); } while (xs.length < 3); const ns = xs.map(() => R.rnd(1, 12));
    const N = ns.reduce((a, b) => a + b, 0), mean = xs.reduce((s, x, i) => s + x * ns[i], 0) / N;
    return { t: 'num', q: `${ctx[0]} (x) pour ${N} ${ctx[1]}. Moyenne ? (arrondie à 0,01)`, code: 'x   : ' + xs.map(x => String(x).padStart(3)).join(' ') + '\nn_i : ' + ns.map(x => String(x).padStart(3)).join(' '), a: r2(mean), tol: 0.01, e: `Moyenne = Σ(x × n_i) / N = ${xs.reduce((s, x, i) => s + x * ns[i], 0)} / ${N}.` };
  } });

  /* ---------------- UML ---------------- */
  add({ m: 'uml', gen: R => {
    const C = R.pick([
      ['Une <b>Facture</b> est composée de <b>LignesFacture</b> ; si la facture est supprimée, ses lignes aussi.', 'Composition'], ['Une <b>Maison</b> possède des <b>Pièces</b> qui n\'existent pas sans elle.', 'Composition'],
      ['Une <b>Équipe</b> regroupe des <b>Joueurs</b> ; un joueur peut changer d\'équipe et existe sans elle.', 'Agrégation'], ['Une <b>Playlist</b> contient des <b>Morceaux</b> ; supprimer la playlist ne supprime pas les morceaux.', 'Agrégation'],
      ['Un <b>Chat</b> est un <b>Animal</b>.', 'Héritage (généralisation)'], ['Un <b>CompteEpargne</b> est une sorte de <b>Compte</b>.', 'Héritage (généralisation)'],
      ['Un <b>Client</b> passe des <b>Commandes</b> ; les deux existent indépendamment.', 'Association simple'], ['Un <b>Étudiant</b> est inscrit dans un <b>Groupe</b>.', 'Association simple'],
      ['La méthode <b>imprimer()</b> de <b>Rapport</b> reçoit une <b>Imprimante</b> en paramètre, sans la garder en attribut.', 'Dépendance'],
    ]);
    return qcm(C[0] + ' Quelle relation UML ?', C[1], ['Composition', 'Agrégation', 'Héritage (généralisation)', 'Association simple', 'Dépendance'].filter(x => x !== C[1]).sort(() => Math.random() - .5).slice(0, 3), 'Composition : la partie meurt avec le tout (losange plein). Agrégation : la partie vit seule (losange vide). Héritage : « est un ». Dépendance : utilisation ponctuelle (flèche pointillée).');
  } });

  /* ---------------- COMPTABILITÉ ---------------- */
  add({ m: 'compta', gen: R => {
    const q = R.rnd(2, 40), pu = R.rnd(5, 80) * 5, rem = R.pick([5, 10, 15]), esc = R.pick([0, 1, 2, 3]), brut = q * pu, net = brut * (1 - rem / 100), nf = net * (1 - esc / 100), ttc = r2(nf * 1.2);
    const art = R.pick(['claviers', 'licences', 'écrans', 'disques SSD', 'casques']);
    return { t: 'num', u: '€', q: `Facture : ${q} ${art} à ${pu} € HT l'unité, remise de ${rem} %${esc ? `, escompte de ${esc} % pour paiement comptant` : ''}, TVA 20 %. <b>Net à payer TTC</b> ? (au centime)`, a: ttc, tol: 0.01, e: `Brut ${R.fmt(brut)} → net commercial ${R.fmt(r2(net))}${esc ? ` → net financier ${R.fmt(r2(nf))}` : ''} → × 1,20 = ${R.fmt(ttc)} €.` };
  } });
  add({ m: 'compta', gen: R => {
    const pv = R.rnd(30, 200), cout = Math.round(pv * R.rnd(40, 85) / 100), kind = R.pick(['marge', 'marque']);
    const res = kind === 'marge' ? r2((pv - cout) / cout * 100) : r2((pv - cout) / pv * 100);
    return { t: 'num', u: '%', q: `Un commerçant achète un article ${cout} € HT et le revend ${pv} € HT. Taux de <b>${kind}</b> ? (arrondi à 0,01)`, a: res, tol: 0.01, e: `Marge = ${pv - cout} €. Taux de marge = marge / coût d'achat ; taux de marque = marge / prix de vente.` };
  } });

  /* ---------------- GESTION DE PROJET : PERT ---------------- */
  add({ m: 'gproj', gen: R => {
    const tpl = R.pick([
      { A: [], B: [], C: ['A'], D: ['A', 'B'], E: ['C'], F: ['D', 'E'] },
      { A: [], B: ['A'], C: ['A'], D: ['B'], E: ['B', 'C'], F: ['D', 'E'] },
      { A: [], B: [], C: ['A'], D: ['B'], E: ['C', 'D'], F: ['B'] },
    ]);
    const T = Object.keys(tpl), d = {}; T.forEach(t => d[t] = R.rnd(1, 9));
    const es = {}; T.forEach(t => es[t] = Math.max(0, ...tpl[t].map(p => es[p] + d[p])));
    const end = Math.max(...T.map(t => es[t] + d[t])), lf = {};
    T.slice().reverse().forEach(t => { const succ = T.filter(s => tpl[s].includes(t)); lf[t] = succ.length ? Math.min(...succ.map(s => lf[s] - d[s])) : end; });
    const ask = R.pick(['dur', 'marge']), t = R.pick(T), marge = lf[t] - d[t] - es[t];
    const code = 'Tâche | Durée (j) | Antériorités\n' + T.map(x => `  ${x}   |    ${d[x]}      | ${tpl[x].join(', ') || '—'}`).join('\n');
    return ask === 'dur'
      ? { t: 'num', u: 'jours', q: 'Durée minimale du projet ?', code, a: end, tol: 0, e: `Dates au plus tôt : ${T.map(x => x + ' ' + es[x]).join(', ')}. Fin = ${end} j.` }
      : { t: 'num', u: 'jours', q: `Marge totale de la tâche <b>${t}</b> ?`, code, a: marge, tol: 0, e: `Début au plus tôt de ${t} : ${es[t]} · au plus tard : ${lf[t] - d[t]}. Marge = ${marge}${marge === 0 ? ' : tâche critique' : ''}.` };
  } });

  /* ---------------- DROIT ---------------- */
  add({ m: 'droit', gen: R => {
    const C = R.pick([
      ['Un salarié conteste son licenciement.', 'Conseil de prud\'hommes'], ['Deux sociétés commerciales se disputent sur une facture impayée.', 'Tribunal de commerce'],
      ['Un étudiant conteste une décision de la préfecture.', 'Tribunal administratif'], ['Un automobiliste conteste une contravention pour stationnement.', 'Tribunal de police'],
      ['Une personne est poursuivie pour vol (délit).', 'Tribunal correctionnel'], ['Une personne est accusée de meurtre (crime).', 'Cour d\'assises'],
      ['Deux voisins (particuliers) se disputent pour un mur mitoyen.', 'Tribunal judiciaire'],
    ]);
    return qcm(C[0] + ' Quelle juridiction est compétente (1re instance) ?', C[1], R.shuffle(['Conseil de prud\'hommes', 'Tribunal de commerce', 'Tribunal administratif', 'Tribunal de police', 'Tribunal correctionnel', 'Cour d\'assises', 'Tribunal judiciaire'].filter(x => x !== C[1])).slice(0, 3));
  } });
  add({ m: 'droit', gen: R => {
    const C = R.pick([
      ['Un livreur salarié renverse un piéton pendant sa tournée.', 'Du fait d\'autrui (des commettants)'], ['Un pot de fleurs tombe d\'un balcon sur un passant.', 'Du fait des choses'],
      ['Un ado de 14 ans casse la vitre d\'un voisin.', 'Du fait d\'autrui (parents)'], ['Un prestataire livre un site web avec trois mois de retard sur la date du contrat.', 'Contractuelle'],
      ['Un cycliste imprudent renverse un piéton en roulant sur le trottoir.', 'Du fait personnel'],
    ]);
    return qcm(C[0] + ' Quelle responsabilité est engagée ?', C[1], ['Du fait d\'autrui (des commettants)', 'Du fait des choses', 'Du fait d\'autrui (parents)', 'Contractuelle', 'Du fait personnel'].filter(x => x !== C[1]).sort(() => Math.random() - .5).slice(0, 3));
  } });

  /* ---------------- GESTION DES SI : choisir un cycle de vie ---------------- */
  add({ m: 'gsi', gen: R => {
    const C = R.pick([
      ['Une start-up lance une appli dont les besoins changeront après chaque retour utilisateur.', 'Méthode agile (Scrum)'], ['Un client veut voir une version utilisable toutes les deux semaines.', 'Méthode agile (Scrum)'],
      ['Logiciel de pilotage ferroviaire : chaque niveau de conception doit avoir son plan de test.', 'Cycle en V'], ['Projet court, besoins figés et parfaitement connus dès le départ.', 'Cascade'],
      ['Projet innovant très risqué : on veut analyser les risques avant chaque itération.', 'Spirale'], ['On mène en parallèle l\'analyse fonctionnelle et le choix de l\'architecture technique.', 'Cycle en Y'],
    ]);
    return qcm(C[0] + ' Quel cycle de vie convient le mieux ?', C[1], ['Méthode agile (Scrum)', 'Cycle en V', 'Cascade', 'Spirale', 'Cycle en Y'].filter(x => x !== C[1]).sort(() => Math.random() - .5).slice(0, 3));
  } });
})();
