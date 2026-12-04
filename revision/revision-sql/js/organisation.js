/* ============ ORGANISATION DU COURS ============
   Chargé après les fichiers de données : range les fiches par chapitre
   (cours puis TP qui le mettent en pratique), renomme les codes des TP
   d'après leur numéro, et associe des vidéos à chaque fiche. */

const CHAPTERS = [
  { id: "interroger", n: 1, title: "Interroger une base", short: "Requêtes SQL",
    desc: "SELECT, jointures, NULL, sous-requêtes, regroupements, ensembles et arbres.",
    cours: ["bases", "null", "externe", "sousreq", "groupes", "ensembles", "arbre"], tp: ["tp-req"] },
  { id: "definir", n: 2, title: "Créer et protéger les données", short: "LDD & droits",
    desc: "Tables et contraintes, LMD, vues, privilèges et rôles.",
    cours: ["ldd", "vues", "droits"], tp: ["tp-contraintes", "tp-alter", "tp-droits"] },
  { id: "perf", n: 3, title: "Performances et transactions", short: "Index & ACID",
    desc: "Index B-tree, plan d'exécution, transactions, verrous et isolation.",
    cours: ["index", "transactions"], tp: [] },
  { id: "plsql", n: 4, title: "Programmer en PL/SQL", short: "Blocs, exceptions, curseurs",
    desc: "Bloc anonyme, variables, structures de contrôle, exceptions et curseurs.",
    cours: ["plsql", "exceptions", "curseurs"], tp: ["tp06", "tp07"] },
  { id: "stocke", n: 5, title: "Code stocké et déclencheurs", short: "Sous-programmes & triggers",
    desc: "Procédures, fonctions, paquetages, SQL dynamique, triggers d'état et de ligne, table mutante.",
    cours: ["sousprog", "triggers"], tp: ["tp-trig", "tp04", "tp08"] },
];

/* Codes et titres des fiches TP alignés sur le numéro du TP */
const TP_LABELS = {
  "tp-req":         { code: "TP 1-2", title: "Requêtes sur la base hôtel" },
  "tp-contraintes": { code: "TP 3",   title: "Création des tables et contraintes" },
  "tp-alter":       { code: "TP 3",   title: "Remplir et modifier les tables" },
  "tp-droits":      { code: "TP 3",   title: "Privilèges, vues et rôles" },
  "tp-trig":        { code: "TP 4",   title: "Triggers LMD : état, ligne, :NEW / :OLD" },
  "tp04":           { code: "TP 4",   title: "Corrigé du TP 4 pas à pas" },
  "tp06":           { code: "TP 6",   title: "Blocs anonymes et exceptions" },
  "tp07":           { code: "TP 7",   title: "Curseurs et exceptions" },
  "tp08":           { code: "TP 8",   title: "Procédures et fonctions" },
};

/* Vidéos YouTube proposées en fin de fiche.
   lang : FR ou EN. note : ce qu'apporte la vidéo / ce qui diffère d'Oracle. */
const V = (id, title, lang, note) => ({ id, title, lang, note });
const VIDEOS = {
  bases: [
    V("hrHrvPQG4NI", "Apprendre SQL : les jointures (INNER, LEFT, RIGHT, FULL, CROSS, SELF JOIN)", "FR", "Tour complet des jointures, avec schémas."),
    V("0vJoRP6_5tI", "Apprendre et maîtriser SQL : clés étrangères et jointures", "FR", "Exemples MySQL : la syntaxe des jointures est la même."),
    V("EQadZsOUSbk", "Sous-requêtes SQL et CTE (WITH)", "FR", "Utile pour le top N avec une CTE."),
  ],
  null: [
    V("dJq514eor7s", "Apprendre et maîtriser SQL : la valeur NULL", "FR", "IS NULL, calculs et comparaisons avec NULL."),
    V("TioLGRgtecM", "NULL = NULL ? Le piège classique de SQL", "FR", "La logique à trois valeurs, en quelques minutes."),
  ],
  externe: [
    V("Qmfx6QgE0M4", "LEFT JOIN en SQL : comprendre les jointures externes gauches", "FR", "Garder les lignes sans correspondance."),
    V("ANSEWJWYfUA", "Différence entre LEFT JOIN et INNER JOIN", "FR", "Quand une jointure interne fait perdre des lignes."),
    V("s5YN0RTXNJ0", "Cours SQL [Tuto 25] : jointure externe", "FR"),
  ],
  sousreq: [
    V("U86eaxkXs2M", "Langage SQL, vidéo 23 : les sous-requêtes (1/4)", "FR", "Introduction et sous-requêtes dans le WHERE."),
    V("jEOIRSL5Ax4", "Langage SQL, vidéo 25 : sous-requêtes avec ALL, ANY et SOME", "FR"),
  ],
  groupes: [
    V("NXZEWKftBM0", "Apprendre et maîtriser SQL : agréger les données", "FR", "COUNT, SUM, AVG, GROUP BY."),
    V("rdomGsdbjlA", "Requêtes SQL : GROUP BY, explications et exemples", "FR"),
    V("sBLA60FKhds", "SQL : HAVING", "FR", "HAVING est au GROUP BY ce que WHERE est au SELECT."),
  ],
  ensembles: [
    V("3S1s409-tm0", "Langage SQL, vidéo 13 : les opérations ensemblistes", "FR"),
    V("V2U6uMYurzk", "Apprendre SQL : UNION, UNION ALL, INTERSECT, EXCEPT", "FR", "EXCEPT s'écrit MINUS en Oracle."),
    V("JP6M7H87hNk", "Requête SQL avec GROUP BY et HAVING : les pilotes qui pilotent tous les types", "FR", "Une division par comptage, sur une base de pilotes."),
  ],
  arbre: [
    V("wjJqz1ZDTYE", "Hierarchical Queries (Oracle)", "EN", "CONNECT BY PRIOR et START WITH sur un exemple visuel."),
    V("HXFUXYFdB-Y", "Hierarchical Queries in Oracle (CONNECT BY)", "EN"),
    V("mXg0T_LAP0I", "Apprendre et maîtriser SQL : requête récursive", "FR", "Même idée avec WITH RECURSIVE (autre syntaxe qu'Oracle)."),
  ],
  ldd: [
    V("fBCKn9AHsKw", "Les contraintes en SQL : PRIMARY KEY, FOREIGN KEY, UNIQUE, CHECK", "FR"),
    V("a7Qeo6oX64g", "Formation Oracle PL/SQL #22 : les types de contraintes", "FR", "Version Oracle."),
  ],
  vues: [
    V("0pe3XzbjdxA", "Apprendre et maîtriser SQL : les vues", "FR"),
    V("I7ztgC116FY", "Les vues en SQL (cours et exercices)", "FR"),
  ],
  droits: [
    V("jwQCwHotJVg", "SQL : utilisateurs, rôles, GRANT et REVOKE", "FR", "Démonstration sous SQL Server : les ordres GRANT / REVOKE sont proches."),
    V("JGzTEGwIfQk", "GRANT and REVOKE permissions in Oracle", "EN", "Version Oracle."),
  ],
  index: [
    V("vYpiLn3JXiA", "Apprendre et maîtriser SQL : clés primaires et index", "FR"),
    V("r4pTomhzeok", "Optimisation base de données #02 : index B-Tree", "FR", "Fonctionnement d'un arbre B."),
  ],
  transactions: [
    V("zRCJ_jLyv-4", "Apprendre et maîtriser SQL : les transactions", "FR"),
    V("cMhyQhv_FkE", "Transactions SQL : COMMIT, ROLLBACK et ACID", "FR"),
    V("BwaFhBCPDdc", "ACID Transactions and Transaction Isolation Levels", "EN", "Les 4 niveaux d'isolation et leurs anomalies."),
  ],
  plsql: [
    V("DL_zcoVw_2Q", "PL/SQL : la structure de blocs et les variables", "FR"),
    V("hTa6OqALu5o", "Cours PL/SQL : variables, constantes, RECORD, contrôle du flux, boucles", "FR"),
    V("NLuFV707soM", "Formation Oracle PL/SQL #18 : exemple de bloc PL/SQL", "FR", "Exécution sous SQL*Plus."),
  ],
  exceptions: [
    V("9V5THHylGZc", "Tutoriel PL/SQL #4 : gestion des exceptions personnalisées", "FR", "Avec un rappel sur les exceptions prédéfinies."),
    V("iSWgCkNSGr8", "Rappel sur les curseurs et cours sur les exceptions PL/SQL", "FR"),
  ],
  curseurs: [
    V("LmGjaUOYRtk", "Tutoriel PL/SQL #5 : les curseurs", "FR"),
    V("QvaX7c2n9V0", "Tutoriel PL/SQL #6 : boucles WHILE et FOR avec les curseurs", "FR"),
    V("PsU7Gev4Qvg", "Les curseurs en PL/SQL", "FR"),
  ],
  sousprog: [
    V("9WgLpEa8U-0", "Procédures et fonctions stockées", "FR"),
    V("1nGU1wTY2oE", "Oracle PL/SQL Stored Procedures and Functions", "EN"),
    V("tHi0Xifws_4", "How to write a PL/SQL package in Oracle", "EN", "Spécification et corps d'un paquetage."),
  ],
  triggers: [
    V("aw1Q47vSaCc", "Apprendre et maîtriser SQL : les triggers", "FR", "Exemples MySQL : en Oracle, :NEW / :OLD prennent les deux-points."),
    V("KHJrxUfHuh4", "Using NEW and OLD qualifiers in triggers", "EN", "Version Oracle."),
    V("6i-Fn7jxeIg", "Mutating trigger error : solution avec un trigger composé", "EN"),
  ],
  "tp-req": ["hrHrvPQG4NI", "EQadZsOUSbk"],
  "tp-contraintes": ["fBCKn9AHsKw", "a7Qeo6oX64g"],
  "tp-alter": [V("YgyB6ZRbX9w", "Apprendre et maîtriser SQL : SELECT, UPDATE et INSERT", "FR"), "fBCKn9AHsKw"],
  "tp-droits": ["jwQCwHotJVg", "0pe3XzbjdxA"],
  "tp-trig": ["KHJrxUfHuh4", V("uz7E3VVJHLs", "Row level trigger : la clause WHEN", "EN")],
  "tp04": ["6i-Fn7jxeIg", "aw1Q47vSaCc"],
  "tp06": ["9V5THHylGZc", "NLuFV707soM"],
  "tp07": ["LmGjaUOYRtk", "QvaX7c2n9V0"],
  "tp08": ["9WgLpEa8U-0", "1nGU1wTY2oE",
    V("y51KLs02hrg", "ALTER et DROP TABLE avec EXECUTE IMMEDIATE", "EN", "Le SQL dynamique pour les ordres LDD, comme dans supprime_table."),
    V("47KzYVBNbIs", "EXECUTE IMMEDIATE avec la clause INTO", "EN", "Le principe de nb_rows.")],
};

/* ---- application ---- */
(function () {
  const all = {};
  Object.values(VIDEOS).forEach((l) => l.forEach((v) => { if (typeof v === "object") all[v.id] = v; }));
  Object.keys(VIDEOS).forEach((k) => { VIDEOS[k] = VIDEOS[k].map((v) => (typeof v === "string" ? all[v] : v)).filter(Boolean); });

  const byId = Object.fromEntries(MODULES.map((m) => [m.id, m]));
  Object.entries(TP_LABELS).forEach(([id, l]) => { if (byId[id]) Object.assign(byId[id], l, { isTP: true }); });

  // Ordre des fiches = ordre du parcours ; chaque fiche connaît son chapitre
  const ordered = [];
  CHAPTERS.forEach((ch) => ch.cours.concat(ch.tp).forEach((id) => {
    const m = byId[id]; if (!m) return;
    m.chapter = ch.id; ordered.push(m);
  }));
  MODULES.filter((m) => !m.chapter).forEach((m) => { m.chapter = CHAPTERS[0].id; ordered.push(m); });
  MODULES.length = 0; ordered.forEach((m) => MODULES.push(m));
})();
