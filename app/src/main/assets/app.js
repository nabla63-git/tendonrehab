'use strict';

/* ================= Utilitaires ================= */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const NATIVE = window.Android || null;
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseISO = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const daysBetween = (a, b) => Math.round((parseISO(b) - parseISO(a)) / 86400000);
const addDays = (s, n) => { const d = parseISO(s); d.setDate(d.getDate() + n); return iso(d); };
const todayISO = () => iso(new Date());
const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const fmtDate = s => { const d = parseISO(s); return `${JOURS[d.getDay()]} ${d.getDate()} ${MOIS[d.getMonth()]}`; };
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const hhmm = t => { const d = new Date(t); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const fmtDur = s => (s >= 60 ? (s % 60 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${s / 60} min`) : `${s} s`);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function toast(msg) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2400);
}

/* ================= Programme ================= */
const ISO_CALF = {
  id: 'a3', name: 'Isométrie sur pointe, côté blessé',
  rx: ['4 × 30 s', '4 × 45 s', '4 × 45 s', '3 × 45 s'], timer: [30, 45, 45, 45],
  cue: 'Tenir à mi-hauteur, une main au mur.', fig: 'a3'
};

const WARM = [
  { id: 'w1', name: 'Vélo ou marche rapide', rx: '5 min', timer: 300 },
  { id: 'w2', name: 'Genou vers le mur (mobilité de cheville)', rx: '2 × 10 par côté', cue: "Talon au sol, le genou touche le mur. Recule le pied si c'est facile.", fig: 'c1' },
  { id: 'w3', name: 'Montées sur pointes à deux pieds', rx: '10', fig: 'a1' }
];

const A_EX = [
  { id: 'a1', name: 'Montée sur pointes à deux pieds sur une marche', rx: ['3 × 15–20', '3 × 15–20 avec +5 kg', '3 × 15–20 avec +5 kg', '2 × 15, même charge'], cue: '3 s pour monter, 3 s pour descendre, talon sous la marche en bas.', fig: 'a1' },
  { id: 'a2', name: '« 2 montent, 1 descend »', rx: ['3 × 8', '3 × 12', '3 × 12 lesté, ou sur une jambe 3 × 6–10 si 3 × 12 était facile', '2 × 10'], cue: 'Monter à deux pieds, descendre sur le côté blessé seul en 4 s.', fig: 'a2' },
  ISO_CALF,
  { id: 'a4', name: 'Montée sur pointes assis, genou plié (soléaire)', rx: ['3 × 15', '3 × 15', '3 × 15', '2 × 15'], cue: 'Haltère posé sur le genou.', fig: 'a4' },
  { id: 'a5', name: 'Squat gobelet', rx: ['3 × 10, léger', '4 × 10', '4 × 10', '2 × 10'], cue: 'Descente en 3 s, dos droit.', fig: 'a5' },
  { id: 'a6', name: 'Fente arrière', rx: ['3 × 8 par jambe', '4 × 8 par jambe', '4 × 8 par jambe', '2 × 8 par jambe'], cue: 'Genou avant au-dessus du pied.', fig: 'a6' },
  { id: 'a7', name: 'Soulevé de terre jambes semi-tendues (haltères)', rx: ['3 × 10', '4 × 10', '4 × 10', '2 × 10'], cue: "Dos neutre, hanches vers l'arrière.", fig: 'a7' },
  { id: 'a8', name: 'Chaise contre le mur', rx: ['3 × 30 s', '3 × 45 s', '3 × 60 s', '2 × 60 s'], timer: [30, 45, 60, 60], cue: 'Position de ski, poids sur tout le pied.', fig: 'a8' },
  { id: 'a9', name: 'Squat isométrique en position de ski', from: 3, rx: ['', '', '3 × 45 s', '2 × 45 s'], timer: 45, cue: 'Genoux et chevilles fléchis, poids sur tout le pied.', fig: 'c6' },
  { id: 'a10', name: 'Pas chassés latéraux avec mini-bande', from: 3, rx: ['', '', '3 × 10 m', '2 × 10 m'], cue: 'Mini-bande aux chevilles, genoux pliés.', fig: 'c7' }
];

const B_EX = [
  { id: 'b1', name: 'Rotation thoracique à quatre pattes', rx: '2 × 10 par côté', cue: 'Lent, bassin immobile, le regard suit le coude.', fig: 'b1' },
  { id: 'b2', name: 'Extension sur rouleau ou serviette roulée', rx: '2 × 10', cue: 'Rouleau sous le milieu du dos, fessiers au sol, mains derrière la tête.', fig: 'b2' },
  { id: 'b3', name: "Écarté à l'élastique", rx: ['3 × 15', '3 × 15', '3 × 15', '2 × 15'], cue: 'Bras tendus, omoplates serrées.', fig: 'b3' },
  { id: 'b4', name: 'Rowing élastique ou haltère', rx: ['3 × 12', '3 × 12', '3 × 12', '2 × 12'], cue: 'Tenir 2 s omoplates serrées.', fig: 'b4' },
  { id: 'b5', name: 'Y-T-W à plat ventre', rx: '2 × 8 par lettre', cue: 'Sans charge, pouces vers le haut.', fig: 'b5' },
  { id: 'b6', name: 'Bird dog', rx: ['3 × 8 par côté', '3 × 8 par côté', '3 × 8 par côté', '2 × 8 par côté'], cue: 'Tenir 5 s, bassin immobile.', fig: 'b6' },
  { id: 'b7', name: "Planche avec touchers d'épaule", rx: ['3 × 10 par côté', '3 × 10 par côté', '3 × 10 par côté', '2 × 10 par côté'], cue: 'Pieds écartés, bassin sans rotation.', fig: 'b7' },
  { id: 'b8', name: 'Planche latérale', rx: ['3 × 20–45 s par côté', '3 × 20–45 s par côté', '3 × 20–45 s par côté', '2 × 30–45 s par côté'], timer: 30, cue: 'Genoux au sol au début si besoin.', fig: 'b8' },
  { id: 'b9', name: 'Pallof press', rx: ['3 × 10 par côté', '3 × 10 par côté', '3 × 10 par côté', '2 × 10 par côté'], cue: 'Élastique fixé sur le côté : résister à la rotation.', fig: 'b9' },
  { id: 'b10', name: 'Équilibre sur une jambe', rx: ['3 × 30 s par côté', '3 × 30 s par côté', '3 × 30 s par côté', '2 × 30 s par côté'], timer: 30, cue: 'Sol, puis yeux fermés, puis sur coussin.', fig: 'b10' },
  ISO_CALF
];

const MOB = [
  { id: 'm1', name: 'Chat-vache', rx: '10 lents', cue: 'Dos rond, puis dos creux.', fig: 'c2' },
  { id: 'm2', name: 'Étirement des fléchisseurs de hanche', rx: '2 × 30 s par côté', timer: 30, cue: 'Genou arrière au sol, avancer le bassin.', fig: 'c3' },
  { id: 'm3', name: 'Étirement des ischio-jambiers', rx: '2 × 30 s par côté', timer: 30, cue: 'Talon sur une marche, pencher le buste dos plat.', fig: 'c4' },
  { id: 'm4', name: 'Mollet côté blessé, étirement doux', rx: "Seulement s'il manque d'amplitude", cue: 'Jamais forcé.', fig: 'c5' }
];

const VELO20 = { id: 'v1', name: 'Vélo', rx: '20 min', timer: 1200, cue: 'Intensité où tu peux parler en phrases courtes. Selle assez haute.' };
const VELO45 = { id: 'v2', name: 'Vélo ou marche longue', rx: '30–45 min', timer: 1800, cue: 'Facile et sans douleur.' };

const S_A = { key: 'A', title: 'Séance A : jambes et mollet', blocks: [['Échauffement (8 min)', WARM], ['Séance A', A_EX], ['Mobilité de fin de séance (5 min)', MOB]] };
const S_B = { key: 'B', title: 'Séance B : dos, gainage, équilibre', blocks: [['Échauffement (8 min)', WARM], ['Séance B', B_EX], ['Vélo', [VELO20]], ['Mobilité de fin de séance (5 min)', MOB]] };
const S_V = { key: 'V', title: 'Vélo ou marche longue', blocks: [['Endurance', [VELO45]], ['Mobilité (5 min)', MOB]] };
const S_R = { key: 'R', title: 'Repos', blocks: [] };
/* Index = getDay() : 0 = dimanche */
const WEEK = [S_R, S_A, S_B, S_A, S_B, S_A, S_V];

const ALL_EX = {};
[WARM, A_EX, B_EX, MOB, [VELO20, VELO45]].forEach(list => list.forEach(ex => { ALL_EX[ex.id] = ex; }));

const TEST_FIELDS = [
  ['injured', 'Montées sur 1 jambe, côté blessé', 'nb', 25],
  ['healthy', 'Montées sur 1 jambe, côté sain', 'nb', null],
  ['wall', 'Chaise contre le mur', 's', 90],
  ['balL', 'Équilibre yeux fermés, gauche', 's', 30],
  ['balR', 'Équilibre yeux fermés, droite', 's', 30],
  ['plank', 'Planche', 's', 60],
  ['sideL', 'Planche latérale, gauche', 's', 45],
  ['sideR', 'Planche latérale, droite', 's', 45]
];
const HEIGHTS = ['', 'Équivalente', 'Un peu plus basse', 'Nettement plus basse'];

/* ================= État et sauvegarde ================= */
let state;

function defaultState() {
  return {
    version: 1,
    startDate: todayISO(),
    alarm: { enabled: false, hour: 18, minute: 0, days: [true, true, true, true, true, true, false] },
    days: {},
    tests: []
  };
}

function load() {
  let raw = '';
  try { raw = NATIVE ? NATIVE.load() : (localStorage.getItem('ps-data') || ''); } catch (e) { raw = ''; }
  try { state = raw ? JSON.parse(raw) : null; } catch (e) { state = null; }
  if (!state || typeof state !== 'object') state = defaultState();
  const d = defaultState();
  state.startDate = state.startDate || d.startDate;
  state.alarm = Object.assign(d.alarm, state.alarm || {});
  state.days = state.days || {};
  state.tests = Array.isArray(state.tests) ? state.tests : [];
  saveNow();
  syncNative();
}

let saveTimer = 0;
function save() { clearTimeout(saveTimer); saveTimer = setTimeout(saveNow, 300); }
function saveNow() {
  clearTimeout(saveTimer);
  const s = JSON.stringify(state);
  try { if (NATIVE) NATIVE.save(s); else localStorage.setItem('ps-data', s); } catch (e) { /* rien */ }
}

function syncNative() {
  if (!NATIVE) return;
  NATIVE.setStartDate(state.startDate);
  const a = state.alarm;
  let mask = 0;
  a.days.forEach((on, i) => { if (on) mask |= 1 << i; });
  NATIVE.setAlarm(!!a.enabled, a.hour, a.minute, mask);
}

function nativeStatus() {
  if (!NATIVE) return null;
  try { return JSON.parse(NATIVE.status()); } catch (e) { return null; }
}

/* ================= Logique du planning ================= */
function info(date) {
  const idx = daysBetween(state.startDate, date);
  const week = idx >= 0 ? Math.floor(idx / 7) + 1 : 0;
  const w = Math.min(Math.max(week, 1), 4) - 1;
  const s = WEEK[parseISO(date).getDay()];
  let label;
  if (idx < 0) label = 'Avant le programme';
  else if (week <= 4) label = `Semaine ${week} · jour ${idx + 1}`;
  else label = `Maintien · jour ${idx + 1}`;
  return { idx, week, w, s, test: idx >= 0 && idx % 14 === 0, label };
}
const val = (v, w) => (Array.isArray(v) ? v[w] : v);
const visible = (ex, i) => !ex.from || i.week >= ex.from;

function rec(date, create) {
  if (!state.days[date] && create) state.days[date] = { done: {}, notes: {}, note: '' };
  const r = state.days[date];
  if (r) { r.done = r.done || {}; r.notes = r.notes || {}; }
  return r;
}

function nextTestDate() {
  const idx = daysBetween(state.startDate, todayISO());
  if (idx <= 0) return state.startDate;
  return addDays(state.startDate, Math.ceil(idx / 14) * 14);
}

/* ================= Rendu ================= */
let tab = 'today';
let viewDate = todayISO();
let shownToday = todayISO();
let testDraftDate = todayISO();

function render() {
  $$('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  if (tab === 'today') renderToday();
  else if (tab === 'tests') renderTests();
  else if (tab === 'history') renderHistory();
  else if (tab === 'program') renderProgram();
  else renderSettings();
}

function go(newTab) {
  tab = newTab;
  render();
  window.scrollTo(0, 0);
}

function rulesCard() {
  return `<details class="card"><summary>Règle de douleur et signaux d'arrêt</summary>
    <ul>
      <li>Pendant l'effort : douleur au tendon ou au dos de 3/10 maximum.</li>
      <li>Le lendemain matin : retour à l'état habituel. Sinon, baisse la charge de 30 % à la séance suivante.</li>
      <li>Douleur qui irradie dans la jambe : arrête l'exercice en cause.</li>
      <li><b>Arrêt immédiat et consultation</b> : douleur vive ou sensation de « coup » au mollet, gonflement ou chaleur sur le tendon, raideur du tendon au réveil qui augmente.</li>
      <li><b>Urgence</b> : douleur dans la poitrine ou essoufflement avec la douleur au dos, troubles urinaires ou engourdissement de l'entrejambe.</li>
    </ul></details>`;
}

function exCard(ex, i, r) {
  const rx = val(ex.rx, i.w);
  const t = val(ex.timer, i.w);
  const done = !!r.done[ex.id];
  return `<article class="card ex${done ? ' done' : ''}" data-ex="${ex.id}">
    <label class="chk"><input type="checkbox" data-done ${done ? 'checked' : ''}><span class="name">${esc(ex.name)}</span></label>
    <div class="rx">${esc(rx)}</div>
    ${ex.fig ? `<div class="fig">${window.figure(ex.fig)}</div>` : ''}
    ${ex.cue ? `<p class="cue">${esc(ex.cue)}</p>` : ''}
    <div class="row">
      ${t ? `<button class="btn small" data-timer="${t}" data-label="${esc(ex.name)}">⏱ ${fmtDur(t)}</button>` : ''}
      <button class="btn small" data-timer="90" data-label="Repos entre les séries">Repos 90 s</button>
    </div>
    <textarea data-note placeholder="Séries faites, charge, ressenti… ex : 15-15-12, +5 kg, douleur 2/10">${esc(r.notes[ex.id] || '')}</textarea>
  </article>`;
}

function renderToday() {
  const d = viewDate;
  const i = info(d);
  const r = rec(d, false) || { done: {}, notes: {}, note: '' };
  const isToday = d === todayISO();
  $('#title').textContent = isToday ? "Aujourd'hui" : cap(fmtDate(d));
  $('#subtitle').textContent = `${cap(fmtDate(d))} · ${i.label}`;

  let h = `<div class="daynav">
      <button class="btn small" data-nav="-1">‹ Veille</button>
      ${isToday ? '' : `<button class="btn small" data-nav="0">Aujourd'hui</button>`}
      <button class="btn small" data-nav="1">Lendemain ›</button>
    </div>`;

  if (isToday && !state.alarm.enabled) {
    h += `<div class="card banner"><b>Alarme désactivée.</b> Règle l'heure de ta séance pour être rappelé chaque jour.
      <div class="row" style="margin-top:10px"><button class="btn" data-go="settings">Régler l'alarme</button></div></div>`;
  }
  if (i.idx < 0) {
    h += `<div class="card banner">Le programme commence le ${esc(fmtDate(state.startDate))}. La date se change dans Réglages.</div>`;
  }

  h += `<div class="card"><div class="muted">${esc(i.label)}</div><div class="big-title">${esc(i.s.title)}</div>`;
  if (i.s.key === 'R') {
    h += '<p>Jour de repos. Une marche légère est possible si tout va bien.</p>';
  } else if (isToday) {
    h += r.started
      ? `<span class="pill ok">Séance commencée à ${hhmm(r.started)}</span>`
      : `<button class="btn primary big" id="start">Je commence la séance</button><p class="muted">Arrête l'alarme pour aujourd'hui.</p>`;
  } else if (r.started) {
    h += `<span class="pill ok">Commencée à ${hhmm(r.started)}</span>`;
  }
  h += '</div>';

  if (i.test) {
    h += `<div class="card banner"><b>Jour de test</b> (tous les 14 jours). Fais les tests après l'échauffement, avant la séance.
      <div class="row" style="margin-top:10px"><button class="btn primary" data-go="tests" data-testdate="${d}">Ouvrir les tests</button></div></div>`;
  }

  h += rulesCard();

  for (const [title, list] of i.s.blocks) {
    const items = list.filter(ex => visible(ex, i));
    if (!items.length) continue;
    h += `<h2>${esc(title)}</h2>`;
    h += items.map(ex => exCard(ex, i, r)).join('');
  }

  h += `<h2>Note de la journée</h2><div class="card"><textarea data-daynote placeholder="Ressenti général, douleur sur 10, fatigue, sommeil…">${esc(r.note || '')}</textarea></div>`;
  $('#view').innerHTML = h;
}

function startSession() {
  const t = todayISO();
  const r = rec(t, true);
  if (!r.started) r.started = Date.now();
  if (NATIVE) NATIVE.ack();
  saveNow();
  viewDate = t;
  tab = 'today';
  render();
  toast("C'est parti ! L'alarme est arrêtée pour aujourd'hui.");
}

/* ----- Tests ----- */
function testRow(t, prev) {
  const sym = t.injured != null && t.healthy ? Math.round((t.injured / t.healthy) * 100) : null;
  const delta = prev && prev.injured != null && t.injured != null ? t.injured - prev.injured : null;
  const pct = (v, target) => Math.min(100, Math.round(((v || 0) / target) * 100));
  const line = (labelTxt, v, target, unit) => (v == null ? '' : `<tr><td>${labelTxt}</td><td>${v} ${unit}${target ? ` <span class="muted">/ ${target}</span>` : ''}
      ${target ? `<div class="bar${v >= target ? ' ok' : ''}"><i style="width:${pct(v, target)}%"></i></div>` : ''}</td></tr>`);
  let h = `<div class="card"><div class="row between"><h3>${esc(cap(fmtDate(t.date)))}</h3>
      <div class="row"><button class="btn small" data-edittest="${t.date}">Modifier</button><button class="btn small danger" data-deltest="${t.date}">Supprimer</button></div></div><table>`;
  if (t.injured != null) {
    h += `<tr><td>Montées côté blessé</td><td>${t.injured} <span class="muted">/ 25</span>${delta != null ? ` <span class="pill ${delta > 0 ? 'ok' : delta < 0 ? 'bad' : ''}">${delta > 0 ? '+' : ''}${delta}</span>` : ''}
      <div class="bar${t.injured >= 25 ? ' ok' : ''}"><i style="width:${pct(t.injured, 25)}%"></i></div></td></tr>`;
  }
  if (t.healthy != null) h += `<tr><td>Montées côté sain</td><td>${t.healthy}${sym != null ? ` · symétrie <b>${sym} %</b>` : ''}</td></tr>`;
  if (t.height) h += `<tr><td>Hauteur côté blessé</td><td>${esc(t.height)}</td></tr>`;
  h += line('Chaise contre le mur', t.wall, 90, 's');
  h += line('Équilibre gauche', t.balL, 30, 's');
  h += line('Équilibre droite', t.balR, 30, 's');
  h += line('Planche', t.plank, 60, 's');
  h += line('Planche latérale gauche', t.sideL, 45, 's');
  h += line('Planche latérale droite', t.sideR, 45, 's');
  h += '</table>';
  if (t.note) h += `<p class="muted">${esc(t.note)}</p>`;
  return h + '</div>';
}

function renderTests() {
  $('#title').textContent = 'Tests';
  const next = nextTestDate();
  const today = todayISO();
  const sorted = state.tests.slice().sort((a, b) => (a.date < b.date ? 1 : -1));
  const last = sorted[0];
  $('#subtitle').textContent = next === today ? "Test prévu aujourd'hui" : `Prochain test : ${fmtDate(next)}`;
  const draft = state.tests.find(t => t.date === testDraftDate) || { date: testDraftDate };

  let h = '';
  if (last && daysBetween(last.date, today) > 14) {
    h += `<div class="card banner">Dernier test le ${esc(fmtDate(last.date))} : le test des 14 jours est en retard.</div>`;
  }
  h += `<div class="card"><div class="muted">Tous les 14 jours à partir du ${esc(fmtDate(state.startDate))}. Après l'échauffement, avant la séance.</div></div>`;
  h += `<h2>Saisir un test</h2><div class="card" id="testform">
    <div class="field"><label>Date</label><input type="date" id="t-date" value="${esc(draft.date)}"></div>`;
  for (const [key, labelTxt, unit] of TEST_FIELDS) {
    h += `<div class="field"><label>${esc(labelTxt)}${unit === 's' ? ' (secondes)' : ''}</label>
      <div class="inwrap"><input type="number" inputmode="numeric" min="0" id="tf-${key}" value="${draft[key] != null ? draft[key] : ''}">
      ${unit === 's' ? `<button class="btn small" data-chrono="tf-${key}" data-label="${esc(labelTxt)}">Chrono</button>` : ''}</div></div>`;
    if (key === 'healthy') {
      h += `<div class="field"><label>Hauteur des montées côté blessé (par rapport au côté sain)</label><select id="tf-height">
        ${HEIGHTS.map(o => `<option${o === (draft.height || '') ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select></div>`;
    }
  }
  h += `<div class="field"><label>Note (ressenti, réveil le lendemain…)</label><textarea id="tf-note">${esc(draft.note || '')}</textarea></div>
    <button class="btn primary big" id="t-save">Enregistrer le test</button>
    <p class="muted">Cibles avant le ski : 25 montées côté blessé à une hauteur proche de l'autre côté, chaise 90 s, équilibre 30 s, planche 60 s, planche latérale 45 s.</p>
  </div>`;

  h += '<h2>Historique des tests</h2>';
  if (!sorted.length) h += '<div class="card muted">Aucun test enregistré.</div>';
  sorted.forEach((t, k) => { h += testRow(t, sorted[k + 1]); });
  $('#view').innerHTML = h;
}

function saveTest() {
  const date = $('#t-date').value || todayISO();
  const t = { date };
  for (const [key] of TEST_FIELDS) {
    const v = $(`#tf-${key}`).value.trim();
    t[key] = v === '' ? null : Number(v);
  }
  t.height = $('#tf-height').value;
  t.note = $('#tf-note').value.trim();
  state.tests = state.tests.filter(x => x.date !== date);
  state.tests.push(t);
  saveNow();
  testDraftDate = todayISO();
  toast('Test enregistré.');
  render();
}

/* ----- Historique ----- */
function hasContent(r) {
  if (!r) return false;
  const notes = Object.values(r.notes || {}).some(v => v && v.trim());
  const done = Object.values(r.done || {}).some(Boolean);
  return !!(r.started || notes || done || (r.note && r.note.trim()));
}

function renderHistory() {
  $('#title').textContent = 'Historique';
  const dates = Object.keys(state.days).filter(k => hasContent(state.days[k])).sort().reverse();
  $('#subtitle').textContent = `${dates.length} jour${dates.length > 1 ? 's' : ''} enregistré${dates.length > 1 ? 's' : ''}`;
  if (!dates.length) {
    $('#view').innerHTML = '<div class="card muted">Rien pour l\'instant. Les séances commencées, les exercices cochés et les notes apparaîtront ici.</div>';
    return;
  }
  let h = '';
  for (const d of dates) {
    const r = state.days[d];
    const i = info(d);
    const done = Object.values(r.done || {}).filter(Boolean).length;
    h += `<div class="card"><div class="row between"><div><b>${esc(cap(fmtDate(d)))}</b><div class="muted">${esc(i.s.title)} · ${esc(i.label)}</div></div>
      <button class="btn small" data-open="${d}">Ouvrir</button></div>
      <p class="muted">${r.started ? `Commencée à ${hhmm(r.started)} · ` : ''}${done} exercice${done > 1 ? 's' : ''} coché${done > 1 ? 's' : ''}</p>`;
    const notes = Object.entries(r.notes || {}).filter(([, v]) => v && v.trim());
    if (notes.length) {
      h += '<table>' + notes.map(([id, v]) => `<tr><td>${esc(ALL_EX[id] ? ALL_EX[id].name : id)}</td><td>${esc(v)}</td></tr>`).join('') + '</table>';
    }
    if (r.note && r.note.trim()) h += `<p>${esc(r.note)}</p>`;
    h += '</div>';
  }
  $('#view').innerHTML = h;
}

/* ----- Programme ----- */
function renderProgram() {
  $('#title').textContent = 'Programme';
  $('#subtitle').textContent = '4 semaines, retour au ski';
  const listFigs = list => list.map(ex => `<div class="card ex"><div class="name">${esc(ex.name)}</div>
      ${ex.fig ? `<div class="fig">${window.figure(ex.fig)}</div>` : ''}${ex.cue ? `<p class="cue">${esc(ex.cue)}</p>` : ''}</div>`).join('');
  $('#view').innerHTML = `
    <div class="card"><h3>Semaine type</h3><table>
      <tr><td>Lundi</td><td>A : jambes et mollet</td></tr>
      <tr><td>Mardi</td><td>B : dos, gainage, équilibre + vélo 20 min</td></tr>
      <tr><td>Mercredi</td><td>A : jambes et mollet</td></tr>
      <tr><td>Jeudi</td><td>B : dos, gainage, équilibre + vélo 20 min</td></tr>
      <tr><td>Vendredi</td><td>A : jambes et mollet</td></tr>
      <tr><td>Samedi</td><td>Vélo ou marche longue, 30–45 min</td></tr>
      <tr><td>Dimanche</td><td>Repos</td></tr></table>
      <p class="muted">Si la fatigue s'accumule, supprime d'abord le samedi.</p></div>
    <div class="card"><h3>Progression</h3><table>
      <tr><th>Sem.</th><th>Objectif</th><th>Mollet</th></tr>
      <tr><td>1</td><td>Charger le tendon à deux pieds</td><td>Deux pieds 3 × 15–20, « 2/1 » 3 × 8, isométrie 4 × 30 s</td></tr>
      <tr><td>2</td><td>Monter la charge</td><td>+5 kg, « 2/1 » 3 × 12, isométrie 4 × 45 s</td></tr>
      <tr><td>3</td><td>Passer sur une jambe</td><td>Une jambe 3 × 6–10 si « 2/1 » 3 × 12 est facile, sinon « 2/1 » lesté</td></tr>
      <tr><td>4</td><td>Affûtage</td><td>Même charge, volume réduit de 40 %. Dernière séance A 3 à 4 jours avant le ski.</td></tr></table>
      <p class="muted">Après la semaine 4, l'application garde les volumes de la semaine 4 (maintien).</p></div>
    ${rulesCard()}
    <div class="card"><h3>Premières journées de ski</h3><ul>
      <li>Première sortie : une demi-journée sur pistes faciles. Deuxième journée seulement si le tendon est normal au réveil.</li>
      <li>Échauffement de 10 min avant de chausser.</li>
      <li>Pause toutes les 60 à 90 min, avec boisson.</li>
      <li>Botte côté blessé : aucun point de pression sur le tendon.</li>
      <li>Première semaine : pas de bosses, de sauts ni de poudreuse profonde.</li></ul></div>
    <details class="card"><summary>Tous les exercices de la séance A</summary>${listFigs(A_EX)}</details>
    <details class="card"><summary>Tous les exercices de la séance B</summary>${listFigs(B_EX)}</details>
    <details class="card"><summary>Échauffement et mobilité</summary>${listFigs(WARM.concat(MOB))}</details>
    <p class="muted">Ce programme ne remplace pas l'avis de ton physio ou de ton médecin.</p>`;
}

/* ----- Réglages ----- */
function renderSettings() {
  $('#title').textContent = 'Réglages';
  $('#subtitle').textContent = '';
  const a = state.alarm;
  const st = nativeStatus();
  const L = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  let next = '';
  if (st && a.enabled) {
    next = st.nextAt ? `Prochaine alarme : ${fmtDate(iso(new Date(st.nextAt)))} à ${hhmm(st.nextAt)}.` : 'Aucune alarme planifiée.';
  }
  const perm = (ok, labelTxt, btnId, btnTxt) => `<div class="switch"><span>${labelTxt}</span>
      ${ok ? '<span class="pill ok">OK</span>' : `<button class="btn small" id="${btnId}">${btnTxt}</button>`}</div>`;

  $('#view').innerHTML = `
    <h2>Programme</h2>
    <div class="card"><div class="field"><label>Date de début (jour 1)</label><input type="date" id="s-start" value="${esc(state.startDate)}"></div>
      <p class="muted">Les semaines et les tests (tous les 14 jours) partent de cette date.</p></div>

    <h2>Alarme quotidienne</h2>
    <div class="card">
      <label class="switch"><b>Alarme activée</b><input type="checkbox" id="s-on" ${a.enabled ? 'checked' : ''}></label>
      <div class="field"><label>Heure de la séance</label><input type="time" id="s-time" value="${pad(a.hour)}:${pad(a.minute)}"></div>
      <div class="field"><label>Jours</label><div class="days">
        ${L.map((x, k) => `<button data-day="${k}" class="${a.days[k] ? 'on' : ''}">${x}</button>`).join('')}</div></div>
      <p class="muted" id="s-next">${esc(next)}</p>
      <p class="muted">Quand elle sonne, l'alarme recommence toutes les 5 minutes jusqu'à « Je commence » (dans la notification ou dans l'application) ou « Repos aujourd'hui ».</p>
      <button class="btn" id="s-test">Tester l'alarme dans 10 s</button>
    </div>

    <h2>Autorisations Android</h2>
    <div class="card">
      ${st ? perm(st.notif, 'Notifications', 's-notif', 'Autoriser')
        + perm(st.exact, 'Alarmes à l\'heure exacte', 's-exact', 'Autoriser')
        + perm(st.battery, 'Pas de mise en veille de l\'app', 's-battery', 'Autoriser')
        + '<p class="muted">Sans ces autorisations, l\'alarme peut sonner en retard ou pas du tout.</p>'
      : '<p class="muted">Disponible seulement dans l\'application Android.</p>'}
    </div>

    <h2>Données</h2>
    <div class="card"><button class="btn" id="s-export">Exporter mes données</button>
      <p class="muted">Envoie une copie texte (JSON) de tes notes et de tes tests, pour sauvegarde.</p></div>

    <p class="muted">Programme tiré du document « Programme 4 semaines : retour au ski ». Il ne remplace pas l'avis de ton physio.</p>`;
}

function updateAlarmFromForm() {
  const t = ($('#s-time').value || '18:00').split(':').map(Number);
  state.alarm.enabled = $('#s-on').checked;
  state.alarm.hour = t[0] || 0;
  state.alarm.minute = t[1] || 0;
  saveNow();
  syncNative();
  setTimeout(() => { if (tab === 'settings') renderSettings(); }, 150);
}

/* ================= Minuteur ================= */
const T = { mode: 'down', total: 0, left: 0, elapsed: 0, running: false, endAt: 0, startAt: 0, label: '', target: null, tick: 0, ended: false };

function openTimer(sec, labelTxt, target) {
  stopTick();
  screenOn(false);
  T.mode = sec > 0 ? 'down' : 'up';
  T.total = sec;
  T.left = sec;
  T.elapsed = 0;
  T.running = false;
  T.ended = false;
  T.label = labelTxt || (sec > 0 ? 'Minuteur' : 'Chronomètre');
  T.target = target || null;
  $('#timer').hidden = false;
  $('#fab').hidden = true;
  renderTimer();
}

function closeTimer() {
  pauseTimer();
  $('#timer').hidden = true;
  $('#fab').hidden = false;
}

function screenOn(on) { if (NATIVE) NATIVE.keepScreenOn(on); }
function stopTick() { clearInterval(T.tick); T.tick = 0; }

function updateTimer() {
  if (T.mode === 'down') T.left = Math.max(0, (T.endAt - Date.now()) / 1000);
  else T.elapsed = (Date.now() - T.startAt) / 1000;
}

function startTimer() {
  if (T.mode === 'down') {
    if (T.left <= 0) T.left = T.total;
    T.endAt = Date.now() + T.left * 1000;
  } else {
    T.startAt = Date.now() - T.elapsed * 1000;
  }
  T.running = true;
  T.ended = false;
  screenOn(true);
  stopTick();
  T.tick = setInterval(() => {
    updateTimer();
    if (T.mode === 'down' && T.left <= 0) finishTimer();
    renderTimer();
  }, 200);
  renderTimer();
}

function pauseTimer() {
  if (!T.running) return;
  updateTimer();
  T.running = false;
  stopTick();
  screenOn(false);
  renderTimer();
}

function finishTimer() {
  T.running = false;
  T.left = 0;
  T.ended = true;
  stopTick();
  screenOn(false);
  if (NATIVE) { NATIVE.beep(); NATIVE.vibrate(900); } else webBeep();
}

function webBeep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = 880;
    o.connect(g);
    g.connect(ctx.destination);
    g.gain.setValueAtTime(0.3, ctx.currentTime);
    o.start();
    o.stop(ctx.currentTime + 0.8);
  } catch (e) { /* pas de son */ }
}

function renderTimer() {
  const secs = T.mode === 'down' ? Math.ceil(T.left) : Math.floor(T.elapsed);
  const big = $('#t-big');
  big.textContent = `${pad(Math.floor(secs / 60))}:${pad(secs % 60)}`;
  big.classList.toggle('end', T.ended);
  $('#t-label').textContent = T.ended ? `${T.label} : terminé` : T.label;
  $('#t-toggle').textContent = T.running ? 'Pause' : (T.ended ? 'Recommencer' : 'Démarrer');
  $('#t-plus').hidden = T.mode !== 'down';
  const use = $('#t-use');
  use.hidden = !(T.mode === 'up' && T.target && !T.running && T.elapsed >= 1);
  use.textContent = `Reporter ${Math.round(T.elapsed)} s dans le test`;
}

function onTimerClick(e) {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.p != null) { openTimer(Number(b.dataset.p), Number(b.dataset.p) ? 'Minuteur' : 'Chronomètre'); return; }
  const act = b.dataset.t;
  if (act === 'close') closeTimer();
  else if (act === 'toggle') { if (T.running) pauseTimer(); else startTimer(); }
  else if (act === 'reset') { pauseTimer(); T.left = T.total; T.elapsed = 0; T.ended = false; renderTimer(); }
  else if (act === 'plus') {
    T.total += 15;
    T.left += 15;
    if (T.running) T.endAt += 15000;
    T.ended = false;
    renderTimer();
  } else if (act === 'use') {
    const input = document.getElementById(T.target);
    if (input) input.value = Math.round(T.elapsed);
    closeTimer();
  }
}

/* ================= Événements ================= */
function onViewClick(e) {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.nav != null) {
    const n = Number(b.dataset.nav);
    viewDate = n === 0 ? todayISO() : addDays(viewDate, n);
    render();
    window.scrollTo(0, 0);
  } else if (b.id === 'start') {
    startSession();
  } else if (b.dataset.go) {
    if (b.dataset.testdate) testDraftDate = b.dataset.testdate;
    go(b.dataset.go);
  } else if (b.dataset.timer) {
    openTimer(Number(b.dataset.timer), b.dataset.label);
  } else if (b.dataset.chrono) {
    openTimer(0, `Chrono : ${b.dataset.label}`, b.dataset.chrono);
  } else if (b.id === 't-save') {
    saveTest();
  } else if (b.dataset.edittest) {
    testDraftDate = b.dataset.edittest;
    render();
    window.scrollTo(0, 0);
  } else if (b.dataset.deltest) {
    if (confirm(`Supprimer le test du ${fmtDate(b.dataset.deltest)} ?`)) {
      state.tests = state.tests.filter(t => t.date !== b.dataset.deltest);
      saveNow();
      render();
    }
  } else if (b.dataset.open) {
    viewDate = b.dataset.open;
    go('today');
  } else if (b.dataset.day != null) {
    const k = Number(b.dataset.day);
    state.alarm.days[k] = !state.alarm.days[k];
    b.classList.toggle('on', state.alarm.days[k]);
    updateAlarmFromForm();
  } else if (b.id === 's-test') {
    if (NATIVE) { NATIVE.testAlarm(); toast("L'alarme de test sonnera dans 10 s."); } else toast('Disponible seulement sur Android.');
  } else if (b.id === 's-notif') {
    NATIVE.requestNotifications();
  } else if (b.id === 's-exact') {
    NATIVE.openExactAlarmSettings();
  } else if (b.id === 's-battery') {
    NATIVE.openBatterySettings();
  } else if (b.id === 's-export') {
    const json = JSON.stringify(state, null, 1);
    if (NATIVE) NATIVE.share(json);
    else if (navigator.clipboard) navigator.clipboard.writeText(json).then(() => toast('Copié.'));
  }
}

function onViewChange(e) {
  const el = e.target;
  if (el.matches('[data-done]')) {
    const id = el.closest('[data-ex]').dataset.ex;
    const r = rec(viewDate, true);
    r.done[id] = el.checked;
    el.closest('.ex').classList.toggle('done', el.checked);
    save();
  } else if (el.id === 's-start') {
    if (el.value) {
      state.startDate = el.value;
      saveNow();
      syncNative();
      toast('Date de début enregistrée.');
    }
  } else if (el.id === 's-on' || el.id === 's-time') {
    updateAlarmFromForm();
  } else if (el.id === 't-date') {
    testDraftDate = el.value || todayISO();
    render();
  }
}

function onViewInput(e) {
  const el = e.target;
  if (el.matches('[data-note]')) {
    const id = el.closest('[data-ex]').dataset.ex;
    rec(viewDate, true).notes[id] = el.value;
    save();
  } else if (el.matches('[data-daynote]')) {
    rec(viewDate, true).note = el.value;
    save();
  }
}

/* Appelés par le code Android */
window.onAlarmStart = () => startSession();
window.onResume = () => {
  const t = todayISO();
  if (t !== shownToday) {
    if (viewDate === shownToday) viewDate = t;
    shownToday = t;
  }
  const active = document.activeElement;
  if (!(active && (active.tagName === 'TEXTAREA' || active.tagName === 'INPUT'))) render();
};
window.handleBack = () => {
  if (!$('#timer').hidden) { closeTimer(); return true; }
  if (tab !== 'today') { go('today'); return true; }
  if (viewDate !== todayISO()) { viewDate = todayISO(); render(); return true; }
  return false;
};

document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });
window.addEventListener('pagehide', saveNow);

function init() {
  load();
  $('#view').addEventListener('click', onViewClick);
  $('#view').addEventListener('change', onViewChange);
  $('#view').addEventListener('input', onViewInput);
  $('#timer').addEventListener('click', onTimerClick);
  $('#fab').addEventListener('click', () => openTimer(60, 'Minuteur'));
  $$('.tabs button').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.tab === 'today') viewDate = todayISO();
    if (b.dataset.tab === 'tests') testDraftDate = todayISO();
    go(b.dataset.tab);
  }));
  render();
}

init();
