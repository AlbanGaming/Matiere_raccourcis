/* ============ TP08 : procédures et fonctions (base hôtel) ============
   Fiche corrigée + flashcards, QCM, code à trous, exercices à écrire et questions de test. */

MODULES.push({
  id: "tp08", code: "TP-08", group: "tp", title: "TP08 : procédures et fonctions",
  src: "TP08 · PL/SQL procédures et fonctions (corrigé)",
  retenir: [
    "Procédure : <code>CREATE OR REPLACE PROCEDURE nom (p IN type, …) IS … BEGIN … END;</code> puis <code>/</code>. Hors bloc : <code>EXECUTE nom(…);</code> ; dans un bloc : <code>nom(…);</code>.",
    "Les types des paramètres s'écrivent <b>sans taille</b> : <code>VARCHAR2</code>, pas <code>VARCHAR2(30)</code>. Le plus sûr : <code>table.colonne%TYPE</code>.",
    "Paramètre <code>OUT</code> : la procédure le remplit, l'appelant passe une <b>variable</b> (jamais une constante).",
    "Une procédure signale une erreur à l'appelant avec <code>RAISE_APPLICATION_ERROR(-20001, '…')</code> ; l'appelant l'attrape avec <code>PRAGMA EXCEPTION_INIT(e_x, -20001)</code>.",
    "Fonction : <code>RETURN type</code> dans l'en-tête, <code>RETURN valeur;</code> dans le corps. Sans paramètre : <b>pas de parenthèses vides</b> dans la déclaration.",
    "Une fonction qui renvoie un <code>BOOLEAN</code> s'utilise en PL/SQL (<code>IF Existe(v) THEN</code>), pas dans un <code>SELECT</code>.",
    "Le dictionnaire stocke les noms de tables en <b>majuscules</b> : <code>WHERE table_name = UPPER(nom_table)</code> dans <code>USER_TABLES</code>.",
    "Un ordre LDD (<code>DROP</code>, <code>CREATE</code>…) ou un nom de table variable impose le SQL dynamique : <code>EXECUTE IMMEDIATE 'DROP TABLE ' || nom_table;</code>.",
  ],
  blocks: [
    { h: "Ex. 1 · Procédure clientville et appel avec EXECUTE", items: [
      C(`SET SERVEROUTPUT ON
CREATE OR REPLACE PROCEDURE clientville (p_ville IN adresse.adr_ville%TYPE)
IS
  CURSOR c_cli IS
    SELECT DISTINCT c.cli_nom, c.cli_prenom
    FROM client c JOIN adresse a ON a.cli_id = c.cli_id
    WHERE a.adr_ville = UPPER(p_ville)
    ORDER BY c.cli_nom, c.cli_prenom;
  v_nom    client.cli_nom%TYPE;
  v_prenom client.cli_prenom%TYPE;
BEGIN
  DBMS_OUTPUT.PUT_LINE('Ville : ' || UPPER(p_ville));
  DBMS_OUTPUT.PUT_LINE('----------------');
  OPEN c_cli;
  LOOP
    FETCH c_cli INTO v_nom, v_prenom;
    EXIT WHEN c_cli%NOTFOUND;
    DBMS_OUTPUT.PUT_LINE(RPAD(v_nom, 15) || v_prenom);
  END LOOP;
  IF c_cli%ROWCOUNT = 0 THEN
    DBMS_OUTPUT.PUT_LINE('Aucun client à ' || UPPER(p_ville));
  ELSE
    DBMS_OUTPUT.PUT_LINE('Le nombre de clients ' || UPPER(p_ville) || ' est : ' || c_cli%ROWCOUNT);
  END IF;
  CLOSE c_cli;
END;
/
SHOW ERRORS

EXECUTE clientville('REIMS');`, "a) Création et test hors bloc"),
      T("Pas de <code>DECLARE</code> dans une procédure : les déclarations (curseur, variables) se placent entre <code>IS</code> et <code>BEGIN</code>."),
      TIP("<code>DISTINCT</code> évite d'afficher deux fois un client qui a deux adresses dans la même ville. <code>RPAD(v_nom, 15)</code> aligne les prénoms en colonne."),
      C(`BEGIN
  FOR r IN (SELECT DISTINCT adr_ville
            FROM adresse
            WHERE adr_cp LIKE '51%'          -- Marne : code postal en 51
            ORDER BY adr_ville) LOOP
    clientville(r.adr_ville);                -- appel direct, sans EXECUTE
    DBMS_OUTPUT.PUT_LINE('');
  END LOOP;
END;
/`, "b) Appel pour chaque ville de la Marne"),
      T("<code>EXECUTE</code> est une commande SQL*Plus : elle s'utilise <b>hors</b> bloc. Dans un bloc, on écrit simplement <code>clientville(r.adr_ville);</code>."),
    ]},
    { h: "Ex. 2 · Procédure agt_chb avec paramètres OUT", items: [
      C(`CREATE OR REPLACE PROCEDURE agt_chb (
  p_num    IN  chambre.chb_id%TYPE,
  p_nom    OUT agent_entretien.agt_nom%TYPE,
  p_prenom OUT agent_entretien.agt_prenom%TYPE)
IS
BEGIN
  SELECT a.agt_nom, a.agt_prenom
  INTO p_nom, p_prenom
  FROM chambre c JOIN agent_entretien a ON a.agt_id = c.agt_id
  WHERE c.chb_id = p_num;
EXCEPTION
  WHEN NO_DATA_FOUND THEN
    RAISE_APPLICATION_ERROR(-20001, 'ERREUR : Chambre inexistante');
END;
/`, "a) La procédure"),
      T("Avec une jointure interne, une chambre <b>sans agent</b> (agt_id NULL) donne aussi NO_DATA_FOUND et serait annoncée « inexistante ». Pour distinguer les deux cas, vérifier d'abord la chambre par un <code>SELECT … INTO</code> sur CHAMBRE."),
      C(`SET SERVEROUTPUT ON
SET VERIFY OFF
ACCEPT s_chb PROMPT 'Numéro de chambre : '
DECLARE
  v_chb    chambre.chb_id%TYPE := &s_chb;
  v_nom    agent_entretien.agt_nom%TYPE;
  v_prenom agent_entretien.agt_prenom%TYPE;
  e_chb    EXCEPTION;
  PRAGMA EXCEPTION_INIT(e_chb, -20001);   -- relie e_chb à l'erreur de la procédure
BEGIN
  agt_chb(v_chb, v_nom, v_prenom);        -- v_nom et v_prenom remplis par la procédure
  DBMS_OUTPUT.PUT_LINE(v_nom || ' ' || v_prenom || ' est en charge de la chambre ' || v_chb);
EXCEPTION
  WHEN e_chb THEN
    DBMS_OUTPUT.PUT_LINE('ERREUR : Chambre ' || v_chb || ' inexistante');
END;
/`, "b) Test sur une chambre saisie"),
      TB(["Saisie", "Affichage"], [
        ["15", "BOUSSEL Annie est en charge de la chambre 15"],
        ["20", "PEZIN Franck est en charge de la chambre 20"],
        ["25", "La procédure lève -20001 → <code>WHEN e_chb</code> → « ERREUR : Chambre 25 inexistante »"],
      ]),
      C(`SET SERVEROUTPUT ON
SET VERIFY OFF
ACCEPT s_etage PROMPT 'Étage (RDC, 1er, 2e) : '
ACCEPT s_date  PROMPT 'Date (jj/mm/aaaa) : '
DECLARE
  v_etage  chambre.chb_etage%TYPE := '&s_etage';
  v_date   planning.pln_jour%TYPE;
  v_nom    agent_entretien.agt_nom%TYPE;
  v_prenom agent_entretien.agt_prenom%TYPE;
  v_nb     INTEGER := 0;
  e_etage  EXCEPTION;
  e_date   EXCEPTION;
BEGIN
  IF v_etage NOT IN ('RDC', '1er', '2e') THEN
    RAISE e_etage;
  END IF;
  BEGIN                                    -- sous-bloc : toute erreur de date devient e_date
    v_date := TO_DATE('&s_date', 'DD/MM/YYYY');
  EXCEPTION
    WHEN OTHERS THEN RAISE e_date;
  END;
  DBMS_OUTPUT.PUT_LINE('-------PERSONNEL ATTENDU le ' || TO_CHAR(v_date, 'DD/MM/YYYY')
                       || ' A l''ETAGE : ' || v_etage || '--------');
  FOR r IN (SELECT p.chb_id
            FROM planning p JOIN chambre c ON c.chb_id = p.chb_id
            WHERE c.chb_etage = v_etage AND p.pln_jour = v_date
            ORDER BY p.chb_id) LOOP
    agt_chb(r.chb_id, v_nom, v_prenom);
    v_nb := v_nb + 1;
    DBMS_OUTPUT.PUT_LINE(v_nom || ' ' || v_prenom || ' pour la chambre ' || r.chb_id);
  END LOOP;
  IF v_nb = 0 THEN
    DBMS_OUTPUT.PUT_LINE('Pas de chambre réservée le ' || TO_CHAR(v_date, 'DD/MM/YY')
                         || ' à l''étage ' || v_etage);
  END IF;
EXCEPTION
  WHEN e_etage THEN DBMS_OUTPUT.PUT_LINE('Ce n''est pas un etage valide');
  WHEN e_date  THEN DBMS_OUTPUT.PUT_LINE('Date incorrecte (format jj/mm/aaaa)');
END;
/`, "c) Personnel attendu à un étage et une date"),
      T("Le <code>TO_DATE</code> se fait dans le <code>BEGIN</code>, pas dans le <code>DECLARE</code> : une erreur levée pendant les déclarations n'est pas attrapée par la section EXCEPTION du même bloc."),
      TB(["Saisie", "Affichage"], [
        ["RDC, 11/11/2007", "L'en-tête puis une ligne par chambre réservée (BOUSSEL Annie pour la chambre 1…)"],
        ["3e, 11/11/2007", "« Ce n'est pas un etage valide »"],
        ["RDC, 11/11/2010", "L'en-tête puis « Pas de chambre réservée le 11/11/10 à l'étage RDC »"],
        ["RDC, 31/02/2007", "TO_DATE échoue → « Date incorrecte »"],
      ]),
    ]},
    { h: "Ex. 3 · Fonctions idPlus1, EstEnRegle, Existe", items: [
      C(`CREATE OR REPLACE FUNCTION idPlus1
RETURN client.cli_id%TYPE
IS
  v_id client.cli_id%TYPE;
BEGIN
  SELECT NVL(MAX(cli_id), 0) + 1 INTO v_id FROM client;
  RETURN v_id;
END;
/
SELECT idPlus1 FROM dual;

INSERT INTO client (cli_id, tit_code, cli_nom, cli_prenom)
VALUES (idPlus1, 'M.', 'TUTIN', 'Michel');

SELECT * FROM client WHERE cli_id > 100;`, "a) Identifiant suivant"),
      T("<code>CREATE FUNCTION idPlus1() RETURN …</code> ne compile pas : une fonction sans paramètre se déclare <b>sans parenthèses</b>."),
      TIP("<code>NVL(MAX(cli_id), 0)</code> : si la table est vide, MAX renvoie NULL et NULL + 1 = NULL. Avec NVL, la fonction renvoie 1."),
      C(`CREATE OR REPLACE FUNCTION EstEnRegle (p_cli_id IN client.cli_id%TYPE)
RETURN BOOLEAN
IS
  v_nb INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_nb
  FROM facture
  WHERE cli_id = p_cli_id AND fac_dat_pmt IS NULL;   -- facture impayée
  RETURN v_nb = 0;
END;
/
CREATE OR REPLACE FUNCTION Existe (p_cli_id IN client.cli_id%TYPE)
RETURN BOOLEAN
IS
  v_nb INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_nb FROM client WHERE cli_id = p_cli_id;
  RETURN v_nb > 0;
END;
/`, "b) et c) Deux fonctions booléennes"),
      TIP("<code>RETURN v_nb = 0;</code> renvoie directement le résultat de la comparaison (TRUE ou FALSE) : inutile d'écrire un IF. <code>COUNT(*)</code> ne lève jamais NO_DATA_FOUND."),
      C(`SET SERVEROUTPUT ON
SET VERIFY OFF
ACCEPT s_cli PROMPT 'Numéro du client : '
DECLARE
  v_cli client.cli_id%TYPE := &s_cli;
BEGIN
  IF NOT Existe(v_cli) THEN
    DBMS_OUTPUT.PUT_LINE('Le client n''existe pas');
  ELSIF EstEnRegle(v_cli) THEN
    DBMS_OUTPUT.PUT_LINE('Le client ' || v_cli || ' est en règle');
  ELSE
    DBMS_OUTPUT.PUT_LINE('Le client ' || v_cli || ' n''a pas payé ses factures');
  END IF;
END;
/`, "d) Test des fonctions"),
      T("Une fonction <code>BOOLEAN</code> ne s'utilise pas dans un <code>SELECT … FROM dual</code> : SQL n'a pas de type booléen (avant Oracle 23). On la teste dans un bloc PL/SQL. Et on teste <code>Existe</code> <b>avant</b> <code>EstEnRegle</code> : un client inexistant n'a aucune facture impayée et serait déclaré « en règle »."),
    ]},
    { h: "Ex. 4 · Fonction table_existe (dictionnaire)", items: [
      C(`CREATE OR REPLACE FUNCTION table_existe (nom_table IN VARCHAR2)
RETURN BOOLEAN
IS
  v_nb INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_nb
  FROM user_tables
  WHERE table_name = UPPER(nom_table);   -- le dictionnaire stocke en majuscules
  RETURN v_nb > 0;
END;
/
SET SERVEROUTPUT ON
SET VERIFY OFF
ACCEPT s_table PROMPT 'Nom de la table : '
BEGIN
  IF table_existe('&s_table') THEN
    DBMS_OUTPUT.PUT_LINE('La table ' || UPPER('&s_table') || ' existe');
  ELSE
    DBMS_OUTPUT.PUT_LINE('La table ' || UPPER('&s_table') || ' n''existe pas');
  END IF;
END;
/`),
      T("Sans <code>UPPER</code>, <code>table_existe('client')</code> renvoie FAUX alors que la table existe : USER_TABLES contient <code>'CLIENT'</code>."),
    ]},
    { h: "Ex. 5 · SQL dynamique : supprime_table et nb_rows", items: [
      P("Un bloc PL/SQL ne peut pas contenir directement un ordre LDD (<code>CREATE</code>, <code>ALTER</code>, <code>DROP</code>, <code>GRANT</code>…), ni une requête dont le nom de table n'est connu qu'à l'exécution. On construit alors l'ordre dans une chaîne et on l'exécute avec <code>EXECUTE IMMEDIATE</code>."),
      C(`CREATE OR REPLACE PROCEDURE supprime_table (nom_table IN VARCHAR2)
IS
BEGIN
  IF table_existe(nom_table) THEN
    EXECUTE IMMEDIATE 'DROP TABLE ' || nom_table;
    DBMS_OUTPUT.PUT_LINE('La table ' || UPPER(nom_table) || ' est supprimée.');
  ELSE
    DBMS_OUTPUT.PUT_LINE('La table ' || UPPER(nom_table) || ' n''existe pas.');
  END IF;
END;
/
CREATE TABLE client_reims AS
  (SELECT cli_nom, cli_prenom, adr_cp, adr_ville
   FROM client c, adresse a
   WHERE c.cli_id = a.cli_id AND adr_ville = 'REIMS');

EXECUTE supprime_table('CLIENT_REIMS');
EXECUTE supprime_table('TOTO');`, "a) Supprimer une table si elle existe"),
      T("Écrire <code>DROP TABLE nom_table;</code> directement dans le BEGIN ne compile pas. Et l'espace après <code>'DROP TABLE '</code> compte : sans lui, la chaîne devient <code>DROP TABLECLIENT_REIMS</code>."),
      C(`CREATE OR REPLACE FUNCTION nb_rows (nom_table VARCHAR2)
RETURN NUMBER
IS
  v_nb NUMBER := 0;
BEGIN
  IF table_existe(nom_table) THEN
    EXECUTE IMMEDIATE 'SELECT COUNT(*) FROM ' || nom_table INTO v_nb;
  END IF;
  RETURN v_nb;
END;
/
SELECT nb_rows('CLIENT') FROM dual;   -- 103
SELECT nb_rows('TOTO')   FROM dual;   -- 0`, "b) Nombre de lignes d'une table"),
      TIP("<code>INTO</code> se place <b>après</b> la chaîne dynamique : <code>EXECUTE IMMEDIATE 'SELECT …' INTO v_nb;</code>. nb_rows renvoie un NUMBER : elle peut, elle, s'utiliser dans un SELECT."),
      TB(["Clause", "Rôle"], [
        ["<code>EXECUTE IMMEDIATE chaîne</code>", "Exécute l'ordre SQL ou le bloc contenu dans la chaîne"],
        ["<code>INTO variable</code>", "Récupère le résultat d'un SELECT d'une ligne"],
        ["<code>USING valeur</code>", "Passe des valeurs aux marqueurs <code>:1</code>, <code>:x</code> de la chaîne (pas de BOOLEAN)"],
        ["<code>RETURNING INTO</code>", "Récupère des valeurs après un INSERT, UPDATE ou DELETE"],
      ]),
    ]},
  ],
});

CARDS.push(
["tp08", "Comment appeler une procédure hors bloc, et dans un bloc ?", "Hors bloc (SQL*Plus) : <code>EXECUTE clientville('REIMS');</code>. Dans un bloc : <code>clientville('REIMS');</code> tout seul."],
["tp08", "Où se placent les déclarations d'une procédure ?", "Entre <code>IS</code> et <code>BEGIN</code>, sans le mot DECLARE."],
["tp08", "Que doit passer l'appelant pour un paramètre OUT ?", "Une <b>variable</b>, que la procédure va remplir. Une constante ou une expression est refusée."],
["tp08", "Comment l'appelant attrape-t-il le <code>RAISE_APPLICATION_ERROR(-20001, …)</code> d'une procédure ?", "Il déclare <code>e_chb EXCEPTION;</code> et <code>PRAGMA EXCEPTION_INIT(e_chb, -20001);</code>, puis <code>WHEN e_chb THEN …</code>."],
["tp08", "Comment déclarer une fonction sans paramètre ?", "Sans parenthèses : <code>CREATE OR REPLACE FUNCTION idPlus1 RETURN NUMBER IS …</code>."],
["tp08", "Peut-on écrire <code>SELECT Existe(99) FROM dual</code> si Existe renvoie un BOOLEAN ?", "Non : SQL n'a pas de type booléen (avant Oracle 23). On l'utilise en PL/SQL : <code>IF Existe(99) THEN …</code>."],
["tp08", "Pourquoi <code>UPPER(nom_table)</code> dans une requête sur USER_TABLES ?", "Le dictionnaire stocke les noms en majuscules : <code>'client'</code> ne trouverait rien."],
["tp08", "Comment exécuter un <code>DROP TABLE</code> depuis une procédure ?", "Avec du SQL dynamique : <code>EXECUTE IMMEDIATE 'DROP TABLE ' || nom_table;</code>. Un ordre LDD écrit en dur ne compile pas."],
["tp08", "Où se place INTO avec EXECUTE IMMEDIATE ?", "Après la chaîne : <code>EXECUTE IMMEDIATE 'SELECT COUNT(*) FROM ' || t INTO v_nb;</code>."]
);

QUIZ.push(
{m:"tp08",q:"Dans un bloc BEGIN … END, comment appeler la procédure clientville ?",o:["clientville('REIMS');","EXECUTE clientville('REIMS');","CALL clientville('REIMS') INTO v;","SELECT clientville('REIMS') FROM dual;"],a:0,e:"EXECUTE est une commande SQL*Plus, utilisable seulement hors bloc. Une procédure ne s'utilise pas dans un SELECT."},
{m:"tp08",q:"Quel en-tête de procédure compile ?",o:["PROCEDURE agt_chb (p_num IN chambre.chb_id%TYPE, p_nom OUT agent_entretien.agt_nom%TYPE)","PROCEDURE agt_chb (p_num IN NUMBER(4), p_nom OUT VARCHAR2(30))","PROCEDURE agt_chb (IN p_num NUMBER, OUT p_nom VARCHAR2)","PROCEDURE agt_chb (p_num NUMBER IN, p_nom VARCHAR2 OUT)"],a:0,e:"Ordre : nom, mode, type. Le type ne prend pas de taille."},
{m:"tp08",q:"L'appel agt_chb(15, 'X', v_prenom); avec p_nom en OUT :",o:["Erreur : un paramètre OUT doit recevoir une variable","Fonctionne et 'X' est ignoré","Fonctionne et p_nom vaut 'X' au départ","Lève NO_DATA_FOUND"],a:0,e:"La procédure écrit dans p_nom : l'appelant doit fournir une variable."},
{m:"tp08",q:"La procédure lève RAISE_APPLICATION_ERROR(-20001, 'ERREUR : Chambre inexistante'). Comment l'appelant la traite-t-il par son nom ?",o:["PRAGMA EXCEPTION_INIT(e_chb, -20001); puis WHEN e_chb","WHEN NO_DATA_FOUND","WHEN -20001 THEN","Impossible, seul WHEN OTHERS l'attrape"],a:0,e:"PRAGMA EXCEPTION_INIT associe un nom au code d'erreur, y compris un code applicatif."},
{m:"tp08",q:"CREATE OR REPLACE FUNCTION idPlus1() RETURN NUMBER IS … :",o:["Ne compile pas : pas de parenthèses vides","Compile","Compile mais ne s'appelle qu'avec idPlus1()","Est refusé car une fonction doit avoir un paramètre"],a:0,e:"Sans paramètre, on écrit FUNCTION idPlus1 RETURN NUMBER IS."},
{m:"tp08",q:"Si CLIENT est vide, que renvoie SELECT MAX(cli_id) + 1 INTO v_id FROM client; ?",o:["v_id = NULL","v_id = 1","NO_DATA_FOUND","v_id = 0"],a:0,e:"MAX renvoie une ligne avec NULL, et NULL + 1 = NULL. D'où NVL(MAX(cli_id), 0) + 1."},
{m:"tp08",q:"Existe renvoie un BOOLEAN. Quelle utilisation est correcte ?",o:["IF Existe(v_cli) THEN … END IF;","SELECT Existe(99) FROM dual;","SELECT * FROM client WHERE Existe(cli_id);","DBMS_OUTPUT.PUT_LINE(Existe(99));"],a:0,e:"SQL n'a pas de booléen (avant Oracle 23), et PUT_LINE n'accepte pas de BOOLEAN."},
{m:"tp08",q:"Pourquoi tester Existe avant EstEnRegle ?",o:["Un client inexistant n'a aucune facture impayée : il serait déclaré « en règle »","EstEnRegle lève NO_DATA_FOUND si le client n'existe pas","Pour des raisons de performance uniquement","L'ordre n'a pas d'importance"],a:0,e:"EstEnRegle compte les factures impayées : 0 pour un client inexistant."},
{m:"tp08",q:"table_existe('client') renvoie FAUX alors que la table CLIENT existe. Pourquoi ?",o:["USER_TABLES stocke les noms en majuscules : il manque UPPER","USER_TABLES ne contient que les vues","Il faut interroger ALL_TABLES","Le paramètre doit être en CHAR"],a:0,e:"WHERE table_name = UPPER(nom_table)."},
{m:"tp08",q:"Dans une procédure, comment supprimer une table dont le nom est un paramètre ?",o:["EXECUTE IMMEDIATE 'DROP TABLE ' || nom_table;","DROP TABLE nom_table;","EXECUTE DROP TABLE nom_table;","DELETE FROM nom_table;"],a:0,e:"Un ordre LDD, et a fortiori avec un nom variable, passe par le SQL dynamique."},
{m:"tp08",q:"Où se place INTO pour récupérer un COUNT(*) dynamique ?",o:["EXECUTE IMMEDIATE 'SELECT COUNT(*) FROM ' || t INTO v_nb;","EXECUTE IMMEDIATE 'SELECT COUNT(*) INTO v_nb FROM ' || t;","EXECUTE IMMEDIATE INTO v_nb 'SELECT COUNT(*) FROM ' || t;","SELECT COUNT(*) INTO v_nb FROM t;"],a:0,e:"INTO suit la chaîne. Dans la chaîne, v_nb ne serait pas connue. La dernière version chercherait une table nommée t."}
);

GAPS.push(
{t:"TP08 · Procédure avec paramètres OUT et erreur applicative",m:"tp08",c:`CREATE OR REPLACE [[PROCEDURE]] agt_chb (
  p_num    [[IN]]  chambre.chb_id%TYPE,
  p_nom    [[OUT]] agent_entretien.agt_nom%TYPE,
  p_prenom OUT agent_entretien.agt_prenom%TYPE)
[[IS|AS]]
BEGIN
  SELECT a.agt_nom, a.agt_prenom [[INTO]] p_nom, p_prenom
  FROM chambre c JOIN agent_entretien a ON a.agt_id = c.agt_id
  WHERE c.chb_id = p_num;
EXCEPTION
  WHEN [[NO_DATA_FOUND]] THEN
    [[RAISE_APPLICATION_ERROR]](-20001, 'ERREUR : Chambre inexistante');
END;`},
{t:"TP08 · Fonction table_existe et SQL dynamique",m:"tp08",c:`CREATE OR REPLACE FUNCTION table_existe (nom_table IN VARCHAR2)
[[RETURN]] BOOLEAN
IS
  v_nb INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_nb FROM [[user_tables]]
  WHERE table_name = [[UPPER]](nom_table);
  RETURN v_nb > 0;
END;
/
CREATE OR REPLACE PROCEDURE supprime_table (nom_table IN VARCHAR2) IS
BEGIN
  IF table_existe(nom_table) THEN
    [[EXECUTE IMMEDIATE]] 'DROP TABLE ' || nom_table;
  END IF;
END;`}
);

EXOS.push(
{m:"tp08",lvl:1,q:"TP08 ex. 1 · Écrire la procédure clientville(p_ville) qui affiche les clients d'une ville puis leur nombre, la tester avec EXECUTE, puis l'appeler pour chaque ville de la Marne (code postal en 51).",s:[["Procédure","CREATE OR REPLACE PROCEDURE clientville (p_ville IN adresse.adr_ville%TYPE)\nIS\n  v_nb INTEGER := 0;\nBEGIN\n  DBMS_OUTPUT.PUT_LINE('Ville : ' || UPPER(p_ville));\n  DBMS_OUTPUT.PUT_LINE('----------------');\n  FOR r IN (SELECT DISTINCT c.cli_nom, c.cli_prenom\n            FROM client c JOIN adresse a ON a.cli_id = c.cli_id\n            WHERE a.adr_ville = UPPER(p_ville)\n            ORDER BY c.cli_nom) LOOP\n    v_nb := v_nb + 1;\n    DBMS_OUTPUT.PUT_LINE(RPAD(r.cli_nom, 15) || r.cli_prenom);\n  END LOOP;\n  DBMS_OUTPUT.PUT_LINE('Le nombre de clients ' || UPPER(p_ville) || ' est : ' || v_nb);\nEND;\n/\nEXECUTE clientville('REIMS');"],["Appel pour la Marne","BEGIN\n  FOR r IN (SELECT DISTINCT adr_ville FROM adresse WHERE adr_cp LIKE '51%') LOOP\n    clientville(r.adr_ville);\n  END LOOP;\nEND;\n/"]],n:"Version avec boucle FOR et compteur ; la fiche donne aussi la version avec curseur explicite et %ROWCOUNT."},
{m:"tp08",lvl:2,q:"TP08 ex. 2 · Procédure agt_chb(p_num IN, p_nom OUT, p_prenom OUT) qui renvoie l'agent d'une chambre ou lève -20001 « ERREUR : Chambre inexistante ». Puis un bloc de test sur une chambre saisie qui traite l'erreur avec PRAGMA EXCEPTION_INIT.",s:[["Procédure","CREATE OR REPLACE PROCEDURE agt_chb (\n  p_num    IN  chambre.chb_id%TYPE,\n  p_nom    OUT agent_entretien.agt_nom%TYPE,\n  p_prenom OUT agent_entretien.agt_prenom%TYPE)\nIS\nBEGIN\n  SELECT a.agt_nom, a.agt_prenom INTO p_nom, p_prenom\n  FROM chambre c JOIN agent_entretien a ON a.agt_id = c.agt_id\n  WHERE c.chb_id = p_num;\nEXCEPTION\n  WHEN NO_DATA_FOUND THEN\n    RAISE_APPLICATION_ERROR(-20001, 'ERREUR : Chambre inexistante');\nEND;\n/"],["Bloc de test","ACCEPT s_chb PROMPT 'Numéro de chambre : '\nDECLARE\n  v_chb    chambre.chb_id%TYPE := &s_chb;\n  v_nom    agent_entretien.agt_nom%TYPE;\n  v_prenom agent_entretien.agt_prenom%TYPE;\n  e_chb    EXCEPTION;\n  PRAGMA EXCEPTION_INIT(e_chb, -20001);\nBEGIN\n  agt_chb(v_chb, v_nom, v_prenom);\n  DBMS_OUTPUT.PUT_LINE(v_nom || ' ' || v_prenom || ' est en charge de la chambre ' || v_chb);\nEXCEPTION\n  WHEN e_chb THEN\n    DBMS_OUTPUT.PUT_LINE('ERREUR : Chambre ' || v_chb || ' inexistante');\nEND;\n/"]]},
{m:"tp08",lvl:2,q:"TP08 ex. 3 · Fonctions Existe(p_cli_id) et EstEnRegle(p_cli_id) (BOOLEAN), puis un bloc qui affiche « Le client n n'existe pas », « … est en règle » ou « … n'a pas payé ses factures » pour un client saisi.",s:[["Fonctions","CREATE OR REPLACE FUNCTION Existe (p_cli_id IN client.cli_id%TYPE)\nRETURN BOOLEAN IS\n  v_nb INTEGER;\nBEGIN\n  SELECT COUNT(*) INTO v_nb FROM client WHERE cli_id = p_cli_id;\n  RETURN v_nb > 0;\nEND;\n/\nCREATE OR REPLACE FUNCTION EstEnRegle (p_cli_id IN client.cli_id%TYPE)\nRETURN BOOLEAN IS\n  v_nb INTEGER;\nBEGIN\n  SELECT COUNT(*) INTO v_nb FROM facture\n  WHERE cli_id = p_cli_id AND fac_dat_pmt IS NULL;\n  RETURN v_nb = 0;\nEND;\n/"],["Bloc de test","ACCEPT s_cli PROMPT 'Numéro du client : '\nDECLARE\n  v_cli client.cli_id%TYPE := &s_cli;\nBEGIN\n  IF NOT Existe(v_cli) THEN\n    DBMS_OUTPUT.PUT_LINE('Le client n''existe pas');\n  ELSIF EstEnRegle(v_cli) THEN\n    DBMS_OUTPUT.PUT_LINE('Le client ' || v_cli || ' est en règle');\n  ELSE\n    DBMS_OUTPUT.PUT_LINE('Le client ' || v_cli || ' n''a pas payé ses factures');\n  END IF;\nEND;\n/"]]},
{m:"tp08",lvl:3,q:"TP08 ex. 4 et 5 · Fonction table_existe(nom_table) sur USER_TABLES, procédure supprime_table(nom_table) et fonction nb_rows(nom_table) qui renvoie 0 si la table n'existe pas.",s:[["table_existe","CREATE OR REPLACE FUNCTION table_existe (nom_table IN VARCHAR2)\nRETURN BOOLEAN IS\n  v_nb INTEGER;\nBEGIN\n  SELECT COUNT(*) INTO v_nb FROM user_tables\n  WHERE table_name = UPPER(nom_table);\n  RETURN v_nb > 0;\nEND;\n/"],["supprime_table","CREATE OR REPLACE PROCEDURE supprime_table (nom_table IN VARCHAR2) IS\nBEGIN\n  IF table_existe(nom_table) THEN\n    EXECUTE IMMEDIATE 'DROP TABLE ' || nom_table;\n    DBMS_OUTPUT.PUT_LINE('La table ' || UPPER(nom_table) || ' est supprimée.');\n  ELSE\n    DBMS_OUTPUT.PUT_LINE('La table ' || UPPER(nom_table) || ' n''existe pas.');\n  END IF;\nEND;\n/"],["nb_rows","CREATE OR REPLACE FUNCTION nb_rows (nom_table VARCHAR2)\nRETURN NUMBER IS\n  v_nb NUMBER := 0;\nBEGIN\n  IF table_existe(nom_table) THEN\n    EXECUTE IMMEDIATE 'SELECT COUNT(*) FROM ' || nom_table INTO v_nb;\n  END IF;\n  RETURN v_nb;\nEND;\n/"]]}
);

/* Questions de test dans les autres formats (lues par tests.js) */
const TESTQ_TP08 = [
{m:"tp08",t:"ligne",q:"Hors bloc, sous SQL*Plus, exécute la procédure clientville pour la ville de REIMS.",a:["EXECUTE clientville('REIMS')","EXEC clientville('REIMS')"],e:"EXECUTE (ou EXEC) est la commande SQL*Plus qui lance une procédure hors bloc."},
{m:"tp08",t:"ligne",q:"Dans une fonction, écris l'instruction qui exécute <code>SELECT COUNT(*) FROM</code> la table dont le nom est dans <code>nom_table</code> et range le résultat dans <code>v_nb</code>.",a:["EXECUTE IMMEDIATE 'SELECT COUNT(*) FROM ' || nom_table INTO v_nb"],e:"La chaîne est construite par concaténation (attention à l'espace après FROM), INTO vient après."},
{m:"tp08",t:"bug",q:"Clique la ligne qui empêche la compilation.",code:`CREATE OR REPLACE FUNCTION idPlus1()
RETURN NUMBER
IS
  v_id NUMBER;
BEGIN
  SELECT NVL(MAX(cli_id), 0) + 1 INTO v_id FROM client;
  RETURN v_id;
END;`,a:0,e:"Une fonction sans paramètre se déclare sans parenthèses : FUNCTION idPlus1 RETURN NUMBER."},
{m:"tp08",t:"bug",q:"Clique la ligne qui empêche la compilation.",code:`CREATE OR REPLACE PROCEDURE supprime_table (nom_table IN VARCHAR2)
IS
BEGIN
  IF table_existe(nom_table) THEN
    DROP TABLE nom_table;
  END IF;
END;`,a:4,e:"Un ordre LDD ne s'écrit pas directement en PL/SQL : EXECUTE IMMEDIATE 'DROP TABLE ' || nom_table;"},
{m:"tp08",t:"bug",q:"Le client 200 n'existe pas, mais le bloc affiche « Le client 200 est en règle ». Clique la ligne en cause.",code:`BEGIN
  IF EstEnRegle(v_cli) THEN
    DBMS_OUTPUT.PUT_LINE('Le client ' || v_cli || ' est en règle');
  ELSIF NOT Existe(v_cli) THEN
    DBMS_OUTPUT.PUT_LINE('Le client n''existe pas');
  ELSE
    DBMS_OUTPUT.PUT_LINE('Le client ' || v_cli || ' n''a pas payé ses factures');
  END IF;
END;`,a:[1,3],e:"Un client inexistant n'a aucune facture impayée : EstEnRegle renvoie TRUE. Il faut tester Existe en premier."},
{m:"tp08",t:"sortie",q:"La table CLIENT est vide. Que vaut v_id après cette instruction ? (écris NULL si c'est le cas)",code:`SELECT MAX(cli_id) + 1 INTO v_id FROM client;`,a:["NULL"],e:"MAX sur une table vide renvoie NULL (une ligne, pas d'exception), et NULL + 1 = NULL. NVL(MAX(cli_id), 0) + 1 donnerait 1."},
{m:"tp08",t:"sortie",q:"La table CLIENT existe. Que renvoie l'appel ?",code:`-- WHERE table_name = nom_table   (sans UPPER)
table_existe('client')`,a:["FAUX","FALSE","F"],e:"USER_TABLES contient 'CLIENT' en majuscules : la comparaison avec 'client' échoue."},
{m:"tp08",t:"blocs",q:"Bloc de test : traiter l'erreur -20001 levée par la procédure agt_chb.",code:`DECLARE
  v_nom    agent_entretien.agt_nom%TYPE;
  v_prenom agent_entretien.agt_prenom%TYPE;
  e_chb    [[EXCEPTION]];
  [[PRAGMA]] EXCEPTION_INIT(e_chb, [[-20001]]);
BEGIN
  [[agt_chb]](25, v_nom, v_prenom);
  DBMS_OUTPUT.PUT_LINE(v_nom || ' ' || v_prenom);
EXCEPTION
  WHEN [[e_chb]] THEN DBMS_OUTPUT.PUT_LINE('ERREUR : Chambre 25 inexistante');
END;`,pool:["-2292","EXECUTE","NO_DATA_FOUND","RAISE"],e:"On nomme l'erreur applicative avec PRAGMA EXCEPTION_INIT, puis on l'attrape par ce nom. Dans un bloc, la procédure s'appelle sans EXECUTE."},
{m:"tp08",t:"ordre",q:"Remets la création de la fonction dans l'ordre.",o:["CREATE OR REPLACE FUNCTION Existe (p_cli_id IN client.cli_id%TYPE)","RETURN BOOLEAN","IS","  v_nb INTEGER;","BEGIN","  SELECT COUNT(*) INTO v_nb FROM client WHERE cli_id = p_cli_id;","  RETURN v_nb > 0;","END;","/"],code:true,e:"En-tête, RETURN type, IS, déclarations, BEGIN, corps avec RETURN valeur, END; puis / pour compiler."},
{m:"tp08",t:"multi",q:"Quels ordres doivent passer par EXECUTE IMMEDIATE dans un bloc PL/SQL ?",o:["DROP TABLE client_reims","CREATE TABLE t (x NUMBER)","GRANT SELECT ON client TO bob","DELETE FROM client WHERE cli_id = 5","SELECT COUNT(*) FROM une table dont le nom est dans une variable"],a:[0,1,2,4],e:"LDD et LCD (CREATE, DROP, GRANT…) et tout ordre dont un nom d'objet n'est connu qu'à l'exécution. Un DELETE sur une table fixe s'écrit directement."},
];
if (typeof TESTQ !== "undefined") TESTQ.push(...TESTQ_TP08);
