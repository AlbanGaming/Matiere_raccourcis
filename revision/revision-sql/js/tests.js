/* ============ Tests généraux ============
   Banque = QUIZ (QCM) + GAPS (code à trous, au clavier ou en blocs) + ORDERS (ordre)
          + TESTQ (data-tests.js : lignes à écrire, blocs, ordre, erreur à trouver, sortie à prédire, QCM).
   Carnet d'erreurs : une question ratée y entre ; réussie 2 fois de suite, elle en sort. */
(function () {
"use strict";
const { $, $$, esc, hl, codeBox, store, shuffle, modById, chapById, toast } = window.SQLR;

/* ---------- formats ---------- */
const FMT = {
  qcm:    { label: "QCM",              icon: "?",  desc: "Une ou plusieurs bonnes réponses." },
  ecrire: { label: "À écrire",         icon: "✎",  desc: "Une ligne ou des mots-clés à taper soi-même." },
  blocs:  { label: "Blocs à placer",   icon: "▦",  desc: "Compléter le code avec des blocs proposés." },
  ordre:  { label: "Remettre en ordre", icon: "↕", desc: "Clauses ou lignes de code à ordonner." },
  bug:    { label: "Trouver l'erreur", icon: "!",  desc: "Cliquer la ligne fautive." },
  sortie: { label: "Prédire le résultat", icon: "=", desc: "Ce qu'affiche le bloc ou renvoie la requête." },
};
const FMT_OF = { qcm: "qcm", multi: "qcm", ligne: "ecrire", trous: "ecrire", blocs: "blocs", ordre: "ordre", bug: "bug", sortie: "sortie" };
const TYPE_LABEL = { qcm: "QCM", multi: "Plusieurs réponses", ligne: "Ligne à écrire", trous: "Code à compléter", blocs: "Blocs à placer", ordre: "Remettre en ordre", bug: "Trouver l'erreur", sortie: "Prédire le résultat" };

/* ---------- banque ---------- */
const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
const BANK = [];
function add(q) { if (!modById[q.m]) return; q.id = q.m + "-" + hash(q.t + "|" + q.q + "|" + (q.code || "") + "|" + (q.o || []).join("|")); BANK.push(q); }
// Les ORDERS n'ont pas de module : on les rattache au bon thème. SWAP : positions interchangeables.
const ORDER_MOD = {
  "Ordre d'écriture d'un SELECT": "groupes", "Ordre d'évaluation par le moteur": "groupes", "Étapes d'un curseur explicite": "curseurs",
  "Sections d'un bloc PL/SQL": "plsql", "Sections d'un trigger composé": "triggers", "Niveaux d'isolation, du plus permissif au plus strict": "transactions",
  "Ordre de déclenchement des triggers (UPDATE de plusieurs lignes)": "tp-trig", "Mettre en place un rôle": "tp-droits",
  "Créer les tables de la base hôtel (dépendances)": "tp-contraintes", "Parcours complet d'un curseur explicite": "tp07",
  "Script SQL*Plus d'un bloc avec saisie": "tp06", "Nommer une erreur Oracle et la traiter": "tp06",
};
const SWAP = { "Script SQL*Plus d'un bloc avec saisie": [[0, 1, 2]] };
const lc = (t) => t.charAt(0).toLowerCase() + t.slice(1);
QUIZ.forEach((q) => add({ m: q.m, t: Array.isArray(q.a) ? "multi" : "qcm", q: esc(q.q), code: q.c, o: q.o, a: q.a, e: q.e, keep: q.keep }));
GAPS.forEach((g) => add({ m: g.m, t: "trous", q: "Complète : " + esc(lc(g.t)) + ".", code: g.c, e: "Les mots-clés attendus apparaissent en vert dans le code.", gap: true }));
ORDERS.forEach((o) => add({ m: o.m || ORDER_MOD[o.t] || "groupes", t: "ordre", q: "Remets dans l'ordre : " + esc(lc(o.t)) + ".", o: o.items, swap: SWAP[o.t], e: SWAP[o.t] ? "Les premières lignes marquées « SET » et ACCEPT peuvent s'écrire dans n'importe quel ordre entre elles." : "", code: true }));
TESTQ.forEach((q) => add(Object.assign({}, q)));
const byId = Object.fromEntries(BANK.map((q) => [q.id, q]));
const fmtOf = (q) => (q.gap ? "ecrire" : FMT_OF[q.t]);
const fmtSet = (q) => (q.gap ? ["ecrire", "blocs"] : [FMT_OF[q.t]]);

/* ---------- normalisation des réponses ---------- */
const normCode = (s) => String(s).toUpperCase().replace(/[’‘`]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ")
  .replace(/\s*([(),;=<>+\-*/|:%.!])\s*/g, "$1").replace(/[;/\s]+$/, "").trim();
const normOut = (s) => String(s).toUpperCase().replace(/['"«»\s,;]/g, "");
const sameOut = (u, a) => { const x = normOut(u), y = normOut(a); if (x === y) return true; const nx = Number(x.replace(",", ".")), ny = Number(y.replace(",", ".")); return x !== "" && !isNaN(nx) && !isNaN(ny) && nx === ny; };
const holes = (code) => [...code.matchAll(/\[\[(.+?)\]\]/g)].map((m) => m[1].split("|"));
const plainText = (h) => { const d = document.createElement("div"); d.innerHTML = h; return d.textContent; };

/* ---------- stockage ---------- */
let carnet = store.get("carnet", {});       // id -> { ok: réussites d'affilée, d: date }
let hist = store.get("testHist", []);
const carnetIds = () => Object.keys(carnet).filter((id) => byId[id]);
function carnetForgive(q) { if (carnet[q.id] && carnet[q.id].ok === 0) { delete carnet[q.id]; store.set("carnet", carnet); } }
function carnetUpdate(q, ok) {
  if (ok) { if (carnet[q.id]) { carnet[q.id].ok++; if (carnet[q.id].ok >= 2) delete carnet[q.id]; } }
  else carnet[q.id] = { ok: 0, d: Date.now() };
  store.set("carnet", carnet);
}

/* ---------- tirage équilibré ---------- */
function draw(pool, n, formats) {
  const groups = {};
  shuffle(pool).forEach((q) => (groups[q.m] = groups[q.m] || []).push(q));
  const mods = shuffle(Object.keys(groups)), used = {}, out = [];
  while (out.length < n && mods.some((m) => groups[m].length)) {
    for (const m of mods) {
      if (out.length >= n) break;
      const g = groups[m]; if (!g.length) continue;
      let best = 0, bestN = Infinity;
      for (let k = 0; k < Math.min(g.length, 8); k++) { const c = used[fmtOf(g[k])] || 0; if (c < bestN) { bestN = c; best = k; } }
      const q = g.splice(best, 1)[0]; used[fmtOf(q)] = (used[fmtOf(q)] || 0) + 1; out.push(q);
    }
  }
  return shuffle(out).map((q) => instantiate(q, formats));
}
function instantiate(q, formats) {
  let t = q.t;
  if (q.gap) {
    const can = ["ecrire", "blocs"].filter((f) => !formats || formats.includes(f));
    t = (can.length ? can[Math.floor(Math.random() * can.length)] : "ecrire") === "blocs" ? "blocs" : "trous";
  }
  const it = { q, t, done: false, score: 0, st: {} };
  if (t === "qcm" || t === "multi") it.order = q.keep ? q.o.map((_, i) => i) : shuffle(q.o.map((_, i) => i));
  if (t === "ordre") { let o; do { o = shuffle(q.o.map((_, i) => i)); } while (q.o.length > 1 && o.every((v, i) => v === i)); it.st.order = o; }
  if (t === "blocs") {
    const ans = holes(q.code).map((h) => h[0]);
    let pool = q.pool || autoPool(ans);
    it.bank = shuffle(ans.concat(pool));
    it.st.fill = ans.map(() => null); it.st.sel = 0;
  }
  if (t === "bug") it.st.pick = null;
  return it;
}
const POOL = ["SELECT", "WHERE", "FROM", "GROUP BY", "HAVING", "ORDER BY", "JOIN", "ON", "IN", "EXISTS", "IS NULL", "INTO", "CURSOR", "OPEN", "FETCH", "CLOSE", "LOOP", "%TYPE", "%ROWTYPE", "%FOUND", "EXCEPTION", "RAISE", "WHEN", "THEN", "OTHERS", "PRAGMA", "ROW", "STATEMENT", ":NEW", ":OLD", "RETURN", "FUNCTION", "PROCEDURE", "VIEW", "GRANT", "REVOKE", "TO", "FROM", "CHECK", "LEVEL", "CONNECT BY", "START WITH", "COUNT", "SQLERRM", "SQLCODE", "INNER", "DECLARE", "BEGIN"];
const TWINS = [["BEFORE", "AFTER"], ["IS", "AS"], ["MAX", "MIN"], ["LEFT", "RIGHT"]];
function autoPool(ans) {
  const up = ans.map((a) => a.toUpperCase());
  const banned = new Set(up);
  TWINS.forEach((g) => { if (g.some((w) => banned.has(w))) g.forEach((w) => banned.add(w)); });
  return shuffle(POOL.filter((w) => !banned.has(w.toUpperCase()))).slice(0, 3);
}

/* ---------- état ---------- */
let RUN = null, timerId = null;
const home = $("#testsHome"), runEl = $("#testsRun");
const pct = (r) => Math.round(100 * r.list.reduce((s, it) => s + it.score, 0) / r.list.length);

/* ---------- routage ---------- */
function routeTests(cmd) {
  if (!cmd || cmd === "tests") { if (RUN && !RUN.finished) return renderRun(); return renderHome(); }
  const p = { general: preset.general, express: preset.express, exam: preset.exam, carnet: preset.carnet }[cmd.replace("tests-", "")];
  if (cmd.startsWith("tests-") && p) { history.replaceState(null, "", "#tests"); return p(); }
  if (cmd.startsWith("test-chap-")) { const ch = chapById[cmd.slice(10)]; history.replaceState(null, "", "#tests"); if (ch) return start({ label: "Chapitre " + ch.n + " · " + ch.title, chapters: [ch.id], n: 20, mode: "now", kind: "chap" }); }
  if (cmd.startsWith("test-")) { const m = modById[cmd.slice(5)]; history.replaceState(null, "", "#tests"); if (m) return start({ label: m.code + " · " + m.title, mods: [m.id], n: 15, mode: "now", kind: "fiche", back: "#fiche-" + m.id }); }
  renderHome();
}

const preset = {
  general: () => start({ label: "Test général", n: 30, mode: "now", kind: "general" }),
  express: () => start({ label: "Test express", n: 12, mode: "now", kind: "express" }),
  exam: () => start({ label: "Examen blanc", n: 40, mode: "end", chrono: 60, kind: "exam" }),
  carnet: () => { const ids = carnetIds(); if (!ids.length) { toast("Le carnet d'erreurs est vide"); return renderHome(); } start({ label: "Carnet d'erreurs", ids, n: 30, mode: "now", kind: "carnet" }); },
};

/* ---------- accueil des tests ---------- */
let cfg = { chapters: CHAPTERS.map((c) => c.id), formats: Object.keys(FMT), n: 20, mode: "now", chrono: false };
function poolFor(c) {
  return BANK.filter((q) => (c.ids ? c.ids.includes(q.id) : true) && (!c.mods || c.mods.includes(q.m)) &&
    (!c.chapters || c.chapters.includes(modById[q.m].chapter)) && (!c.formats || fmtSet(q).some((f) => c.formats.includes(f))));
}
function renderHome() {
  stopTimer();
  runEl.hidden = true; home.hidden = false;
  const nc = carnetIds().length, best = store.get("bestGeneral", null);
  const countCh = (id) => BANK.filter((q) => modById[q.m].chapter === id).length;
  const countF = (f) => BANK.filter((q) => fmtSet(q).includes(f)).length;
  home.innerHTML =
    '<div class="page-head"><div><div class="eyebrow">Toutes les notions, tous les formats</div><h1>Tests</h1>' +
    '<p class="lead">' + BANK.length + " questions sur les " + MODULES.length + " fiches. Chaque test tire des questions sur toutes les fiches choisies et varie les formats. Une question ratée entre dans le carnet d'erreurs et y reste jusqu'à deux réussites d'affilée.</p></div></div>" +
    '<div class="presets">' +
    '<button class="preset featured" type="button" data-p="general"><span class="k">30 questions · correction immédiate</span><b>Test général</b><span class="d">Le tour complet : les 5 chapitres, tous les formats mélangés.</span><span class="go">Commencer →</span></button>' +
    '<button class="preset" type="button" data-p="express"><span class="k">12 questions · 10 min environ</span><b>Test express</b><span class="d">Un échauffement rapide sur tout le programme.</span><span class="go">Commencer →</span></button>' +
    '<button class="preset" type="button" data-p="exam"><span class="k">40 questions · 60 min · correction à la fin</span><b>Examen blanc</b><span class="d">Conditions d\'examen : chrono, pas de correction avant la fin.</span><span class="go">Lancer le chrono →</span></button>' +
    '<button class="preset" type="button" data-p="carnet"' + (nc ? "" : " disabled") + '><span class="k">' + nc + " question" + (nc > 1 ? "s" : "") + ' à revoir</span><b>Carnet d\'erreurs</b><span class="d">' + (nc ? "Refaire les questions ratées jusqu'à les réussir deux fois." : "Vide pour l'instant : il se remplit avec vos erreurs.") + '</span><span class="go">' + (nc ? "Revoir →" : "") + "</span></button>" +
    "</div>" +
    (best !== null || hist.length ? '<h2 class="section-h">Mes derniers tests' + (best !== null ? " <small>Record au test général : " + best + " %</small>" : "") + '</h2><div class="hist">' +
      hist.slice(0, 5).map((h) => "<div><span>" + esc(h.label) + '</span><span class="muted">' + new Date(h.d).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }) + " · " + h.n + " q.</span><b>" + h.p + " %</b></div>").join("") + "</div>" : "") +
    '<h2 class="section-h">Les formats de question</h2><div class="formats">' +
    Object.entries(FMT).map(([k, f]) => '<div class="fmt"><i aria-hidden="true">' + f.icon + "</i><div><b>" + f.label + "</b><span>" + f.desc + "</span></div></div>").join("") + "</div>" +
    '<h2 class="section-h">Test sur mesure <small>Choisissez les chapitres, les formats et la longueur.</small></h2>' +
    '<div class="panel cfg">' +
    '<div class="cfg-row"><div class="lbl">Chapitres <button class="btn ghost" type="button" data-all="chapters">tout</button><button class="btn ghost" type="button" data-none="chapters">rien</button></div><div class="toggles" id="cfgCh">' +
    CHAPTERS.map((c) => '<button class="tg" type="button" data-ch="' + c.id + '" aria-pressed="' + cfg.chapters.includes(c.id) + '">' + c.n + ". " + esc(c.short) + ' <span class="n">' + countCh(c.id) + "</span></button>").join("") + "</div></div>" +
    '<div class="cfg-row"><div class="lbl">Formats <button class="btn ghost" type="button" data-all="formats">tout</button><button class="btn ghost" type="button" data-none="formats">rien</button></div><div class="toggles" id="cfgF">' +
    Object.entries(FMT).map(([k, f]) => '<button class="tg" type="button" data-f="' + k + '" aria-pressed="' + cfg.formats.includes(k) + '">' + f.label + ' <span class="n">' + countF(k) + "</span></button>").join("") + "</div></div>" +
    '<div class="grid-2"><div class="cfg-row"><div class="lbl">Nombre de questions</div><div class="toggles" id="cfgN">' +
    [10, 20, 30, 50, 0].map((n) => '<button class="tg" type="button" data-n="' + n + '" aria-pressed="' + (cfg.n === n) + '">' + (n || "Toutes") + "</button>").join("") + "</div></div>" +
    '<div class="cfg-row"><div class="lbl">Correction</div><div class="toggles" id="cfgM">' +
    '<button class="tg" type="button" data-m="now" aria-pressed="' + (cfg.mode === "now") + '">Après chaque question</button><button class="tg" type="button" data-m="end" aria-pressed="' + (cfg.mode === "end") + '">À la fin</button>' +
    '<button class="tg" type="button" data-chrono aria-pressed="' + cfg.chrono + '">Chrono (1 min 30 / question)</button></div></div></div>' +
    '<div class="cfg-foot"><button class="btn primary" type="button" id="cfgGo">Lancer le test</button><span class="info" id="cfgInfo"></span></div></div>';

  $$("[data-p]", home).forEach((b) => b.addEventListener("click", () => preset[b.dataset.p]()));
  const sync = () => {
    $$("[data-ch]", home).forEach((b) => b.setAttribute("aria-pressed", cfg.chapters.includes(b.dataset.ch)));
    $$("[data-f]", home).forEach((b) => b.setAttribute("aria-pressed", cfg.formats.includes(b.dataset.f)));
    $$("[data-n]", home).forEach((b) => b.setAttribute("aria-pressed", cfg.n === +b.dataset.n));
    $$("[data-m]", home).forEach((b) => b.setAttribute("aria-pressed", cfg.mode === b.dataset.m));
    $("[data-chrono]", home).setAttribute("aria-pressed", cfg.chrono);
    const avail = poolFor(cfg).length, n = cfg.n ? Math.min(cfg.n, avail) : avail;
    $("#cfgInfo").textContent = avail ? n + " question" + (n > 1 ? "s" : "") + " tirée" + (n > 1 ? "s" : "") + " parmi " + avail + (cfg.chrono ? " · " + Math.ceil(n * 1.5) + " min" : "") : "Aucune question avec cette sélection.";
    $("#cfgGo").disabled = !avail;
  };
  const tog = (arr, v) => (arr.includes(v) ? arr.filter((x) => x !== v) : arr.concat(v));
  home.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b || !home.contains(b)) return;
    if (b.dataset.ch) cfg.chapters = tog(cfg.chapters, b.dataset.ch);
    else if (b.dataset.f) cfg.formats = tog(cfg.formats, b.dataset.f);
    else if (b.dataset.n !== undefined) cfg.n = +b.dataset.n;
    else if (b.dataset.m) cfg.mode = b.dataset.m;
    else if (b.hasAttribute("data-chrono")) cfg.chrono = !cfg.chrono;
    else if (b.dataset.all) cfg[b.dataset.all] = b.dataset.all === "chapters" ? CHAPTERS.map((c) => c.id) : Object.keys(FMT);
    else if (b.dataset.none) cfg[b.dataset.none] = [];
    else return;
    sync();
  });
  $("#cfgGo").addEventListener("click", () => {
    const all = cfg.chapters.length === CHAPTERS.length;
    start({ label: "Test sur mesure" + (all ? "" : " · chapitre" + (cfg.chapters.length > 1 ? "s " : " ") + cfg.chapters.map((c) => chapById[c].n).sort().join(", ")),
      chapters: cfg.chapters.slice(), formats: cfg.formats.slice(), n: cfg.n || 9999, mode: cfg.mode, chrono: cfg.chrono ? "auto" : 0, kind: "custom" });
  });
  sync();
}

/* ---------- lancement ---------- */
function start(c) {
  const pool = poolFor(c);
  if (!pool.length) { toast("Aucune question disponible"); return renderHome(); }
  const list = draw(pool, Math.min(c.n, pool.length), c.formats);
  RUN = { c, list, i: 0, finished: false, left: null };
  const mins = c.chrono === "auto" ? Math.ceil(list.length * 1.5) : c.chrono;
  if (mins) { RUN.left = mins * 60; timerId = setInterval(tick, 1000); }
  if (location.hash !== "#tests") history.pushState(null, "", "#tests");
  $$(".view").forEach((v) => (v.hidden = v.id !== "view-tests"));
  $$(".nav a").forEach((a) => (a.dataset.view === "tests" ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
  renderRun(); window.scrollTo(0, 0);
}
function stopTimer() { clearInterval(timerId); timerId = null; }
function tick() {
  if (!RUN || RUN.finished) return stopTimer();
  RUN.left--;
  const t = $("#runTimer");
  if (t) { t.textContent = fmtTime(Math.max(0, RUN.left)); t.classList.toggle("low", RUN.left < 120); }
  if (RUN.left <= 0) { stopTimer(); RUN.timeout = true; finish(); }
}
const fmtTime = (s) => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");

/* ---------- affichage d'une question ---------- */
const LET = "ABCDEFGH";
const CODE_RX = /SELECT|WHERE|FROM |CONNECT|PRAGMA|RAISE|:new|:old|new\.|GRANT|REVOKE|INSERT INTO|ALTER |CHECK \(|PUT_LINE|FETCH|EXIT WHEN|%ROWCOUNT|%NOTFOUND|%ROWTYPE|ELSIF|:=|\(\+\)|SUBSTR|NVL|COUNT\(|SYS_|LPAD|PRIOR|ROWNUM|NOT EXISTS|\bIN \(|ON DELETE|DROP CONSTRAINT|'&/i;
const codeOpts = (q) => q.o.filter((o) => CODE_RX.test(o)).length * 2 >= q.o.length;
const optHTML = (t, asCode) => (asCode ? "<code>" + esc(t) + "</code>" : esc(t));

function renderRun() {
  home.hidden = true; runEl.hidden = false;
  const r = RUN, it = r.list[r.i], q = it.q, m = modById[q.m], ch = chapById[m.chapter];
  const reveal = it.done && (r.c.mode === "now" || r.finished);
  runEl.innerHTML =
    '<div class="run"><div class="run-top"><button class="btn small ghost" type="button" id="runQuit">← Quitter</button><span class="title">' + esc(r.c.label) + "</span>" +
    (r.left !== null ? '<span class="timer' + (r.left < 120 ? " low" : "") + '" id="runTimer" role="timer">' + fmtTime(r.left) + "</span>" : "") +
    '<span class="chip">' + (r.i + 1) + " / " + r.list.length + "</span></div>" +
    '<div class="dots" role="navigation" aria-label="Questions">' + r.list.map((x, k) => {
      const cls = k === r.i ? "cur " : "";
      const st = x.done ? (r.c.mode === "now" || r.finished ? (x.score >= 1 ? "ok" : x.score > 0 ? "part" : "ko") : "ans") : "";
      return '<button type="button" class="' + cls + st + '" data-go="' + k + '" aria-label="Question ' + (k + 1) + '">' + (k + 1) + "</button>";
    }).join("") + "</div>" +
    '<article class="qcard" aria-live="polite"><div class="qmeta"><span class="chip brand">' + esc(TYPE_LABEL[it.t]) + '</span><span class="chip ' + (m.isTP ? "tp" : "") + '">' + esc(m.code) + "</span><span class=\"muted\">" + esc(m.title) + "</span></div>" +
    '<div class="qtext">' + q.q + "</div>" + bodyHTML(it, reveal) +
    '<div id="qFb">' + (reveal ? feedbackHTML(it) : "") + "</div>" +
    '<div class="qactions"><span class="left kbd-hint">' + hintText(it) + "</span>" + actionsHTML(it, reveal) + "</div></article></div>";
  bind(it, reveal);
}
function hintText(it) {
  if (it.done) return "<kbd>Entrée</kbd> question suivante";
  if (it.t === "qcm") return "<kbd>1</kbd>–<kbd>" + it.q.o.length + "</kbd> pour répondre";
  if (it.t === "ligne" || it.t === "sortie" || it.t === "trous") return "<kbd>Entrée</kbd> pour valider";
  if (it.t === "blocs") return "Cliquez un bloc pour le placer dans la case encadrée";
  if (it.t === "ordre") return "Glissez les lignes ou utilisez ↑ ↓";
  if (it.t === "bug") return "Cliquez la ligne, puis validez";
  return "";
}
function bodyHTML(it, reveal) {
  const q = it.q, dis = it.done ? " disabled" : "";
  switch (it.t) {
    case "qcm": case "multi": {
      const asCode = codeOpts(q), good = Array.isArray(q.a) ? q.a : [q.a], picked = it.st.picked || [];
      return (q.code ? codeBox(q.code) : "") + (it.t === "multi" ? '<p class="qhint">Plusieurs réponses possibles : cochez-les toutes, puis validez.</p>' : "") +
        '<div class="opts" role="group">' + it.order.map((oi, k) => {
          let cls = it.t === "multi" ? "opt multi" : "opt";
          if (reveal) { if (good.includes(oi)) cls += picked.includes(oi) ? " good" : " good missed"; else if (picked.includes(oi)) cls += " wrong"; }
          else if (picked.includes(oi)) cls += " picked";
          return '<button class="' + cls + '" type="button" data-o="' + oi + '" aria-pressed="' + picked.includes(oi) + '"' + dis + '><span class="l">' + LET[k] + "</span><span>" + optHTML(q.o[oi], asCode) + "</span></button>";
        }).join("") + "</div>";
    }
    case "ligne": case "sortie": {
      const val = it.st.val || "", cls = reveal ? (it.score >= 1 ? " good" : " wrong") : "";
      return (q.code ? codeBox(q.code) : "") + '<label class="sr" for="ansIn">Votre réponse</label>' +
        '<input id="ansIn" class="answer-line' + cls + '" type="text" autocomplete="off" spellcheck="false" autocapitalize="off" placeholder="' + esc(q.ph || (it.t === "sortie" ? "Résultat…" : "Votre ligne…")) + '" value="' + esc(val) + '"' + dis + ">";
    }
    case "trous": {
      let k = 0;
      const vals = it.st.vals || [], res = it.st.res || [];
      return '<div class="gap-code">' + esc(q.code).replace(/\[\[([^\]]+)\]\]/g, (_, ans) => {
        const i = k++, w = Math.max(4, ...ans.split("|").map((a) => a.length)) + 1;
        const cls = reveal ? (res[i] ? " good" : " wrong") : "";
        return '<input type="text" data-h="' + i + '" class="' + cls + '" size="' + w + '" autocomplete="off" spellcheck="false" autocapitalize="off" aria-label="Trou ' + (i + 1) + '" value="' + esc(vals[i] || "") + '"' + dis + ">" +
          (reveal && !res[i] ? '<span class="fix" style="color:#5ccb93;font-weight:700;margin-left:4px">' + esc(ans.split("|")[0]) + "</span>" : "");
      }) + "</div>";
    }
    case "blocs": {
      let k = 0;
      const f = it.st.fill, res = it.st.res || [];
      const code = esc(q.code).replace(/\[\[([^\]]+)\]\]/g, (_, ans) => {
        const i = k++, v = f[i];
        let cls = "slot";
        if (reveal) cls += res[i] ? " good" : " wrong";
        else { if (v !== null) cls += " filled"; if (it.st.sel === i) cls += " sel"; }
        return '<span class="' + cls + '" data-slot="' + i + '" role="button" tabindex="' + (it.done ? -1 : 0) + '" aria-label="Case ' + (i + 1) + (v !== null ? " : " + esc(it.bank[v]) : " vide") + '">' + (v !== null ? '<span class="v">' + esc(it.bank[v]) + "</span>" : "&nbsp;") +
          (reveal && !res[i] ? '<span class="fix">' + esc(ans.split("|")[0]) + "</span>" : "") + "</span>";
      });
      const usedB = new Set(f.filter((v) => v !== null));
      return '<div class="gap-code">' + code + "</div>" + (it.done ? "" : '<div class="bank" aria-label="Blocs disponibles">' + it.bank.map((b, j) => (usedB.has(j) ? "" : '<button class="blk" type="button" data-b="' + j + '">' + esc(b) + "</button>")).join("") + "</div>");
    }
    case "ordre": {
      const o = it.st.order, mono = !!q.code;
      return '<div class="order-list" id="ordList">' + o.map((oi, p) => {
        const cls = reveal ? (ordOk(it)[p] ? " good" : " wrong") : "";
        return '<div class="ord' + cls + '" data-p="' + p + '"' + (it.done ? "" : ' draggable="true"') + '><span class="num">' + (p + 1) + '</span><span class="txt' + (mono ? " mono" : "") + '">' + esc(q.o[oi]) + "</span>" +
          (it.done ? "" : '<button class="mv" type="button" data-up="' + p + '" aria-label="Monter"' + (p === 0 ? " disabled" : "") + '>↑</button><button class="mv" type="button" data-down="' + p + '" aria-label="Descendre"' + (p === o.length - 1 ? " disabled" : "") + ">↓</button>") + "</div>";
      }).join("") + "</div>";
    }
    case "bug": {
      const good = Array.isArray(q.a) ? q.a : [q.a];
      return '<div class="bug-code sql" role="group" aria-label="Lignes du code">' + q.code.split("\n").map((l, k) => {
        let cls = "bug-line";
        if (reveal) { if (good.includes(k)) cls += " good"; else if (it.st.pick === k) cls += " wrong"; }
        else if (it.st.pick === k) cls += " picked";
        return '<button class="' + cls + '" type="button" data-l="' + k + '"' + dis + ' aria-label="Ligne ' + (k + 1) + '"><span class="ln">' + (k + 1) + "</span><span>" + (l ? hl(l) : " ") + "</span></button>";
      }).join("") + "</div>";
    }
  }
  return "";
}
function actionsHTML(it, reveal) {
  const r = RUN, last = r.i === r.list.length - 1;
  const nextLbl = last ? (r.finished ? "Voir le résultat" : "Terminer le test") : "Question suivante →";
  if (!it.done) {
    const needValid = !(it.t === "qcm" && r.c.mode === "now");
    return (r.c.mode === "end" && !last ? '<button class="btn ghost" type="button" id="qSkip">Passer</button>' : "") +
      (needValid ? '<button class="btn primary" type="button" id="qValid">' + (r.c.mode === "end" ? (last ? "Valider et terminer" : "Valider et continuer") : "Valider") + "</button>" : "");
  }
  return (r.i > 0 ? '<button class="btn ghost" type="button" id="qPrev">← Précédente</button>' : "") + '<button class="btn primary" type="button" id="qNext">' + nextLbl + "</button>";
}
function expected(it) {
  const q = it.q;
  if (it.t === "ligne" || it.t === "sortie") return "<code>" + esc(q.a[0]) + "</code>";
  if (it.t === "qcm" || it.t === "multi") { const g = Array.isArray(q.a) ? q.a : [q.a]; return g.map((i) => "<code>" + esc(q.o[i]) + "</code>").join(" + "); }
  if (it.t === "ordre") return q.o.map((l) => "<code>" + esc(l.trim()) + "</code>").join(" → ");
  if (it.t === "bug") { const g = Array.isArray(q.a) ? q.a : [q.a]; return "ligne " + g.map((k) => k + 1).join(" ou "); }
  return "";
}
function feedbackHTML(it) {
  const q = it.q, cls = it.score >= 1 ? "ok" : it.score > 0 ? "part" : "ko";
  const v = it.skipped ? "Question passée" : it.score >= 1 ? (it.self ? "Réponse validée" : "Bonne réponse") : it.score > 0 ? "Partiellement juste (" + Math.round(it.score * 100) + " %)" : "Réponse incorrecte";
  const exp = expected(it);
  return '<div class="feedback ' + cls + '"><span class="v">' + v + "</span>" +
    (it.score < 1 && exp && !["trous", "blocs", "qcm", "multi"].includes(it.t) ? '<div class="expected">Réponse attendue : ' + exp + "</div>" : "") +
    (it.score < 1 && it.t === "ligne" && it.q.a.length > 1 ? '<div class="expected muted" style="font-size:14px">Aussi accepté : ' + it.q.a.slice(1).map((a) => "<code>" + esc(a) + "</code>").join(", ") + "</div>" : "") +
    '<div class="exp">' + q.e + (q.e ? " " : "") + '<a href="index.html#fiche-' + q.m + '" target="_blank" rel="noopener">Revoir la fiche ↗</a></div>' +
    (it.t === "ligne" && it.score < 1 && !it.skipped && (it.st.val || "").trim() ? '<div class="btn-row" style="margin-top:10px"><button class="btn small" type="button" id="qSelf">Ma réponse est équivalente</button><span class="muted" style="font-size:13px">si votre ligne est correcte mais écrite autrement</span></div>' : "") +
    "</div>";
}

/* ---------- interactions ---------- */
function bind(it, reveal) {
  const r = RUN, q = it.q;
  $("#runQuit").addEventListener("click", () => {
    if (!r.finished && r.list.some((x) => x.done) && !confirmQuit()) return;
    stopTimer(); RUN = null; renderHome(); window.scrollTo(0, 0);
  });
  $$(".dots [data-go]", runEl).forEach((b) => b.addEventListener("click", () => go(+b.dataset.go)));
  const valid = $("#qValid"), next = $("#qNext"), prev = $("#qPrev"), skip = $("#qSkip"), self = $("#qSelf");
  if (valid) valid.addEventListener("click", () => submit(it));
  if (next) next.addEventListener("click", () => (r.i === r.list.length - 1 ? finish() : go(r.i + 1)));
  if (prev) prev.addEventListener("click", () => go(r.i - 1));
  if (skip) skip.addEventListener("click", () => go(r.i + 1));
  if (self) self.addEventListener("click", () => { it.score = 1; it.self = true; carnetForgive(q); updateBadge(); renderRun(); });
  if (it.done) { if (next) next.focus({ preventScroll: true }); return; }

  if (it.t === "qcm" || it.t === "multi") {
    $$(".opt", runEl).forEach((b) => b.addEventListener("click", () => {
      const oi = +b.dataset.o;
      if (it.t === "qcm") { it.st.picked = [oi]; if (r.c.mode === "now") return submit(it); }
      else { const p = it.st.picked || []; it.st.picked = p.includes(oi) ? p.filter((x) => x !== oi) : p.concat(oi); }
      renderRun();
    }));
  }
  if (it.t === "ligne" || it.t === "sortie") {
    const inp = $("#ansIn"); inp.focus({ preventScroll: true });
    inp.addEventListener("input", () => (it.st.val = inp.value));
    inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); submit(it); } });
  }
  if (it.t === "trous") {
    const ins = $$(".gap-code input", runEl); it.st.vals = it.st.vals || ins.map(() => "");
    ins.forEach((inp, k) => {
      inp.addEventListener("input", () => (it.st.vals[k] = inp.value));
      inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); if (k < ins.length - 1) ins[k + 1].focus(); else submit(it); } });
    });
    if (ins[0]) ins[0].focus({ preventScroll: true });
  }
  if (it.t === "blocs") {
    $$(".blk", runEl).forEach((b) => b.addEventListener("click", () => {
      const f = it.st.fill; let s = it.st.sel;
      if (s === null || s === undefined || f[s] !== null) s = f.indexOf(null);
      if (s < 0) return;
      f[s] = +b.dataset.b;
      const nx = f.indexOf(null, s + 1); it.st.sel = nx >= 0 ? nx : f.indexOf(null);
      renderRun(); const bb = $(".blk", runEl); if (bb) bb.focus({ preventScroll: true });
    }));
    $$("[data-slot]", runEl).forEach((sl) => {
      const act = () => { const i = +sl.dataset.slot; if (it.st.fill[i] !== null) it.st.fill[i] = null; it.st.sel = i; renderRun(); };
      sl.addEventListener("click", act);
      sl.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); act(); } });
    });
  }
  if (it.t === "ordre") {
    const o = it.st.order;
    const move = (from, to) => { if (to < 0 || to >= o.length) return; const [x] = o.splice(from, 1); o.splice(to, 0, x); renderRun(); const b = $('[data-p="' + to + '"] .mv:not([disabled])', runEl); if (b) b.focus({ preventScroll: true }); };
    $$("[data-up]", runEl).forEach((b) => b.addEventListener("click", () => move(+b.dataset.up, +b.dataset.up - 1)));
    $$("[data-down]", runEl).forEach((b) => b.addEventListener("click", () => move(+b.dataset.down, +b.dataset.down + 1)));
    let from = null;
    $$(".ord", runEl).forEach((el) => {
      el.addEventListener("dragstart", (e) => { from = +el.dataset.p; el.classList.add("dragging"); e.dataTransfer.effectAllowed = "move"; try { e.dataTransfer.setData("text/plain", from); } catch (x) {} });
      el.addEventListener("dragend", () => el.classList.remove("dragging"));
      el.addEventListener("dragover", (e) => { e.preventDefault(); el.classList.add("over"); });
      el.addEventListener("dragleave", () => el.classList.remove("over"));
      el.addEventListener("drop", (e) => { e.preventDefault(); el.classList.remove("over"); if (from !== null) move(from, +el.dataset.p); from = null; });
    });
  }
  if (it.t === "bug") $$(".bug-line", runEl).forEach((b) => b.addEventListener("click", () => { it.st.pick = +b.dataset.l; renderRun(); }));
}
function confirmQuit() { return window.confirm("Quitter le test ? Les réponses de ce test seront perdues."); }
function go(i) { if (!RUN || i < 0 || i >= RUN.list.length) return; RUN.i = i; renderRun(); const top = $(".run", runEl); if (top && top.getBoundingClientRect().top < 0) top.scrollIntoView({ block: "start" }); }

/* ---------- correction ---------- */
// Position p juste si l'élément y est attendu, ou s'il appartient au même groupe interchangeable
function ordOk(it) {
  const sw = it.q.swap || [];
  return it.st.order.map((v, p) => v === p || sw.some((g) => g.includes(v) && g.includes(p)));
}
function grade(it) {
  const q = it.q;
  switch (it.t) {
    case "qcm": case "multi": {
      const good = Array.isArray(q.a) ? q.a : [q.a], p = it.st.picked || [];
      return p.length === good.length && p.every((v) => good.includes(v)) ? 1 : 0;
    }
    case "ligne": return q.a.some((a) => normCode(a) === normCode(it.st.val || "")) ? 1 : 0;
    case "sortie": return q.a.some((a) => sameOut(it.st.val || "", a)) ? 1 : 0;
    case "trous": {
      const hs = holes(q.code), v = it.st.vals || [];
      it.st.res = hs.map((alts, k) => alts.some((a) => normCode(a) === normCode(v[k] || "")));
      return it.st.res.filter(Boolean).length / hs.length;
    }
    case "blocs": {
      const hs = holes(q.code), f = it.st.fill;
      it.st.res = hs.map((alts, k) => f[k] !== null && alts.some((a) => normCode(a) === normCode(it.bank[f[k]])));
      return it.st.res.filter(Boolean).length / hs.length;
    }
    case "ordre": return ordOk(it).every(Boolean) ? 1 : 0;
    case "bug": { const good = Array.isArray(q.a) ? q.a : [q.a]; return good.includes(it.st.pick) ? 1 : 0; }
  }
  return 0;
}
function answered(it) {
  switch (it.t) {
    case "qcm": case "multi": return (it.st.picked || []).length > 0;
    case "ligne": case "sortie": return (it.st.val || "").trim() !== "";
    case "trous": return (it.st.vals || []).some((v) => (v || "").trim());
    case "blocs": return it.st.fill.some((v) => v !== null);
    case "bug": return it.st.pick !== null;
    default: return true;
  }
}
function submit(it) {
  const r = RUN;
  if (!answered(it)) {
    if (r.c.mode === "end") { if (r.i < r.list.length - 1) return go(r.i + 1); return finish(); }
    toast(it.t === "bug" ? "Cliquez d'abord une ligne" : "Répondez d'abord à la question"); return;
  }
  it.score = grade(it); it.done = true;
  if (r.c.mode === "now") { carnetUpdate(it.q, it.score >= 1); updateBadge(); renderRun(); }
  else if (r.i < r.list.length - 1) go(r.i + 1);
  else finish();
}
function updateBadge() { const nb = $("#navCarnet"), n = carnetIds().length; if (nb) { nb.hidden = !n; nb.textContent = n; } }

function finish() {
  const r = RUN; if (!r) return;
  const pending = r.list.filter((x) => !x.done).length;
  if (pending && !r.timeout && !r.finished && !window.confirm(pending + " question" + (pending > 1 ? "s" : "") + " sans réponse. Terminer quand même ?")) return;
  stopTimer();
  if (!r.finished) {
    r.list.forEach((it) => {
      if (!it.done) { it.done = true; it.skipped = true; it.score = 0; }
      if (r.c.mode === "end") carnetUpdate(it.q, it.score >= 1);
      else if (it.skipped) carnetUpdate(it.q, false);
    });
    r.finished = true;
    const p = pct(r);
    hist.unshift({ d: Date.now(), label: r.c.label, n: r.list.length, p }); hist = hist.slice(0, 20); store.set("testHist", hist);
    if (r.c.kind === "general" || r.c.kind === "exam") { const b = store.get("bestGeneral", null); if (b === null || p > b) store.set("bestGeneral", p); }
    updateBadge();
  }
  renderResult();
}

/* ---------- résultat ---------- */
function renderResult() {
  const r = RUN, n = r.list.length, total = r.list.reduce((s, it) => s + it.score, 0), p = pct(r), note = Math.round(20 * total / n * 10) / 10;
  const fr = (x) => x.toLocaleString("fr-FR", { maximumFractionDigits: 1 });
  const col = p >= 75 ? "var(--ok)" : p >= 50 ? "var(--warn)" : "var(--bad)";
  const msg = p >= 85 ? "Très solide. Passez à l'examen blanc ou aux exercices d'écriture." : p >= 60 ? "Bonne base. Reprenez les fiches des chapitres les plus faibles ci-dessous." : "Relisez les fiches concernées, puis refaites un test sur les chapitres en rouge.";
  const agg = (keyFn) => { const o = {}; r.list.forEach((it) => { const k = keyFn(it); o[k] = o[k] || { s: 0, n: 0 }; o[k].s += it.score; o[k].n++; }); return o; };
  const byCh = agg((it) => modById[it.q.m].chapter), byF = agg((it) => (it.t === "multi" ? "qcm" : FMT_OF[it.t]));
  const row = (lbl, v) => { const pp = Math.round(100 * v.s / v.n), c = pp >= 75 ? "var(--ok)" : pp >= 50 ? "var(--warn)" : "var(--bad)"; return '<div class="bd-row" style="--c:' + c + '"><span>' + lbl + ' <span class="muted">(' + v.n + ')</span></span><div class="bar"><i style="width:' + pp + '%"></i></div><b>' + pp + " %</b></div>"; };
  const wrong = r.list.map((it, k) => ({ it, k })).filter(({ it }) => it.score < 1);
  home.hidden = true; runEl.hidden = false;
  runEl.innerHTML = '<div class="run">' +
    '<div class="run-top"><button class="btn small ghost" type="button" id="resHome">← Tous les tests</button><span class="title">' + esc(r.c.label) + (r.timeout ? " · temps écoulé" : "") + "</span></div>" +
    '<div class="panel score-card"><div class="ring" style="--p:' + p + ";--c:" + col + '"><div><div><b>' + p + " %</b><span>" + (Math.round(total * 10) / 10) + " / " + n + "</span></div></div></div>" +
    '<div><h2 style="font-family:var(--r-font-display);font-size:26px">' + fr(note) + " / 20</h2><p>" + msg + "</p>" +
    '<div class="btn-row">' + (wrong.length ? '<button class="btn primary" type="button" id="resRetry">Refaire les ' + wrong.length + " ratée" + (wrong.length > 1 ? "s" : "") + "</button>" : "") +
    '<button class="btn" type="button" id="resAgain">Nouveau tirage</button><button class="btn ghost" type="button" id="resReview">Revoir question par question</button>' +
    (r.c.back ? '<a class="btn ghost" href="' + r.c.back + '">Retour à la fiche</a>' : "") + "</div></div></div>" +
    '<div class="grid-2" style="margin-top:var(--s4)"><div class="panel"><h3 style="margin-bottom:12px">Par chapitre</h3><div class="breakdown">' +
    CHAPTERS.filter((c) => byCh[c.id]).map((c) => row(c.n + ". " + esc(c.short), byCh[c.id])).join("") + "</div></div>" +
    '<div class="panel"><h3 style="margin-bottom:12px">Par format</h3><div class="breakdown">' +
    Object.keys(FMT).filter((f) => byF[f]).map((f) => row(FMT[f].label, byF[f])).join("") + "</div></div></div>" +
    (wrong.length ? '<h2 class="section-h">À revoir <small>' + wrong.length + " question" + (wrong.length > 1 ? "s" : "") + " ajoutée" + (wrong.length > 1 ? "s" : "") + " au carnet d'erreurs</small></h2><div class=\"review\">" +
      wrong.map(({ it, k }) => {
        const m = modById[it.q.m], exp = expected(it);
        return '<div class="rv"><div class="rv-head"><span class="chip">Q' + (k + 1) + '</span><span class="chip brand">' + esc(TYPE_LABEL[it.t]) + '</span><span class="chip ' + (m.isTP ? "tp" : "") + '">' + esc(m.code) + "</span>" + (it.skipped ? '<span class="chip bad">sans réponse</span>' : it.score > 0 ? '<span class="chip">' + Math.round(it.score * 100) + " %</span>" : "") + "</div>" +
          '<div class="rv-q">' + it.q.q + "</div>" +
          (it.t === "trous" || it.t === "blocs" ? codeBox(it.q.code.replace(/\[\[([^\]|]+)[^\]]*\]\]/g, "$1")) : exp ? '<div class="sol">Réponse : ' + exp + "</div>" : "") +
          ((it.t === "ligne" || it.t === "sortie") && (it.st.val || "").trim() ? '<div class="yours muted">Votre réponse : <code>' + esc(it.st.val) + "</code></div>" : "") +
          '<div class="exp">' + it.q.e + ' <a href="index.html#fiche-' + it.q.m + '">Revoir la fiche</a></div>' +
          (it.t === "ligne" && !it.skipped && (it.st.val || "").trim() ? '<div class="btn-row" style="margin-top:8px"><button class="btn small" type="button" data-self="' + k + '">Ma réponse est équivalente</button></div>' : "") + "</div>";
      }).join("") + "</div>" : '<p class="panel" style="margin-top:var(--s4)">Aucune erreur : toutes les réponses sont justes.</p>') + "</div>";
  $("#resHome").addEventListener("click", () => { RUN = null; renderHome(); window.scrollTo(0, 0); });
  $("#resAgain").addEventListener("click", () => start(Object.assign({}, r.c, { ids: r.c.kind === "carnet" ? carnetIds() : r.c.ids })));
  $("#resReview").addEventListener("click", () => { r.i = 0; renderRun(); window.scrollTo(0, 0); });
  const rt = $("#resRetry"); if (rt) rt.addEventListener("click", () => start({ label: "Questions ratées · " + r.c.label, ids: wrong.map(({ it }) => it.q.id), n: wrong.length, mode: "now", kind: "retry" }));
  $$("[data-self]", runEl).forEach((b) => b.addEventListener("click", () => { const it = r.list[+b.dataset.self]; it.score = 1; it.self = true; carnetForgive(it.q); updateBadge(); renderResult(); }));
  window.scrollTo(0, 0);
}

/* ---------- clavier ---------- */
document.addEventListener("keydown", (e) => {
  if (!RUN || runEl.hidden || $("#view-tests").hidden || e.ctrlKey || e.metaKey || e.altKey) return;
  const it = RUN.list[RUN.i]; if (!it) return;
  const tag = document.activeElement && document.activeElement.tagName;
  if (it.done && e.key === "Enter" && tag !== "A") { const b = $("#qNext"); if (b && document.activeElement !== b) { e.preventDefault(); b.click(); } return; }
  if (!it.done && it.t === "qcm" && /^[1-8]$/.test(e.key) && tag !== "INPUT") {
    const b = $$(".opt", runEl)[+e.key - 1]; if (b) { e.preventDefault(); b.click(); }
  }
});

/* ---------- API ---------- */
window.SQLTests = {
  route: routeTests,
  countFor: (mid) => BANK.filter((q) => q.m === mid).length,
  carnetCount: () => carnetIds().length,
  bank: BANK,
  _t: { instantiate, grade, draw, holes, normCode },
};
})();
