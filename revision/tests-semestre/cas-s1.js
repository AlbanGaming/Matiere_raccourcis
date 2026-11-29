/* ====== CAS PRATIQUES GÉNÉRÉS — S1 ======
   Chaque cas tire une situation différente à chaque passage (données, contexte, code),
   pour apprendre la méthode plutôt qu'une réponse par cœur.
   Format : { m: 'matière', gen: R => ({ t, q, … }) } — voir engine.js. */
(function () {
  const S = window.TESTS.S1, add = q => S.questions.push(Object.assign(q, { cas: true }));
  const uniq = a => a.filter((x, i) => a.indexOf(x) === i);
  /* QCM : bonne réponse en premier, distracteurs dédoublonnés (le moteur mélange l'affichage) */
  const qcm = (q, good, bad, e, code) => { const o = uniq([good, ...bad.filter(b => b !== good)]).slice(0, 4); return { t: 'qcm', q, o, a: 0, e, code }; };

  /* ---------------- SQL : traduire une demande en requête ---------------- */
  const THEMES = [
    { t: 'livre', pl: 'livres', cols: { titre: 'le titre', auteur: 'l\'auteur', genre: 'le genre', annee: 'l\'année de parution', prix: 'le prix' }, txt: { genre: ['roman', 'BD', 'policier', 'manga'], auteur: ['Hugo', 'Zola', 'Toriyama', 'Christie'] }, num: { annee: [1950, 2024], prix: [5, 40] } },
    { t: 'produit', pl: 'produits', cols: { nom: 'le nom', categorie: 'la catégorie', marque: 'la marque', prix: 'le prix', stock: 'le stock' }, txt: { categorie: ['clavier', 'souris', 'écran', 'casque'], marque: ['Logi', 'Razor', 'Acerix', 'Delta'] }, num: { prix: [10, 500], stock: [0, 200] } },
    { t: 'etudiant', pl: 'étudiants', cols: { nom: 'le nom', prenom: 'le prénom', ville: 'la ville', groupe: 'le groupe', moyenne: 'la moyenne' }, txt: { ville: ['Reims', 'Épernay', 'Châlons', 'Troyes'], groupe: ['A1', 'A2', 'B1', 'B2'] }, num: { moyenne: [5, 18] } },
    { t: 'animal', pl: 'animaux', cols: { nom: 'le nom', espece: 'l\'espèce', race: 'la race', age: 'l\'âge', poids: 'le poids' }, txt: { espece: ['chat', 'chien', 'lapin', 'furet'], race: ['siamois', 'beagle', 'bélier', 'angora'] }, num: { age: [1, 15], poids: [1, 40] } },
    { t: 'film', pl: 'films', cols: { titre: 'le titre', realisateur: 'le réalisateur', genre: 'le genre', annee: 'l\'année', duree: 'la durée' }, txt: { genre: ['horreur', 'comédie', 'animation', 'drame'], realisateur: ['Nolan', 'Miyazaki', 'Varda', 'Besson'] }, num: { annee: [1970, 2024], duree: [80, 180] } },
  ];
  const schema = th => `${th.t}(id, ${Object.keys(th.cols).join(', ')})`;
  const bare = s => s.replace(/^(le |la |l')/, '');
  add({ m: 'sql', gen: R => {
    const th = R.pick(THEMES), tc = R.pick(Object.keys(th.txt)), v = R.pick(th.txt[tc]), oc = R.pick(Object.keys(th.cols).filter(c => c !== tc)), desc = R.pick([true, false]);
    return { t: 'fill', q: `Table <code>${schema(th)}</code>.<br>Écris la requête : les ${th.pl} dont ${th.cols[tc]} est « ${v} », triés par ${bare(th.cols[oc])} (ordre ${desc ? '<b>décroissant</b>' : 'croissant'}).`,
      code: `SELECT *\nFROM ${th.t}\n[[WHERE]] [[${tc}]] = '${v}'\n[[ORDER BY]] [[${oc}]] [[${desc ? 'DESC' : 'ASC'}${desc ? '' : '|'}]];`,
      e: `Le filtre va dans WHERE, le tri dans ORDER BY (ASC par défaut, DESC pour décroissant).` };
  } });
  add({ m: 'sql', gen: R => {
    const th = R.pick(THEMES), g = R.pick(Object.keys(th.txt)), n = R.rnd(2, 9);
    return { t: 'fill', q: `Table <code>${schema(th)}</code>.<br>Pour chaque ${bare(th.cols[g])}, le nombre de ${th.pl}, mais seulement quand il y en a <b>plus de ${n}</b>.`,
      code: `SELECT ${g}, COUNT(*)\nFROM ${th.t}\n[[GROUP BY]] [[${g}]]\n[[HAVING]] COUNT(*) > [[${n}]];`, e: 'Une condition sur un agrégat (COUNT) se met dans HAVING, après GROUP BY.' };
  } });
  add({ m: 'sql', gen: R => {
    const th = R.pick(THEMES), c = R.pick(Object.keys(th.num)), [lo, hi] = th.num[c], x = R.rnd(lo, hi), op = R.pick([['au moins', '>='], ['strictement plus de', '>'], ['au plus', '<='], ['strictement moins de', '<']]);
    return { t: 'fill', q: `Table <code>${schema(th)}</code>.<br>Les ${th.pl} dont ${th.cols[c]} vaut <b>${op[0]} ${x}</b>.`,
      code: `SELECT *\nFROM ${th.t}\nWHERE [[${c}]] [[${op[1]}]] [[${x}]];` };
  } });
  add({ m: 'sql', gen: R => {
    const th = R.pick(THEMES), c = R.pick(Object.keys(th.num)), f = R.pick([['moyen(ne)', 'AVG'], ['maximum', 'MAX'], ['minimum', 'MIN'], ['total', 'SUM']]);
    return qcm(`Table <code>${schema(th)}</code>. Quelle requête donne ${th.cols[c]} <b>${f[0]}</b> des ${th.pl} ?`, `SELECT ${f[1]}(${c}) FROM ${th.t};`,
      ['AVG', 'MAX', 'MIN', 'SUM', 'COUNT'].filter(x => x !== f[1]).slice(0, 3).map(x => `SELECT ${x}(${c}) FROM ${th.t};`), 'AVG moyenne · MAX maximum · MIN minimum · SUM somme · COUNT nombre de lignes.');
  } });

  /* ---------------- PYTHON : prévoir ce qu'affiche un programme ---------------- */
  add({ m: 'python', gen: R => {
    const a = R.rnd(0, 5), b = a + R.rnd(6, 14), k = R.rnd(2, 4); let s = 0; for (let i = a; i < b; i++) if (i % k === 0) s += i;
    return { t: 'num', q: 'Qu\'affiche ce programme ?', code: `s = 0\nfor i in range(${a}, ${b}):\n    if i % ${k} == 0:\n        s = s + i\nprint(s)`, a: s, tol: 0, e: `On additionne les multiples de ${k} de ${a} à ${b - 1} (borne ${b} exclue).` };
  } });
  add({ m: 'python', gen: R => {
    const x0 = R.rnd(1, 5), mul = R.pick([2, 3]), L = R.rnd(30, 300); let x = x0, n = 0; while (x < L) { x *= mul; n++; }
    const ask = R.pick(['n', 'x']);
    return { t: 'num', q: 'Qu\'affiche ce programme ?', code: `x = ${x0}\nn = 0\nwhile x < ${L}:\n    x = x * ${mul}\n    n = n + 1\nprint(${ask})`, a: ask === 'n' ? n : x, tol: 0, e: `La boucle s'arrête dès que x ≥ ${L} : x = ${x}, après ${n} tour${n > 1 ? 's' : ''}.` };
  } });
  add({ m: 'python', gen: R => {
    const l = Array.from({ length: R.rnd(4, 6) }, () => R.rnd(1, 20)), v = R.rnd(1, 20), l2 = l.concat([v]), idx = R.rnd(-3, l2.length - 1);
    const val = idx < 0 ? l2[l2.length + idx] : l2[idx];
    return { t: 'num', q: 'Qu\'affiche ce programme ?', code: `t = [${l.join(', ')}]\nt.append(${v})\nprint(t[${idx}])`, a: val, tol: 0, e: idx < 0 ? `Un indice négatif part de la fin : t[-1] est le dernier élément.` : `Les indices commencent à 0.` };
  } });
  add({ m: 'python', gen: R => {
    const w = R.pick(['informatique', 'programmation', 'algorithme', 'developpeur', 'ordinateur']), i = R.rnd(1, 4), j = i + R.rnd(2, 4);
    const ok = w.slice(i, j);
    return qcm(`Qu'affiche <code>print("${w}"[${i}:${j}])</code> ?`, ok, [w.slice(i, j + 1), w.slice(i - 1, j), w.slice(i + 1, j + 1), w.slice(i - 1, j - 1)], `On prend les indices ${i} à ${j - 1} (le ${j} est exclu), en comptant à partir de 0.`);
  } });
  add({ m: 'python', gen: R => {
    const a = R.rnd(2, 5), b = R.rnd(-5, 9), c = R.rnd(1, 6);
    return { t: 'num', q: 'Qu\'affiche ce programme ?', code: `def f(x):\n    return x * ${a} + ${b}\n\nprint(f(f(${c})))`, a: (c * a + b) * a + b, tol: 0, e: `f(${c}) = ${c * a + b}, puis f(${c * a + b}) = ${(c * a + b) * a + b}.` };
  } });
  add({ m: 'python', gen: R => {
    const w = R.pick(['banane', 'ananas', 'abracadabra', 'mississippi', 'barbara', 'coccinelle']), letters = uniq([...w]), L = R.pick(letters);
    return { t: 'num', q: 'Qu\'affiche ce programme ?', code: `d = {}\nfor c in "${w}":\n    d[c] = d.get(c, 0) + 1\nprint(d["${L}"])`, a: [...w].filter(c => c === L).length, tol: 0, e: 'Le dictionnaire compte les occurrences de chaque lettre.' };
  } });

  /* ---------------- ALGO : dérouler un algorithme sur des données ---------------- */
  const fmtT = t => '[' + t.join(', ') + ']';
  add({ m: 'algo', gen: R => {
    let t, p;
    do { do { t = Array.from({ length: 5 }, () => R.rnd(1, 30)); } while (uniq(t).length < 5);
      p = t.slice(); for (let i = 0; i < 4; i++) if (p[i] > p[i + 1]) [p[i], p[i + 1]] = [p[i + 1], p[i]];
    } while (fmtT(p) === fmtT(t) || fmtT(p) === fmtT(t.slice().sort((x, y) => x - y)));
    const s = t.slice().sort((a, b) => a - b), one = t.slice(); for (let i = 0; i < 4; i++) if (one[i] > one[i + 1]) { [one[i], one[i + 1]] = [one[i + 1], one[i]]; break; }
    const sel = t.slice(); const mi = sel.indexOf(Math.min(...sel)); [sel[0], sel[mi]] = [sel[mi], sel[0]];
    return qcm(`Tri à bulles (ordre croissant) sur <code>${fmtT(t)}</code>. Tableau après le <b>premier passage</b> ?`, fmtT(p), [fmtT(s), fmtT(one), fmtT(sel), fmtT(t.slice().reverse())], 'Un passage compare chaque paire de voisins de gauche à droite et les échange si besoin : le plus grand finit au bout.');
  } });
  add({ m: 'algo', gen: R => {
    const k = R.pick([1, 2]); let t, p;
    do { do { t = Array.from({ length: 6 }, () => R.rnd(1, 40)); } while (uniq(t).length < 6);
      p = t.slice(); for (let i = 0; i < k; i++) { let m = i; for (let j = i + 1; j < 6; j++) if (p[j] < p[m]) m = j; [p[i], p[m]] = [p[m], p[i]]; }
    } while (fmtT(p) === fmtT(t) || fmtT(p) === fmtT(t.slice().sort((x, y) => x - y)));
    const b = t.slice(); for (let i = 0; i < 5; i++) if (b[i] > b[i + 1]) [b[i], b[i + 1]] = [b[i + 1], b[i]];
    return qcm(`Tri par <b>sélection</b> (croissant) sur <code>${fmtT(t)}</code>. Tableau après ${k} étape${k > 1 ? 's' : ''} ?`, fmtT(p), [fmtT(t.slice().sort((x, y) => x - y)), fmtT(b), fmtT(t)], 'À chaque étape, on cherche le minimum de la partie non triée et on l\'échange avec la première case de cette partie.');
  } });
  add({ m: 'algo', gen: R => {
    const t = uniq(Array.from({ length: 30 }, () => R.rnd(1, 99))).sort((a, b) => a - b).slice(0, 15); while (t.length < 15) t.push(t[t.length - 1] + R.rnd(1, 5));
    const v = R.pick(t); let lo = 0, hi = t.length - 1, n = 0, path = [];
    while (lo <= hi) { const mid = Math.floor((lo + hi) / 2); n++; path.push(t[mid]); if (t[mid] === v) break; if (t[mid] < v) lo = mid + 1; else hi = mid - 1; }
    return { t: 'num', q: `Recherche dichotomique de <b>${v}</b> dans <code>${fmtT(t)}</code> (milieu = (début + fin) // 2). Combien de cases sont comparées à ${v} ?`, a: n, tol: 0, e: `Cases comparées : ${path.join(', ')}.` };
  } });

  /* ---------------- MERISE : passer d'une phrase à un MCD / MLD ---------------- */
  const PAIRS = [['CLIENT', 'COMMANDE', 'PASSER', 'un client', 'une commande'], ['AUTEUR', 'LIVRE', 'ÉCRIRE', 'un auteur', 'un livre'], ['ÉTUDIANT', 'COURS', 'SUIVRE', 'un étudiant', 'un cours'], ['MÉDECIN', 'PATIENT', 'SOIGNER', 'un médecin', 'un patient'],
    ['RAYON', 'PRODUIT', 'CONTENIR', 'un rayon', 'un produit'], ['SERVICE', 'EMPLOYÉ', 'EMPLOYER', 'un service', 'un employé'], ['ÉQUIPE', 'JOUEUR', 'COMPOSER', 'une équipe', 'un joueur'], ['FILM', 'ACTEUR', 'JOUER', 'un film', 'un acteur'], ['CLUB', 'ADHÉRENT', 'INSCRIRE', 'un club', 'un adhérent']];
  const CARD = { '0,1': 'au plus un(e)', '1,1': 'exactement un(e)', '0,n': 'aucun(e), un(e) ou plusieurs', '1,n': 'au moins un(e)' };
  add({ m: 'merise', gen: R => {
    const p = R.pick(PAIRS), ca = R.pick(['0,1', '1,1', '0,n', '1,n']), cb = R.pick(['0,n', '1,n', '0,1', '1,1']);
    const aMax = ca.endsWith('1') ? 1 : 'n', bMax = cb.endsWith('1') ? 1 : 'n';
    let good, e;
    if (aMax === 1 && bMax === 'n') { good = `${p[0]} reçoit la clé de ${p[1]} (clé étrangère)`; e = `${p[3]} est relié(e) à un(e) seul(e) ${p[1].toLowerCase()} : c'est ${p[0]} qui porte la clé étrangère.`; }
    else if (bMax === 1 && aMax === 'n') { good = `${p[1]} reçoit la clé de ${p[0]} (clé étrangère)`; e = `${p[4]} est relié(e) à un(e) seul(e) ${p[0].toLowerCase()} : c'est ${p[1]} qui porte la clé étrangère.`; }
    else if (aMax === 'n' && bMax === 'n') { good = `${p[2]} devient une table avec les deux clés`; e = 'Max n des deux côtés : l\'association devient une table dont la clé primaire est composée des deux identifiants.'; }
    else { good = `Une clé étrangère d'un côté (souvent du côté 0,1)`; e = 'Association 1-1 : une seule clé étrangère suffit, placée de préférence du côté où la participation est facultative.'; }
    return qcm(`${p[3][0].toUpperCase() + p[3].slice(1)} est relié(e) à <b>${CARD[ca]}</b> ${p[1].toLowerCase()} ; ${p[4]} est relié(e) à <b>${CARD[cb]}</b> ${p[0].toLowerCase()} (association ${p[2]}).<br>Au passage au MLD…`, good,
      [`${p[0]} reçoit la clé de ${p[1]} (clé étrangère)`, `${p[1]} reçoit la clé de ${p[0]} (clé étrangère)`, `${p[2]} devient une table avec les deux clés`, 'On fusionne les deux tables'], e);
  } });
  add({ m: 'merise', gen: R => {
    const p = R.pick(PAIRS), c = R.pick(Object.keys(CARD));
    return qcm(`« ${p[3][0].toUpperCase() + p[3].slice(1)} est relié(e) à ${CARD[c]} ${p[1].toLowerCase()}. » Quelle cardinalité écrit-on côté ${p[0]} sur l'association ${p[2]} ?`, c, Object.keys(CARD).filter(x => x !== c), 'Minimum : 0 si facultatif, 1 si obligatoire. Maximum : 1 ou n.');
  } });

  /* ---------------- HTML/CSS : lire du code ---------------- */
  add({ m: 'html', gen: R => {
    const parts = []; const n = R.rnd(3, 5);
    for (let i = 0; i < n; i++) {
      const tag = R.pick(['div', 'section', 'article']), cls = R.pick(['', ' class="box"', ' class="note"']), kids = Array.from({ length: R.rnd(1, 3) }, () => R.pick(['<p>texte</p>', '<p class="note">note</p>', '<span>info</span>', '<div><p>profond</p></div>'])).join('');
      parts.push(`<${tag}${cls}>${kids}</${tag}>`);
    }
    if (R.pick([true, false])) parts.push('<p>libre</p>');
    const html = parts.join('\n'), sel = R.pick(['div p', 'div > p', '.note', 'section p', 'p.note', 'article > span', '.box p', 'div + p']);
    const doc = new DOMParser().parseFromString('<body>' + html + '</body>', 'text/html'), n2 = doc.body.querySelectorAll(sel).length;
    return { t: 'num', q: `Combien d'éléments sont ciblés par le sélecteur <code>${sel}</code> ?`, code: html, a: n2, tol: 0, e: 'Espace = descendant (à n\'importe quelle profondeur) · > = enfant direct · + = frère immédiatement suivant · .classe = tout élément de cette classe.' };
  } });
  add({ m: 'html', gen: R => {
    const dir = R.pick(['row', 'column']), jc = R.pick(['center', 'space-between', 'flex-end', 'flex-start']), axis = dir === 'row' ? 'horizontalement' : 'verticalement', other = dir === 'row' ? 'verticalement' : 'horizontalement';
    const D = { center: 'au centre', 'space-between': 'répartis avec le premier et le dernier collés aux bords', 'flex-end': 'à la fin', 'flex-start': 'au début' };
    return qcm(`<code>display: flex; flex-direction: ${dir}; justify-content: ${jc};</code> Comment sont placés les enfants ?`, `${axis[0].toUpperCase() + axis.slice(1)}, ${D[jc]}`, [`${other[0].toUpperCase() + other.slice(1)}, ${D[jc]}`, `${axis[0].toUpperCase() + axis.slice(1)}, ${D[jc === 'center' ? 'flex-end' : 'center']}`, `${other[0].toUpperCase() + other.slice(1)}, ${D[jc === 'center' ? 'flex-start' : 'center']}`], 'justify-content agit sur l\'axe principal : horizontal en row, vertical en column.');
  } });

  /* ---------------- ARCHITECTURE ---------------- */
  add({ m: 'archi', gen: R => {
    const A = R.rnd(0, 1), B = R.rnd(0, 1), C = R.rnd(0, 1);
    const E = R.pick([['(A ET B) OU (NON C)', (A & B) | (1 - C)], ['NON (A OU B) ET C', (1 - (A | B)) & C], ['A XOR (B ET C)', A ^ (B & C)], ['(A OU C) ET NON B', (A | C) & (1 - B)], ['NON (A ET B ET C)', 1 - (A & B & C)], ['(A XOR B) OU C', (A ^ B) | C]]);
    return { t: 'num', q: `A = ${A}, B = ${B}, C = ${C}. Que vaut <b>${E[0]}</b> ?`, a: E[1], tol: 0, e: 'Évalue d\'abord les parenthèses et les NON, puis ET, puis OU / XOR.' };
  } });
  add({ m: 'archi', gen: R => {
    const ctx = R.pick([['numéroter les', 'salles d\'un bâtiment'], ['identifier les', 'articles d\'un entrepôt'], ['coder les', 'couleurs d\'une palette'], ['adresser les', 'capteurs d\'une usine'], ['numéroter les', 'élèves d\'un lycée']]), n = R.rnd(20, 3000);
    return { t: 'num', u: 'bits', q: `On veut ${ctx[0]} <b>${n}</b> ${ctx[1]} avec un code binaire unique. Combien de bits au minimum ?`, a: Math.ceil(Math.log2(n)), tol: 0, e: `Avec k bits on code 2^k valeurs : il faut 2^k ≥ ${n}.` };
  } });
  add({ m: 'archi', gen: R => {
    const v = R.rnd(-128, -1), b = (256 + v).toString(2).padStart(8, '0');
    return { t: 'num', q: `Sur 8 bits en complément à 2, quelle valeur représente <code>${b.slice(0, 4)} ${b.slice(4)}</code> ?`, a: v, tol: 0, e: `Le bit de poids fort vaut 1 : nombre négatif. Valeur = ${parseInt(b, 2)} − 256 = ${v}.` };
  } });

  /* ---------------- LINUX ---------------- */
  add({ m: 'linux', gen: R => {
    const d = [R.pick([7, 6, 5, 4]), R.pick([7, 6, 5, 4, 0]), R.pick([6, 5, 4, 0])], s = d.map(x => (x & 4 ? 'r' : '-') + (x & 2 ? 'w' : '-') + (x & 1 ? 'x' : '-')).join('');
    const who = R.pick([[0, 'le propriétaire du fichier'], [1, 'un membre du groupe du fichier'], [2, 'un autre utilisateur']]), act = R.pick([[4, 'lire', 'r'], [2, 'modifier', 'w'], [1, 'exécuter', 'x']]);
    const ok = !!(d[who[0]] & act[0]), f = R.pick(['rapport.txt', 'deploy.sh', 'notes.md', 'backup.sh', 'config.ini']);
    return qcm(`<code>ls -l</code> affiche <code>-${s} alice dev ${f}</code>. ${who[1][0].toUpperCase() + who[1].slice(1)} peut-il <b>${act[1]}</b> ce fichier ?`, ok ? 'Oui' : 'Non', [ok ? 'Non' : 'Oui', 'Seulement avec sudo', 'Seulement s\'il est connecté en SSH'], `Droits ${who[1].replace(/^(le|un) /, '')} : ${s.slice(who[0] * 3, who[0] * 3 + 3)} → le ${act[2]} ${ok ? 'est' : 'n\'est pas'} présent.`);
  } });
  add({ m: 'linux', gen: R => {
    const P = { 7: 'tout faire (lire, écrire, exécuter)', 6: 'lire et écrire', 5: 'lire et exécuter', 4: 'seulement lire', 0: 'rien' };
    const d = [R.pick([7, 6]), R.pick([7, 6, 5, 4, 0]), R.pick([5, 4, 0])];
    return { t: 'num', q: `Le propriétaire doit pouvoir <b>${P[d[0]]}</b>, le groupe <b>${P[d[1]]}</b> et les autres <b>${P[d[2]]}</b>. Quel nombre donner à <code>chmod</code> ?`, a: +d.join(''), tol: 0, e: 'r = 4, w = 2, x = 1, additionnés pour chaque catégorie.' };
  } });
  add({ m: 'linux', gen: R => {
    const user = R.pick(['alice', 'bob', 'sam']), start = ['home', user, R.pick(['projets', 'cours', 'docs'])];
    let cur = start.slice(); const cmds = [];
    for (let i = 0; i < 3; i++) {
      const c = R.pick(['..', 'sub', '../x', '~', 'abs']);
      if (c === '..') { if (cur.length) cur.pop(); cmds.push('cd ..'); }
      else if (c === 'sub') { const s = R.pick(['web', 'tp1', 'src', 'img']); cur.push(s); cmds.push('cd ' + s); }
      else if (c === '../x') { const s = R.pick(['archives', 'tp2', 'public']); if (cur.length) cur.pop(); cur.push(s); cmds.push('cd ../' + s); }
      else if (c === '~') { cur = ['home', user]; cmds.push('cd ~'); }
      else { cur = ['var', 'www']; cmds.push('cd /var/www'); }
    }
    const res = '/' + cur.join('/');
    return { t: 'fill', q: `Tu es dans <code>/${start.join('/')}</code> (utilisateur ${user}). Après ces commandes, qu'affiche <code>pwd</code> ?`, code: cmds.join('\n') + `\npwd\n[[${res}|${res}/]]`, e: '.. = dossier parent · ~ = dossier personnel (/home/' + user + ') · un chemin qui commence par / part de la racine.' };
  } });

  /* ---------------- MATHS DISCRÈTES ---------------- */
  add({ m: 'maths', gen: R => {
    const P = R.pick([true, false]), Q = R.pick([true, false]), f = R.pick([['P ⇒ Q', !P || Q], ['P ⇔ Q', P === Q], ['non P ⇒ Q', P || Q], ['P ⇒ non Q', !P || !Q], ['non (P et Q)', !(P && Q)], ['(non P) ou Q', !P || Q]]);
    const ctx = R.pick([['« il pleut »', '« la route est mouillée »'], ['« le réveil sonne »', '« tu arrives à l\'heure »'], ['« le serveur répond »', '« le site s\'affiche »'], ['« tu as la moyenne »', '« tu valides le module »']]);
    return qcm(`P : ${ctx[0]} est <b>${P ? 'vraie' : 'fausse'}</b>. Q : ${ctx[1]} est <b>${Q ? 'vraie' : 'fausse'}</b>. Que vaut <b>${f[0]}</b> ?`, f[1] ? 'Vrai' : 'Faux', [f[1] ? 'Faux' : 'Vrai', 'Indéterminé'], 'P ⇒ Q n\'est faux que si P est vrai et Q faux.');
  } });
  add({ m: 'maths', gen: R => {
    const A = uniq(Array.from({ length: R.rnd(3, 6) }, () => R.rnd(1, 12))).sort((a, b) => a - b), B = uniq(Array.from({ length: R.rnd(3, 6) }, () => R.rnd(1, 12))).sort((a, b) => a - b);
    const op = R.pick([['A ∪ B', uniq(A.concat(B))], ['A ∩ B', A.filter(x => B.includes(x))], ['A \\ B', A.filter(x => !B.includes(x))], ['B \\ A', B.filter(x => !A.includes(x))]]);
    return { t: 'num', q: `A = {${A.join(', ')}} et B = {${B.join(', ')}}. Combien d'éléments dans <b>${op[0]}</b> ?`, a: op[1].length, tol: 0, e: `${op[0]} = {${op[1].sort((a, b) => a - b).join(', ')}}.` };
  } });

  /* ---------------- GESTION ---------------- */
  add({ m: 'gestion', gen: R => {
    const E = R.pick([['une exploitation viticole qui produit du raisin', 'Primaire'], ['un élevage de volailles', 'Primaire'], ['une scierie qui transforme le bois en planches', 'Secondaire'], ['une usine d\'assemblage de cartes graphiques', 'Secondaire'], ['un fabricant de bouteilles en verre', 'Secondaire'], ['une ESN qui développe des sites web', 'Tertiaire'], ['une banque en ligne', 'Tertiaire'], ['une auto-école', 'Tertiaire'], ['un hébergeur de serveurs (data center)', 'Tertiaire']]);
    return qcm(`À quel secteur d'activité appartient ${E[0]} ?`, E[1], ['Primaire', 'Secondaire', 'Tertiaire'], 'Primaire : exploiter la nature · secondaire : transformer · tertiaire : services.');
  } });
  add({ m: 'gestion', gen: R => {
    const ent = R.pick(['une start-up de jeux mobiles', 'une boulangerie de quartier', 'une ESN de 40 salariés', 'un site e-commerce de vêtements']);
    const F = R.pick([['une équipe de développeurs expérimentés', 'Force'], ['une marque reconnue par ses clients', 'Force'], ['des serveurs vieillissants', 'Faiblesse'], ['une forte dépendance à un seul client', 'Faiblesse'], ['l\'arrivée d\'un concurrent étranger à bas prix', 'Menace'], ['une nouvelle réglementation plus contraignante', 'Menace'], ['une aide publique à la transformation numérique', 'Opportunité'], ['la croissance du marché du jeu vidéo', 'Opportunité']]);
    return qcm(`Analyse SWOT de ${ent} : « ${F[0]} » est…`, F[1], ['Force', 'Faiblesse', 'Opportunité', 'Menace'], 'Forces et faiblesses : interne (ce que l\'entreprise maîtrise). Opportunités et menaces : externe (l\'environnement).');
  } });

  /* ---------------- GIT : que taper dans cette situation ? ---------------- */
  add({ m: 'git', gen: R => {
    const f = R.pick(['index.html', 'style.css', 'app.js', 'README.md', 'login.php']), br = R.pick(['feature/12-profil', 'fix/34-menu', 'feature/7-panier']);
    const C = [
      [`Tu as modifié <code>${f}</code> mais tu veux revenir à la version du dernier commit (modifs pas encore indexées).`, `git restore ${f}`],
      [`Tu as fait <code>git add ${f}</code> par erreur : tu veux le retirer du prochain commit sans perdre tes modifications.`, `git restore --staged ${f}`],
      ['Ton dernier commit (pas encore poussé) a une faute dans son message.', 'git commit --amend'],
      ['Un commit déjà poussé sur main et récupéré par l\'équipe introduit un bug : tu dois l\'annuler.', 'git revert &lt;id du commit&gt;'],
      [`Tu dois passer en urgence sur <code>main</code>, mais ton travail sur <code>${br}</code> n'est pas prêt à être commité.`, 'git stash'],
      ['Tu veux voir les commits poussés par tes collègues sans modifier ta branche.', 'git fetch'],
      [`Ta branche locale <code>${br}</code> (jamais poussée) est en retard sur main et tu veux un historique linéaire.`, 'git rebase main'],
      [`Tu es sur main et tu veux y intégrer <code>${br}</code>.`, `git merge ${br}`],
      [`Tu veux créer la branche <code>${br}</code> et te placer dessus.`, `git switch -c ${br}`],
    ];
    const [sit, good] = R.pick(C), pool = ['git restore ' + f, 'git restore --staged ' + f, 'git commit --amend', 'git revert &lt;id du commit&gt;', 'git reset --hard HEAD~1', 'git stash', 'git fetch', 'git pull', 'git rebase main', 'git merge ' + br, 'git switch -c ' + br, 'git push --force'];
    return qcm(sit + ' Quelle commande ?', good, R.shuffle(pool.filter(x => x !== good)).slice(0, 3));
  } });
  add({ m: 'git', gen: R => {
    const E = R.shuffle(['Customer', 'Employee', 'Product', 'Order', 'Invoice', 'Category', 'User', 'Article']), X = E[0], Y = E[1];
    const pk = R.pick(['symfony/mailer', 'symfony/security-bundle', 'knplabs/knp-paginator-bundle']), dv = R.pick(['phpunit/phpunit', 'zenstruck/foundry', 'doctrine/doctrine-fixtures-bundle']);
    const C = R.pick([
      [`Tu viens de créer le contrôleur ${X} avec <code>make:controller</code>.`, 'feature', 'make', `${X} controller`, `crée le contrôleur ${X}`],
      [`Tu viens d'ajouter à l'entité ${X} une relation vers ${Y}.`, 'feature', 'add', `relation to ${X} entity for ${Y}`, `ajoute une relation ${X} vers ${Y}`],
      [`Tu viens de générer les formulaires des entités ${X} et ${Y}.`, 'feature', 'make', `forms for ${X} and ${Y} entities`, `crée les formulaires ${X} et ${Y}`],
      [`Tu viens de créer les fixtures ${X}Fixtures.`, 'feature', 'make', `${X}Fixtures`, `crée les fixtures ${X}`],
      [`Les propriétés de la classe ${X} étaient en public par erreur : tu les passes en private.`, 'bug', 'fix', `${X} properties visibility`, `corrige la visibilité des propriétés de ${X}`],
      [`Le total de ${X === 'Invoice' ? 'la facture' : 'la commande'} ignorait les remises : tu corriges le calcul.`, 'bug', 'fix', `${X === 'Invoice' ? 'invoice' : 'order'} total with discounts`, 'corrige le total avec remises'],
      [`Tu viens de lancer <code>php bin/console make:migration</code> après avoir modifié l'entité ${X}.`, 'db', 'make', 'migration', 'crée la migration'],
      [`Tu viens d'installer le paquet <code>${pk}</code> avec Composer.`, 'project', 'require', pk, `installe ${pk}`],
      [`Tu viens d'installer en dépendance de dev <code>${dv}</code>.`, 'project', 'require', `--dev ${dv}`, `installe ${dv} en dev`],
      ['Tu viens d\'ajouter des scripts dans le <code>composer.json</code> (ex. recharger la base et les fixtures).', 'project', 'add', 'Composer scripts', 'ajoute des scripts Composer'],
    ]);
    const PAST = { make: 'made', add: 'added', fix: 'fixed', require: 'required' }, [sit, ty, verb, rest, fr] = C, good = `${ty}: ${verb} ${rest}`;
    const other = R.pick(['feature', 'bug', 'db', 'project'].filter(x => x !== ty));
    return qcm(sit + ' Quel message de commit respecte la convention ?', good, R.shuffle([`${other}: ${verb} ${rest}`, `${ty}: ${fr}`, `${ty}: ${PAST[verb]} ${rest}`, `${ty[0].toUpperCase() + ty.slice(1)}: ${verb[0].toUpperCase() + verb.slice(1)} ${rest}.`]).slice(0, 3),
      `Type <code>${ty}</code> en minuscules, deux-points, puis une description en anglais à l'impératif (${verb}), sans point final. feature : fonctionnalité · bug : correction · db : base de données · project : config et dépendances.`);
  } });
})();
