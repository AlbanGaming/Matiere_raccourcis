/* ============ Carnet de vol SQL : navigation, cours, flashcards, exercices, mémento ============
   Les tests sont dans tests.js (chargé après ce fichier).
   Thème et bouton Accueil : ../../scripts/theme.js et ../../scripts/revision.js (communs au site). */
(function () {
"use strict";

/* ---------- utilitaires ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const store = {
  get(k, d) { try { const v = localStorage.getItem("cvsql_" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("cvsql_" + k, JSON.stringify(v)); } catch (e) {} },
};
const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const modById = Object.fromEntries(MODULES.map((m) => [m.id, m]));
const chapById = Object.fromEntries(CHAPTERS.map((c) => [c.id, c]));
let toastT;
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => (t.hidden = true), 2200); }

/* ---------- coloration SQL ---------- */
const KW = ("SELECT FROM WHERE AND OR NOT IN IS NULL LIKE BETWEEN EXISTS ANY ALL DISTINCT AS ON JOIN INNER LEFT RIGHT FULL OUTER " +
  "GROUP BY HAVING ORDER ASC DESC UNION INTERSECT MINUS INSERT INTO VALUES UPDATE SET DELETE TRUNCATE TABLE CREATE REPLACE " +
  "VIEW INDEX DROP ALTER ADD MODIFY RENAME COLUMN TO CONSTRAINT CONSTRAINTS PRIMARY KEY FOREIGN REFERENCES UNIQUE CHECK DEFAULT " +
  "CASCADE WITH OPTION GRANT REVOKE PUBLIC ROLE CONNECT PRIOR START LEVEL DECLARE BEGIN END IF THEN ELSIF ELSE CASE WHEN LOOP " +
  "EXIT WHILE FOR REVERSE CURSOR OPEN FETCH CLOSE EXCEPTION RAISE PRAGMA EXCEPTION_INIT OTHERS RETURN RETURNING PROCEDURE FUNCTION " +
  "PACKAGE BODY TRIGGER BEFORE AFTER INSTEAD OF EACH ROW STATEMENT COMPOUND FOLLOWS REFERENCING NEW OLD TYPE RECORD SUBTYPE " +
  "CONSTANT EXECUTE VARIABLE PRINT ACCEPT PROMPT COMMIT ROLLBACK TRANSACTION ISOLATION SERIALIZABLE READ COMMITTED " +
  "GENERATED ALWAYS VIRTUAL NOCYCLE SIBLINGS CURRENT ENABLE DISABLE TRIGGERS SCHEMA DATABASE EXPLAIN PLAN STORAGE " +
  "NUMBER VARCHAR2 CHAR INTEGER DATE BOOLEAN SERVEROUTPUT VERIFY OFF INSERTING UPDATING DELETING SHOW ERRORS").split(" ");
const KWSET = new Set(KW);
const FN = new Set("COUNT SUM AVG MIN MAX NVL NVL2 DECODE SUBSTR LPAD UPPER LENGTH TRUNC ROUND TO_DATE TO_CHAR SYSDATE MONTHS_BETWEEN EXTRACT ROWNUM DBMS_OUTPUT PUT_LINE RAISE_APPLICATION_ERROR SQLCODE SQLERRM NO_DATA_FOUND TOO_MANY_ROWS DUP_VAL_ON_INDEX ZERO_DIVIDE VALUE_ERROR INVALID_NUMBER INVALID_CURSOR CURSOR_ALREADY_OPEN SQL USER DUAL SYS_CONNECT_BY_PATH CONNECT_BY_ROOT CONNECT_BY_ISLEAF".split(" "));
function hl(src) {
  const re = /(--[^\n]*)|('(?:[^']|'')*')|(%(?:TYPE|ROWTYPE|NOTFOUND|FOUND|ROWCOUNT|ISOPEN))|(:(?:NEW|OLD|new|old)\b)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z0-9_$#]*)|([\s\S])/g;
  let out = "", m;
  while ((m = re.exec(src))) {
    if (m[1]) out += '<span class="cm">' + esc(m[1]) + "</span>";
    else if (m[2]) out += '<span class="st">' + esc(m[2]) + "</span>";
    else if (m[3] || m[4]) out += '<span class="bd">' + esc(m[3] || m[4]) + "</span>";
    else if (m[5]) out += '<span class="nu">' + m[5] + "</span>";
    else if (m[6]) { const u = m[6].toUpperCase(); out += KWSET.has(u) ? '<span class="kw">' + m[6] + "</span>" : FN.has(u) ? '<span class="nu">' + m[6] + "</span>" : esc(m[6]); }
    else out += esc(m[7]);
  }
  return out;
}
function codeBox(sql, cap) {
  return (cap ? '<div class="code-cap">' + esc(cap) + "</div>" : "") +
    '<div class="code-box"><pre class="sql">' + hl(sql) + '</pre><button class="copy" type="button">Copier</button></div>';
}
document.addEventListener("click", (e) => {
  const b = e.target.closest(".copy"); if (!b) return;
  const txt = b.previousElementSibling.textContent;
  const done = () => { b.textContent = "Copié"; setTimeout(() => (b.textContent = "Copier"), 1200); };
  try { navigator.clipboard.writeText(txt).then(done, () => { selectText(b.previousElementSibling); b.textContent = "Ctrl+C"; }); }
  catch (err) { selectText(b.previousElementSibling); }
});
function selectText(el) { const r = document.createRange(); r.selectNodeContents(el); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }

/* ---------- progression ---------- */
let done = store.get("done", {});
function setDone(id, v) { done[id] = v; store.set("done", done); renderHome(); renderToc(); }
const chapMods = (ch) => ch.cours.concat(ch.tp).map((id) => modById[id]).filter(Boolean);

/* ---------- options de sélection groupées par chapitre ---------- */
function moduleOptions(withAll, filter) {
  let h = withAll ? '<option value="all">Tous les chapitres</option>' : "";
  CHAPTERS.forEach((ch) => {
    const ms = chapMods(ch).filter((m) => !filter || filter(m));
    if (!ms.length) return;
    h += '<optgroup label="' + ch.n + ". " + esc(ch.title) + '">' + ms.map((m) => '<option value="' + m.id + '">' + esc(m.code + " · " + m.title) + "</option>").join("") + "</optgroup>";
  });
  return h;
}

/* ---------- navigation ---------- */
const VIEWS = ["accueil", "cours", "tests", "flashcards", "exercices", "memento"];
const LEGACY = { fiches: "cours", quiz: "tests", "quiz-exam": "tests-exam", "quiz-qcm3": "tests-general", "quiz-tp": "tests-general", "quiz-type": "tests-general" };
let lastView = null;
function route() {
  let h = decodeURIComponent((location.hash || "#accueil").slice(1));
  if (LEGACY[h]) { history.replaceState(null, "", "#" + LEGACY[h]); h = LEGACY[h]; }
  let view = h, fiche = null, testCmd = null;
  if (h.startsWith("fiche-")) { view = "cours"; fiche = h.slice(6); }
  else if (h === "tests" || h.startsWith("tests-") || h.startsWith("test-")) { view = "tests"; testCmd = h; }
  if (!VIEWS.includes(view)) view = "accueil";
  VIEWS.forEach((v) => ($("#view-" + v).hidden = v !== view));
  $$(".nav a").forEach((a) => { if (a.dataset.view === view) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  if (view === "accueil") renderHome();
  if (view === "cours") openFiche(fiche && modById[fiche] ? fiche : store.get("lastFiche", MODULES[0].id));
  if (view === "flashcards") renderCard();
  if (view === "tests" && window.SQLTests) window.SQLTests.route(testCmd);
  if (!(view === "tests" && testCmd && testCmd !== "tests") || lastView !== "tests") window.scrollTo(0, 0);
  lastView = view;
  const titles = { accueil: "SQL & PL/SQL", cours: "Cours", tests: "Tests", flashcards: "Flashcards", exercices: "Exercices", memento: "Mémento" };
  document.title = (view === "cours" && modById[currentFiche] ? modById[currentFiche].title : titles[view]) + " — Carnet de vol SQL";
}
window.addEventListener("hashchange", route);

/* ---------- accueil ---------- */
function renderHome() {
  const n = MODULES.filter((m) => done[m.id]).length;
  $("#stDone").textContent = n + " / " + MODULES.length;
  const best = store.get("bestGeneral", null);
  $("#stBest").textContent = best === null ? "—" : best + " %";
  const nc = window.SQLTests ? window.SQLTests.carnetCount() : 0;
  $("#stCarnet").textContent = nc;
  const nb = $("#navCarnet"); nb.hidden = !nc; nb.textContent = nc;
  const last = store.get("lastFiche", null);
  if (last && modById[last]) {
    $("#continueBox").hidden = false; $("#continueBox").href = "#fiche-" + last;
    $("#continueTitle").textContent = modById[last].code + " · " + modById[last].title;
    $("#heroCours").textContent = "Reprendre le cours"; $("#heroCours").href = "#fiche-" + last;
  }
  $("#chapterGrid").innerHTML = CHAPTERS.map((ch) => {
    const ms = chapMods(ch), k = ms.filter((m) => done[m.id]).length;
    const next = ms.find((m) => !done[m.id]) || ms[0];
    return '<article class="chap' + (k === ms.length ? " full" : "") + '"><span class="chap-n">' + (k === ms.length ? "✓" : ch.n) + "</span>" +
      "<div><h3>" + esc(ch.title) + "</h3><p>" + esc(ch.desc) + "</p></div>" +
      '<div class="chap-list">' + ms.map((m) => '<a href="#fiche-' + m.id + '" class="' + (done[m.id] ? "done " : "") + (m.isTP ? "tp" : "") + '" title="' + esc(m.title) + '">' + esc(m.code) + "</a>").join("") + "</div>" +
      '<div class="chap-side"><div class="chap-foot"><div class="bar" aria-hidden="true"><i style="width:' + (100 * k / ms.length) + '%"></i></div><span>' + k + " / " + ms.length + " maîtrisées</span></div>" +
      '<div class="btn-row"><a class="btn small primary" href="#fiche-' + next.id + '">' + (k === ms.length ? "Revoir" : k ? "Continuer" : "Commencer") + '</a><a class="btn small" href="#test-chap-' + ch.id + '">Tester</a></div></div></article>';
  }).join("");
}
$("#trapList").innerHTML = TRAPS.map((t) => "<li><span>" + t + "</span></li>").join("");
function schemaHTML(list) {
  return (list || SCHEMA).map(([t, cols]) => '<div class="tbl"><b>' + t + "</b><ul>" + cols.map(([c, k]) =>
    "<li><span>" + c + '</span><span class="k">' + k + "</span></li>").join("") + "</ul></div>").join("");
}
$("#schemaHome").innerHTML = schemaHTML();
$("#schemaTP").innerHTML = schemaHTML(SCHEMA_TP);

/* ---------- cours : sommaire ---------- */
let currentFiche = null;
const textCache = {};
function ficheText(m) {
  if (!textCache[m.id]) {
    const parts = [m.code, m.title, m.retenir.join(" ")];
    m.blocks.forEach((b) => { parts.push(b.h); b.items.forEach((it) => parts.push(JSON.stringify(it))); });
    textCache[m.id] = parts.join(" ").replace(/<[^>]+>/g, " ").toLowerCase();
  }
  return textCache[m.id];
}
function tocLink(m) {
  return '<a href="#fiche-' + m.id + '" class="' + (m.id === currentFiche ? "on " : "") + (m.isTP ? "tp" : "") + '"' + (m.id === currentFiche ? ' aria-current="page"' : "") +
    '><span class="c">' + esc(m.code) + "</span><span>" + esc(m.title) + '</span><span class="d ' + (done[m.id] ? "done" : "") + '" title="' + (done[m.id] ? "Maîtrisée" : "À réviser") + '"></span></a>';
}
function renderToc() {
  const q = $("#tocSearch").value.trim().toLowerCase();
  let h = "";
  CHAPTERS.forEach((ch) => {
    const match = (id) => modById[id] && (!q || ficheText(modById[id]).includes(q));
    const cs = ch.cours.filter(match), ts = ch.tp.filter(match);
    if (!cs.length && !ts.length) return;
    h += '<div class="toc-ch"><b><span>' + ch.n + "</span>" + esc(ch.short) + "</b>" + cs.map((id) => tocLink(modById[id])).join("") +
      (ts.length ? '<div class="toc-sub">Travaux pratiques</div>' + ts.map((id) => tocLink(modById[id])).join("") : "") + "</div>";
  });
  $("#tocList").innerHTML = h || '<p class="muted" style="font-size:14px;padding:8px">Aucune fiche ne contient ce terme.</p>';
  const on = $("#tocList a.on"), toc = $(".toc");
  if (on && toc && !q) { const t = on.offsetTop - toc.clientHeight / 2; if (on.offsetTop < toc.scrollTop || on.offsetTop > toc.scrollTop + toc.clientHeight - 40) toc.scrollTop = Math.max(0, t); }
}
$("#tocSearch").addEventListener("input", renderToc);
$("#tocSelect").innerHTML = moduleOptions(false);
$("#tocSelect").addEventListener("change", (e) => (location.hash = "fiche-" + e.target.value));

/* ---------- cours : fiche ---------- */
function renderItem(it) {
  switch (it[0]) {
    case "p": return "<p>" + it[1] + "</p>";
    case "code": return codeBox(it[1], it[2]);
    case "trap": return '<div class="trap"><span>' + it[1] + "</span></div>";
    case "tip": return '<div class="tip"><span>' + it[1] + "</span></div>";
    case "ul": return "<ul>" + it[1].map((l) => "<li>" + l + "</li>").join("") + "</ul>";
    case "table": return '<div class="tbl-wrap"><table class="data"><thead><tr>' + it[1].map((c) => "<th>" + c + "</th>").join("") +
      "</tr></thead><tbody>" + it[2].map((r) => "<tr>" + r.map((c) => "<td>" + c + "</td>").join("") + "</tr>").join("") + "</tbody></table></div>";
    case "isolation": return isolationHTML();
  }
  return "";
}
function isolationHTML() {
  const A = ["Lecture sale", "Lecture non répétable", "Perte de mise à jour", "Lecture fantôme"];
  const L = [["READ UNCOMMITTED", [1, 1, 1, 1], ""], ["READ COMMITTED", [0, 1, 1, 1], "Oracle, défaut"], ["REPEATABLE READ", [0, 0, 0, 1], ""], ["SERIALIZABLE", [0, 0, 0, 0], "Oracle"]];
  return '<div class="btn-row" style="margin:8px 0 0"><button class="btn small" type="button" data-iso-toggle>Masquer les réponses pour s\'entraîner</button></div>' +
    '<div class="tbl-wrap"><table class="data iso"><thead><tr><th>Niveau</th>' + A.map((a) => "<th>" + a + "</th>").join("") + "</tr></thead><tbody>" +
    L.map(([n, v, o]) => "<tr><td><code>" + n + "</code>" + (o ? ' <span class="chip">' + o + "</span>" : "") + "</td>" +
      v.map((x) => '<td class="' + (x ? "y" : "n") + '" data-iso="' + (x ? "Possible" : "Évitée") + '">' + (x ? "Possible" : "Évitée") + "</td>").join("") + "</tr>").join("") +
    "</tbody></table></div>";
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-iso-toggle]");
  if (t) {
    const tbl = t.parentElement.nextElementSibling.querySelector("table");
    const hide = !tbl.classList.contains("hide");
    tbl.classList.toggle("hide", hide);
    $$("td[data-iso]", tbl).forEach((td) => { td.textContent = hide ? "?" : td.dataset.iso; td.style.cursor = hide ? "pointer" : ""; });
    t.textContent = hide ? "Afficher toutes les réponses" : "Masquer les réponses pour s'entraîner";
    return;
  }
  const td = e.target.closest("table.iso.hide td[data-iso]");
  if (td) td.textContent = td.dataset.iso;
});

const YT_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="4" fill="#ff0033"/><path d="M10 9.2v5.6l4.8-2.8z" fill="#fff"/></svg>';
function videosHTML(m) {
  const list = VIDEOS[m.id] || [];
  if (!list.length) return "";
  return '<section class="videos" aria-labelledby="vid-h"><h2 id="vid-h">' + YT_ICON + "Pour aller plus loin en vidéo</h2>" +
    "<p>Des vidéos choisies pour ce chapitre. Elles s'ouvrent sur YouTube. Quand une vidéo n'utilise pas Oracle, la différence est indiquée.</p>" +
    '<div class="vgrid">' + list.map((v) =>
      '<a class="vcard" href="https://www.youtube.com/watch?v=' + v.id + '" target="_blank" rel="noopener">' +
      '<span class="vthumb"><img src="https://i.ytimg.com/vi/' + v.id + '/mqdefault.jpg" alt="" loading="lazy" width="320" height="180" onerror="this.remove()"><span class="play" aria-hidden="true"></span><span class="lang">' + v.lang + "</span></span>" +
      '<span class="vbody"><b>' + esc(v.title) + "</b>" + (v.note ? "<span>" + esc(v.note) + "</span>" : "") + "</span></a>").join("") +
    "</div></section>";
}
function readMinutes(m) { return Math.max(2, Math.round(ficheText(m).split(/\s+/).length / 130)); }

function openFiche(id) {
  const m = modById[id] || MODULES[0];
  currentFiche = m.id; store.set("lastFiche", m.id);
  $("#tocSelect").value = m.id;
  const ch = chapById[m.chapter];
  const i = MODULES.indexOf(m), prev = MODULES[i - 1], next = MODULES[i + 1];
  const nq = window.SQLTests ? window.SQLTests.countFor(m.id) : 0;
  const nc = CARDS.filter((c) => c[0] === m.id).length;
  $("#ficheBody").innerHTML =
    '<div class="fiche-head"><div><div class="eyebrow">Chapitre ' + ch.n + " · " + esc(ch.title) + "</div><h1>" + esc(m.title) + "</h1>" +
    '<div class="fiche-meta"><span class="chip ' + (m.isTP ? "tp" : "brand") + '">' + esc(m.code) + "</span><span>" + (m.isTP ? "TP corrigé" : "Cours") + " · " + esc(m.src) + "</span><span>· " + readMinutes(m) + " min de lecture</span></div></div>" +
    '<button class="btn ' + (done[m.id] ? "" : "primary") + '" type="button" id="doneBtn" aria-pressed="' + !!done[m.id] + '">' + (done[m.id] ? "✓ Maîtrisée" : "Marquer comme maîtrisée") + "</button></div>" +
    '<ul class="onpage" aria-label="Sur cette fiche">' + m.blocks.map((b, k) => '<li><a href="#" data-goto="b' + k + '">' + b.h.replace(/<[^>]+>/g, "") + "</a></li>").join("") + (VIDEOS[m.id] ? '<li><a href="#" data-goto="vid-h">Vidéos</a></li>' : "") + "</ul>" +
    '<div class="retenir"><h2>À retenir</h2><ul>' + m.retenir.map((r) => "<li>" + r + "</li>").join("") + "</ul></div>" +
    m.blocks.map((b, k) => '<section class="block" id="b' + k + '"><h2>' + b.h + "</h2>" + b.items.map(renderItem).join("") + "</section>").join("") +
    '<div class="train"><div><h2>Vérifier ce qui est acquis</h2><p>' + nq + " questions de test sur cette fiche" + (nc ? " · " + nc + " flashcards" : "") + "</p></div>" +
    '<div class="btn-row"><a class="btn primary" href="#test-' + m.id + '">Tester cette fiche</a>' + (nc ? '<button class="btn" type="button" id="toCards">Flashcards</button>' : "") + "</div></div>" +
    videosHTML(m) +
    '<nav class="fiche-foot" aria-label="Fiches voisines">' + (prev ? '<a class="pn" href="#fiche-' + prev.id + '"><small>← Précédente · ' + esc(prev.code) + "</small><b>" + esc(prev.title) + "</b></a>" : "") +
    (next ? '<a class="pn next" href="#fiche-' + next.id + '"><small>Suivante · ' + esc(next.code) + " →</small><b>" + esc(next.title) + "</b></a>" : "") + "</nav>";
  $("#doneBtn").addEventListener("click", () => { setDone(m.id, !done[m.id]); openFiche(m.id); toast(done[m.id] ? "Fiche marquée comme maîtrisée" : "Fiche remise à réviser"); });
  const tc = $("#toCards"); if (tc) tc.addEventListener("click", () => { $("#fcModule").value = m.id; buildDeck(); location.hash = "flashcards"; });
  $$("[data-goto]", $("#ficheBody")).forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); const t = document.getElementById(a.dataset.goto); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); }));
  renderToc();
  document.title = m.title + " — Carnet de vol SQL";
}

/* ---------- flashcards ---------- */
let known = store.get("known", {});      // index carte -> 1 (sait) / 0 (à revoir)
let deck = [], pos = 0;
$("#fcModule").innerHTML = moduleOptions(true, (m) => CARDS.some((c) => c[0] === m.id));
function idsOf(mod) { return CARDS.map((c, i) => i).filter((i) => mod === "all" || CARDS[i][0] === mod); }
function buildDeck(doShuffle) {
  const mod = $("#fcModule").value, f = $("#fcFilter").value;
  deck = idsOf(mod).filter((i) => f === "all" || known[i] !== 1);
  if (doShuffle) deck = shuffle(deck);
  pos = 0; renderCard();
}
function renderCard() {
  const card = $("#fcCard"); card.classList.remove("flip");
  const ids = idsOf($("#fcModule").value);
  const k = ids.filter((i) => known[i] === 1).length, r = ids.filter((i) => known[i] === 0).length;
  $("#fcStats").textContent = k + " sues · " + r + " à revoir · " + (ids.length - k - r) + " jamais vues";
  if (!deck.length) {
    $("#fcTagF").textContent = ""; $("#fcQ").innerHTML = "Toutes les cartes de ce thème sont marquées comme sues.";
    $("#fcA").innerHTML = ""; $("#fcCount").textContent = ""; return;
  }
  const c = CARDS[deck[pos]], m = modById[c[0]];
  $("#fcTagF").textContent = $("#fcTagB").textContent = m.code + " · " + m.title;
  $("#fcQ").innerHTML = c[1];
  $("#fcA").innerHTML = c[2] + (c[3] ? codeBox(c[3]) : "");
  const st = known[deck[pos]];
  $("#fcCount").textContent = "Carte " + (pos + 1) + " / " + deck.length + (st === 1 ? " · marquée sue" : st === 0 ? " · marquée à revoir" : "");
}
function flip() { if (deck.length) $("#fcCard").classList.toggle("flip"); }
function step(d) { if (!deck.length) return; pos = (pos + d + deck.length) % deck.length; renderCard(); }
function mark(v) { if (!deck.length) return; known[deck[pos]] = v; store.set("known", known); toast(v ? "Carte marquée comme sue" : "Carte à revoir"); step(1); }
$("#fcCard").addEventListener("click", (e) => { if (!e.target.closest(".copy")) flip(); });
$("#fcPrev").addEventListener("click", () => step(-1));
$("#fcNext").addEventListener("click", () => step(1));
$("#fcGood").addEventListener("click", () => mark(1));
$("#fcBad").addEventListener("click", () => mark(0));
$("#fcShuffle").addEventListener("click", () => buildDeck(true));
$("#fcModule").addEventListener("change", () => buildDeck());
$("#fcFilter").addEventListener("change", () => buildDeck());
let resetArm = false;
$("#fcReset").addEventListener("click", (e) => {
  if (!resetArm) { resetArm = true; e.target.textContent = "Confirmer la réinitialisation"; setTimeout(() => { resetArm = false; e.target.textContent = "Réinitialiser le suivi"; }, 3000); return; }
  known = {}; store.set("known", known); resetArm = false; e.target.textContent = "Réinitialiser le suivi"; buildDeck(); toast("Suivi des cartes réinitialisé");
});
document.addEventListener("keydown", (e) => {
  if ($("#view-flashcards").hidden || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return;
  if (e.key === " ") { e.preventDefault(); flip(); }
  else if (e.key === "ArrowRight") step(1);
  else if (e.key === "ArrowLeft") step(-1);
});

/* ---------- exercices : requêtes et blocs à écrire ---------- */
let drafts = store.get("drafts", {});
$("#exModule").innerHTML = moduleOptions(true, (m) => EXOS.some((x) => x.m === m.id));
const PL_CH = ["plsql", "stocke"];
function renderExos() {
  const mod = $("#exModule").value;
  const hotel = mod !== "all" && modById[mod] && modById[mod].isTP;
  $("#schemaEx").innerHTML = schemaHTML(hotel ? SCHEMA_TP : SCHEMA);
  $("#schemaExTitle").textContent = hotel ? "Base hôtel (TP)" : "Base du cours";
  const order = MODULES.map((m) => m.id);
  const list = EXOS.map((x, i) => ({ x, i })).filter(({ x }) => mod === "all" || x.m === mod)
    .sort((a, b) => order.indexOf(a.x.m) - order.indexOf(b.x.m) || a.x.lvl - b.x.lvl);
  $("#exList").innerHTML = list.map(({ x, i }, k) => {
    const m = modById[x.m];
    return '<div class="ex-item"><h3><span>Exercice ' + (k + 1) + '</span><span class="chip ' + (m.isTP ? "tp" : "brand") + '">' + esc(m.code) + '</span><span class="chip" title="Difficulté">' + "●".repeat(x.lvl) + "○".repeat(3 - x.lvl) + "</span>" + (m.isTP ? '<span class="chip">base hôtel</span>' : "") + "</h3>" +
      '<p style="margin:0 0 10px">' + esc(x.q) + "</p>" +
      '<label class="sr" for="ex-' + i + '">Votre réponse</label><textarea id="ex-' + i + '" spellcheck="false" placeholder="' + (PL_CH.includes(m.chapter) ? "DECLARE …" : "SELECT …") + '">' + esc(drafts[i] || "") + "</textarea>" +
      '<div class="ex-actions"><button class="btn small primary" type="button" data-sol="' + i + '" aria-expanded="false">Voir la correction</button><a class="btn small ghost" href="#fiche-' + m.id + '">Revoir la fiche</a></div>' +
      '<div class="sol" id="sol-' + i + '" hidden>' + (x.n ? '<div class="tip"><span>' + esc(x.n) + "</span></div>" : "") + x.s.map(([t, c]) => "<h4>" + esc(t) + "</h4>" + codeBox(c)).join("") + "</div></div>";
  }).join("");
}
$("#exModule").addEventListener("change", renderExos);
$("#exList").addEventListener("click", (e) => {
  const b = e.target.closest("[data-sol]"); if (!b) return;
  const s = $("#sol-" + b.dataset.sol); s.hidden = !s.hidden; b.textContent = s.hidden ? "Voir la correction" : "Masquer la correction"; b.setAttribute("aria-expanded", !s.hidden);
});
$("#exList").addEventListener("input", (e) => { if (e.target.id.startsWith("ex-")) { drafts[e.target.id.slice(3)] = e.target.value; store.set("drafts", drafts); } });
renderExos();

/* ---------- mémento ---------- */
const MEMENTO = [
["Ordre SELECT", "SELECT [DISTINCT] col1 [[AS] alias_col1] [, col2 ...]\nFROM tab1 [alias1] [, tab2 ...]\n[WHERE conditions]\n[GROUP BY col1 [, col2 ...]]\n[HAVING condition_de_sélection_groupes]\n[ORDER BY col1 [DESC] [, col2 [DESC]]];\n-- Opérateurs : = < > <= >= <> !=\n-- [NOT] LIKE, BETWEEN .. AND .., IN (...), IS [NOT] NULL\n-- AND OR NOT ; % (n car.) _ (1 car.) ; concaténation ||"],
["Fonctions Oracle", "SYSDATE                    -- date du jour (avec l'heure)\nMONTHS_BETWEEN(date1, date2)\nTO_DATE(ch, format)\nSUBSTR(ch, pos, lg)\n-- Agrégats\nCOUNT(colonne)  COUNT(*)  COUNT(DISTINCT colonne)\nSUM(colonne)  AVG(colonne)  MAX(colonne)  MIN(colonne)"],
["Insertion, suppression, modification", "INSERT INTO tab [(col1, col2, ...)] VALUES (val1, val2, ...);\nINSERT INTO tab [(col1, col2, ...)] SELECT ... ;\nDELETE FROM tab [WHERE ...];\nUPDATE tab SET col1 = val_1 [, col2 = val_2 ...] [WHERE condition];"],
["Création de table", "CREATE TABLE tab (\n  col1 type_col1 [NOT NULL | NULL] [DEFAULT val1] [contrainte_col1 [, ...]],\n  ... [, contrainte_tab [, ...]]);\n-- type_col : NUMBER, VARCHAR2(n), INTEGER, DATE ...\n-- contrainte_col :\n[CONSTRAINT pk_col] PRIMARY KEY\n[CONSTRAINT fk_col] REFERENCES tab (col) [ON DELETE CASCADE | SET NULL]\n[CONSTRAINT ck_col] CHECK (condition_utilisant_col)\n-- contrainte_tab :\n[CONSTRAINT pk_col] PRIMARY KEY (col1 [, col2 ...])\n[CONSTRAINT fk_col] FOREIGN KEY (col) REFERENCES tab(col) [ON DELETE CASCADE | SET NULL]\n[CONSTRAINT ck_col] CHECK (condition)"],
["Modification de table, vue", "ALTER TABLE nom_table\n  ADD col_nom type_col [NOT NULL | NULL] [DEFAULT val]\n  ADD constraint_tab [, constraint_tab ...]\n  DROP CONSTRAINT constraint_nom\n  MODIFY col_nom type_col | DEFAULT val | NULL | NOT NULL\n  DROP COLUMN col_nom;\n\nCREATE [OR REPLACE] VIEW nom_vue AS\nSELECT ...\n[WITH CHECK OPTION];"],
["Déclencheurs LMD", "CREATE [OR REPLACE] TRIGGER nom_décl\n{AFTER | BEFORE} événement [OR événement]\nON nom_table\n[FOR EACH ROW]\n[WHEN condition]\n[DECLARE déclarations]\nBEGIN\n  Instructions;\nEND;\n-- événement : INSERT ou UPDATE [OF ..] ou DELETE\n-- condition : si vraie, traitement exécuté (pas de requête SQL)\n-- FOR EACH ROW et WHEN : uniquement pour un déclencheur LIGNE"],
["Procédures et fonctions", "CREATE [OR REPLACE] PROCEDURE nom_proc\n[(arg [mode] typologie [, arg [mode] typologie]...)]\n[IS]\nBEGIN\n  Instructions;\nEND;\n\nCREATE [OR REPLACE] FUNCTION nom_fct\n[(arg [IN] typologie [, arg [mode] typologie]...)]\nRETURN typologie_retour [IS]\n  [Var typologie;]\nBEGIN\n  Instructions;\n  RETURN Var;\nEND;"],
["Généralités PL/SQL", "IF conditions THEN\n  Instructions;\n[ELSIF conditions THEN\n  Instructions;]\n[ELSE\n  Instructions;]\nEND IF;\n\nv_char CHAR(1) := 'A';\nv_int INTEGER := 0;\nv_chaine VARCHAR2(100);\nv_champ TABLE.champ%TYPE;\n\nDBMS_OUTPUT.PUT_LINE(ch);\nSELECT ... INTO ... FROM .. WHERE ...;\na := a + 1;\nRAISE_APPLICATION_ERROR(numErr, msg); -- numErr entre -20000 et -20999"],
["Section EXCEPTION", "-- Erreurs prédéfinies\nNO_DATA_FOUND  TOO_MANY_ROWS  DUP_VAL_ON_INDEX  OTHERS\n-- Erreurs non prédéfinies\n-2290 : violation de contrainte CHECK\n-2291 : violation d'intégrité : parent introuvable\n-2292 : violation d'intégrité : fils existant"],
["Curseurs", "DECLARE\n  CURSOR C IS (SELECT chp1, ... FROM ... WHERE ...);\n  v_chp1 ...%TYPE;           -- variable de réception\nBEGIN\n  OPEN C;\n  LOOP\n    FETCH C INTO v_chp1, ...;\n    EXIT WHEN C%NOTFOUND;\n    Instructions;\n  END LOOP;\n  ... C%ROWCOUNT ...\n  CLOSE C;\nEND;\n\n-- Sans déclaration (FOR)\nFOR Cur IN (SELECT chp1, ... FROM ... WHERE ...)\nLOOP\n  Instructions;  ... Cur.chp1 ...\nEND LOOP;"],
];
$("#mementoBody").innerHTML = MEMENTO.map(([t, c]) => '<div class="panel"><h3>' + t + "</h3>" + codeBox(c) + "</div>").join("");

async function downloadMemento() {
  const status = $("#dlStatus");
  if (!(window.claude && window.claude.use)) {
    const a = document.createElement("a"); a.href = "docs/memento.pdf"; a.download = "memento-sql-plsql.pdf";
    document.body.appendChild(a); a.click(); a.remove();
    status.textContent = "Téléchargement lancé."; return;
  }
  status.textContent = "Préparation du fichier…";
  let blob;
  try { const r = await fetch("docs/memento.pdf"); if (!r.ok) throw new Error(); blob = await r.blob(); }
  catch (e) { status.textContent = "Le fichier n'a pas pu être chargé. Utilisez « Ouvrir dans un onglet »."; return; }
  let dl = null;
  try { dl = await window.claude.use("downloads"); } catch (e) { dl = null; }
  if (dl) {
    try { await dl.save({ filename: "memento-sql-plsql.pdf", data: blob }); status.textContent = "Mémento enregistré."; }
    catch (err) { status.textContent = err && err.code === "declined" ? "Téléchargement annulé." : "Téléchargement indisponible ici. Utilisez « Ouvrir dans un onglet »."; }
    return;
  }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "memento-sql-plsql.pdf";
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  status.textContent = "Téléchargement lancé.";
}
$("#dlBtn").addEventListener("click", downloadMemento);

/* ---------- partagé avec tests.js ---------- */
window.SQLR = { $, $$, esc, hl, codeBox, store, shuffle, modById, chapById, toast, renderHome };

/* ---------- démarrage (après le chargement de tests.js) ---------- */
document.addEventListener("DOMContentLoaded", () => { buildDeck(); route(); });
})();
