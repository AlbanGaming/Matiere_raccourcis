/* ============ QCM 3 : GÉNÉRALITÉS PL/SQL, EXCEPTIONS, CURSEURS (TP06 + TP07) ============ */
// Chargé après data-tp.js : complète MODULES, CARDS, QUIZ, GAPS, ORDERS, EXOS.

// Thèmes tirés pour le QCM blanc n°3
const QCM3_EXAM = ["plsql", "exceptions", "curseurs", "tp06", "tp07"];

MODULES.push(
/* ------------------------------------------------------------------ */
{
  id: "tp06", code: "TP-07", group: "tp", title: "TP06 : blocs anonymes & exceptions",
  src: "TP06 · PL/SQL blocs anonymes (corrigé)",
  retenir: [
    "<code>ACCEPT s_x PROMPT '…'</code> est une commande SQL*Plus : elle se place <b>avant</b> le DECLARE. Dans le bloc, on écrit <code>'&amp;s_x'</code> (texte) ou <code>&amp;s_x</code> (nombre).",
    "<code>SET VERIFY OFF</code> masque les lignes « ancien / nouveau » affichées à chaque substitution. <code>SET SERVEROUTPUT ON</code> affiche les PUT_LINE.",
    "<code>SELECT COUNT(*) INTO</code> ne lève <b>jamais</b> NO_DATA_FOUND (il renvoie 0). Pour tester l'existence d'un agent, faire un <code>SELECT agt_id INTO …</code>.",
    "Un <code>UPDATE</code> qui ne touche aucune ligne ne lève rien : tester <code>SQL%ROWCOUNT = 0</code>, ou faire d'abord un SELECT INTO.",
    "Erreur Oracle sans nom → <code>e EXCEPTION; PRAGMA EXCEPTION_INIT(e, -2290);</code> (-2290 CHECK, -2291 parent introuvable, -2292 fils existant).",
    "Règle métier → <code>RAISE e_quota;</code> : saut direct dans la section EXCEPTION, la suite du BEGIN n'est pas exécutée.",
    "Une exception non traitée dans un sous-bloc <b>remonte</b> au bloc englobant. Après un WHEN traité, l'exécution reprend <b>après le END</b> de ce bloc.",
  ],
  blocks: [
    { h: "Ex. 1 · IF + NO_DATA_FOUND : nombre de chambres d'un agent", items: [
      C(`SET SERVEROUTPUT ON
ACCEPT s_nom PROMPT 'Entrer un nom d''un agent'
DECLARE
  v_nomAg AGENT_ENTRETIEN.agt_nom%TYPE := UPPER('&s_nom');
  v_idAg  AGENT_ENTRETIEN.agt_id%TYPE;
  v_nb    INTEGER;
BEGIN
  -- 1) l'agent existe-t-il ? (lève NO_DATA_FOUND sinon)
  SELECT agt_id INTO v_idAg
  FROM agent_entretien
  WHERE UPPER(agt_nom) = v_nomAg;
  -- 2) combien de chambres ? (COUNT renvoie toujours une ligne)
  SELECT COUNT(*) INTO v_nb FROM chambre WHERE agt_id = v_idAg;
  IF v_nb = 0 THEN
    DBMS_OUTPUT.PUT_LINE('Aucune chambre pour l''agent ' || v_nomAg);
  ELSE
    DBMS_OUTPUT.PUT_LINE('L''agent ' || v_nomAg || ' s''occupe de ' || v_nb || ' chambres');
  END IF;
EXCEPTION
  WHEN NO_DATA_FOUND THEN
    DBMS_OUTPUT.PUT_LINE('Agent ' || v_nomAg || ' inexistant');
END;
/`),
      T("Un seul <code>SELECT COUNT(*) … FROM chambre c JOIN agent_entretien a …</code> ne suffit pas : pour DUSSE (inexistant) il renvoie 0 sans erreur, et on affiche « Aucune chambre » au lieu de « inexistant »."),
      TIP("L'apostrophe dans une chaîne se double : <code>'L''agent'</code>. La concaténation s'écrit <code>||</code>, jamais <code>+</code>."),
    ]},
    { h: "Ex. 2 · %TYPE, substitution, NO_DATA_FOUND et TOO_MANY_ROWS", items: [
      C(`SET VERIFY OFF
ACCEPT s_nom PROMPT 'Nom du client : '
DECLARE
  v_nom    client.cli_nom%TYPE := UPPER('&s_nom');
  v_id     client.cli_id%TYPE;
  v_prenom client.cli_prenom%TYPE;
  v_ville  adresse.adr_ville%TYPE;
BEGIN
  SELECT c.cli_id, c.cli_prenom, a.adr_ville
  INTO v_id, v_prenom, v_ville
  FROM client c JOIN adresse a ON a.cli_id = c.cli_id
  WHERE UPPER(c.cli_nom) = v_nom
  AND a.adr_id = 1;                       -- adresse principale
  DBMS_OUTPUT.PUT_LINE('Le client ' || v_id || ' ' || v_prenom || ' ' || v_nom || ' habite ' || v_ville);
EXCEPTION
  WHEN NO_DATA_FOUND THEN
    DBMS_OUTPUT.PUT_LINE('Désolé, pas de client nommé ' || v_nom || '.');
  WHEN TOO_MANY_ROWS THEN
    DBMS_OUTPUT.PUT_LINE('Attention ! Plusieurs clients pour ' || v_nom || '.');
END;
/`),
      TB(["Saisie", "Ce qui se passe", "Affichage"], [
        ["DIEUDONNE", "1 ligne", "Le client 104 César DIEUDONNE habite COMPIEGNE"],
        ["DUSSE", "0 ligne → <code>NO_DATA_FOUND</code>", "Désolé, pas de client nommé DUSSE."],
        ["MARTIN", "2 lignes ou plus → <code>TOO_MANY_ROWS</code>", "Attention ! Plusieurs clients pour MARTIN."],
      ]),
      P("Sans <code>SET VERIFY OFF</code>, SQL*Plus affiche avant l'exécution la ligne du code avant substitution (« ancien ») et après (« nouveau »)."),
    ]},
    { h: "Ex. 3a · Modifier la date de départ (NO_DATA_FOUND + OTHERS)", items: [
      C(`ACCEPT s_code PROMPT 'Entrer un code agent'
ACCEPT s_date PROMPT 'Entrer une date (dd/mm/yyyy)'
DECLARE
  v_code AGENT_ENTRETIEN.agt_id%TYPE := '&s_code';
  v_date AGENT_ENTRETIEN.agt_dpt%TYPE;
  v_test AGENT_ENTRETIEN.agt_id%TYPE;
BEGIN
  v_date := TO_DATE('&s_date', 'DD/MM/YYYY');   -- dans le BEGIN : l'erreur sera interceptée
  SELECT agt_id INTO v_test FROM agent_entretien WHERE agt_id = v_code;
  UPDATE agent_entretien SET agt_dpt = v_date WHERE agt_id = v_code;
  DBMS_OUTPUT.PUT_LINE('L''agent a été modifié.');
EXCEPTION
  WHEN NO_DATA_FOUND THEN
    DBMS_OUTPUT.PUT_LINE('L''agent ' || v_code || ' n''existe pas.');
  WHEN OTHERS THEN
    DBMS_OUTPUT.PUT_LINE(SQLERRM);
END;
/
ROLLBACK;`),
      TB(["Test", "Résultat"], [
        ["A08", "Le SELECT INTO ne trouve rien → « L'agent A08 n'existe pas. »"],
        ["A06 + 01/15/2021", "Pas de mois 15 → <code>OTHERS</code> affiche <code>ORA-01843: ce n'est pas un mois valide</code>"],
        ["A06 + 01/12/2022", "« L'agent a été modifié. » puis <code>ROLLBACK</code> pour annuler"],
      ]),
      T("Sans le <code>SELECT … INTO v_test</code>, l'UPDATE de A08 ne modifie aucune ligne <b>sans lever d'erreur</b> et le bloc affiche à tort « L'agent a été modifié. »"),
      T("Une erreur levée dans la section <b>DECLARE</b> (ex. <code>v_date … := TO_DATE(…)</code> à l'initialisation) n'est <b>pas</b> interceptée par l'EXCEPTION du même bloc : elle remonte. D'où le <code>TO_DATE</code> placé dans le BEGIN."),
    ]},
    { h: "Ex. 3b · Même chose avec SQL%ROWCOUNT (curseur implicite)", items: [
      C(`BEGIN
  v_date := TO_DATE('&s_date', 'DD/MM/YYYY');
  UPDATE agent_entretien SET agt_dpt = v_date WHERE agt_id = v_code;
  IF SQL%ROWCOUNT = 0 THEN                 -- lu juste après l'UPDATE
    DBMS_OUTPUT.PUT_LINE('L''agent ' || v_code || ' n''existe pas.');
  ELSE
    DBMS_OUTPUT.PUT_LINE('L''agent a été modifié.');
  END IF;
EXCEPTION
  WHEN OTHERS THEN
    DBMS_OUTPUT.PUT_LINE(SQLERRM);
END;
/`),
      P("<code>SQL%ROWCOUNT</code> donne le nombre de lignes touchées par le <b>dernier</b> ordre SQL. <code>IF SQL%NOTFOUND THEN</code> marche aussi. Le lire avant tout autre ordre SQL."),
    ]},
    { h: "Ex. 3c · Contrainte CHECK + PRAGMA EXCEPTION_INIT", items: [
      C(`ALTER TABLE agent_entretien
  ADD CONSTRAINT ck_agt_dates CHECK (agt_dpt > agt_emb);`),
      P("A06 avec le 20/10/1998 (avant son embauche) → <code>ORA-02290 : violation de contraintes (…CK_AGT_DATES) de vérification</code>. Code à retenir : <b>-2290</b>."),
      C(`DECLARE
  v_code AGENT_ENTRETIEN.agt_id%TYPE := '&s_code';
  v_date AGENT_ENTRETIEN.agt_dpt%TYPE;
  e_dates EXCEPTION;
  PRAGMA EXCEPTION_INIT(e_dates, -2290);
BEGIN
  v_date := TO_DATE('&s_date', 'DD/MM/YYYY');
  UPDATE agent_entretien SET agt_dpt = v_date WHERE agt_id = v_code;
  IF SQL%ROWCOUNT = 0 THEN
    DBMS_OUTPUT.PUT_LINE('L''agent ' || v_code || ' n''existe pas.');
  ELSE
    DBMS_OUTPUT.PUT_LINE('L''agent a été modifié.');
  END IF;
EXCEPTION
  WHEN e_dates THEN
    DBMS_OUTPUT.PUT_LINE('La date de départ de l''agent ne peut pas être inférieure à sa date d''embauche.');
  WHEN OTHERS THEN
    DBMS_OUTPUT.PUT_LINE(SQLERRM);
END;
/`),
      T("Le CHECK laisse passer <code>agt_dpt</code> NULL (agent en poste) : la comparaison donne UNKNOWN, et un CHECK n'est violé que si la condition est FAUSSE. Si une ligne existante viole déjà la règle, l'<code>ALTER TABLE</code> échoue (ORA-02293)."),
    ]},
    { h: "Ex. 4a · Changer l'agent d'une chambre (NO_DATA_FOUND + PRAGMA -2291)", items: [
      C(`ALTER TRIGGER tr_chambre DISABLE;
ALTER TRIGGER tr_agent DISABLE;

ACCEPT s_chb PROMPT 'Code de la chambre : '
ACCEPT s_agt PROMPT 'Code du nouvel agent : '
DECLARE
  v_chb_id chambre.chb_id%TYPE := &s_chb;
  v_agt_id chambre.agt_id%TYPE := UPPER('&s_agt');
  v_test   chambre.chb_id%TYPE;
  e_agent  EXCEPTION;
  PRAGMA EXCEPTION_INIT(e_agent, -2291);    -- clé parent introuvable
BEGIN
  SELECT chb_id INTO v_test FROM chambre WHERE chb_id = v_chb_id;   -- chambre 35 → NO_DATA_FOUND
  UPDATE chambre SET agt_id = v_agt_id WHERE chb_id = v_chb_id;     -- agent A08 → -2291
  DBMS_OUTPUT.PUT_LINE('Modification effectuée : L''agent ' || v_agt_id || ' est affecté à la chambre ' || v_chb_id);
EXCEPTION
  WHEN NO_DATA_FOUND THEN
    DBMS_OUTPUT.PUT_LINE('La chambre ' || v_chb_id || ' n''existe pas');
  WHEN e_agent THEN
    DBMS_OUTPUT.PUT_LINE('L''agent ' || v_agt_id || ' n''existe pas');
  WHEN OTHERS THEN
    DBMS_OUTPUT.PUT_LINE(SQLERRM);
END;
/`),
      P("C'est la clé étrangère <code>chambre.agt_id → agent_entretien</code> qui refuse A08 : erreur <b>-2291</b>, sans avoir besoin de lire la table des agents."),
    ]},
    { h: "Ex. 4b · Quota de 8 chambres : exception utilisateur et RAISE", items: [
      C(`DECLARE
  ...
  v_nb     INTEGER;
  e_quota  EXCEPTION;
BEGIN
  SELECT chb_id INTO v_test FROM chambre WHERE chb_id = v_chb_id;
  SELECT COUNT(*) INTO v_nb FROM chambre
  WHERE agt_id = v_agt_id AND chb_id <> v_chb_id;   -- ses autres chambres
  IF v_nb >= 8 THEN
    RAISE e_quota;                                  -- saute l'UPDATE
  END IF;
  UPDATE chambre SET agt_id = v_agt_id WHERE chb_id = v_chb_id;
  DBMS_OUTPUT.PUT_LINE('Modification effectuée : ...');
EXCEPTION
  WHEN e_quota THEN
    DBMS_OUTPUT.PUT_LINE('Trop de chambres pour l''agent ' || v_agt_id || '. Modification annulée.');
  WHEN NO_DATA_FOUND THEN ...
  WHEN e_agent THEN ...
  WHEN OTHERS THEN ...
END;
/`),
      TIP("Avec 8 chambres déjà, en recevoir une de plus ferait 9 : on lève l'erreur quand <code>v_nb &gt;= 8</code>. Le <code>chb_id &lt;&gt; v_chb_id</code> évite de refuser une chambre qui lui appartient déjà."),
    ]},
    { h: "Ex. 4c · Deux blocs imbriqués, deux NO_DATA_FOUND", items: [
      C(`DECLARE
  v_chb_id chambre.chb_id%TYPE := &s_chb;
  v_agt_id chambre.agt_id%TYPE := UPPER('&s_agt');
  v_test   chambre.chb_id%TYPE;
  v_agt    agent_entretien.agt_id%TYPE;
  v_nb     INTEGER;
  e_quota  EXCEPTION;
BEGIN
  SELECT chb_id INTO v_test FROM chambre WHERE chb_id = v_chb_id;      -- bloc externe
  BEGIN
    SELECT agt_id INTO v_agt FROM agent_entretien WHERE agt_id = v_agt_id;  -- bloc interne
    SELECT COUNT(*) INTO v_nb FROM chambre WHERE agt_id = v_agt_id AND chb_id <> v_chb_id;
    IF v_nb >= 8 THEN RAISE e_quota; END IF;   -- non traitée ici : remonte
    UPDATE chambre SET agt_id = v_agt_id WHERE chb_id = v_chb_id;
    DBMS_OUTPUT.PUT_LINE('Modification effectuée : L''agent ' || v_agt_id || ' est affecté à la chambre ' || v_chb_id);
  EXCEPTION
    WHEN NO_DATA_FOUND THEN
      DBMS_OUTPUT.PUT_LINE('L''agent ' || v_agt_id || ' n''existe pas');
  END;
EXCEPTION
  WHEN NO_DATA_FOUND THEN
    DBMS_OUTPUT.PUT_LINE('La chambre ' || v_chb_id || ' n''existe pas');
  WHEN e_quota THEN
    DBMS_OUTPUT.PUT_LINE('Trop de chambres pour l''agent ' || v_agt_id || '. Modification annulée.');
  WHEN OTHERS THEN
    DBMS_OUTPUT.PUT_LINE(SQLERRM);
END;
/`),
      TB(["Cas", "Qui lève", "Qui traite"], [
        ["Chambre 35 inexistante", "SELECT du bloc externe", "WHEN NO_DATA_FOUND <b>externe</b>"],
        ["Agent A08 inexistant", "SELECT du bloc interne", "WHEN NO_DATA_FOUND <b>interne</b>"],
        ["A01 a déjà 8 chambres", "RAISE dans le bloc interne", "Pas de WHEN e_quota interne → remonte au bloc externe"],
      ]),
      P("Les variables et l'exception <code>e_quota</code> déclarées dans le bloc externe sont visibles dans le bloc interne. L'inverse est faux."),
    ]},
  ],
},
/* ------------------------------------------------------------------ */
{
  id: "tp07", code: "TP-08", group: "tp", title: "TP07 : curseurs & exceptions",
  src: "TP07 · PL/SQL curseurs (corrigé)",
  retenir: [
    "Curseur <b>implicite</b> : créé par Oracle pour chaque ordre SQL du bloc (attributs <code>SQL%…</code>). <b>Explicite</b> : déclaré par vous pour parcourir un SELECT de plusieurs lignes.",
    "Explicite : <code>CURSOR c IS …</code> (DECLARE) → <code>OPEN</code> → <code>FETCH … INTO</code> + <code>EXIT WHEN c%NOTFOUND</code> → <code>CLOSE</code>.",
    "Un curseur qui ne ramène <b>aucune ligne</b> ne lève <b>pas</b> NO_DATA_FOUND : on le détecte avec <code>c%ROWCOUNT = 0</code> (ou un compteur).",
    "Les variables utilisées dans la requête du curseur sont lues au moment de l'<code>OPEN</code>.",
    "<code>FOR r IN (SELECT …) LOOP</code> : pas de déclaration, d'OPEN, de FETCH ni de CLOSE ; <code>r.col</code> n'existe que dans la boucle ; compter avec un compteur.",
    "« Agent inexistant » et « agent sans chambre » donnent tous deux 0 ligne au curseur : il faut un <code>SELECT … INTO</code> sur l'agent pour les distinguer.",
    "Supprimer un parent encore référencé → <b>-2292</b> (fils existant) : le gérer avec <code>PRAGMA EXCEPTION_INIT</code>, idéalement dans un sous-bloc.",
  ],
  blocks: [
    { h: "Ex. 1.1 · Planning d'un agent : curseur explicite", items: [
      C(`SET SERVEROUTPUT ON
SET VERIFY OFF
ACCEPT s_agt  PROMPT 'Code agent : '
ACCEPT s_date PROMPT 'Date (dd/mm/yyyy) : '
DECLARE
  v_agt   agent_entretien.agt_id%TYPE := UPPER('&s_agt');
  v_date  planning.pln_jour%TYPE;
  v_test  agent_entretien.agt_id%TYPE;
  v_chb   chambre.chb_id%TYPE;
  v_couch chambre.chb_couchage%TYPE;
  CURSOR c_plan IS
    SELECT c.chb_id, c.chb_couchage
    FROM chambre c JOIN planning p ON p.chb_id = c.chb_id
    WHERE c.agt_id = v_agt
    AND p.pln_jour = v_date
    ORDER BY c.chb_id;
BEGIN
  v_date := TO_DATE('&s_date', 'DD/MM/YYYY');            -- 12/18/2007 → ORA-01843
  SELECT agt_id INTO v_test FROM agent_entretien WHERE agt_id = v_agt;  -- A08 → NO_DATA_FOUND
  OPEN c_plan;                                           -- v_agt et v_date lus ici
  LOOP
    FETCH c_plan INTO v_chb, v_couch;
    EXIT WHEN c_plan%NOTFOUND;
    IF c_plan%ROWCOUNT = 1 THEN
      DBMS_OUTPUT.PUT_LINE('Planning du ' || TO_CHAR(v_date, 'DD/MM/YYYY') || ' pour l''agent ' || v_agt || ' :');
    END IF;
    DBMS_OUTPUT.PUT_LINE('Chambre ' || v_chb || ' avec ' || v_couch || ' Couchages');
  END LOOP;
  IF c_plan%ROWCOUNT = 0 THEN
    DBMS_OUTPUT.PUT_LINE('Pas de chambre pour cet agent le ' || TO_CHAR(v_date, 'DD/MM/YYYY') || '.');
  ELSE
    DBMS_OUTPUT.PUT_LINE('Le nombre de chambre(s) de l''agent ' || v_agt || ' est : ' || c_plan%ROWCOUNT || '.');
  END IF;
  CLOSE c_plan;                                          -- %ROWCOUNT lu AVANT
EXCEPTION
  WHEN NO_DATA_FOUND THEN
    DBMS_OUTPUT.PUT_LINE('Agent inexistant');
  WHEN OTHERS THEN
    IF c_plan%ISOPEN THEN CLOSE c_plan; END IF;
    DBMS_OUTPUT.PUT_LINE('Erreur : ' || SQLERRM);
END;
/`),
      TB(["Test", "Résultat"], [
        ["A01 le 12/11/2007", "Liste des chambres puis « Le nombre de chambre(s) … est : 3. »"],
        ["A08 le 12/11/2007", "Le SELECT INTO sur l'agent → « Agent inexistant »"],
        ["A04 le 12/11/2007", "Agent trouvé, curseur vide (<code>%ROWCOUNT = 0</code>) → « Pas de chambre … »"],
        ["A04 le 12/18/2007", "Mois 18 → <code>OTHERS</code> → « Erreur : ORA-01843 … »"],
      ]),
      T("Rien entre <code>FETCH</code> et <code>EXIT WHEN</code>. Si le PUT_LINE est placé avant l'EXIT WHEN, la dernière chambre s'affiche <b>deux fois</b> : un FETCH en fin de curseur ne lève pas d'erreur et laisse les anciennes valeurs dans les variables."),
    ]},
    { h: "Ex. 1.2 · Même chose avec une boucle FOR condensée", items: [
      C(`DECLARE
  v_agt  agent_entretien.agt_id%TYPE := UPPER('&s_agt');
  v_date planning.pln_jour%TYPE;
  v_test agent_entretien.agt_id%TYPE;
  v_nb   INTEGER := 0;                    -- compteur : pas de %ROWCOUNT ici
BEGIN
  v_date := TO_DATE('&s_date', 'DD/MM/YYYY');
  SELECT agt_id INTO v_test FROM agent_entretien WHERE agt_id = v_agt;
  FOR cur IN (SELECT c.chb_id, c.chb_couchage
              FROM chambre c JOIN planning p ON p.chb_id = c.chb_id
              WHERE c.agt_id = v_agt AND p.pln_jour = v_date
              ORDER BY c.chb_id) LOOP
    v_nb := v_nb + 1;
    IF v_nb = 1 THEN
      DBMS_OUTPUT.PUT_LINE('Planning du ' || TO_CHAR(v_date, 'DD/MM/YYYY') || ' pour l''agent ' || v_agt || ' :');
    END IF;
    DBMS_OUTPUT.PUT_LINE('Chambre ' || cur.chb_id || ' avec ' || cur.chb_couchage || ' Couchages');
  END LOOP;
  IF v_nb = 0 THEN
    DBMS_OUTPUT.PUT_LINE('Pas de chambre pour cet agent le ' || TO_CHAR(v_date, 'DD/MM/YYYY') || '.');
  ELSE
    DBMS_OUTPUT.PUT_LINE('Le nombre de chambre(s) de l''agent ' || v_agt || ' est : ' || v_nb || '.');
  END IF;
EXCEPTION
  WHEN NO_DATA_FOUND THEN DBMS_OUTPUT.PUT_LINE('Agent inexistant');
  WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('Erreur : ' || SQLERRM);
END;
/`),
      T("Il faut initialiser le compteur : <code>v_nb INTEGER;</code> vaut NULL, et <code>NULL + 1</code> reste NULL."),
    ]},
    { h: "Ex. 2.1 · Téléphones d'un client par type", items: [
      C(`ACCEPT s_type PROMPT 'Type de téléphone : '
ACCEPT s_cli  PROMPT 'Numéro de client : '
DECLARE
  v_type   type.typ_code%TYPE := UPPER('&s_type');
  v_cli    client.cli_id%TYPE := &s_cli;
  v_nb     INTEGER := 0;
  e_type   EXCEPTION;
  e_client EXCEPTION;
BEGIN
  SELECT COUNT(*) INTO v_nb FROM type WHERE typ_code = v_type;
  IF v_nb = 0 THEN RAISE e_type; END IF;
  SELECT COUNT(*) INTO v_nb FROM client WHERE cli_id = v_cli;
  IF v_nb = 0 THEN RAISE e_client; END IF;

  v_nb := 0;
  FOR t IN (SELECT tel_numero FROM telephone
            WHERE cli_id = v_cli AND typ_code = v_type
            ORDER BY tel_id) LOOP
    v_nb := v_nb + 1;
    DBMS_OUTPUT.PUT_LINE('N°' || v_nb || ' : ' || t.tel_numero);
  END LOOP;
  IF v_nb = 0 THEN
    DBMS_OUTPUT.PUT_LINE('pas de téléphone de type ' || v_type || ' pour le client ' || v_cli);
  ELSE
    DBMS_OUTPUT.PUT_LINE(v_nb || ' numéros correspondants');
  END IF;
EXCEPTION
  WHEN e_type   THEN DBMS_OUTPUT.PUT_LINE(v_type || ' : type de téléphone inexistant');
  WHEN e_client THEN DBMS_OUTPUT.PUT_LINE('client ' || v_cli || ' inexistant');
  WHEN OTHERS   THEN DBMS_OUTPUT.PUT_LINE(SQLERRM);
END;
/`),
      P("Autre écriture acceptée : un <code>SELECT … INTO</code> par vérification, chacun dans un sous-bloc dont le <code>WHEN NO_DATA_FOUND THEN RAISE e_type;</code> relance une exception nommée vers le bloc principal."),
      TB(["Test", "Affichage"], [
        ["TEL, client 59", "N°1 : 01-42-02-54-47 / N°2 : 01-42-38-02-02 / 2 numéros correspondants"],
        ["BUR, client 59", "BUR : type de téléphone inexistant"],
        ["TEL, client 110", "client 110 inexistant"],
        ["GSM, client 89", "pas de téléphone de type GSM pour le client 89"],
      ]),
    ]},
    { h: "Ex. 2.2 et 2.3 · Ajouter puis supprimer un type (-2292)", items: [
      C(`INSERT INTO type (typ_code, typ_lib) VALUES ('BUR', 'Téléphone Bureau');
COMMIT;
-- BUR, client 59 → « pas de téléphone de type BUR pour le client 59 »`),
      C(`DECLARE
  ...
  e_fils EXCEPTION;
  PRAGMA EXCEPTION_INIT(e_fils, -2292);     -- enregistrement fils existant
BEGIN
  ...
  IF v_nb = 0 THEN
    DBMS_OUTPUT.PUT_LINE('pas de téléphone de type ' || v_type || ' pour le client ' || v_cli);
    BEGIN                                   -- sous-bloc : l'erreur reste locale
      DELETE FROM type WHERE typ_code = v_type;
      DBMS_OUTPUT.PUT_LINE('Type ' || v_type || ' inutilisé supprimé.');
    EXCEPTION
      WHEN e_fils THEN
        DBMS_OUTPUT.PUT_LINE('Type ' || v_type || ' utilisé ne peut être supprimé.');
    END;
  ELSE
    DBMS_OUTPUT.PUT_LINE(v_nb || ' numéros correspondants');
  END IF;
EXCEPTION
  ...
END;
/`),
      T("Ce message suppose une clé étrangère <code>telephone.typ_code</code> <b>sans</b> <code>ON DELETE CASCADE</code>. Avec CASCADE, supprimer GSM effacerait sans erreur tous les GSM des autres clients."),
    ]},
  ],
}
);

/* ============ FLASHCARDS QCM 3 ============ */
CARDS.push(
["plsql","Où se place <code>ACCEPT s_nom PROMPT '…'</code> et comment utiliser la valeur ?","C'est une commande <b>SQL*Plus</b>, placée <b>avant</b> le DECLARE. Dans le bloc : <code>'&amp;s_nom'</code> pour du texte, <code>&amp;s_num</code> pour un nombre. La substitution est faite dans le texte, avant la compilation."],
["plsql","À quoi sert <code>SET VERIFY OFF</code> ?","À ne plus afficher les lignes « ancien » / « nouveau » que SQL*Plus montre à chaque variable de substitution. La trace est plus lisible."],
["plsql","Valeur d'une variable déclarée sans initialisation ?","<b>NULL</b>. Donc <code>v_nb := v_nb + 1;</code> laisse NULL : initialiser <code>v_nb INTEGER := 0;</code>."],
["plsql","Que renvoie <code>SELECT COUNT(*) INTO v_nb … WHERE agt_id = 'A99'</code> si A99 n'existe pas ?","<b>0</b>, sans exception. Un agrégat sans GROUP BY renvoie toujours une ligne (MAX, SUM… renvoient NULL)."],
["plsql","Comment écrire une apostrophe dans une chaîne PL/SQL ?","En la doublant : <code>'L''agent'</code>."],
["exceptions","Où reprend l'exécution après un <code>WHEN … THEN</code> traité ?","<b>Après le END du bloc</b> qui a traité l'erreur, jamais après l'instruction fautive. Pour un sous-bloc, on continue donc dans le bloc englobant."],
["exceptions","Une erreur dans la section DECLARE est-elle interceptée par l'EXCEPTION du même bloc ?","<b>Non</b> : elle remonte au bloc englobant (ou à l'appelant). D'où <code>v_date := TO_DATE(…)</code> écrit dans le BEGIN."],
["exceptions","Peut-on traiter deux exceptions dans le même WHEN ?","Oui : <code>WHEN NO_DATA_FOUND OR TOO_MANY_ROWS THEN …</code>."],
["exceptions","Valeur de SQLCODE pour NO_DATA_FOUND ?","<b>+100</b> (message ORA-01403). Les autres erreurs Oracle ont un SQLCODE négatif."],
["exceptions","Erreur obtenue par <code>TO_DATE('01/15/2021', 'DD/MM/YYYY')</code> ?","<b>ORA-01843</b> : ce n'est pas un mois valide. Non prédéfinie : on la récupère dans <code>WHEN OTHERS</code> avec <code>SQLERRM</code>."],
["exceptions","Exception utilisateur : les 3 étapes ?","1) <code>e_quota EXCEPTION;</code> dans DECLARE ; 2) <code>RAISE e_quota;</code> dans BEGIN ; 3) <code>WHEN e_quota THEN …</code> dans EXCEPTION."],
["exceptions","Où doit se trouver <code>WHEN OTHERS</code> ?","En <b>dernier</b> dans la section EXCEPTION, sinon erreur de compilation."],
["curseurs","Curseur implicite vs explicite ?","<b>Implicite</b> : créé et géré par Oracle pour chaque ordre SQL du bloc (SELECT INTO, INSERT, UPDATE, DELETE), attributs <code>SQL%…</code>. <b>Explicite</b> : déclaré et piloté par vous (OPEN, FETCH, CLOSE) pour un SELECT de plusieurs lignes."],
["curseurs","Un curseur explicite ne ramène aucune ligne : quelle exception ?","<b>Aucune</b>. Le premier FETCH met <code>%NOTFOUND</code> à vrai et <code>%ROWCOUNT</code> reste à 0."],
["curseurs","Que fait un FETCH quand il n'y a plus de ligne ?","Il ne lève rien : <code>%NOTFOUND</code> devient vrai et les variables <b>gardent</b> les valeurs de la dernière ligne."],
["curseurs","Que vaut <code>SQL%ISOPEN</code> ?","Toujours <b>FALSE</b> : Oracle ferme le curseur implicite dès la fin de l'ordre SQL."],
["curseurs","OPEN d'un curseur déjà ouvert ? FETCH ou %ROWCOUNT sur un curseur fermé ?","OPEN deux fois → <code>CURSOR_ALREADY_OPEN</code> (ORA-06511). FETCH / %ROWCOUNT sur un curseur fermé → <code>INVALID_CURSOR</code> (ORA-01001). <code>%ISOPEN</code> sur un curseur fermé renvoie FALSE."],
["curseurs","Quand sont lues les variables utilisées dans la requête d'un curseur ?","À l'<b>OPEN</b>. On peut donc déclarer le curseur avec <code>v_date</code> et ne l'affecter que dans le BEGIN, avant l'OPEN."],
["curseurs","Valeur de <code>c%NOTFOUND</code> après OPEN, avant le premier FETCH ?","<b>NULL</b> (ni vrai ni faux) : il ne devient significatif qu'après un FETCH."],
["curseurs","Déclarer une variable qui a la structure d'une ligne du curseur ?","<code>r c_plan%ROWTYPE;</code> puis <code>FETCH c_plan INTO r;</code> et <code>r.chb_id</code>."],
["tp06","TP06 ex. 3 : pourquoi un SELECT INTO avant l'UPDATE de la date ?","L'UPDATE d'un agent inexistant ne lève pas NO_DATA_FOUND. Le <code>SELECT agt_id INTO</code> la lève. Autre solution (3b) : <code>IF SQL%ROWCOUNT = 0</code>."],
["tp06","TP06 ex. 3c : quel code d'erreur pour la contrainte agt_dpt &gt; agt_emb ?","<b>-2290</b> (CHECK violé) → <code>PRAGMA EXCEPTION_INIT(e_dates, -2290);</code>"],
["tp06","TP06 ex. 4a : quel code quand on affecte l'agent A08 inexistant à une chambre ?","<b>-2291</b> : clé parent introuvable (FK chambre.agt_id)."],
["tp06","TP06 ex. 4c : e_quota est levée dans le bloc interne sans WHEN e_quota. Que se passe-t-il ?","Elle <b>remonte</b> au bloc externe, qui la traite avec son <code>WHEN e_quota</code>. L'UPDATE n'est pas fait."],
["tp07","TP07 ex. 1 : comment distinguer agent inexistant et agent sans chambre ?","Le curseur renvoie 0 ligne dans les deux cas. Un <code>SELECT agt_id INTO</code> sur l'agent lève NO_DATA_FOUND s'il n'existe pas ; sinon <code>%ROWCOUNT = 0</code> = sans chambre."],
["tp07","TP07 ex. 1.2 : pourquoi un compteur avec la boucle FOR condensée ?","Le curseur n'a pas de nom : pas de <code>%ROWCOUNT</code>. On incrémente <code>v_nb</code> dans la boucle."],
["tp07","TP07 ex. 2.3 : quel code pour « type utilisé ne peut être supprimé » ?","<b>-2292</b> : enregistrement fils existant (des téléphones référencent ce type)."]
);

/* ============ QUIZ QCM 3 ============ */
QUIZ.push(
/* --- généralités PL/SQL --- */
{m:"plsql",q:"Quelle(s) section(s) d'un bloc PL/SQL sont obligatoires ?",o:["DECLARE et BEGIN … END","BEGIN … END seulement","DECLARE, BEGIN et EXCEPTION","BEGIN et EXCEPTION"],a:1,e:"DECLARE et EXCEPTION sont facultatives. Seule la partie exécutable BEGIN … END est obligatoire."},
{m:"plsql",q:"Après ACCEPT s_nom PROMPT 'Nom : ', comment utiliser la saisie (un texte) dans le bloc ?",o:["v_nom := :s_nom;","v_nom := '&s_nom';","v_nom := s_nom;","v_nom := &s_nom;"],a:1,e:"La variable de substitution s'écrit &s_nom et SQL*Plus remplace le texte avant compilation : pour une chaîne il faut les quotes autour. :g_var est la syntaxe des variables de session."},
{m:"plsql",q:"À quoi sert SET VERIFY OFF avant un bloc qui utilise &s_nom ?",o:["À désactiver la vérification des contraintes","À masquer les lignes « ancien / nouveau » de la substitution","À afficher les DBMS_OUTPUT.PUT_LINE","À ne plus demander la saisie"],a:1,e:"Il rend la trace plus lisible. C'est SET SERVEROUTPUT ON qui affiche les PUT_LINE."},
{m:"plsql",q:"Sans SET SERVEROUTPUT ON, un bloc correct qui fait DBMS_OUTPUT.PUT_LINE('OK') :",o:["Lève une erreur","S'exécute mais n'affiche rien","Affiche OK","Ne compile pas"],a:1,e:"Le bloc s'exécute normalement (« Procédure PL/SQL terminée avec succès ») mais le tampon de sortie n'est pas affiché."},
{m:"plsql",q:"DECLARE v_nb INTEGER; BEGIN v_nb := v_nb + 1; DBMS_OUTPUT.PUT_LINE('nb=' || v_nb); END; Affichage ?",o:["nb=1","nb=0","nb=","Erreur : variable non initialisée"],a:2,e:"Une variable non initialisée vaut NULL et NULL + 1 = NULL. La concaténation avec NULL donne 'nb='."},
{m:"plsql",q:"Que renvoie SELECT COUNT(*) INTO v_nb FROM agent_entretien WHERE agt_id = 'A99'; si A99 n'existe pas ?",o:["L'exception NO_DATA_FOUND","v_nb = 0","v_nb = NULL","L'exception TOO_MANY_ROWS"],a:1,e:"Un agrégat sans GROUP BY renvoie toujours une ligne : COUNT donne 0. Il ne permet donc pas de lever NO_DATA_FOUND."},
{m:"plsql",q:"SELECT MAX(agt_salaire) INTO v_max FROM agent_entretien WHERE agt_id = 'A99'; (A99 inexistant) :",o:["Lève NO_DATA_FOUND","v_max = 0","v_max = NULL, sans exception","Erreur de compilation"],a:2,e:"Agrégat sans GROUP BY : une ligne est renvoyée, avec MAX = NULL."},
{m:"plsql",q:"Quelle écriture affiche correctement : L'agent DUPONT ?",o:["DBMS_OUTPUT.PUT_LINE('L'agent ' + v_nom);","DBMS_OUTPUT.PUT_LINE('L''agent ' || v_nom);","DBMS_OUTPUT.PUT_LINE(\"L'agent \" || v_nom);","DBMS_OUTPUT.PUT_LINE('L\\'agent ' || v_nom);"],a:1,e:"Apostrophe doublée dans la chaîne, concaténation avec ||. Les guillemets doubles servent aux identifiants, pas aux chaînes."},
{m:"plsql",q:"Quel mot-clé est correct dans un IF à plusieurs branches ?",o:["ELSEIF","ELSE IF","ELSIF","ELIF"],a:2,e:"PL/SQL écrit ELSIF (sans E). ELSE IF ouvrirait un nouveau IF qu'il faudrait fermer par un END IF de plus."},
{m:"plsql",q:"v_nom agent_entretien.agt_nom%TYPE; L'administrateur passe agt_nom de VARCHAR2(20) à VARCHAR2(40). La variable :",o:["Reste en VARCHAR2(20)","Prend VARCHAR2(40) à la prochaine compilation","Devient NULL","Provoque une erreur"],a:1,e:"C'est l'intérêt de %TYPE : le type suit celui de la colonne."},
{m:"plsql",q:"Une variable déclarée dans un sous-bloc BEGIN … END imbriqué est-elle utilisable dans le bloc englobant, après le END du sous-bloc ?",o:["Oui","Non, elle est locale au sous-bloc","Oui si elle a le même nom qu'une colonne","Seulement dans la section EXCEPTION"],a:1,e:"La portée va de l'extérieur vers l'intérieur : le sous-bloc voit les variables du bloc englobant, pas l'inverse."},
{m:"plsql",q:"Dans le script SQL*Plus, à quoi sert la ligne / après END; ?",o:["À commenter le bloc","À exécuter le bloc","À valider la transaction","À fermer les curseurs"],a:1,e:"Le / envoie le bloc au serveur pour exécution. Il ne fait pas de COMMIT."},
{m:"plsql",q:"Le code chambre est un nombre. Quelle initialisation est correcte après ACCEPT s_chb ?",o:["v_chb_id chambre.chb_id%TYPE := &s_chb;","v_chb_id chambre.chb_id%TYPE := s_chb;","v_chb_id chambre.chb_id%TYPE := :s_chb;","v_chb_id chambre.chb_id%TYPE = &s_chb;"],a:0,e:"Pour un nombre, pas de quotes autour de &s_chb. L'affectation s'écrit :=."},
/* --- exceptions --- */
{m:"exceptions",q:"Après le traitement d'une exception par WHEN … THEN, où reprend l'exécution ?",o:["À l'instruction qui suit celle qui a provoqué l'erreur","Au début du BEGIN","Après le END du bloc qui a traité l'exception","Nulle part : le programme s'arrête en erreur"],a:2,e:"L'instruction fautive et la suite du BEGIN sont abandonnées. Si le bloc est un sous-bloc, on continue dans le bloc englobant."},
{m:"exceptions",q:"Bloc interne sans WHEN pour e_quota, bloc externe avec WHEN e_quota. Le bloc interne fait RAISE e_quota. Résultat ?",o:["Erreur de compilation","L'exception remonte et le WHEN e_quota externe la traite","L'exception est ignorée","Le bloc interne recommence"],a:1,e:"Une exception non traitée remonte de bloc en bloc jusqu'à trouver un gestionnaire (ou jusqu'à l'appelant)."},
{m:"exceptions",q:"Quelle section EXCEPTION est mal écrite ?",o:["WHEN NO_DATA_FOUND THEN … WHEN OTHERS THEN …","WHEN NO_DATA_FOUND OR TOO_MANY_ROWS THEN …","WHEN OTHERS THEN … WHEN NO_DATA_FOUND THEN …","WHEN e_quota THEN … WHEN OTHERS THEN …"],a:2,e:"WHEN OTHERS doit être le dernier gestionnaire, sinon le bloc ne compile pas. Regrouper deux exceptions avec OR est permis."},
{m:"exceptions",q:"DECLARE v_d DATE := TO_DATE('&s_date','DD/MM/YYYY'); … EXCEPTION WHEN OTHERS THEN … On saisit 01/15/2021. Le WHEN OTHERS de ce bloc :",o:["Intercepte l'erreur et affiche SQLERRM","N'intercepte pas l'erreur : elle est levée dans la section DECLARE","Intercepte NO_DATA_FOUND","Affiche une date NULL"],a:1,e:"Une erreur levée pendant les déclarations remonte directement au bloc englobant. C'est pour ça que le TP place v_date := TO_DATE(…) dans le BEGIN."},
{m:"exceptions",q:"TO_DATE('01/15/2021', 'DD/MM/YYYY') provoque :",o:["NO_DATA_FOUND","ORA-01843 : mois non valide","Le 1er mars 2022","VALUE_ERROR sur le jour"],a:1,e:"Le format lit 15 comme mois. Oracle ne « corrige » pas la date."},
{m:"exceptions",q:"Que vaut SQLCODE dans le gestionnaire de NO_DATA_FOUND ?",o:["-1403","100","0","-100"],a:1,e:"Cas particulier : SQLCODE = +100 pour NO_DATA_FOUND (message ORA-01403). Les autres erreurs Oracle sont négatives."},
{m:"exceptions",q:"Où écrit-on PRAGMA EXCEPTION_INIT(e_dates, -2290) ?",o:["Dans la section EXCEPTION","Dans la section DECLARE, après e_dates EXCEPTION;","Dans le BEGIN, avant l'UPDATE","Dans un ALTER TABLE"],a:1,e:"La directive PRAGMA associe, à la compilation, un code Oracle à une exception déjà déclarée."},
{m:"exceptions",q:"INSERT d'un client dont le cli_id existe déjà (clé primaire). Quelle exception prédéfinie ?",o:["NO_DATA_FOUND","TOO_MANY_ROWS","DUP_VAL_ON_INDEX","INVALID_NUMBER"],a:2,e:"ORA-00001, nommée DUP_VAL_ON_INDEX. Pas besoin de PRAGMA."},
{m:"exceptions",q:"Pour quelles erreurs faut-il un PRAGMA EXCEPTION_INIT si l'on veut les traiter par leur nom ? (plusieurs réponses)",o:["-2290 (CHECK violé)","-2291 (parent introuvable)","NO_DATA_FOUND","-2292 (fils existant)"],a:[0,1,3],e:"NO_DATA_FOUND est prédéfinie. Les codes -2290, -2291 et -2292 n'ont pas de nom : on les nomme avec PRAGMA, ou on les attrape dans OTHERS."},
{m:"exceptions",q:"Après RAISE e_quota; dans le BEGIN, que devient l'instruction UPDATE écrite juste après ?",o:["Elle est exécutée puis l'exception est traitée","Elle n'est pas exécutée : on saute dans la section EXCEPTION","Elle est exécutée si e_quota est traitée","Elle est annulée par un ROLLBACK automatique de tout le bloc"],a:1,e:"RAISE fait sauter directement au gestionnaire. Les ordres déjà exécutés avant le RAISE ne sont pas annulés automatiquement."},
{m:"exceptions",q:"Différence entre RAISE e_quota et RAISE_APPLICATION_ERROR(-20001, 'Quota') ?",o:["Aucune","RAISE lève une exception déclarée par le programmeur ; RAISE_APPLICATION_ERROR lève une erreur numérotée avec un message, renvoyée à l'appelant si personne ne la traite","RAISE_APPLICATION_ERROR ne marche que dans un trigger","RAISE ne marche que pour les erreurs Oracle"],a:1,e:"RAISE_APPLICATION_ERROR accepte -20000 à -20999. Dans le TP06, le message est affiché par le WHEN e_quota."},
{m:"exceptions",q:"Dans WHEN OTHERS, comment afficher le message Oracle de l'erreur ?",o:["DBMS_OUTPUT.PUT_LINE(SQLERRM);","DBMS_OUTPUT.PUT_LINE(OTHERS);","DBMS_OUTPUT.PUT_LINE(SQL%ERROR);","DBMS_OUTPUT.PUT_LINE(ERROR_MESSAGE);"],a:0,e:"SQLERRM = message (ORA-xxxxx : …), SQLCODE = code numérique."},
{m:"exceptions",q:"Quelles instructions peuvent lever NO_DATA_FOUND ? (plusieurs réponses)",o:["SELECT … INTO … qui ne trouve aucune ligne","UPDATE … WHERE qui ne touche aucune ligne","DELETE … WHERE qui ne touche aucune ligne","SELECT COUNT(*) INTO … qui compte 0 ligne"],a:[0],e:"Seul le SELECT INTO sans ligne. UPDATE / DELETE : SQL%ROWCOUNT = 0. COUNT renvoie toujours une ligne."},
/* --- curseurs --- */
{m:"curseurs",q:"Qu'est-ce qu'un curseur implicite ?",o:["Un curseur déclaré avec CURSOR … IS","Un curseur créé et géré par Oracle pour chaque ordre SQL du bloc","Un curseur sans WHERE","Un curseur d'une boucle WHILE"],a:1,e:"Oracle l'ouvre et le ferme lui-même ; on lit ses attributs via SQL%ROWCOUNT, SQL%FOUND, SQL%NOTFOUND."},
{m:"curseurs",q:"Ordre des étapes d'un curseur explicite ?",o:["OPEN, CURSOR, FETCH, CLOSE","CURSOR (DECLARE), OPEN, FETCH, CLOSE","FETCH, OPEN, CLOSE","CURSOR, FETCH, CLOSE, OPEN"],a:1,e:"Déclaration (mémoire réservée), OPEN (exécution de la requête), FETCH (lecture ligne à ligne), CLOSE (libération)."},
{m:"curseurs",q:"Un curseur explicite ne ramène aucune ligne. Que se passe-t-il au premier FETCH ?",o:["NO_DATA_FOUND est levée","%NOTFOUND devient vrai, aucune exception","INVALID_CURSOR est levée","Les variables passent à 0"],a:1,e:"C'est pour ça qu'on détecte « aucune chambre » avec %ROWCOUNT = 0 ou un compteur, pas avec NO_DATA_FOUND."},
{m:"curseurs",q:"LOOP FETCH c INTO v_chb; DBMS_OUTPUT.PUT_LINE(v_chb); EXIT WHEN c%NOTFOUND; END LOOP; avec un curseur de 3 lignes. Combien de lignes affichées ?",o:["3","4 : la dernière apparaît deux fois","2","0"],a:1,e:"Le 4e FETCH échoue sans erreur et laisse l'ancienne valeur dans v_chb, qui est affichée avant le EXIT. EXIT WHEN se place juste après le FETCH."},
{m:"curseurs",q:"Le curseur c_plan utilise v_date dans son WHERE. v_date est affectée dans le BEGIN. Quand la valeur est-elle prise en compte ?",o:["À la déclaration du curseur (v_date est NULL)","À l'OPEN","Au premier FETCH","Au CLOSE"],a:1,e:"La requête est exécutée à l'OPEN avec les valeurs des variables à ce moment-là : affecter v_date avant l'OPEN."},
{m:"curseurs",q:"Où lire c%ROWCOUNT pour afficher le nombre total de chambres ?",o:["Juste après OPEN","Après la boucle, avant CLOSE","Après CLOSE","Dans la section DECLARE"],a:1,e:"Après OPEN il vaut 0 ; après CLOSE, lire %ROWCOUNT lève INVALID_CURSOR."},
{m:"curseurs",q:"Que vaut SQL%ISOPEN après un UPDATE ?",o:["TRUE","FALSE","NULL","Le nombre de lignes"],a:1,e:"Le curseur implicite est fermé automatiquement après chaque ordre : SQL%ISOPEN vaut toujours FALSE."},
{m:"curseurs",q:"On fait OPEN c_plan; deux fois de suite sans CLOSE. Résultat ?",o:["Le curseur est rouvert au début","CURSOR_ALREADY_OPEN (ORA-06511)","INVALID_CURSOR","Rien"],a:1,e:"Il faut fermer avant de rouvrir. INVALID_CURSOR concerne un FETCH ou un attribut lu sur un curseur fermé."},
{m:"curseurs",q:"Avec FOR cur IN (SELECT chb_id FROM chambre WHERE agt_id = v_agt) LOOP … END LOOP; que faut-il écrire en plus ?",o:["CURSOR cur IS … dans DECLARE","OPEN cur et CLOSE cur","Une variable cur déclarée en %ROWTYPE","Rien : Oracle gère tout"],a:3,e:"Forme condensée : pas de déclaration, pas d'OPEN, de FETCH ni de CLOSE. cur.chb_id s'utilise dans la boucle."},
{m:"curseurs",q:"Après END LOOP d'une boucle FOR cur IN (SELECT …), on écrit DBMS_OUTPUT.PUT_LINE(cur.chb_id). Résultat ?",o:["Affiche la dernière chambre","Affiche NULL","Erreur : cur n'existe que dans la boucle","Affiche le nombre de chambres"],a:2,e:"L'enregistrement de boucle est déclaré implicitement et sa portée s'arrête à END LOOP."},
{m:"curseurs",q:"Comment savoir, après un UPDATE, combien de lignes ont été modifiées ?",o:["c%ROWCOUNT","SQL%ROWCOUNT","COUNT(*)","SQLCODE"],a:1,e:"Attribut du curseur implicite SQL, à lire juste après l'ordre."},
{m:"curseurs",q:"Valeurs possibles des attributs d'un curseur explicite ouvert, juste après un FETCH qui a lu une ligne ? (plusieurs réponses)",o:["%FOUND = TRUE","%NOTFOUND = FALSE","%ISOPEN = TRUE","%ROWCOUNT = 0"],a:[0,1,2],e:"Après le 1er FETCH réussi, %ROWCOUNT vaut 1 (il compte les lignes déjà lues)."},
{m:"curseurs",q:"Quelle déclaration permet FETCH c_plan INTO r; avec r.chb_id et r.chb_couchage ?",o:["r c_plan%TYPE;","r c_plan%ROWTYPE;","r chambre.chb_id%TYPE;","r RECORD;"],a:1,e:"%ROWTYPE d'un curseur = structure d'une ligne de son SELECT."},
{m:"curseurs",q:"Pourquoi utiliser un curseur explicite plutôt qu'un SELECT … INTO pour lister les chambres d'un agent ?",o:["SELECT INTO est plus lent","SELECT INTO doit renvoyer exactement une ligne : TOO_MANY_ROWS dès 2 chambres","SELECT INTO ne marche pas avec une jointure","Les curseurs gèrent les exceptions tout seuls"],a:1,e:"Dès qu'une requête peut renvoyer plusieurs lignes, il faut un curseur (explicite ou boucle FOR)."},
/* --- TP06 --- */
{m:"tp06",q:"TP06 ex. 1 : un seul SELECT COUNT(*) INTO v_nb FROM chambre c JOIN agent_entretien a ON … WHERE agt_nom = 'DUSSE' (agent inexistant). Affichage obtenu ?",o:["Agent DUSSE inexistant","Aucune chambre pour l'agent DUSSE","Une erreur NO_DATA_FOUND non traitée","Rien"],a:1,e:"COUNT renvoie 0 sans exception : le bloc confond inexistant et sans chambre. Il faut un SELECT agt_id INTO séparé."},
{m:"tp06",q:"TP06 ex. 2 : on saisit MARTIN et plusieurs clients portent ce nom. Quelle exception lève le SELECT … INTO ?",o:["NO_DATA_FOUND","TOO_MANY_ROWS","DUP_VAL_ON_INDEX","Aucune : la première ligne est prise"],a:1,e:"SELECT INTO exige exactement une ligne : « Attention ! Plusieurs clients pour MARTIN. »"},
{m:"tp06",q:"TP06 ex. 3a : sans SELECT préalable, UPDATE agent_entretien SET agt_dpt = v_date WHERE agt_id = 'A08'; (A08 inexistant) suivi du message de succès. Qu'affiche le bloc ?",o:["L'agent A08 n'existe pas.","L'agent a été modifié.","ORA-01403","Une erreur -2291"],a:1,e:"L'UPDATE ne touche aucune ligne et ne lève rien : le message de succès s'affiche à tort."},
{m:"tp06",q:"TP06 ex. 3b : quelle condition remplace NO_DATA_FOUND pour détecter l'agent inexistant ?",o:["IF SQL%FOUND THEN","IF SQL%ROWCOUNT = 0 THEN","IF v_code IS NULL THEN","IF SQLCODE = 100 THEN"],a:1,e:"SQL%ROWCOUNT = nombre de lignes modifiées par le dernier UPDATE. IF SQL%NOTFOUND marche aussi."},
{m:"tp06",q:"TP06 ex. 3c : quelle contrainte vérifie que la date de départ est après l'embauche ?",o:["ALTER TABLE agent_entretien ADD CONSTRAINT ck_dates CHECK (agt_dpt > agt_emb);","ALTER TABLE agent_entretien MODIFY agt_dpt CHECK (agt_dpt > SYSDATE);","CREATE TRIGGER obligatoire","ALTER TABLE agent_entretien ADD CHECK agt_dpt > agt_emb;"],a:0,e:"Deux colonnes de la même ligne : contrainte CHECK de table, ajoutée avec ALTER TABLE … ADD CONSTRAINT. La condition se met entre parenthèses."},
{m:"tp06",q:"TP06 ex. 3c : on affecte à A06 le 20/10/1998, avant son embauche. Quel code d'erreur associer avec PRAGMA EXCEPTION_INIT ?",o:["-2291","-2292","-2290","-1843"],a:2,e:"ORA-02290 : violation de contrainte de vérification (CHECK)."},
{m:"tp06",q:"TP06 ex. 3c : un agent encore en poste a agt_dpt NULL. La contrainte CHECK (agt_dpt > agt_emb) :",o:["Bloque l'agent","Laisse passer la ligne","Remplace NULL par SYSDATE","Lève -2291"],a:1,e:"NULL > date donne UNKNOWN : un CHECK n'est violé que si la condition est FAUSSE."},
{m:"tp06",q:"TP06 ex. 4a : UPDATE chambre SET agt_id = 'A08' WHERE chb_id = 20; avec A08 absent de AGENT_ENTRETIEN. Erreur ?",o:["NO_DATA_FOUND","-2290","-2291 : clé parent introuvable","-2292 : enregistrement fils existant"],a:2,e:"La FK chambre.agt_id référence agent_entretien : la valeur parent n'existe pas."},
{m:"tp06",q:"TP06 ex. 4a : on veut afficher « La chambre 35 n'existe pas » avec NO_DATA_FOUND. Que faut-il ?",o:["L'UPDATE suffit","Un SELECT chb_id INTO … FROM chambre WHERE chb_id = v_chb_id avant l'UPDATE","Un PRAGMA EXCEPTION_INIT(e, -2291)","Un COUNT(*)"],a:1,e:"Seul un SELECT INTO lève NO_DATA_FOUND."},
{m:"tp06",q:"TP06 ex. 4b : A01 a déjà 8 chambres. Avec IF v_nb >= 8 THEN RAISE e_quota; END IF; placé avant l'UPDATE, la chambre 20 :",o:["Est affectée à A01 puis le message s'affiche","N'est pas modifiée et « Trop de chambres pour l'agent A01. Modification annulée. » s'affiche","Provoque -2290","Est affectée à NULL"],a:1,e:"RAISE saute l'UPDATE et va au WHEN e_quota."},
{m:"tp06",q:"TP06 ex. 4c : le SELECT sur l'agent est dans le bloc interne, celui sur la chambre dans le bloc externe. On teste chambre 20 et agent A08. Quel message ?",o:["La chambre 20 n'existe pas","L'agent A08 n'existe pas (WHEN NO_DATA_FOUND du bloc interne)","Aucun message","ORA-02291"],a:1,e:"La chambre existe : on entre dans le bloc interne, dont le SELECT sur l'agent lève NO_DATA_FOUND, traitée sur place."},
{m:"tp06",q:"TP06 ex. 4c : et avec la chambre 35 et l'agent A03 ?",o:["L'agent A03 n'existe pas","La chambre 35 n'existe pas","Modification effectuée","Trop de chambres"],a:1,e:"Le SELECT du bloc externe échoue avant d'entrer dans le bloc interne : c'est le WHEN NO_DATA_FOUND externe."},
{m:"tp06",q:"TP06 : pourquoi faire ROLLBACK après les tests de l'ex. 3 ?",o:["Pour fermer les curseurs","Pour annuler les modifications de date faites pendant les tests","Parce que le bloc fait un COMMIT","Pour réactiver les triggers"],a:1,e:"Un bloc anonyme ne valide rien tout seul : ROLLBACK remet les données dans leur état initial."},
{m:"tp06",q:"TP06 ex. 4 : comment désactiver le trigger TR_CHAMBRE avant l'exercice ?",o:["DROP TRIGGER tr_chambre;","ALTER TRIGGER tr_chambre DISABLE;","ALTER TABLE chambre DROP TRIGGER;","DISABLE tr_chambre;"],a:1,e:"ALTER TRIGGER nom DISABLE / ENABLE, sans supprimer le trigger."},
/* --- TP07 --- */
{m:"tp07",q:"TP07 ex. 1 : l'agent A04 existe mais n'a aucune chambre le 12/11/2007. Comment le détecter avec le curseur explicite ?",o:["WHEN NO_DATA_FOUND","IF c_plan%ROWCOUNT = 0 après la boucle","IF c_plan%ISOPEN = FALSE","IF SQL%NOTFOUND"],a:1,e:"Le curseur vide ne lève rien : %ROWCOUNT reste à 0. SQL%… concerne le dernier ordre SQL implicite, pas c_plan."},
{m:"tp07",q:"TP07 ex. 1 : sans requête sur AGENT_ENTRETIEN, que donne l'agent A08 (inexistant) ?",o:["Agent inexistant","Pas de chambre pour cet agent le …","Une erreur -2291","Une boucle infinie"],a:1,e:"Le curseur filtre CHAMBRE par agt_id = 'A08' : 0 ligne, comme un agent sans chambre. D'où le SELECT agt_id INTO avant l'OPEN."},
{m:"tp07",q:"TP07 ex. 1 : on saisit la date 12/18/2007 avec le format DD/MM/YYYY. Quel gestionnaire s'exécute ?",o:["WHEN NO_DATA_FOUND","WHEN OTHERS (ORA-01843)","Aucun : le curseur est vide","WHEN INVALID_CURSOR"],a:1,e:"18 n'est pas un mois : erreur Oracle sans nom prédéfini, récupérée par OTHERS."},
{m:"tp07",q:"TP07 ex. 1.2 (boucle FOR condensée) : comment afficher le nombre de chambres ?",o:["cur%ROWCOUNT après la boucle","SQL%ROWCOUNT","Un compteur incrémenté dans la boucle","COUNT(cur)"],a:2,e:"Le curseur de la boucle n'a pas de nom utilisable après END LOOP : on compte soi-même."},
{m:"tp07",q:"TP07 ex. 1 : dans la boucle, pour n'afficher l'en-tête « Planning du … » qu'une fois, avant la 1re chambre :",o:["IF c_plan%ROWCOUNT = 1 THEN","IF c_plan%FOUND THEN","IF c_plan%ROWCOUNT = 0 THEN","IF c_plan%ISOPEN THEN"],a:0,e:"Après le 1er FETCH réussi, %ROWCOUNT vaut 1. %FOUND est vrai à chaque ligne."},
{m:"tp07",q:"TP07 ex. 2 : type BUR et client 59, avant l'ajout de BUR dans TYPE. Message attendu ?",o:["pas de téléphone de type BUR pour le client 59","BUR : type de téléphone inexistant","client 59 inexistant","0 numéros correspondants"],a:1,e:"On vérifie d'abord le type : BUR n'est pas dans TYPE."},
{m:"tp07",q:"TP07 ex. 2.2 : après INSERT INTO type VALUES ('BUR', 'Téléphone Bureau'), même test (BUR, client 59) :",o:["BUR : type de téléphone inexistant","pas de téléphone de type BUR pour le client 59","Une erreur -2291","client 59 inexistant"],a:1,e:"Le type existe désormais, le client aussi, mais il n'a aucun téléphone de ce type."},
{m:"tp07",q:"TP07 ex. 2.3 : DELETE FROM type WHERE typ_code = 'GSM'; alors que d'autres clients ont des GSM. Erreur ?",o:["-2290","-2291","-2292 : enregistrement fils existant","NO_DATA_FOUND"],a:2,e:"Des lignes de TELEPHONE référencent GSM : on ne peut pas supprimer le parent."},
{m:"tp07",q:"TP07 ex. 2.3 : intérêt de mettre le DELETE du type dans un sous-bloc BEGIN … EXCEPTION … END ?",o:["C'est obligatoire pour un DELETE","L'erreur -2292 est traitée sur place et le bloc principal continue normalement","Pour faire un COMMIT automatique","Pour que le DELETE soit plus rapide"],a:1,e:"Le sous-bloc isole l'erreur : après son END, l'exécution reprend dans le bloc principal."},
{m:"tp07",q:"TP07 ex. 2.3 : si la FK telephone.typ_code avait ON DELETE CASCADE, DELETE du type GSM (pas de GSM pour le client 89) :",o:["Lèverait -2292","Supprimerait le type et tous les GSM des autres clients","Ne supprimerait rien","Lèverait NO_DATA_FOUND"],a:1,e:"Avec CASCADE, les fils sont supprimés avec le parent, sans erreur. Le message « utilisé ne peut être supprimé » repose sur l'absence de CASCADE."},
{m:"tp07",q:"TP07 ex. 2 : client 110 inexistant. Pourquoi ne pas se contenter du curseur sur TELEPHONE ?",o:["Le curseur lève NO_DATA_FOUND","Le curseur renverrait 0 ligne, comme pour un client sans téléphone de ce type","Le curseur ne peut pas filtrer sur cli_id","Il le faut bien : le curseur suffit"],a:1,e:"Il faut vérifier l'existence du client (COUNT = 0 puis RAISE, ou SELECT INTO) avant de lister ses numéros."}
);

/* ============ CODE À TROUS QCM 3 ============ */
GAPS.push(
{t:"TP06 · Erreur Oracle nommée par PRAGMA",m:"tp06",c:`DECLARE
  v_code agent_entretien.agt_id%TYPE := '&s_code';
  v_date agent_entretien.agt_dpt%TYPE;
  e_dates [[EXCEPTION]];
  [[PRAGMA]] [[EXCEPTION_INIT]](e_dates, [[-2290]]);
BEGIN
  v_date := [[TO_DATE]]('&s_date', 'DD/MM/YYYY');
  UPDATE agent_entretien SET agt_dpt = v_date WHERE agt_id = v_code;
  IF [[SQL%ROWCOUNT]] = 0 THEN
    DBMS_OUTPUT.PUT_LINE('L''agent ' || v_code || ' n''existe pas.');
  END IF;
EXCEPTION
  WHEN [[e_dates]] THEN
    DBMS_OUTPUT.PUT_LINE('Date de départ avant l''embauche.');
  WHEN [[OTHERS]] THEN
    DBMS_OUTPUT.PUT_LINE([[SQLERRM]]);
END;
/`},
{t:"TP06 · Exception utilisateur (quota)",m:"tp06",c:`DECLARE
  v_nb    INTEGER;
  e_quota [[EXCEPTION]];
BEGIN
  SELECT [[COUNT(*)]] INTO v_nb FROM chambre WHERE agt_id = v_agt_id;
  IF v_nb >= 8 THEN
    [[RAISE]] e_quota;
  [[END IF]];
  UPDATE chambre SET agt_id = v_agt_id WHERE chb_id = v_chb_id;
EXCEPTION
  [[WHEN]] e_quota THEN
    DBMS_OUTPUT.PUT_LINE('Trop de chambres. Modification annulée.');
END;
/`},
{t:"TP07 · Planning avec un curseur explicite",m:"tp07",c:`DECLARE
  [[CURSOR]] c_plan [[IS]]
    SELECT c.chb_id, c.chb_couchage
    FROM chambre c JOIN planning p ON p.chb_id = c.chb_id
    WHERE c.agt_id = v_agt AND p.pln_jour = v_date;
  v_chb   chambre.chb_id[[%TYPE]];
  v_couch chambre.chb_couchage%TYPE;
BEGIN
  [[OPEN]] c_plan;
  LOOP
    [[FETCH]] c_plan [[INTO]] v_chb, v_couch;
    [[EXIT]] WHEN c_plan[[%NOTFOUND]];
    DBMS_OUTPUT.PUT_LINE('Chambre ' || v_chb || ' avec ' || v_couch || ' Couchages');
  END LOOP;
  IF c_plan[[%ROWCOUNT]] = 0 THEN
    DBMS_OUTPUT.PUT_LINE('Pas de chambre pour cet agent.');
  END IF;
  [[CLOSE]] c_plan;
END;
/`},
{t:"TP07 · Boucle FOR condensée et compteur",m:"tp07",c:`DECLARE
  v_nb INTEGER := [[0]];
BEGIN
  [[FOR]] t [[IN]] (SELECT tel_numero FROM telephone
            WHERE cli_id = v_cli AND typ_code = v_type) [[LOOP]]
    v_nb := v_nb + 1;
    DBMS_OUTPUT.PUT_LINE('N°' || v_nb || ' : ' || [[t.tel_numero]]);
  END [[LOOP]];
  DBMS_OUTPUT.PUT_LINE(v_nb || ' numéros correspondants');
END;
/`},
{t:"TP07 · Supprimer un type inutilisé (sous-bloc)",m:"tp07",c:`DECLARE
  e_fils EXCEPTION;
  PRAGMA EXCEPTION_INIT(e_fils, [[-2292]]);
BEGIN
  [[BEGIN]]
    DELETE FROM type WHERE typ_code = v_type;
    DBMS_OUTPUT.PUT_LINE('Type ' || v_type || ' inutilisé supprimé.');
  [[EXCEPTION]]
    WHEN [[e_fils]] THEN
      DBMS_OUTPUT.PUT_LINE('Type ' || v_type || ' utilisé ne peut être supprimé.');
  [[END]];
END;
/`},
{t:"Script SQL*Plus avec saisie",m:"plsql",c:`SET [[SERVEROUTPUT]] ON
SET [[VERIFY]] OFF
[[ACCEPT]] s_nom [[PROMPT]] 'Nom du client : '
DECLARE
  v_nom client.cli_nom[[%TYPE]] := UPPER('[[&s_nom]]');
BEGIN
  DBMS_OUTPUT.[[PUT_LINE]]('Client ' || v_nom);
END;
[[/]]`}
);

/* ============ REMETTRE DANS L'ORDRE QCM 3 ============ */
ORDERS.push(
{t:"Parcours complet d'un curseur explicite",items:["CURSOR c IS SELECT … (DECLARE)","OPEN c","LOOP","FETCH c INTO …","EXIT WHEN c%NOTFOUND","traitement de la ligne","END LOOP","lire c%ROWCOUNT","CLOSE c"]},
{t:"Script SQL*Plus d'un bloc avec saisie",items:["SET SERVEROUTPUT ON","SET VERIFY OFF","ACCEPT s_x PROMPT '…'","DECLARE","BEGIN","EXCEPTION","END;","/"]},
{t:"Nommer une erreur Oracle et la traiter",items:["e_err EXCEPTION;","PRAGMA EXCEPTION_INIT(e_err, -2291);","ordre SQL qui échoue","WHEN e_err THEN …","WHEN OTHERS THEN …"]}
);

/* ============ EXERCICES PL/SQL (base hôtel) ============ */
EXOS.push(
{m:"tp06",lvl:1,q:"TP06 ex. 1 · Afficher le nombre de chambres entretenues par un agent dont le nom est saisi (ACCEPT). Messages : « Agent X inexistant », « Aucune chambre pour l'agent X », « L'agent X s'occupe de n chambres ».",s:[["Corrigé","SET SERVEROUTPUT ON\nACCEPT s_nom PROMPT 'Entrer un nom d''un agent'\nDECLARE\n  v_nomAg agent_entretien.agt_nom%TYPE := UPPER('&s_nom');\n  v_idAg  agent_entretien.agt_id%TYPE;\n  v_nb    INTEGER;\nBEGIN\n  SELECT agt_id INTO v_idAg FROM agent_entretien WHERE UPPER(agt_nom) = v_nomAg;\n  SELECT COUNT(*) INTO v_nb FROM chambre WHERE agt_id = v_idAg;\n  IF v_nb = 0 THEN\n    DBMS_OUTPUT.PUT_LINE('Aucune chambre pour l''agent ' || v_nomAg);\n  ELSE\n    DBMS_OUTPUT.PUT_LINE('L''agent ' || v_nomAg || ' s''occupe de ' || v_nb || ' chambres');\n  END IF;\nEXCEPTION\n  WHEN NO_DATA_FOUND THEN\n    DBMS_OUTPUT.PUT_LINE('Agent ' || v_nomAg || ' inexistant');\nEND;\n/"]],n:"COUNT(*) ne lève jamais NO_DATA_FOUND : l'existence de l'agent se teste avec un SELECT INTO séparé."},
{m:"tp06",lvl:2,q:"TP06 ex. 2 · Pour un nom de client saisi, afficher son code, son prénom, son nom et la ville de son adresse principale (adr_id = 1). Gérer client inconnu et homonymes.",s:[["Corrigé","SET VERIFY OFF\nACCEPT s_nom PROMPT 'Nom du client : '\nDECLARE\n  v_nom    client.cli_nom%TYPE := UPPER('&s_nom');\n  v_id     client.cli_id%TYPE;\n  v_prenom client.cli_prenom%TYPE;\n  v_ville  adresse.adr_ville%TYPE;\nBEGIN\n  SELECT c.cli_id, c.cli_prenom, a.adr_ville\n  INTO v_id, v_prenom, v_ville\n  FROM client c JOIN adresse a ON a.cli_id = c.cli_id\n  WHERE UPPER(c.cli_nom) = v_nom AND a.adr_id = 1;\n  DBMS_OUTPUT.PUT_LINE('Le client ' || v_id || ' ' || v_prenom || ' ' || v_nom || ' habite ' || v_ville);\nEXCEPTION\n  WHEN NO_DATA_FOUND THEN DBMS_OUTPUT.PUT_LINE('Désolé, pas de client nommé ' || v_nom || '.');\n  WHEN TOO_MANY_ROWS THEN DBMS_OUTPUT.PUT_LINE('Attention ! Plusieurs clients pour ' || v_nom || '.');\nEND;\n/"]]},
{m:"tp06",lvl:2,q:"TP06 ex. 3 · Modifier la date de départ d'un agent (code et date saisis). Gérer l'agent inexistant, une date mal saisie et la contrainte « départ après embauche » (à créer).",s:[["Contrainte","ALTER TABLE agent_entretien\n  ADD CONSTRAINT ck_agt_dates CHECK (agt_dpt > agt_emb);"],["Avec SQL%ROWCOUNT et PRAGMA","ACCEPT s_code PROMPT 'Entrer un code agent'\nACCEPT s_date PROMPT 'Entrer une date (dd/mm/yyyy)'\nDECLARE\n  v_code agent_entretien.agt_id%TYPE := '&s_code';\n  v_date agent_entretien.agt_dpt%TYPE;\n  e_dates EXCEPTION;\n  PRAGMA EXCEPTION_INIT(e_dates, -2290);\nBEGIN\n  v_date := TO_DATE('&s_date', 'DD/MM/YYYY');\n  UPDATE agent_entretien SET agt_dpt = v_date WHERE agt_id = v_code;\n  IF SQL%ROWCOUNT = 0 THEN\n    DBMS_OUTPUT.PUT_LINE('L''agent ' || v_code || ' n''existe pas.');\n  ELSE\n    DBMS_OUTPUT.PUT_LINE('L''agent a été modifié.');\n  END IF;\nEXCEPTION\n  WHEN e_dates THEN\n    DBMS_OUTPUT.PUT_LINE('La date de départ de l''agent ne peut pas être inférieure à sa date d''embauche.');\n  WHEN OTHERS THEN\n    DBMS_OUTPUT.PUT_LINE(SQLERRM);\nEND;\n/\nROLLBACK;"]],n:"Variante 3a : remplacer le test SQL%ROWCOUNT par un SELECT agt_id INTO avant l'UPDATE et un WHEN NO_DATA_FOUND."},
{m:"tp06",lvl:3,q:"TP06 ex. 4 · Affecter un nouvel agent à une chambre (codes saisis). Gérer : chambre inexistante, agent inexistant (deux blocs imbriqués et NO_DATA_FOUND uniquement), quota de 8 chambres (RAISE), autres erreurs.",s:[["Blocs imbriqués","DECLARE\n  v_chb_id chambre.chb_id%TYPE := &s_chb;\n  v_agt_id chambre.agt_id%TYPE := UPPER('&s_agt');\n  v_test   chambre.chb_id%TYPE;\n  v_agt    agent_entretien.agt_id%TYPE;\n  v_nb     INTEGER;\n  e_quota  EXCEPTION;\nBEGIN\n  SELECT chb_id INTO v_test FROM chambre WHERE chb_id = v_chb_id;\n  BEGIN\n    SELECT agt_id INTO v_agt FROM agent_entretien WHERE agt_id = v_agt_id;\n    SELECT COUNT(*) INTO v_nb FROM chambre\n    WHERE agt_id = v_agt_id AND chb_id <> v_chb_id;\n    IF v_nb >= 8 THEN RAISE e_quota; END IF;\n    UPDATE chambre SET agt_id = v_agt_id WHERE chb_id = v_chb_id;\n    DBMS_OUTPUT.PUT_LINE('Modification effectuée : L''agent ' || v_agt_id || ' est affecté à la chambre ' || v_chb_id);\n  EXCEPTION\n    WHEN NO_DATA_FOUND THEN\n      DBMS_OUTPUT.PUT_LINE('L''agent ' || v_agt_id || ' n''existe pas');\n  END;\nEXCEPTION\n  WHEN NO_DATA_FOUND THEN\n    DBMS_OUTPUT.PUT_LINE('La chambre ' || v_chb_id || ' n''existe pas');\n  WHEN e_quota THEN\n    DBMS_OUTPUT.PUT_LINE('Trop de chambres pour l''agent ' || v_agt_id || '. Modification annulée.');\n  WHEN OTHERS THEN\n    DBMS_OUTPUT.PUT_LINE(SQLERRM);\nEND;\n/"],["Version PRAGMA (4a)","-- dans DECLARE :\ne_agent EXCEPTION;\nPRAGMA EXCEPTION_INIT(e_agent, -2291);\n-- dans EXCEPTION :\nWHEN e_agent THEN DBMS_OUTPUT.PUT_LINE('L''agent ' || v_agt_id || ' n''existe pas');"]],n:"Penser à désactiver les triggers TR_CHAMBRE et TR_AGENT avant (ALTER TRIGGER … DISABLE)."},
{m:"tp07",lvl:2,q:"TP07 ex. 1 · Pour un agent et une date saisis, lister les chambres du planning à cette date (avec le nombre de couchages), puis leur nombre. Gérer agent inexistant, agent sans chambre, autres erreurs. Écrire la version curseur explicite puis la version FOR.",s:[["Curseur explicite","DECLARE\n  v_agt   agent_entretien.agt_id%TYPE := UPPER('&s_agt');\n  v_date  planning.pln_jour%TYPE;\n  v_test  agent_entretien.agt_id%TYPE;\n  v_chb   chambre.chb_id%TYPE;\n  v_couch chambre.chb_couchage%TYPE;\n  CURSOR c_plan IS\n    SELECT c.chb_id, c.chb_couchage\n    FROM chambre c JOIN planning p ON p.chb_id = c.chb_id\n    WHERE c.agt_id = v_agt AND p.pln_jour = v_date\n    ORDER BY c.chb_id;\nBEGIN\n  v_date := TO_DATE('&s_date', 'DD/MM/YYYY');\n  SELECT agt_id INTO v_test FROM agent_entretien WHERE agt_id = v_agt;\n  OPEN c_plan;\n  LOOP\n    FETCH c_plan INTO v_chb, v_couch;\n    EXIT WHEN c_plan%NOTFOUND;\n    IF c_plan%ROWCOUNT = 1 THEN\n      DBMS_OUTPUT.PUT_LINE('Planning du ' || TO_CHAR(v_date, 'DD/MM/YYYY') || ' pour l''agent ' || v_agt || ' :');\n    END IF;\n    DBMS_OUTPUT.PUT_LINE('Chambre ' || v_chb || ' avec ' || v_couch || ' Couchages');\n  END LOOP;\n  IF c_plan%ROWCOUNT = 0 THEN\n    DBMS_OUTPUT.PUT_LINE('Pas de chambre pour cet agent le ' || TO_CHAR(v_date, 'DD/MM/YYYY') || '.');\n  ELSE\n    DBMS_OUTPUT.PUT_LINE('Le nombre de chambre(s) de l''agent ' || v_agt || ' est : ' || c_plan%ROWCOUNT || '.');\n  END IF;\n  CLOSE c_plan;\nEXCEPTION\n  WHEN NO_DATA_FOUND THEN DBMS_OUTPUT.PUT_LINE('Agent inexistant');\n  WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('Erreur : ' || SQLERRM);\nEND;\n/"],["Boucle FOR","-- même DECLARE sans le curseur ni v_chb / v_couch, plus :\n--   v_nb INTEGER := 0;\nFOR cur IN (SELECT c.chb_id, c.chb_couchage\n            FROM chambre c JOIN planning p ON p.chb_id = c.chb_id\n            WHERE c.agt_id = v_agt AND p.pln_jour = v_date\n            ORDER BY c.chb_id) LOOP\n  v_nb := v_nb + 1;\n  DBMS_OUTPUT.PUT_LINE('Chambre ' || cur.chb_id || ' avec ' || cur.chb_couchage || ' Couchages');\nEND LOOP;\n-- puis IF v_nb = 0 THEN … ELSE … END IF;"]]},
{m:"tp07",lvl:3,q:"TP07 ex. 2 · Pour un type de téléphone et un numéro de client saisis, lister ses numéros de ce type et leur nombre. Gérer type inexistant, client inexistant, aucun numéro de ce type. Si aucun numéro, tenter de supprimer le type et afficher s'il est utilisé.",s:[["Corrigé complet","ACCEPT s_type PROMPT 'Type de téléphone : '\nACCEPT s_cli  PROMPT 'Numéro de client : '\nDECLARE\n  v_type   type.typ_code%TYPE := UPPER('&s_type');\n  v_cli    client.cli_id%TYPE := &s_cli;\n  v_nb     INTEGER := 0;\n  e_type   EXCEPTION;\n  e_client EXCEPTION;\n  e_fils   EXCEPTION;\n  PRAGMA EXCEPTION_INIT(e_fils, -2292);\nBEGIN\n  SELECT COUNT(*) INTO v_nb FROM type WHERE typ_code = v_type;\n  IF v_nb = 0 THEN RAISE e_type; END IF;\n  SELECT COUNT(*) INTO v_nb FROM client WHERE cli_id = v_cli;\n  IF v_nb = 0 THEN RAISE e_client; END IF;\n  v_nb := 0;\n  FOR t IN (SELECT tel_numero FROM telephone\n            WHERE cli_id = v_cli AND typ_code = v_type ORDER BY tel_id) LOOP\n    v_nb := v_nb + 1;\n    DBMS_OUTPUT.PUT_LINE('N°' || v_nb || ' : ' || t.tel_numero);\n  END LOOP;\n  IF v_nb = 0 THEN\n    DBMS_OUTPUT.PUT_LINE('pas de téléphone de type ' || v_type || ' pour le client ' || v_cli);\n    BEGIN\n      DELETE FROM type WHERE typ_code = v_type;\n      DBMS_OUTPUT.PUT_LINE('Type ' || v_type || ' inutilisé supprimé.');\n    EXCEPTION\n      WHEN e_fils THEN\n        DBMS_OUTPUT.PUT_LINE('Type ' || v_type || ' utilisé ne peut être supprimé.');\n    END;\n  ELSE\n    DBMS_OUTPUT.PUT_LINE(v_nb || ' numéros correspondants');\n  END IF;\nEXCEPTION\n  WHEN e_type   THEN DBMS_OUTPUT.PUT_LINE(v_type || ' : type de téléphone inexistant');\n  WHEN e_client THEN DBMS_OUTPUT.PUT_LINE('client ' || v_cli || ' inexistant');\n  WHEN OTHERS   THEN DBMS_OUTPUT.PUT_LINE(SQLERRM);\nEND;\n/"]]},
{m:"tp07",lvl:2,q:"Variante · Pour un client saisi par son code, lister ses jours de réservation (pln_jour) avec la chambre et le nombre de personnes, puis le total de nuitées. Gérer client inexistant et client sans réservation.",s:[["Curseur explicite","DECLARE\n  v_cli  client.cli_id%TYPE := &s_cli;\n  v_test client.cli_id%TYPE;\n  CURSOR c_res IS\n    SELECT pln_jour, chb_id, nb_pers\n    FROM planning\n    WHERE cli_id = v_cli\n    ORDER BY pln_jour;\n  r c_res%ROWTYPE;\nBEGIN\n  SELECT cli_id INTO v_test FROM client WHERE cli_id = v_cli;\n  OPEN c_res;\n  LOOP\n    FETCH c_res INTO r;\n    EXIT WHEN c_res%NOTFOUND;\n    DBMS_OUTPUT.PUT_LINE(TO_CHAR(r.pln_jour, 'DD/MM/YYYY') || ' : chambre ' || r.chb_id || ', ' || r.nb_pers || ' pers.');\n  END LOOP;\n  IF c_res%ROWCOUNT = 0 THEN\n    DBMS_OUTPUT.PUT_LINE('Aucune réservation pour le client ' || v_cli);\n  ELSE\n    DBMS_OUTPUT.PUT_LINE(c_res%ROWCOUNT || ' nuitée(s)');\n  END IF;\n  CLOSE c_res;\nEXCEPTION\n  WHEN NO_DATA_FOUND THEN DBMS_OUTPUT.PUT_LINE('Client ' || v_cli || ' inexistant');\n  WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE(SQLERRM);\nEND;\n/"]],n:"Même structure que le TP07 ex. 1 : SELECT INTO pour l'existence, %ROWCOUNT = 0 pour « aucune ligne », %ROWTYPE pour la variable de réception."},
{m:"tp06",lvl:2,q:"Variante · Supprimer un client dont le code est saisi. Messages : « Client n supprimé », « Client n inexistant » (sans NO_DATA_FOUND), « Client n : suppression impossible, il a encore des lignes liées » (erreur -2292).",s:[["SQL%ROWCOUNT + PRAGMA","DECLARE\n  v_cli  client.cli_id%TYPE := &s_cli;\n  e_fils EXCEPTION;\n  PRAGMA EXCEPTION_INIT(e_fils, -2292);\nBEGIN\n  DELETE FROM client WHERE cli_id = v_cli;\n  IF SQL%ROWCOUNT = 0 THEN\n    DBMS_OUTPUT.PUT_LINE('Client ' || v_cli || ' inexistant');\n  ELSE\n    DBMS_OUTPUT.PUT_LINE('Client ' || v_cli || ' supprimé');\n  END IF;\nEXCEPTION\n  WHEN e_fils THEN\n    DBMS_OUTPUT.PUT_LINE('Client ' || v_cli || ' : suppression impossible, il a encore des lignes liées');\n  WHEN OTHERS THEN\n    DBMS_OUTPUT.PUT_LINE(SQLERRM);\nEND;\n/\nROLLBACK;"]],n:"Si les FK des tables filles sont en ON DELETE CASCADE, la suppression réussit et emporte les lignes liées."}
);
