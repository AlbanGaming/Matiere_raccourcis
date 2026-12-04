/* ============ BANQUE DES TESTS GÉNÉRAUX ============
   Complète les QCM de QUIZ, les trous de GAPS et les ordres de ORDERS
   (convertis automatiquement par tests.js). Formats :
     ligne  : une ligne à écrire à la main            a: [réponses acceptées]
     trous  : code à compléter au clavier             code avec [[réponse|variante]]
     blocs  : code à compléter avec des blocs         code avec [[réponse]], pool: [intrus]
     ordre  : lignes à remettre dans l'ordre          o: [lignes DANS LE BON ORDRE]
     bug    : cliquer la ligne fautive                code, a: index (0 = 1re ligne) ou [index]
     sortie : prédire l'affichage / le résultat       code, a: [réponses acceptées]
     qcm / multi : choix unique / multiple            o, a: index ou [index]
   La comparaison ignore la casse, les espaces autour de la ponctuation et le ; final. */

const TESTQ = [
/* ================= SQL-01 · SELECT, jointures & fonctions ================= */
{m:"bases",t:"ligne",q:"Écris la clause qui trie par salaire décroissant, puis par nom (ordre alphabétique).",ph:"ORDER BY …",a:["ORDER BY sal DESC, nom","ORDER BY sal DESC, nom ASC"],e:"DESC ne s'applique qu'à la colonne qui le précède ; nom reste en ordre croissant par défaut."},
{m:"bases",t:"blocs",q:"Complète la requête qui renvoie les 3 avions ayant le plus d'heures de vol.",code:`SELECT nuavion, nbhvol
FROM ([[SELECT]] nuavion, nbhvol FROM avion [[ORDER BY]] nbhvol DESC)
WHERE [[ROWNUM]] <= 3;`,pool:["GROUP BY","TOP","HAVING","LEVEL"],e:"ROWNUM est attribué avant le tri : on trie dans la sous-requête du FROM, puis on filtre ROWNUM à l'extérieur. TOP n'existe pas en Oracle."},
{m:"bases",t:"bug",q:"Cette requête provoque une erreur. Clique la ligne fautive.",code:`SELECT nom, sal + NVL(comm, 0) AS revenu
FROM pilote
WHERE revenu > 3000
ORDER BY revenu DESC;`,a:2,e:"WHERE est évalué avant SELECT : l'alias revenu n'existe pas encore (ORA-00904). Il faut répéter l'expression dans le WHERE. ORDER BY, évalué en dernier, accepte l'alias."},
{m:"bases",t:"sortie",q:"Que renvoie cette requête ?",code:`SELECT SUBSTR('PILOTE', 2, 3) FROM dual;`,a:["ILO"],e:"SUBSTR(chaîne, position, longueur) : 3 caractères à partir du 2e."},
{m:"bases",t:"multi",q:"Quelles valeurs vérifient <code>nom LIKE 'A_B%'</code> ?",o:["AXB","AB","AXBYZ","BAXB"],a:[0,2],e:"_ remplace exactement un caractère, % un nombre quelconque. AB n'a pas de caractère entre A et B ; BAXB ne commence pas par A."},
{m:"bases",t:"ligne",q:"Écris la jointure normalisée (une seule ligne) qui relie <code>avion av</code> à <code>type_appareil ap</code> sur le code type.",ph:"JOIN … ON …",a:["JOIN type_appareil ap ON av.cdtype = ap.cdtype","JOIN type_appareil ap ON ap.cdtype = av.cdtype","INNER JOIN type_appareil ap ON av.cdtype = ap.cdtype","INNER JOIN type_appareil ap ON ap.cdtype = av.cdtype"],e:"Syntaxe normalisée : JOIN table alias ON condition. Le préfixe d'alias est obligatoire sur cdtype, présent dans les deux tables."},

/* ================= SQL-02 · NULL ================= */
{m:"null",t:"sortie",q:"PILOTE contient 3 lignes : (sal 2000, comm 500), (sal 3000, comm NULL), (sal 4000, comm 1000). Que renvoie la requête ?",code:`SELECT SUM(sal + comm) FROM pilote;`,a:["7500"],e:"3000 + NULL = NULL pour la 2e ligne, et SUM ignore les NULL : 2500 + 5000 = 7500."},
{m:"null",t:"sortie",q:"Même table : (comm 500), (comm NULL), (comm 1000). Que renvoie la requête ?",code:`SELECT AVG(comm) FROM pilote;`,a:["750"],e:"AVG ignore les NULL : (500 + 1000) / 2 = 750, et non 1500 / 3."},
{m:"null",t:"ligne",q:"Écris la condition qui garde les pilotes sans commission.",ph:"WHERE …",a:["WHERE comm IS NULL"],e:"Rien n'est égal à NULL : on teste avec IS NULL."},
{m:"null",t:"bug",q:"La requête doit afficher les pilotes sans commission, mais ne renvoie jamais rien. Clique la ligne fautive.",code:`SELECT nom
FROM pilote
WHERE comm = NULL;`,a:2,e:"comm = NULL vaut « inconnu » pour toutes les lignes : il faut WHERE comm IS NULL."},
{m:"null",t:"qcm",q:"Que vaut <code>NVL(comm, 0) * 12</code> quand comm est NULL ?",o:["0","NULL","12","Une erreur"],a:0,e:"NVL remplace NULL par 0, puis 0 × 12 = 0. Sans NVL, comm * 12 vaudrait NULL."},

/* ================= SQL-03 · Jointure externe ================= */
{m:"externe",t:"blocs",q:"Nombre d'avions par type, y compris les types sans aucun avion (0).",code:`SELECT t.libtype, COUNT(a.nuavion)
FROM type_appareil t
[[LEFT]] JOIN avion a [[ON]] a.cdtype = t.cdtype
GROUP BY t.libtype;`,pool:["INNER","RIGHT","WHERE","USING"],e:"LEFT JOIN garde tous les types (table de gauche). COUNT(a.nuavion) compte 0 pour un type sans avion."},
{m:"externe",t:"qcm",q:"Dans la requête précédente, pourquoi <code>COUNT(a.nuavion)</code> plutôt que <code>COUNT(*)</code> ?",o:["COUNT(*) compterait 1 pour un type sans avion","COUNT(*) est interdit avec LEFT JOIN","Pour éliminer les doublons","Les deux donnent le même résultat"],a:0,e:"Le type sans avion produit une ligne complétée par des NULL : COUNT(*) la compte, COUNT(a.nuavion) ignore le NULL."},
{m:"externe",t:"ligne",q:"Syntaxe Oracle (+) : écris la condition WHERE qui garde <b>tous les pilotes</b>, même sans affectation. Tables : <code>pilote p, affectation a</code>.",ph:"WHERE …",a:["WHERE p.nopilote = a.nopilote(+)","WHERE a.nopilote(+) = p.nopilote"],e:"Le (+) se place du côté où des lignes peuvent manquer : côté AFFECTATION."},
{m:"externe",t:"bug",q:"On veut <b>tous</b> les types avec leurs avions mis en service en 2004 (types sans avion de 2004 compris). Clique la ligne qui fait perdre ces types.",code:`SELECT t.libtype, a.nuavion
FROM type_appareil t
LEFT JOIN avion a ON a.cdtype = t.cdtype
WHERE a.annserv = 2004;`,a:3,e:"Le WHERE s'applique après la jointure : les lignes complétées par NULL ont annserv NULL et sont éliminées. La condition doit aller dans le ON."},
{m:"externe",t:"qcm",q:"<code>A LEFT JOIN B</code> : combien de lignes au minimum dans le résultat ?",o:["Le nombre de lignes de A","Le nombre de lignes de B","Zéro","Le produit A × B"],a:0,e:"Chaque ligne de A apparaît au moins une fois (avec des NULL si elle n'a pas de correspondance)."},

/* ================= SQL-04 · Sous-requêtes ================= */
{m:"sousreq",t:"qcm",q:"Si la sous-requête renvoie au moins une ligne, <code>sal &gt; ALL (SELECT sal FROM pilote WHERE ville = 'PARIS')</code> équivaut à :",o:["sal > (SELECT MAX(sal) …)","sal > (SELECT MIN(sal) …)","sal = ANY (…)","sal IN (…)"],a:0,e:"Être plus grand que tous les salaires, c'est être plus grand que le plus grand."},
{m:"sousreq",t:"blocs",q:"Pilotes ayant au moins une affectation (sous-requête synchronisée).",code:`SELECT nom FROM pilote p
WHERE [[EXISTS]] (SELECT NULL FROM affectation a
              WHERE a.nopilote = [[p.nopilote]]);`,pool:["IN","ANY","nopilote","a.nuavion"],e:"EXISTS est vrai dès que la sous-requête renvoie une ligne ; la condition relie la sous-requête à la ligne courante de PILOTE (alias p)."},
{m:"sousreq",t:"bug",q:"Plusieurs vols arrivent à PARIS. Clique la ligne qui provoque l'erreur.",code:`SELECT nom FROM pilote
WHERE ville = (SELECT vildep FROM vol
               WHERE vilar = 'PARIS');`,a:1,e:"= attend une seule valeur ; la sous-requête en renvoie plusieurs (ORA-01427). Il faut IN."},
{m:"sousreq",t:"ligne",q:"Pilotes payés plus que la moyenne : écris la sous-requête qui suit <code>WHERE sal &gt;</code>.",ph:"(SELECT …)",a:["(SELECT AVG(sal) FROM pilote)","SELECT AVG(sal) FROM pilote"],e:"La sous-requête renvoie une seule valeur : on peut utiliser >."},
{m:"sousreq",t:"qcm",q:"Une sous-requête synchronisée (corrélée) :",o:["est réévaluée pour chaque ligne de la requête principale","n'est exécutée qu'une seule fois","ne peut pas être utilisée avec EXISTS","doit être placée dans le FROM"],a:0,e:"Elle utilise une colonne de la requête principale : sa valeur change à chaque ligne."},

/* ================= SQL-05 · GROUP BY & HAVING ================= */
{m:"groupes",t:"bug",q:"Villes ayant plus de 2 pilotes. Clique la ligne fautive.",code:`SELECT ville, COUNT(*)
FROM pilote
WHERE COUNT(*) > 2
GROUP BY ville;`,a:2,e:"Un agrégat ne peut pas être dans le WHERE (évalué avant le regroupement) : HAVING COUNT(*) > 2 après le GROUP BY."},
{m:"groupes",t:"bug",q:"Cette requête provoque ORA-00979. Clique une ligne responsable.",code:`SELECT ville, nom, AVG(sal)
FROM pilote
GROUP BY ville;`,a:[0,2],e:"Toute colonne du SELECT qui n'est pas dans un agrégat doit figurer dans le GROUP BY : nom manque (ou n'a rien à faire dans le SELECT)."},
{m:"groupes",t:"ordre",q:"Remets la requête dans l'ordre : villes ayant plus de 2 pilotes payés plus de 2000, de la plus peuplée à la moins peuplée.",o:["SELECT ville, COUNT(*) AS nb","FROM pilote","WHERE sal > 2000","GROUP BY ville","HAVING COUNT(*) > 2","ORDER BY nb DESC;"],code:true,e:"Ordre d'écriture : SELECT, FROM, WHERE (lignes), GROUP BY, HAVING (groupes), ORDER BY."},
{m:"groupes",t:"sortie",q:"AVION contient 3 avions de type A320, 1 de type B747 et 1 avion sans type (NULL). Que renvoie la requête ?",code:`SELECT COUNT(*)
FROM (SELECT cdtype FROM avion GROUP BY cdtype);`,a:["3"],e:"GROUP BY regroupe aussi les NULL dans un groupe à part : A320, B747 et NULL, soit 3 groupes."},
{m:"groupes",t:"ligne",q:"Écris la clause qui garde les types dont la moyenne d'heures de vol dépasse 5000.",ph:"HAVING …",a:["HAVING AVG(nbhvol) > 5000"],e:"La condition porte sur un groupe : HAVING."},

/* ================= SQL-06 · Ensembles & division ================= */
{m:"ensembles",t:"qcm",q:"Quel opérateur donne les villes de départ qui ne sont jamais des villes d'arrivée ?",o:["MINUS","INTERSECT","UNION","UNION ALL"],a:0,e:"Départs SAUF arrivées : MINUS (différence)."},
{m:"ensembles",t:"blocs",q:"Villes qui sont à la fois ville de départ d'un vol et ville de résidence d'un pilote.",code:`SELECT vildep FROM vol
[[INTERSECT]]
SELECT ville FROM pilote;`,pool:["UNION","MINUS","JOIN"],e:"« À la fois » = intersection."},
{m:"ensembles",t:"bug",q:"Clique la ligne qui provoque l'erreur.",code:`SELECT nom, ville FROM pilote
UNION
SELECT vildep FROM vol
ORDER BY 1;`,a:2,e:"Les deux SELECT doivent ramener le même nombre de colonnes, de même type (ORA-01789)."},
{m:"ensembles",t:"bug",q:"Clique la ligne fautive.",code:`SELECT vilar FROM vol ORDER BY vilar
UNION
SELECT vildep FROM vol;`,a:0,e:"Un seul ORDER BY, placé tout à la fin de la requête ensembliste."},
{m:"ensembles",t:"multi",q:"« Pilotes ayant conduit <b>tous</b> les avions » : quelles méthodes conviennent ?",o:["GROUP BY nopilote HAVING COUNT(DISTINCT nuavion) = (SELECT COUNT(*) FROM avion)","Un double NOT EXISTS","WHERE nuavion = ALL (SELECT nuavion FROM avion)","INTERSECT entre PILOTE et AVION"],a:[0,1],e:"La division se fait en comparant des comptes (avec DISTINCT) ou avec un double NOT EXISTS : « il n'existe pas d'avion que ce pilote n'a pas conduit »."},
{m:"ensembles",t:"sortie",q:"R1 renvoie LYON, PARIS, PARIS. R2 renvoie PARIS, NICE. Combien de lignes renvoie <code>R1 UNION R2</code> ?",code:`R1
UNION
R2`,a:["3"],e:"UNION supprime les doublons : LYON, NICE, PARIS. UNION ALL en renverrait 5."},

/* ================= SQL-07 · Requêtes hiérarchiques ================= */
{m:"arbre",t:"blocs",q:"Descendants d'ARTHUR avec leur profondeur.",code:`SELECT [[LEVEL]], nom
FROM generation
START WITH nom = 'ARTHUR'
CONNECT BY [[PRIOR]] nopers = noparent;`,pool:["ROWNUM","NOCYCLE","CONNECT_BY_ROOT"],e:"PRIOR nopers = noparent : le parent de la ligne courante est la ligne précédente, on descend. LEVEL donne la profondeur."},
{m:"arbre",t:"qcm",q:"Pour remonter d'une personne vers ses ancêtres :",o:["CONNECT BY nopers = PRIOR noparent","CONNECT BY noparent = PRIOR nopers","START WITH noparent IS NULL","ORDER SIBLINGS BY nom"],a:0,e:"La ligne suivante est celle dont nopers vaut le noparent de la ligne précédente : on remonte."},
{m:"arbre",t:"ligne",q:"Écris la clause qui démarre le parcours sur les racines (personnes sans parent).",ph:"START WITH …",a:["START WITH noparent IS NULL"],e:"Les racines n'ont pas de parent."},
{m:"arbre",t:"sortie",q:"ARTHUR a deux enfants, BOB et CLAIRE ; BOB a un enfant, DAVID. Avec <code>START WITH nom = 'ARTHUR'</code>, que vaut LEVEL pour DAVID ?",code:`SELECT LEVEL, nom FROM generation
START WITH nom = 'ARTHUR'
CONNECT BY noparent = PRIOR nopers;`,a:["3"],e:"La racine est au niveau 1 : ARTHUR 1, BOB 2, DAVID 3."},
{m:"arbre",t:"qcm",q:"Afficher le chemin depuis la racine, par exemple <code>/ARTHUR/BOB/DAVID</code> :",o:["SYS_CONNECT_BY_PATH(nom, '/')","CONNECT_BY_ROOT(nom)","LPAD(nom, LEVEL)","PRIOR nom"],a:0,e:"SYS_CONNECT_BY_PATH concatène les valeurs de la racine à la ligne courante. CONNECT_BY_ROOT ne donne que la racine."},
{m:"arbre",t:"qcm",q:"<code>WHERE sexe = 'M'</code> dans une requête hiérarchique, par rapport à <code>CONNECT BY … AND sexe = 'M'</code> :",o:["WHERE masque des lignes sans couper le parcours ; dans CONNECT BY, la branche est coupée","Les deux sont équivalents","WHERE coupe la branche, CONNECT BY masque seulement","Les deux sont interdits"],a:0,e:"WHERE filtre après le parcours ; une condition dans CONNECT BY empêche de descendre plus loin dans la branche."},

/* ================= LDD-01 · Tables & contraintes ================= */
{m:"ldd",t:"bug",q:"Clique la ligne qui provoque l'erreur.",code:`CREATE TABLE qualif (
  numpil CHAR(4),
  cdtype CHAR(4),
  CONSTRAINT nn_pil NOT NULL (numpil),
  CONSTRAINT pk_qualif PRIMARY KEY (numpil, cdtype));`,a:3,e:"NOT NULL ne peut jamais être une contrainte de table : numpil CHAR(4) CONSTRAINT nn_pil NOT NULL (et la PK l'impose déjà)."},
{m:"ldd",t:"blocs",q:"Complète la création de la table AVION.",code:`CREATE TABLE avion (
  nuavion CHAR(4) CONSTRAINT pk_avion [[PRIMARY KEY]],
  nbhvol  NUMBER [[DEFAULT]] 0 CONSTRAINT ck_nbhvol [[CHECK]] (nbhvol >= 0),
  cdtype  CHAR(4) CONSTRAINT fk_avion_type
          [[REFERENCES]] type_appareil(cdtype));`,pool:["FOREIGN KEY","UNIQUE","NOT NULL","ON"],e:"Contrainte de colonne : REFERENCES seul (FOREIGN KEY sert en contrainte de table). DEFAULT se place avant les contraintes."},
{m:"ldd",t:"ligne",q:"Ajoute la colonne <code>pnom VARCHAR2(20)</code> à la table pilote.",ph:"ALTER TABLE …",a:["ALTER TABLE pilote ADD pnom VARCHAR2(20)","ALTER TABLE pilote ADD (pnom VARCHAR2(20))"],e:"ALTER TABLE … ADD colonne type."},
{m:"ldd",t:"qcm",q:"Différence entre <code>DELETE FROM t;</code> et <code>TRUNCATE TABLE t;</code> ?",o:["DELETE peut être annulé par ROLLBACK, pas TRUNCATE","TRUNCATE garde les lignes","DELETE supprime aussi la structure","Aucune"],a:0,e:"TRUNCATE est un ordre LDD : il valide la transaction et ne s'annule pas."},
{m:"ldd",t:"qcm",q:"ville est déclarée <code>DEFAULT 'PARIS'</code>. Après <code>INSERT INTO pilote (nopilote, nom, ville) VALUES ('P9', 'DURAND', NULL);</code>, ville vaut :",o:["NULL","'PARIS'","Une erreur","Une chaîne vide"],a:0,e:"DEFAULT ne s'applique que si la colonne est omise. Un NULL explicite reste NULL."},
{m:"ldd",t:"multi",q:"Quelles contraintes doivent être écrites en contrainte de <b>table</b> ?",o:["Clé primaire sur (numpil, cdtype)","CHECK (comm < sal)","NOT NULL sur nom","UNIQUE sur nomav"],a:[0,1],e:"Une contrainte qui porte sur plusieurs colonnes est une contrainte de table. NOT NULL est toujours une contrainte de colonne."},

/* ================= LDD-02 · Vues ================= */
{m:"vues",t:"ligne",q:"Vue des pilotes de Paris : écris la dernière ligne qui refuse les insertions et modifications de pilotes hors de Paris.",a:["WITH CHECK OPTION"],e:"WITH CHECK OPTION refuse toute ligne qui sortirait de la vue."},
{m:"vues",t:"bug",q:"Clique la ligne qui provoque l'erreur.",code:`CREATE VIEW v_stats AS
SELECT ville, AVG(sal) AS moy FROM pilote GROUP BY ville;

UPDATE v_stats SET moy = 3000 WHERE ville = 'LYON';`,a:3,e:"Une vue avec GROUP BY ou une colonne calculée n'est pas modifiable (ORA-01732)."},
{m:"vues",t:"qcm",q:"Une vue stocke :",o:["Sa requête : les données sont relues à chaque appel","Une copie des données au moment de sa création","Un index sur la table","Les données et la requête"],a:0,e:"C'est une table virtuelle : toujours à jour, elle ne contient aucune donnée."},
{m:"vues",t:"multi",q:"Une vue accepte un UPDATE si :",o:["elle porte sur une seule table, sans GROUP BY","la colonne modifiée n'est pas calculée","elle contient DISTINCT","elle contient une jointure"],a:[0,1],e:"Jointure, GROUP BY, DISTINCT ou colonne calculée rendent la vue non modifiable (sauf trigger INSTEAD OF)."},
{m:"vues",t:"blocs",q:"Vue des pilotes de Lyon qui interdit d'y ajouter un pilote d'une autre ville.",code:`CREATE OR REPLACE [[VIEW]] v_pil_lyon [[AS]]
SELECT nopilote, nom, sal, ville
FROM pilote
WHERE ville = 'LYON'
WITH [[CHECK]] OPTION;`,pool:["TABLE","IS","GRANT","READ"],e:"CREATE OR REPLACE VIEW nom AS SELECT … WITH CHECK OPTION. La colonne ville doit être dans la vue pour pouvoir insérer un pilote de Lyon."},

/* ================= LDD-03 · Privilèges ================= */
{m:"droits",t:"ligne",q:"Donne à durant le droit de lire la table pilote, avec la possibilité de le transmettre.",a:["GRANT SELECT ON pilote TO durant WITH GRANT OPTION"],e:"WITH GRANT OPTION permet au bénéficiaire de redonner le droit."},
{m:"droits",t:"ligne",q:"Retire à tout le monde (PUBLIC) le droit de lecture sur pilote.",a:["REVOKE SELECT ON pilote FROM PUBLIC"],e:"REVOKE … ON … FROM … (et non TO)."},
{m:"droits",t:"qcm",q:"bob vient d'être créé et a reçu <code>GRANT SELECT ON pilote TO bob</code>. Il ne peut pas se connecter. Pourquoi ?",o:["Il lui manque le privilège système CREATE SESSION","Il fallait WITH GRANT OPTION","Il faut écrire pilote sans préfixe","Le rôle PUBLIC l'en empêche"],a:0,e:"Un utilisateur créé n'a aucun droit, pas même celui de se connecter."},
{m:"droits",t:"blocs",q:"Autorise durant à modifier uniquement le salaire et la commission des pilotes.",code:`GRANT [[UPDATE]] (sal, comm) [[ON]] pilote [[TO]] durant;`,pool:["SELECT","FROM","WITH","IN"],e:"UPDATE (comme INSERT et REFERENCES) accepte une liste de colonnes ; SELECT non (il faut une vue)."},

/* ================= PERF-01 · Index ================= */
{m:"index",t:"multi",q:"Index B-tree sur pilote(nom). Quelles conditions peuvent l'utiliser ?",o:["nom = 'DUPONT'","nom LIKE 'DU%'","nom LIKE '%ONT'","UPPER(nom) = 'DUPONT'","nom BETWEEN 'A' AND 'C'"],a:[0,1,4],e:"B-tree : égalité, intervalle, préfixe. Jamais par suffixe, et une fonction sur la colonne empêche l'usage de l'index."},
{m:"index",t:"ligne",q:"Crée l'index idx_pil_ville sur la colonne ville de la table pilote.",a:["CREATE INDEX idx_pil_ville ON pilote(ville)"],e:"CREATE INDEX nom ON table(colonnes)."},
{m:"index",t:"qcm",q:"Quels index Oracle crée-t-il automatiquement ?",o:["Sur la clé primaire et les colonnes UNIQUE","Sur chaque clé étrangère","Sur toutes les colonnes du WHERE","Aucun"],a:0,e:"Les clés étrangères ne sont pas indexées automatiquement : c'est à faire soi-même."},
{m:"index",t:"bug",q:"Un index existe sur commande(dat), mais il n'est pas utilisé. Clique la ligne en cause.",code:`CREATE INDEX idx_dat ON commande(dat);

SELECT * FROM commande
WHERE EXTRACT(YEAR FROM dat) = 2005;`,a:3,e:"Une fonction sur la colonne empêche l'usage de l'index. Écrire dat >= TO_DATE('01-01-2005', …) AND dat < TO_DATE('01-01-2006', …)."},
{m:"index",t:"ligne",q:"Crée l'index idx_up_nom qui accélère <code>WHERE UPPER(nom) = 'DUPONT'</code> sur pilote.",a:["CREATE INDEX idx_up_nom ON pilote(UPPER(nom))"],e:"Index sur fonction : l'expression indexée doit être exactement celle du WHERE."},

/* ================= PERF-02 · Transactions ================= */
{m:"transactions",t:"sortie",q:"sal valait 2000 au départ. Que renvoie le dernier SELECT ?",code:`UPDATE pilote SET sal = 3000 WHERE nopilote = '1';
COMMIT;
UPDATE pilote SET sal = 4000 WHERE nopilote = '1';
ROLLBACK;
SELECT sal FROM pilote WHERE nopilote = '1';`,a:["3000"],e:"ROLLBACK annule seulement ce qui n'a pas été validé : on revient à l'état du dernier COMMIT."},
{m:"transactions",t:"sortie",q:"sal valait 2000 au départ. Que renvoie le dernier SELECT ?",code:`UPDATE pilote SET sal = 5000 WHERE nopilote = '1';
CREATE TABLE trace (x NUMBER);
ROLLBACK;
SELECT sal FROM pilote WHERE nopilote = '1';`,a:["5000"],e:"Un ordre LDD (CREATE) ferme la transaction : l'UPDATE est validé et le ROLLBACK n'a plus rien à annuler."},
{m:"transactions",t:"qcm",q:"Une même requête, relancée dans la transaction, voit apparaître de nouvelles lignes. C'est :",o:["une lecture fantôme","une lecture sale","une perte de mise à jour","une écriture sale"],a:0,e:"Fantôme = nouvelles lignes ; lecture non répétable = même ligne, valeur différente."},
{m:"transactions",t:"ligne",q:"Écris l'ordre qui passe la transaction au niveau d'isolation le plus strict.",a:["SET TRANSACTION ISOLATION LEVEL SERIALIZABLE"],e:"Oracle propose READ COMMITTED (défaut) et SERIALIZABLE."},
{m:"transactions",t:"multi",q:"Niveaux d'isolation proposés par Oracle :",o:["READ COMMITTED","SERIALIZABLE","READ UNCOMMITTED","REPEATABLE READ"],a:[0,1],e:"READ COMMITTED (par défaut) et SERIALIZABLE (plus READ ONLY)."},
{m:"transactions",t:"qcm",q:"Le A de ACID signifie :",o:["Atomicité : tout ou rien","Accessibilité","Autorisation","Archivage"],a:0,e:"Atomicité, Cohérence, Isolation, Durabilité."},

/* ================= PL-01 · Bloc, variables, contrôle ================= */
{m:"plsql",t:"ligne",q:"Déclare v_nom avec le type de la colonne nom de la table pilote.",a:["v_nom pilote.nom%TYPE"],e:"%TYPE reprend le type de la colonne : si la colonne change, la variable suit."},
{m:"plsql",t:"bug",q:"Clique la ligne qui empêche la compilation.",code:`DECLARE
  v_a, v_b NUMBER;
BEGIN
  v_a := 1;
END;`,a:1,e:"Une seule variable par déclaration : v_a NUMBER; puis v_b NUMBER;."},
{m:"plsql",t:"bug",q:"Clique la ligne fautive.",code:`DECLARE
  v_total NUMBER := 0;
BEGIN
  v_total = v_total + 1;
  DBMS_OUTPUT.PUT_LINE(v_total);
END;`,a:3,e:"L'affectation s'écrit := ; = est un opérateur de comparaison."},
{m:"plsql",t:"sortie",q:"Qu'affiche ce bloc ?",code:`DECLARE
  v_s NUMBER := 0;
BEGIN
  FOR i IN 1..4 LOOP
    v_s := v_s + i;
  END LOOP;
  DBMS_OUTPUT.PUT_LINE(v_s);
END;`,a:["10"],e:"1 + 2 + 3 + 4 = 10."},
{m:"plsql",t:"sortie",q:"Qu'affiche ce bloc ?",code:`DECLARE
  v_ch VARCHAR2(10);
BEGIN
  FOR i IN REVERSE 1..3 LOOP
    v_ch := v_ch || i;
  END LOOP;
  DBMS_OUTPUT.PUT_LINE(v_ch);
END;`,a:["321"],e:"REVERSE parcourt de 3 à 1. v_ch commence à NULL, mais en Oracle NULL || '3' donne '3'."},
{m:"plsql",t:"blocs",q:"Complète la structure de contrôle.",code:`IF v_sal > 5000 THEN
  v_cat := 'A';
[[ELSIF]] v_sal > 3000 [[THEN]]
  v_cat := 'B';
ELSE
  v_cat := 'C';
[[END IF]];`,pool:["ELSEIF","ELSE IF","ENDIF","END"],e:"PL/SQL écrit ELSIF (sans E) et ferme avec END IF;."},
{m:"plsql",t:"ordre",q:"Remets ce script SQL*Plus dans l'ordre.",o:["SET SERVEROUTPUT ON","DECLARE","  v_nom pilote.nom%TYPE;","BEGIN","  SELECT nom INTO v_nom FROM pilote WHERE nopilote = '7937';","  DBMS_OUTPUT.PUT_LINE(v_nom);","END;","/"],code:true,e:"SET SERVEROUTPUT ON avant le bloc ; DECLARE, BEGIN, END; puis / pour exécuter."},

/* ================= PL-02 · Exceptions ================= */
{m:"exceptions",t:"ligne",q:"Interromps le traitement avec l'erreur applicative -20001 et le message 'Salaire trop bas'.",a:["RAISE_APPLICATION_ERROR(-20001, 'Salaire trop bas')"],e:"Numéro entre -20000 et -20999, puis le message."},
{m:"exceptions",t:"ligne",q:"Associe l'exception e_fils (déjà déclarée) à l'erreur « enregistrement fils existant ».",a:["PRAGMA EXCEPTION_INIT(e_fils, -2292)"],e:"-2292 : on supprime un parent encore référencé."},
{m:"exceptions",t:"sortie",q:"Aucun pilote n'habite NULLEPART. Qu'affiche le bloc ?",code:`DECLARE
  v_nom pilote.nom%TYPE;
BEGIN
  SELECT nom INTO v_nom FROM pilote WHERE ville = 'NULLEPART';
  DBMS_OUTPUT.PUT_LINE('A');
EXCEPTION
  WHEN NO_DATA_FOUND THEN DBMS_OUTPUT.PUT_LINE('B');
  WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('C');
END;`,a:["B"],e:"Le SELECT INTO ne trouve rien : NO_DATA_FOUND, saut direct dans EXCEPTION (A n'est pas affiché)."},
{m:"exceptions",t:"sortie",q:"Le pilote 'XXXX' n'existe pas. Qu'affiche le bloc ?",code:`BEGIN
  UPDATE pilote SET sal = sal * 2 WHERE nopilote = 'XXXX';
  DBMS_OUTPUT.PUT_LINE('A');
EXCEPTION
  WHEN NO_DATA_FOUND THEN DBMS_OUTPUT.PUT_LINE('B');
END;`,a:["A"],e:"Seul un SELECT … INTO lève NO_DATA_FOUND. Un UPDATE qui ne touche rien ne lève rien (SQL%ROWCOUNT vaut 0)."},
{m:"exceptions",t:"sortie",q:"Qu'affiche le bloc ? (écris les chiffres dans l'ordre)",code:`BEGIN
  BEGIN
    RAISE NO_DATA_FOUND;
    DBMS_OUTPUT.PUT_LINE('1');
  EXCEPTION
    WHEN NO_DATA_FOUND THEN DBMS_OUTPUT.PUT_LINE('2');
  END;
  DBMS_OUTPUT.PUT_LINE('3');
END;`,a:["23"],e:"L'exception est traitée dans le sous-bloc (2), puis l'exécution reprend après son END (3). 1 n'est jamais affiché."},
{m:"exceptions",t:"bug",q:"Cette section ne compile pas. Clique la ligne en cause.",code:`EXCEPTION
  WHEN OTHERS THEN
    DBMS_OUTPUT.PUT_LINE('Erreur');
  WHEN NO_DATA_FOUND THEN
    DBMS_OUTPUT.PUT_LINE('Aucun pilote');
END;`,a:1,e:"WHEN OTHERS doit être le dernier gestionnaire."},
{m:"exceptions",t:"blocs",q:"Lève une exception métier quand un pilote a plus de 10 affectations.",code:`DECLARE
  e_trop [[EXCEPTION]];
  v_nb NUMBER;
BEGIN
  SELECT COUNT(*) INTO v_nb FROM affectation WHERE nopilote = '7937';
  IF v_nb > 10 THEN [[RAISE]] e_trop; END IF;
EXCEPTION
  [[WHEN]] e_trop THEN DBMS_OUTPUT.PUT_LINE('Trop de vols');
END;`,pool:["RAISE_APPLICATION_ERROR","CURSOR","PRAGMA","IF"],e:"On déclare l'exception, on la lève avec RAISE, on la traite avec WHEN."},
{m:"exceptions",t:"qcm",q:"Quel code d'erreur obtient-on en insérant une ligne dont la clé étrangère n'existe pas dans la table mère ?",o:["-2291","-2292","-2290","-1403"],a:0,e:"-2291 parent introuvable ; -2292 fils existant ; -2290 violation de CHECK."},

/* ================= PL-03 · Curseurs ================= */
{m:"curseurs",t:"ordre",q:"Le DECLARE est écrit (curseur c_pil, variable v_nom). Remets le corps dans l'ordre.",o:["OPEN c_pil;","LOOP","  FETCH c_pil INTO v_nom;","  EXIT WHEN c_pil%NOTFOUND;","  DBMS_OUTPUT.PUT_LINE(v_nom);","END LOOP;","CLOSE c_pil;"],code:true,e:"Ouvrir, lire, sortir dès qu'il n'y a plus de ligne (rien entre FETCH et EXIT WHEN), traiter, fermer."},
{m:"curseurs",t:"ligne",q:"Écris l'instruction qui sort de la boucle quand le curseur c_pil n'a plus de ligne.",a:["EXIT WHEN c_pil%NOTFOUND"],e:"À placer juste après le FETCH."},
{m:"curseurs",t:"sortie",q:"Deux pilotes habitent LYON. Qu'affiche le bloc ?",code:`DECLARE
  CURSOR c IS SELECT nom FROM pilote WHERE ville = 'LYON';
  v_nom pilote.nom%TYPE;
BEGIN
  OPEN c;
  LOOP
    FETCH c INTO v_nom;
    EXIT WHEN c%NOTFOUND;
  END LOOP;
  DBMS_OUTPUT.PUT_LINE(c%ROWCOUNT);
  CLOSE c;
END;`,a:["2"],e:"%ROWCOUNT compte les lignes lues : 2. Le 3e FETCH échoue sans incrémenter le compteur."},
{m:"curseurs",t:"bug",q:"Ce bloc lève INVALID_CURSOR. Clique la ligne en cause.",code:`DECLARE
  CURSOR c IS SELECT nom FROM pilote;
  v_nom pilote.nom%TYPE;
BEGIN
  OPEN c;
  LOOP
    FETCH c INTO v_nom;
    EXIT WHEN c%NOTFOUND;
  END LOOP;
  CLOSE c;
  DBMS_OUTPUT.PUT_LINE(c%ROWCOUNT || ' pilotes');
END;`,a:10,e:"%ROWCOUNT se lit avant CLOSE : après la fermeture, le curseur n'est plus accessible."},
{m:"curseurs",t:"blocs",q:"Affiche le nom et le salaire des pilotes de NICE avec une boucle FOR.",code:`BEGIN
  [[FOR]] r [[IN]] (SELECT nom, sal FROM pilote WHERE ville = 'NICE') [[LOOP]]
    DBMS_OUTPUT.PUT_LINE([[r.nom]] || ' : ' || r.sal);
  END LOOP;
END;`,pool:["OPEN","FETCH","WHILE","v_nom","INTO"],e:"Avec FOR, pas d'OPEN, de FETCH ni de CLOSE, et r n'est pas déclaré : on lit r.colonne."},
{m:"curseurs",t:"qcm",q:"Le SELECT d'un curseur explicite ne ramène aucune ligne :",o:["aucune exception : %ROWCOUNT vaut 0","NO_DATA_FOUND au premier FETCH","NO_DATA_FOUND à l'OPEN","INVALID_CURSOR"],a:0,e:"Seul SELECT … INTO lève NO_DATA_FOUND. Un curseur vide se détecte avec %ROWCOUNT = 0 ou un compteur."},
{m:"curseurs",t:"ligne",q:"Curseur c déclaré <code>FOR UPDATE</code> sur pilote : augmente de 10 % le salaire de la ligne courante.",a:["UPDATE pilote SET sal = sal * 1.1 WHERE CURRENT OF c","UPDATE pilote SET sal = sal * 1.10 WHERE CURRENT OF c","UPDATE pilote SET sal = sal + sal * 0.1 WHERE CURRENT OF c","UPDATE pilote SET sal = sal * 110 / 100 WHERE CURRENT OF c"],e:"WHERE CURRENT OF désigne la ligne que le curseur vient de lire."},

/* ================= PL-04 · Procédures, fonctions, paquetages ================= */
{m:"sousprog",t:"bug",q:"Clique la ligne qui empêche la compilation.",code:`CREATE OR REPLACE PROCEDURE augmente (p_no IN CHAR(4), p_taux IN NUMBER)
IS
BEGIN
  UPDATE pilote SET sal = sal * (1 + p_taux) WHERE nopilote = p_no;
END;`,a:0,e:"Pas de taille dans le type d'un paramètre : CHAR, ou mieux pilote.nopilote%TYPE."},
{m:"sousprog",t:"blocs",q:"Fonction qui renvoie le nombre d'affectations d'un pilote.",code:`CREATE OR REPLACE [[FUNCTION]] nb_affect (p_no [[IN]] pilote.nopilote%TYPE)
[[RETURN]] NUMBER
IS
  v_nb NUMBER;
BEGIN
  SELECT COUNT(*) INTO v_nb FROM affectation WHERE nopilote = p_no;
  [[RETURN]] v_nb;
END;`,pool:["PROCEDURE","OUT","RETURNS","DECLARE"],e:"RETURN type dans l'en-tête (sans S), RETURN valeur dans le corps. Pas de DECLARE dans un sous-programme : les déclarations suivent IS."},
{m:"sousprog",t:"ligne",q:"Dans un bloc BEGIN … END, appelle la procédure augmente pour le pilote '7937' avec un taux de 0.05.",a:["augmente('7937', 0.05)","augmente('7937', .05)"],e:"Dans un bloc, une procédure s'appelle comme une instruction. Sous SQL*Plus, hors bloc : EXECUTE augmente('7937', 0.05);"},
{m:"sousprog",t:"qcm",q:"Un paramètre en mode OUT :",o:["sert à renvoyer une valeur à l'appelant","ne peut pas être modifié dans la procédure","est le mode par défaut","est interdit dans une procédure"],a:0,e:"IN est le mode par défaut ; OUT renvoie une valeur ; IN OUT fait les deux."},
{m:"sousprog",t:"multi",q:"À propos des paquetages, qu'est-ce qui est vrai ?",o:["La spécification déclare la partie publique","Le corps contient l'implémentation et peut avoir des éléments privés","On appelle un élément avec paquet.objet","Le corps se crée avant la spécification"],a:[0,1,2],e:"La spécification se crée d'abord ; le corps l'implémente."},
{m:"sousprog",t:"ligne",q:"Commande SQL*Plus qui affiche les erreurs après « created with compilation errors ».",a:["SHOW ERRORS","SHOW ERR","SHO ERR"],e:"SHOW ERRORS (on peut aussi lire USER_ERRORS)."},

/* ================= PL-05 · Triggers ================= */
{m:"triggers",t:"bug",q:"Clique la ligne qui empêche la compilation.",code:`CREATE OR REPLACE TRIGGER pas_de_baisse
BEFORE UPDATE OF sal ON pilote
FOR EACH ROW
WHEN (:new.sal < :old.sal)
BEGIN
  RAISE_APPLICATION_ERROR(-20020, 'Baisse interdite');
END;`,a:3,e:"Dans WHEN, new et old s'écrivent sans deux-points : WHEN (new.sal < old.sal)."},
{m:"triggers",t:"bug",q:"Clique une ligne responsable de l'erreur de compilation.",code:`CREATE OR REPLACE TRIGGER maj_nom
AFTER INSERT ON pilote
FOR EACH ROW
BEGIN
  :NEW.nom := UPPER(:NEW.nom);
END;`,a:[1,4],e:":NEW n'est modifiable que dans un trigger BEFORE : il faut BEFORE INSERT."},
{m:"triggers",t:"blocs",q:"Historise chaque changement de salaire (ancienne et nouvelle valeur).",code:`CREATE OR REPLACE TRIGGER trace_sal
AFTER [[UPDATE]] OF sal ON pilote
FOR EACH [[ROW]]
BEGIN
  INSERT INTO histo VALUES ([[:OLD]].nopilote, :OLD.sal, [[:NEW]].sal, SYSDATE);
END;`,pool:["INSERT","STATEMENT","NEW","OLD"],e:"Trigger de ligne (FOR EACH ROW) pour accéder à :OLD et :NEW, avec les deux-points dans le corps."},
{m:"triggers",t:"sortie",q:"Un trigger d'état <code>AFTER DELETE ON pilote</code> affiche 'X'. Aucun pilote n'habite MARS. Combien de fois 'X' est-il affiché ?",code:`DELETE FROM pilote WHERE ville = 'MARS';`,a:["1"],e:"Un trigger d'état s'exécute une fois par ordre, même si aucune ligne n'est touchée. Un trigger de ligne ne s'exécuterait pas."},
{m:"triggers",t:"multi",q:"Dans un trigger de ligne BEFORE INSERT :",o:[":NEW contient les valeurs à insérer et peut être modifié",":OLD vaut NULL pour chaque colonne",":OLD peut être modifié","on peut faire COMMIT"],a:[0,1],e:"Il n'y a pas d'ancienne ligne en INSERT. :OLD n'est jamais modifiable, et pas de COMMIT dans un trigger LMD."},
{m:"triggers",t:"ligne",q:"Dans un trigger <code>INSERT OR UPDATE OR DELETE</code>, écris le début du test qui détecte une suppression.",ph:"IF …",a:["IF DELETING THEN","IF DELETING"],e:"Prédicats : INSERTING, UPDATING, DELETING."},
{m:"triggers",t:"qcm",q:"Un trigger de ligne sur AFFECTATION exécute <code>SELECT COUNT(*) FROM affectation</code> lors d'un UPDATE. Résultat ?",o:["ORA-04091 : table mutante","Fonctionne normalement","Boucle infinie","NO_DATA_FOUND"],a:0,e:"Un trigger de ligne ne peut pas lire sa propre table en cours de modification : il faut un trigger composé."},

/* ================= TP01-02 · Requêtes base hôtel ================= */
{m:"tp-req",t:"bug",q:"On veut <b>tous</b> les clients avec leurs numéros de type 'GSM', y compris les clients sans GSM. Clique la ligne fautive.",code:`SELECT c.cli_nom, t.tel_numero
FROM client c
LEFT JOIN telephone t ON t.cli_id = c.cli_id
WHERE t.typ_code = 'GSM';`,a:3,e:"La condition sur la table esclave doit aller dans le ON (… AND t.typ_code = 'GSM'), sinon elle annule le LEFT JOIN."},
{m:"tp-req",t:"blocs",q:"Les 3 agents d'entretien les mieux payés.",code:`[[WITH]] tri AS (SELECT agt_nom, agt_salaire FROM agent_entretien
             ORDER BY agt_salaire DESC)
SELECT * FROM tri WHERE [[ROWNUM]] <= 3;`,pool:["LIMIT","TOP","LEVEL"],e:"La CTE trie d'abord ; ROWNUM filtre ensuite les lignes déjà triées."},
{m:"tp-req",t:"qcm",q:"Clients n'ayant jamais réservé (PLANNING.cli_id peut être NULL). Quelle condition est sûre ?",o:["NOT EXISTS (SELECT NULL FROM planning p WHERE p.cli_id = c.cli_id)","c.cli_id NOT IN (SELECT cli_id FROM planning)","c.cli_id <> ANY (SELECT cli_id FROM planning)","c.cli_id <> (SELECT cli_id FROM planning)"],a:0,e:"Un NULL dans la sous-requête fait renvoyer 0 ligne à NOT IN. NOT EXISTS n'a pas ce problème."},

/* ================= TP03 · Contraintes ================= */
{m:"tp-contraintes",t:"bug",q:"Clique la ligne refusée par Oracle.",code:`CREATE TABLE planning (
  chb_id   NUMBER,
  pln_jour DATE CONSTRAINT ck_jour CHECK (pln_jour >= SYSDATE),
  cli_id   NUMBER,
  CONSTRAINT pk_planning PRIMARY KEY (chb_id, pln_jour));`,a:2,e:"Un CHECK ne lit que la ligne en cours : pas de SYSDATE ni d'autre table (ORA-02436). Il faut un trigger."},
{m:"tp-contraintes",t:"multi",q:"<code>CHECK (nb_pers BETWEEN 1 AND 4)</code>. Quelles valeurs sont acceptées ?",o:["2","NULL","0","5"],a:[0,1],e:"Un CHECK n'est violé que si la condition est fausse. Avec NULL elle est inconnue : la ligne passe."},

/* ================= TP03 · Remplir et modifier ================= */
{m:"tp-alter",t:"qcm",q:"<code>CREATE TABLE copie AS SELECT * FROM client;</code> copie :",o:["les colonnes, les données et les NOT NULL, mais ni la PK ni les FK","tout, contraintes comprises","seulement la structure","seulement les données"],a:0,e:"CREATE TABLE AS SELECT ne reprend que les colonnes, les données et les NOT NULL."},
{m:"tp-alter",t:"ligne",q:"Ajoute à chambre la contrainte ck_couchage : chb_couchage entre 1 et 4.",a:["ALTER TABLE chambre ADD CONSTRAINT ck_couchage CHECK (chb_couchage BETWEEN 1 AND 4)","ALTER TABLE chambre ADD CONSTRAINT ck_couchage CHECK (chb_couchage >= 1 AND chb_couchage <= 4)","ALTER TABLE chambre ADD (CONSTRAINT ck_couchage CHECK (chb_couchage BETWEEN 1 AND 4))"],e:"ALTER TABLE … ADD CONSTRAINT nom CHECK (condition)."},
{m:"tp-alter",t:"qcm",q:"Pour modifier la condition d'un CHECK existant :",o:["DROP CONSTRAINT puis ADD CONSTRAINT","ALTER CONSTRAINT","MODIFY CONSTRAINT","C'est impossible"],a:0,e:"On ne modifie pas une contrainte : on la supprime puis on la recrée."},

/* ================= TP03 · Privilèges ================= */
{m:"tp-droits",t:"ligne",q:"Lis toute la table client qui appartient à l'utilisateur dupont.",a:["SELECT * FROM dupont.client"],e:"La table d'un autre schéma se préfixe par son propriétaire."},
{m:"tp-droits",t:"qcm",q:"<code>GRANT SELECT ON client TO PUBLIC;</code> puis <code>GRANT SELECT ON client TO bob;</code> puis <code>REVOKE SELECT ON client FROM bob;</code>. bob peut-il lire client ?",o:["Oui, grâce à PUBLIC","Non","Seulement avec WITH GRANT OPTION","Le REVOKE échoue"],a:0,e:"Le droit donné à PUBLIC reste : on ne peut pas le retirer à un utilisateur en particulier."},
{m:"tp-droits",t:"multi",q:"Quels privilèges objet acceptent une liste de colonnes ?",o:["UPDATE","INSERT","REFERENCES","SELECT","DELETE"],a:[0,1,2],e:"UPDATE, INSERT et REFERENCES. Pour limiter un SELECT à des colonnes, on passe par une vue."},

/* ================= TP04 · Triggers LMD ================= */
{m:"tp-trig",t:"sortie",q:"Cet UPDATE touche 4 chambres. Combien de fois s'exécute un trigger <code>AFTER UPDATE ON chambre FOR EACH ROW</code> ?",code:`UPDATE chambre SET chb_couchage = 2 WHERE chb_etage = 1;`,a:["4"],e:"Trigger de ligne : une exécution par ligne touchée. Un trigger d'état s'exécuterait une fois."},
{m:"tp-trig",t:"qcm",q:"Un COMMIT dans un trigger LMD :",o:["compile, mais échoue à l'exécution (ORA-04092)","est refusé à la compilation","valide la transaction","est obligatoire"],a:0,e:"Le trigger fait partie de la transaction de l'ordre qui l'a déclenché : pas de COMMIT."},
{m:"tp-trig",t:"qcm",q:"Dans un trigger de ligne AFTER DELETE, <code>:NEW.cli_nom</code> vaut :",o:["NULL","l'ancienne valeur","une erreur de compilation","la nouvelle valeur"],a:0,e:":NEW est NULL en DELETE, :OLD est NULL en INSERT."},

/* ================= TP04 · Corrigé pas à pas ================= */
{m:"tp04",t:"qcm",q:"Refuser toute modification d'AGENT_ENTRETIEN le samedi : quel trigger ?",o:["Un trigger d'état (sans FOR EACH ROW)","Un trigger de ligne AFTER","Un trigger INSTEAD OF","Une contrainte CHECK avec SYSDATE"],a:0,e:"La décision porte sur l'ordre entier, pas sur chaque ligne. Un CHECK ne peut pas lire SYSDATE."},
{m:"tp04",t:"ligne",q:"Écris le test qui vérifie qu'on est samedi (format fmDAY, langue française).",ph:"IF …",a:["IF TO_CHAR(SYSDATE, 'fmDAY') = 'SAMEDI' THEN","IF TO_CHAR(SYSDATE, 'fmDAY') = 'SAMEDI'"],e:"fm retire les espaces de remplissage ajoutés par DAY."},
{m:"tp04",t:"blocs",q:"Trigger de ligne sur LIGNE_FACTURE : mise à jour du total de la facture.",code:`IF [[INSERTING]] THEN
  UPDATE facture SET total = total + new_mnt WHERE fac_id = [[:NEW]].fac_id;
ELSIF [[DELETING]] THEN
  UPDATE facture SET total = total - old_mnt WHERE fac_id = [[:OLD]].fac_id;
END IF;`,pool:["UPDATING","INSERTED","NEW","OLD"],e:"En insertion seule la nouvelle ligne existe (:NEW) ; en suppression, seulement l'ancienne (:OLD)."},
{m:"tp04",t:"qcm",q:"Exo 5 : un trigger de ligne sur AGENT_ENTRETIEN calcule <code>AVG(agt_salaire)</code> sur cette même table lors d'un UPDATE. Que faut-il ?",o:["Un trigger composé (la table est mutante)","Ajouter une clause WHEN","Passer en AFTER","Rien, ça fonctionne"],a:0,e:"Lire sa propre table dans un trigger de ligne déclenche ORA-04091 ; le trigger composé lit la table dans sa section d'état."},

/* ================= TP06 · Blocs anonymes & exceptions ================= */
{m:"tp06",t:"sortie",q:"L'agent 999 n'existe pas. Que vaut v_nb après cette instruction ?",code:`SELECT COUNT(*) INTO v_nb FROM chambre WHERE agt_id = 999;`,a:["0"],e:"SELECT COUNT(*) renvoie toujours une ligne : 0, sans NO_DATA_FOUND."},
{m:"tp06",t:"ligne",q:"Commande SQL*Plus qui demande un numéro d'agent, rangé dans s_agt, avec le message 'Agent ?'.",a:["ACCEPT s_agt PROMPT 'Agent ?'"],e:"ACCEPT se place avant le DECLARE ; on l'utilise ensuite avec &s_agt."},
{m:"tp06",t:"qcm",q:"Dans le bloc, la substitution d'une valeur <b>texte</b> s'écrit :",o:["'&s_nom'","&s_nom","':s_nom'","s_nom"],a:0,e:"&s_nom est remplacé tel quel avant l'exécution : pour un texte, il faut les apostrophes."},
{m:"tp06",t:"qcm",q:"À quoi sert <code>SET VERIFY OFF</code> ?",o:["Masquer les lignes « ancien / nouveau » affichées à chaque substitution","Désactiver les contraintes","Afficher les PUT_LINE","Ne pas vérifier la syntaxe"],a:0,e:"SET SERVEROUTPUT ON affiche les PUT_LINE ; SET VERIFY OFF masque l'écho des substitutions."},

/* ================= TP07 · Curseurs & exceptions ================= */
{m:"tp07",t:"qcm",q:"Les variables utilisées dans la requête d'un curseur explicite sont lues :",o:["à l'OPEN","à la déclaration","à chaque FETCH","au CLOSE"],a:0,e:"La requête est exécutée à l'OPEN, avec les valeurs des variables à ce moment-là."},
{m:"tp07",t:"bug",q:"Ce bloc lève CURSOR_ALREADY_OPEN. Clique la ligne en cause.",code:`DECLARE
  CURSOR c IS SELECT chb_numero FROM chambre WHERE agt_id = 5;
BEGIN
  OPEN c;
  FOR r IN c LOOP
    DBMS_OUTPUT.PUT_LINE(r.chb_numero);
  END LOOP;
END;`,a:3,e:"La boucle FOR ouvre et ferme elle-même le curseur : pas d'OPEN avant."},
{m:"tp07",t:"qcm",q:"Comment distinguer « agent inexistant » de « agent sans chambre » ?",o:["Faire d'abord un SELECT … INTO sur l'agent (NO_DATA_FOUND s'il n'existe pas)","Tester c%NOTFOUND avant le premier FETCH","Attraper NO_DATA_FOUND levé par le curseur","C'est impossible"],a:0,e:"Dans les deux cas le curseur ramène 0 ligne ; seul un SELECT INTO sur AGENT_ENTRETIEN fait la différence."},
];
