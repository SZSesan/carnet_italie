'use strict';
const { places: original, days: DAYS, foods: FOODS } = DATA;
const CATS = {
  all: ['Tout', '✦'],
  eat: ['Restaurants', '🍽️'],
  bakery: ['Boulangeries', '🥐'],
  cafe: ['Cafés', '☕'],
  shopping: ['Shopping & artisanat', '🛍️'],
  sweet: ['Gourmandises', '🍫'],
  museum: ['Visites & activités', '🎟️'],
  quarter: ['Quartiers', '🏛️'],
  park: ['Parcs', '🌳'],
  event: ['Noël', '🎄'],
  view: ['Panoramas', '🌄'],
  utility: ['Pratique', '📍'],
};
const labels = {
  agenda: 'Accueil',
  planner: 'Parcours',
  journal: 'Mon journal',
  explore: 'Explorer',
  map: 'Carte',
  foods: 'Saveurs',
  practical: 'Infos pratiques',
  favs: 'Favoris',
};
const modes = { walking: 'À pied', driving: 'Voiture', transit: 'Transports' };
const cities = ['Turin', 'Milan', 'Aoste', 'Toutes'];
const KEY = 'carnet-italie-2026-v4';
const modal = $('#modal');
const uid = () => 'custom-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
const plural = (n, label) => n + ' ' + label + (n > 1 ? 's' : '');
const norm = (s) =>
  String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
const nameDay = (i) => DAYS[i].weekday + ' ' + DAYS[i].date;
const titleDay = (i) => plan[i].title || DAYS[i].title;
const dayCity = (i) => (DAYS[i].city === 'Trajet' ? 'Aoste' : DAYS[i].city);
const withPoint = (p) =>
  Number.isFinite(p?.lat) && Number.isFinite(p.lng) && Math.abs(p.lat) <= 90 && Math.abs(p.lng) <= 180;
const read = (key, d) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? d;
  } catch {
    return d;
  }
};
const factory = (i, done = []) => ({
  archived: false,
  collapsed: false,
  mode: DAYS[i].mode,
  steps: DAYS[i].stops.map(([time, id, note], j) => ({
    uid: 'original-' + i + '-' + j,
    id,
    time,
    note,
    completed: done.includes(i + '-' + j),
    archived: false,
  })),
});
const finder = (city) => ({
  city,
  cat: 'all',
  q: '',
  order: 'default',
  guide: '',
  shop: '',
  vegan: false,
  favorite: false,
});
const state = {
  view: 'agenda',
  day: getTripDay(),
  home: 'day',
  status: 'todo',
  gps: null,
  search: finder(dayCity(getTripDay())),
  picker: null,
  display: 'map',
  mapDay: true,
  single: null,
  focusId: null,
  mode: 'walking',
  origin: 'home',
  routeFilter: 'all',
};
let PLACES,
  BYID,
  plan,
  custom,
  hidden,
  favs,
  lastUndo,
  toastTimer,
  unwritable = false;
function parseBook(b) {
  if (!b || !Array.isArray(b.plan) || b.plan.length !== DAYS.length) throw Error('Programme incomplet');
  const ids = new Set(original.map((p) => p.id)),
    seen = new Set();
  const custom = (b.custom || []).map((p) => {
    if (!/^custom-[a-zA-Z0-9_-]+$/.test(p.id) || ids.has(p.id) || !p.name?.trim())
      throw Error('Adresse non reconnue');
    ids.add(p.id);
    return {
      id: p.id,
      name: p.name.trim(),
      address: String(p.address || '').trim(),
      city: cities.slice(0, 3).includes(p.city) ? p.city : 'Trajet',
      cat: 'utility',
      zone: p.address ? 'Adresse personnelle' : 'Lieu personnel',
      desc: 'Ajouté dans votre carnet.',
      approx: !!p.approx,
      lat: withPoint(p) ? p.lat : null,
      lng: withPoint(p) ? p.lng : null,
    };
  });
  const plan = b.plan.map((d, i) => ({
    title: typeof d.title === 'string' ? d.title.slice(0, 90) : '',
    archived: !!d.archived,
    collapsed: !!d.collapsed,
    mode: Object.hasOwn(modes, d.mode) ? d.mode : DAYS[i].mode,
    steps: d.steps.map((s) => {
      if (!ids.has(s.id)) throw Error('Lieu inconnu');
      const key = /^[a-zA-Z0-9_-]+$/.test(s.uid || '') && !seen.has(s.uid) ? s.uid : uid();
      seen.add(key);
      return {
        uid: key,
        id: s.id,
        time: String(s.time ?? ''),
        note: String(s.note ?? ''),
        ...visitFields(s, i),
        completed: !!(s.completed || s.archived),
        archived: !!s.archived,
      };
    }),
  }));
  const valid = (arr) => new Set((arr || []).filter((id) => ids.has(id)));
  return { custom, plan, hidden: valid(b.hidden), favs: valid(b.favs) };
}
function loadBook(book) {
  ({ custom, plan, hidden, favs } = book);
  PLACES = [...original, ...custom];
  BYID = Object.fromEntries(PLACES.map((p) => [p.id, p]));
}
function snapshot() {
  return { version: 5, plan, custom, hidden: [...hidden], favs: [...favs] };
}
function initBook() {
  const saved = read(KEY, null),
    legacy = read('italia-done-2026', []);
  const fallback = DAYS.map((d, i) => factory(i, Array.isArray(legacy) ? legacy : []));
  try {
    loadBook(
      parseBook(
        saved || {
          plan: read('italia-custom-plan-v2', fallback),
          custom: read('italia-custom-places-v2', []),
          favs: read('italia-favs-2026', []),
          hidden: read('italia-hidden-places-v2', []),
        },
      ),
    );
  } catch {
    loadBook(parseBook({ plan: fallback }));
    unwritable = true;
    warnStorage(
      'La sauvegarde locale est illisible. Elle reste intacte. Exportez vos nouvelles modifications avant de fermer.',
    );
  }
}
function warnStorage(msg) {
  if (!$('#storageError'))
    $('.content').insertAdjacentHTML(
      'afterbegin',
      '<div class="tiny-alert" role="alert" id="storageError"></div>',
    );
  $('#storageError').textContent = msg;
}
function persist() {
  if (unwritable) return false;
  try {
    localStorage.setItem(KEY, JSON.stringify(snapshot()));
    return true;
  } catch {
    warnStorage('Le navigateur ne permet pas la sauvegarde. Exportez votre programme avant de fermer.');
    return false;
  }
}
function toast(msg, undo = null, extra = '') {
  clearTimeout(toastTimer);
  const t = $('#toast');
  lastUndo = undo;
  t.innerHTML = esc(msg) + extra + (undo ? ' <button data-action="undo">Annuler</button>' : '');
  t.hidden = false;
  toastTimer = setTimeout(
    () => {
      t.hidden = true;
      lastUndo = null;
    },
    undo ? 6500 : 2900,
  );
}
function showDialog(title, html) {
  $('#modalHeading').textContent = title;
  $('#modalBody').innerHTML = html;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  document.body.classList.add('no-scroll');
}
function dismiss() {
  if (!canCloseVisit()) return;
  modal.close();
  document.body.classList.remove('no-scroll');
}
function setDay(i) {
  state.day = i;
  state.home = 'day';
  state.search = finder(dayCity(i));
  state.mode = plan[i].mode;
}
const guidePaths = { gv: 'generation-voyage', pf: 'petit-fute', both: 'deux-guides' };
function setFragment(path) {
  if (location.hash === '#' + path) return;
  try {
    history.replaceState(null, '', '#' + path);
  } catch {}
}
function nav(view, reset = true) {
  if (!Object.hasOwn(labels, view)) return;
  if (modal.open) {
    dismiss();
    if (modal.open) return;
  }
  closeSheets();
  if (view === 'map' && reset) {
    state.mapDay = true;
    state.single = null;
    state.focusId = null;
    state.display = 'map';
    state.routeFilter = 'all';
    state.mode = plan[state.day].mode;
  }
  if (view !== 'map') cancelRoute();
  state.view = view;
  $$('.page').forEach((el) => el.classList.toggle('active', el.id === 'page-' + view));
  $$('.nav-btn').forEach((el) => el.classList.toggle('active', el.dataset.view === view));
  $('#currentCrumb').textContent = labels[view];
  if (view !== 'explore') setFragment(view);
  refresh();
  window.scrollTo(0, 0);
}
function refresh() {
  $('#sideFavCount').textContent = [...favs].filter((id) => !hidden.has(id)).length;
  const render = {
    agenda: home,
    planner: planner,
    journal: renderJournal,
    explore: explore,
    map: renderMap,
    foods: renderFoods,
    favs: favorites,
  };
  render[state.view]?.();
  renderThumbnails();
}
function changed(msg = '', undo = null, extra = '') {
  persist();
  refresh();
  if (msg) toast(msg, undo, extra);
}
const opt = (value, text, selected) =>
  `<option value="${esc(value)}" ${value === selected ? 'selected' : ''}>${esc(text)}</option>`;
const choices = (o, value) =>
  Object.entries(o)
    .map(([v, n]) => opt(v, n, value))
    .join('');
const dayChoices = (v, short = false) =>
  DAYS.map((d, i) =>
    opt(i, nameDay(i) + (short ? '' : ' · ' + titleDay(i)) + (plan[i].archived ? ' (archivée)' : ''), v),
  ).join('');
const attr = (key, value) => `data-${key}="${esc(value)}"`;
const act = (a, label, cls = 'outline', attrs = '') =>
  `<button class="btn btn-${cls} btn-sm" data-action="${a}" ${attrs}>${label}</button>`;
const chip = (a, label, value, active) =>
  `<button data-action="${a}" data-value="${esc(value)}" aria-pressed="${active}" class="chip ${active ? 'selected' : ''}">${label}</button>`;
const link = (url, txt, cls = 'outline') =>
  `<a class="btn btn-sm btn-${cls}" href="${esc(url)}" target="_blank" rel="noopener">${txt} ↗</a>`;
const gps = (p) => link(mapsSearch(p), 'GPS', 'ghost');
const countDone = (steps) => steps.filter((s) => s.completed).length;
const marked = (s, j) => `<span class="number ${s.completed ? 'visited' : ''}">${j + 1}</span>`;
const stripped = (s) => s.replace(/, Italia$/, '');
const empty = (msg) => `<div class="empty">${msg}</div>`;
const changeDate = (id, home = false) => {
  const selected = home && state.home !== 'day' ? state.home : state.day;
  return `<div class="date-switch">
  <button class="arrow" data-action="prev" aria-label="Jour précédent" ${selected === 0 ? 'disabled' : ''}>‹</button>
  <select id="${id}" aria-label="Choisir la journée">${dayChoices(selected, true)}${home ? opt('all', 'Tout le séjour', selected) + opt('active', 'Journées actives', selected) + opt('archive', 'Journées archivées', selected) : ''}</select>
  <button class="arrow" data-action="next" aria-label="Jour suivant" ${selected === 5 ? 'disabled' : ''}>›</button></div>`;
};
const toolDay = (i) => `<div class="actions">
 ${act('route-day', 'Carte', 'primary', attr('day', i))}
 ${act('list-day', 'Liste', 'outline', attr('day', i))}
 ${act('edit-day', 'Modifier', 'outline', attr('day', i))}
</div>`;
function home() {
  const { day, home: scope, status } = state,
    d = DAYS[day],
    single = scope === 'day';
  const days = DAYS.map((_, i) => i).filter((i) =>
    single ? i === day : scope === 'all' || (scope === 'archive') === plan[i].archived,
  );
  const steps = days.flatMap((i) => plan[i].steps),
    done = countDone(steps);
  const titles = { all: 'Tout le séjour', active: 'Journées actives', archive: 'Journées archivées' };
  $('#homeHead').innerHTML = `<div class="banner">
  <div class="row"><span class="kicker">${single ? 'Jour ' + (day + 1) + ' / 6' : '25 – 30 déc.'}</span>${changeDate('homeDaySelect', true)}</div>
  <h1>${esc(single ? titleDay(day) : titles[scope])}</h1>
  <div class="progress"><div><i style="width:${(100 * done) / (steps.length || 1)}%"></i></div>${done} / ${steps.length} réalisées</div>
 </div>`;
  const city = dayCity(day);
  $('#ideas').innerHTML =
    `<div class="row ideas-head"><b>Envie de découvrir ${city} ?</b><button class="text-btn" data-view="explore">Tout voir →</button></div>
 <div class="quick">${['eat', 'bakery', 'cafe', 'shopping'].map((k, j) => `<button data-action="explore-category" data-cat="${k}" aria-label="${CATS[k][0]}"><span>${CATS[k][1]}</span>${['Restaurants', 'Boulangeries', 'Cafés', 'Shopping'][j]}</button>`).join('')}</div>
 <button class="shop-link" data-action="explore-category" data-cat="shopping"><b>Shopping & artisanat</b><span>Papeterie, ateliers et spécialités →</span></button>`;
  const filters = { todo: 'À faire', all: 'Toutes', done: 'Faites', archive: 'Archivées' };
  $('#homeFilters').innerHTML = `<div class="filter-pills">${Object.entries(filters)
    .map(([k, n]) => chip('filter', n, k, status === k))
    .join('')}</div>${journalTools(day)}`;
  $('#dayList').innerHTML =
    days.map((i) => homeDay(i, single)).join('') ||
    empty('Aucune journée dans cette sélection. ' + act('all-days', 'Tout le séjour'));
  renderThumbnails();
}
function matchesStep(s, k) {
  return (
    k === 'all' || (k === 'archive' ? s.archived : k === 'done' ? s.completed && !s.archived : !s.completed)
  );
}
function homeDay(i, single) {
  const d = DAYS[i],
    p = plan[i],
    a = attr('day', i),
    steps = p.steps;
  const items = steps.map((s, j) => ({ s, j })).filter(({ s }) => matchesStep(s, state.status));
  const folded = steps.filter((s) => s.completed && !s.archived).length,
    archived = steps.filter((s) => s.archived).length;
  const show = !p.collapsed;
  let fallback = steps.length
    ? {
        todo: 'Toutes les étapes sont réalisées.',
        archive: 'Aucune étape archivée.',
        done: 'Aucune étape réalisée en attente d’archivage.',
      }[state.status] || ''
    : 'Ajoutez une première étape.';
  return `<article class="box journey">
   <div class="row padded">
   <button class="fold" data-action="fold" ${a} aria-expanded="${show}"><span>${p.collapsed ? '▸' : '▾'}</span>
    <div>${single ? plural(items.length, 'étape') : nameDay(i) + ' · ' + esc(titleDay(i))}
    ${p.archived ? '<small>Archivée</small>' : ''}</div></button> ${toolDay(i)}</div>
   ${
     show
       ? `<div class="journey-steps">${items.map(({ s, j }) => stepRow(i, s, j)).join('') || `<div class="quiet">${fallback}</div>`}</div>
    <div class="pad-foot">
    ${state.status === 'todo' && folded ? `<button class="text-btn" data-action="filter" data-value="done">▸ ${plural(folded, 'étape')} réalisée${folded > 1 ? 's' : ''}</button>` : ''}
    ${archived && state.status !== 'archive' ? `<button class="text-btn" data-action="filter" data-value="archive">Archives (${archived})</button>` : ''}
    ${folded ? act('archive-done', 'Archiver les étapes faites', 'ghost', a) : ''}
    ${act('pick', '＋ Ajouter une étape', 'outline', a)}
    </div>
    <details class="day-hint"><summary>Conseil pour cette journée</summary><p>${esc(d.note)}</p></details>`
       : ''
   }
    <div class="foot-actions">${act('day-archive', p.archived ? 'Désarchiver la journée' : 'Archiver la journée', 'ghost', a)}</div>
 </article>`;
}
function stepRow(i, s, j, list = false) {
  const p = BYID[s.id],
    a = attr('uid', s.uid) + ' ' + attr('day', i);
  return `<div class="stop ${s.completed ? 'done' : ''}">
  ${marked(s, j)}
  <div class="stoptext">
   <div class="meta">${stepSchedule(s)} · ${esc(list && p.address ? stripped(p.address) : p.zone)} ${s.archived ? ' · Archivée' : ''}</div>
   <button data-action="detail" data-id="${p.id}" class="stop-title">${esc(p.name)}</button>
   ${s.note ? `<p>${esc(s.note)}</p>` : ''}
   ${visitSummary(i, s)}
   ${list ? `<div class="actions">${gps(p)} ${withPoint(p) ? act('pin', 'Sur la carte', 'outline', a) : ''} ${act('edit-step', 'Modifier', 'ghost', a)}</div>` : ''}
   ${s.completed ? act('archive-step', s.archived ? 'Désarchiver' : 'Archiver', 'ghost', a) : ''}
  </div>
  <button class="check" data-action="check" ${a} aria-pressed="${s.completed}" aria-label="${s.completed ? 'Remettre à faire' : 'Marquer comme réalisée'} · ${esc(p.name)}"><span>✓</span></button>
 </div>`;
}

function planner() {
  const i = state.day,
    { steps, mode, archived } = plan[i];
  $('#plannerHead').innerHTML =
    `<div class="row heading"><h1 class="section-title">Mon parcours</h1>${changeDate('plannerDay')}</div>
  <div class="row wrap"><button class="stop-title rename" data-action="rename" title="Renommer la journée">${esc(titleDay(i))} <small>✎</small></button><span class="meta">${plural(steps.length, 'étape')} · ${plural(countDone(steps), 'réalisée')}${archived ? ' · Archivée' : ''}</span></div>`;
  $('#plannerTools').innerHTML = `<div class="actions plan-actions">
  ${act('pick', '＋ Ajouter', 'primary', attr('day', i))} ${act('route-day', 'Carte', 'outline', attr('day', i))} ${act('list-day', 'Liste', 'outline', attr('day', i))}
  <select id="planMode" aria-label="Transport du jour">${choices(modes, mode)}</select></div>
  <div class="row"><button class="text-btn" data-action="custom">＋ Lieu personnel</button>${act('day-archive', archived ? 'Désarchiver' : 'Archiver le jour', 'ghost', attr('day', i))}</div>
  ${journalTools(i)}`;
  $('#plannerSteps').innerHTML =
    steps
      .map((s, j) => {
        const p = BYID[s.id],
          a = attr('uid', s.uid) + ' ' + attr('day', i);
        return `<article class="box edit-row" id="step-${s.uid}">
    ${marked(s, j)}<div class="stoptext">
     <div class="meta">${stepSchedule(s)} · ${esc(p.city)}${s.archived ? ' · Archivée' : s.completed ? ' · Faite' : ''}</div>
     <button class="stop-title" data-action="detail" data-id="${p.id}">${esc(p.name)}</button>
     ${s.note ? `<p>${esc(s.note)}</p>` : ''}
     ${visitSummary(i, s)}
    </div>
    <div class="move">
     <button class="square" data-action="up" ${a} aria-label="Monter l’étape ${j + 1}" ${j === 0 ? 'disabled' : ''}>↑</button>
     <button class="square" data-action="down" ${a} aria-label="Descendre l’étape ${j + 1}" ${j === steps.length - 1 ? 'disabled' : ''}>↓</button>
    </div>
    <div class="edit-actions actions">${act('edit-step', 'Modifier', 'outline', a)}${act('check', s.completed ? 'À refaire' : '✓ Faite', 'ghost', a)}${act('remove', 'Retirer', 'danger', a)}</div>
   </article>`;
      })
      .join('') || empty('Votre journée est libre. Choisissez des lieux dans le catalogue.');
  $('#plannerSteps').insertAdjacentHTML(
    'beforeend',
    act('pick', '＋ Choisir des étapes', 'primary', attr('day', i)),
  );
}
function positionOptions(day, selected, omit) {
  const steps = plan[day].steps.filter((s) => s.uid !== omit);
  return (
    steps.map((s, j) => opt(j, `${j + 1} · Avant ${BYID[s.id].name}`, selected)).join('') +
    opt(steps.length, 'En dernier', selected)
  );
}
function editStep(id, i = state.day, key = null) {
  const row = plan[i].steps.find((s) => s.uid === key),
    p = BYID[id];
  const at = row ? plan[i].steps.indexOf(row) : plan[i].steps.length;
  showDialog(
    row ? 'Modifier l’étape' : 'Ajouter au parcours',
    `<form id="stepForm" class="form">
   <h3>${esc(p.name)}</h3>
   <label>Journée<select id="chooseDay">${dayChoices(i)}</select></label>
   <label>Position dans le parcours<select id="position">${positionOptions(i, at, key)}</select></label>
   <label>Horaire prévu<input id="stepTime" value="${esc(row?.time)}" placeholder="Ex. 10 h 30" maxlength="60"></label>
   <label>Note<textarea id="stepNote" rows="3" placeholder="Réservation, spécialité à goûter…">${esc(row?.note)}</textarea></label>
   <button class="btn btn-primary">${row ? 'Enregistrer' : 'Ajouter l’étape'}</button>
   ${row ? '<button type="button" class="btn btn-outline" id="replacePlace">Remplacer par un autre lieu</button>' : ''}
   </form>`,
  );
  $('#chooseDay').onchange = (e) => {
    const d = +e.target.value;
    $('#position').innerHTML = positionOptions(d, d === i ? at : plan[d].steps.length, key);
  };
  if (row)
    $('#replacePlace').onclick = () => {
      const edits = {
        time: $('#stepTime').value.trim(),
        note: $('#stepNote').value.trim(),
        day: +$('#chooseDay').value,
        pos: +$('#position').value,
      };
      if (edits.note === row.note) edits.note = '';
      openPicker(i, key);
      state.picker.edits = edits;
    };
  $('#stepForm').onsubmit = (e) => {
    e.preventDefault();
    const dest = +$('#chooseDay').value,
      pos = +$('#position').value;
    const step = {
      ...(row || { uid: uid(), id, completed: false, archived: false }),
      time: $('#stepTime').value.trim(),
      note: $('#stepNote').value.trim(),
    };
    if (row) plan[i].steps.splice(at, 1);
    if (dest !== i) moveVisitDate(step, dest);
    plan[dest].steps.splice(pos, 0, step);
    if (!row || dest !== i) {
      plan[dest].archived = false;
      plan[dest].collapsed = false;
      state.status = 'todo';
    }
    dismiss();
    if (state.view === 'explore' || state.view === 'favs' || (state.view === 'map' && !state.mapDay)) {
      state.day = dest;
      state.home = 'day';
    } else if (dest !== state.day) setDay(dest);
    if (state.view === 'map' && state.mapDay) state.mode = plan[dest].mode;
    changed((row ? 'Modifiée' : 'Ajoutée') + ' · ' + nameDay(dest) + ' · n° ' + (pos + 1));
  };
}
function openPicker(i, key = null) {
  const query = finder([0, 2, 4, 5].includes(i) ? 'Toutes' : dayCity(i));
  state.picker = { query, i, key, n: 0 };
  showDialog(
    key ? 'Remplacer l’étape' : 'Ajouter au ' + DAYS[i].date,
    `<div id="pickFilters"></div>
  <div id="pickCount" class="meta"></div><div id="pickResults"></div>
  <div class="dialog-foot"><button class="btn btn-primary" data-action="finish-pick">Terminer</button></div>`,
  );
  filters($('#pickFilters'), query, true);
  pickResults();
}
function pickResults() {
  const { query, i, key, n } = state.picker,
    items = filtered(query);
  $('#pickCount').textContent = plural(items.length, 'résultat');
  $('#pickResults').innerHTML =
    items
      .map((p) => {
        const count = plan[i].steps.filter((s) => s.id === p.id).length;
        return `<div class="pick-row"><div>
   <div class="meta">${esc(p.city)} · ${esc(p.zone)} ${rating(p)}</div>
   <strong>${CATS[p.cat][1]} ${esc(p.name)}</strong>
   <p>${esc(p.desc)}</p>
   ${quickReads(p.id)}
   ${p.hours ? `<small>${esc(p.hours)}</small>` : ''}
   ${count ? `<small class="present">Au programme × ${count}</small>` : ''}
   </div><button class="square" data-action="pick-one" aria-label="${key ? 'Choisir' : 'Ajouter'} ${esc(p.name)}" data-id="${p.id}">${key ? '→' : '＋'}</button></div>`;
      })
      .join('') || empty('Aucun lieu avec ces filtres. Essayez une autre ville ou catégorie.');
  $('.dialog-foot button').textContent = n ? `Terminer · ${plural(n, 'ajout')}` : 'Fermer';
}
function pickPlace(id) {
  const { key, i } = state.picker,
    d = plan[i];
  if (key) {
    const { time, note, day, pos } = state.picker.edits;
    const target = plan[day],
      before = JSON.stringify(plan),
      old = d.steps.findIndex((s) => s.uid === key);
    if (id !== d.steps[old].id && !confirmVisitLoss([d.steps[old]])) return;
    const [step] = d.steps.splice(old, 1);
    if (id !== step.id) {
      retirePhotos(step.photoIds);
      Object.assign(step, { id, note, completed: false, archived: false, ...visitFields({}, day) });
    } else moveVisitDate(step, day);
    step.time = time;
    target.steps.splice(pos, 0, step);
    if (day !== i) {
      target.archived = false;
      target.collapsed = false;
      setDay(day);
    }
    dismiss();
    changed('Étape mise à jour', () => {
      plan = JSON.parse(before);
      setDay(i);
    });
    return;
  }
  d.steps.push({ uid: uid(), id, time: '', note: '', completed: false, archived: false });
  d.archived = false;
  d.collapsed = false;
  state.picker.n++;
  persist();
  pickResults();
  refresh();
}
function customDialog() {
  showDialog(
    'Lieu personnel',
    `<form class="form" id="customForm">
   <label>Nom du lieu<input id="pName" required maxlength="160" pattern=".*\\S.*"></label>
   <label>Ville<select id="pCity">${[...cities.slice(0, 3), 'Trajet'].map((c) => opt(c, c === 'Trajet' ? 'Autre ville' : c, dayCity(state.day))).join('')}</select></label>
   <label>Adresse facultative<input id="pAddress" maxlength="300" placeholder="Rue, quartier, ville…"></label>
   <label>Coordonnées GPS facultatives<input id="pCoord" placeholder="45.070, 7.684"></label>
   <small>Sans coordonnées, l’étape reste dans la liste avec le lien GPS. Aucun point fictif sur la carte.</small>
   <button class="btn btn-primary">Ajouter au ${DAYS[state.day].date}</button></form>`,
  );
  $('#customForm').onsubmit = (e) => {
    e.preventDefault();
    const pos = $('#pCoord'),
      values = pos.value
        .trim()
        .split(/[,;\s]+/)
        .map(Number);
    const p = {
      id: uid(),
      name: $('#pName').value.trim(),
      address: $('#pAddress').value.trim(),
      city: $('#pCity').value,
      cat: 'utility',
      zone: $('#pAddress').value.trim() ? 'Adresse personnelle' : 'Lieu personnel',
      desc: 'Ajouté dans votre carnet.',
      lat: null,
      lng: null,
    };
    if (pos.value.trim()) {
      [p.lat, p.lng] = values;
      if (values.length !== 2 || !withPoint(p)) {
        pos.setCustomValidity('Indiquez la latitude et la longitude en degrés décimaux.');
        pos.reportValidity();
        return;
      }
    }
    custom.push(p);
    PLACES.push(p);
    BYID[p.id] = p;
    const d = plan[state.day];
    d.steps.push({ uid: uid(), id: p.id, time: '', note: '', completed: false, archived: false });
    d.archived = d.collapsed = false;
    dismiss();
    changed('Lieu ajouté en fin de parcours');
  };
  $('#pCoord').oninput = (e) => e.target.setCustomValidity('');
}
function modifyStep(a, i, key) {
  const d = plan[i],
    steps = d.steps,
    j = steps.findIndex((s) => s.uid === key),
    s = steps[j];
  if (!s) return;
  if (a === 'edit-step') return editStep(s.id, i, key);
  if (a === 'up' || a === 'down') {
    const k = j + (a === 'up' ? -1 : 1);
    if (k < 0 || k >= steps.length) return;
    [steps[j], steps[k]] = [steps[k], steps[j]];
    changed();
    $('#step-' + key)?.scrollIntoView({ block: 'nearest' });
    return;
  }
  if (a === 'remove') {
    if (!confirmVisitLoss([s])) return;
    steps.splice(j, 1);
    retirePhotos(s.photoIds);
    changed('Étape retirée', () => steps.splice(j, 0, s));
    return;
  }
  const old = { ...s };
  if (a === 'check') {
    if (!s.completed && tripDate(i) !== romeNow().slice(0, 10)) return visitDialog(i, key);
    if (
      s.completed &&
      (s.comment || s.photoIds?.length) &&
      !confirm('Remettre cette étape à faire ? Les photos et le commentaire resteront attachés à l’étape.')
    )
      return;
    s.completed = !s.completed;
    s.visitedAt = s.completed ? romeNow() : '';
    s.archived = false;
  } else {
    s.archived = !s.archived;
    s.completed = true;
  }
  changed(
    a === 'check'
      ? s.completed
        ? 'Faite à ' + visitTime(s)
        : 'Étape à faire'
      : s.archived
        ? 'Étape archivée'
        : 'Étape désarchivée',
    () => Object.assign(s, { visitedAt: '', ...old }),
    a === 'check' && s.completed ? visitButton(i, s, true) : '',
  );
}
function changeDay(a, i) {
  const d = plan[i],
    old = JSON.parse(JSON.stringify(d));
  if (a === 'fold') {
    d.collapsed = !d.collapsed;
    changed();
    return;
  }
  if (a === 'day-archive') {
    d.archived = !d.archived;
    d.collapsed = d.archived;
    changed(d.archived ? 'Journée archivée' : 'Journée désarchivée', () => {
      plan[i] = old;
    });
    return;
  }
  if (a === 'archive-done') {
    d.steps.forEach((s) => {
      if (s.completed) s.archived = true;
    });
    changed('Étapes réalisées archivées', () => {
      plan[i] = old;
    });
    return;
  }
  if (
    !confirm(
      (a === 'plan-clear' ? 'Retirer toutes les étapes du ' : 'Rétablir les étapes d’origine du ') +
        DAYS[i].date +
        ' ?',
    )
  )
    return;
  if (!confirmVisitLoss(d.steps)) return;
  retirePhotos(photoKeys([d]));
  if (a === 'plan-clear') d.steps = [];
  else {
    plan[i] = factory(i);
    for (const s of plan[i].steps) s.uid = uid();
  }
  changed(a === 'plan-clear' ? 'Journée vidée' : 'Programme rétabli', () => {
    plan[i] = old;
  });
}

// Les suggestions sur la région restent distinctes des articles qui citent le lieu.
const guideData = typeof VISIT_GUIDES === 'undefined' ? null : VISIT_GUIDES;
const guideIndex = new Map(
  Object.entries(guideData?.places || {}).map(([id, entry]) => {
    const resolve = (keys = []) => keys.map((k) => guideData.articles[k]).filter(Boolean);
    const mentions = resolve(entry.mentions);
    const publishers = new Set(mentions.map((a) => a.publisher));
    return [
      id,
      {
        mentions,
        publishers,
        related: resolve(entry.related),
        note: entry.note,
        search: mentions.map((a) => guideData.publishers[a.publisher]).join(' '),
      },
    ];
  }),
);
const bookIcon =
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1ZM12 6v14"/></svg>';
function inGuide(id, filter) {
  const found = guideIndex.get(id)?.publishers;
  if (!found) return false;
  return filter === 'both' ? found.has('gv') && found.has('pf') : found.has(filter);
}
function readingLink(article, compact = false) {
  const label = esc(guideData.publishers[article.publisher]);
  const title = esc(article.title);
  return `<a href="${esc(article.url)}" target="_blank" rel="noopener noreferrer"
    aria-label="${label} · ${title} (nouvel onglet)">${compact ? label : `<span><b>${label}</b>${title}</span>`}<span aria-hidden="true">↗</span></a>`;
}
function quickReads(id) {
  const articles = guideIndex.get(id)?.mentions;
  if (!articles?.length) return '';
  return `<div class="quick-reads">${bookIcon}${articles.map((a) => readingLink(a, true)).join('')}</div>`;
}
function placeReads(id) {
  const data = guideIndex.get(id);
  if (!data) return '';
  const group = (title, items, cls) =>
    items.length
      ? `<div class="reading-group ${cls}"><h4>${title}</h4>${items.map((a) => readingLink(a)).join('')}</div>`
      : '';
  return `<section class="readings" aria-label="Guides et articles">
    <h3>${bookIcon} Dans les guides</h3>
    ${data.note ? `<p>${esc(data.note)}</p>` : ''}
    ${group('Sur ce lieu', data.mentions, 'mentions')}
    ${group('Sur la ville ou la région', data.related, 'related')}
  </section>`;
}

// Catalogue partagé par Explorer, le sélecteur d’étapes et la carte des lieux.
const rating = (p) =>
  p.rating ? `<span class="star">★ ${p.rating.toFixed(1).replace('.', ',')}</span>` : '';
const dist = (p) => (withPoint(p) ? hav(state.gps.lat, state.gps.lng, p.lat, p.lng) : Infinity);
function filtered(q) {
  const terms = norm(q.q).split(' ');
  const relevance = (p) => Number(!!p.local) * 2 + Number(!!p.important) + Number(p.rating >= 4.4);
  return PLACES.filter((p) => {
    if (hidden.has(p.id) || (q.city !== 'Toutes' && p.city !== q.city) || (q.favorite && !favs.has(p.id)))
      return false;
    if (q.cat !== 'all' && q.cat !== p.cat && !p.tags?.includes(q.cat)) return false;
    if (q.guide && !inGuide(p.id, q.guide)) return false;
    if ((q.shop && p.shop !== q.shop) || (q.vegan && !(p.vegan || p.bio))) return false;
    const hay = norm(
      [
        p.city,
        p.name,
        p.zone,
        p.address,
        p.desc,
        guideIndex.get(p.id)?.search,
        CATS[p.cat][0],
        ...(p.tags || []).map((k) => CATS[k][0]),
        p.local ? 'typique traditionnel' : '',
      ].join(' '),
    );
    return terms.every((t) => hay.includes(t));
  }).sort(
    (a, b) =>
      Number(!!a.unavailable) - Number(!!b.unavailable) ||
      (q.order === 'near' && state.gps
        ? dist(a) - dist(b)
        : q.order === 'rating'
          ? (b.rating || 0) - (a.rating || 0)
          : q.order === 'abc'
            ? 0
            : relevance(b) - relevance(a)) ||
      a.name.localeCompare(b.name, 'fr'),
  );
}
function filters(el, q, picking = false) {
  const change = () => {
    if (picking) pickResults();
    else if (state.view === 'map') renderMap(false);
    else results();
  };
  const cats = Object.fromEntries(
    Object.entries(CATS).map(([k, [name, icon]]) => [
      k,
      k === 'all' ? 'Toutes les catégories' : icon + ' ' + name,
    ]),
  );
  const shop = {
    '': 'Tout l’artisanat',
    objets: 'Ateliers et objets',
    papier: 'Livres et papier',
    saveurs: 'Spécialités locales',
  };
  el.innerHTML = `<div class="filters">
  <div class="cities">${cities.map((c) => `<button class="chip ${q.city === c ? 'selected' : ''}" data-city="${c}" aria-pressed="${q.city === c}">${c}</button>`).join('')}</div>
  <input type="search" class="field-search" id="${picking ? 'pickerSearch' : state.view === 'map' ? 'mapSearch' : 'searchInput'}" value="${esc(q.q)}" placeholder="Lieu, quartier, spécialité…" aria-label="Rechercher un lieu">
  <div class="selector-pair">
   <select aria-label="Catégorie" data-f="cat">${choices(cats, q.cat)}</select>
   <select aria-label="Trier par" data-f="order">${choices({ default: 'Sélection', rating: 'Mieux notés', abc: 'Nom A – Z', ...(state.gps ? { near: 'Proximité' } : {}) }, q.order)}</select>
  </div>
  <div class="row wrap extras">
   ${guideData ? `<select class="guide-filter" aria-label="Lieux cités par un guide" data-f="guide">${choices({ '': 'Tous les guides', gv: 'Génération Voyage', pf: 'Petit Futé', both: 'Les deux guides' }, q.guide)}</select>` : ''}
   ${q.cat === 'shopping' ? `<select aria-label="Type de boutique" data-f="shop">${choices(shop, q.shop)}</select>` : ''}
   ${q.cat === 'eat' ? `<label><input type="checkbox" data-f="vegan" ${q.vegan ? 'checked' : ''}> Bio ou végé</label>` : ''}
   <label><input type="checkbox" data-f="favorite" ${q.favorite ? 'checked' : ''}> Mes favoris</label>
   <button class="text-btn" data-reset>Réinitialiser</button>
  </div>
 </div>`;
  const redraw = () => {
    filters(el, q, picking);
    change();
  };
  el.querySelectorAll('[data-city]').forEach(
    (b) =>
      (b.onclick = () => {
        q.city = b.dataset.city;
        redraw();
      }),
  );
  el.querySelector('[data-reset]').onclick = () => {
    Object.assign(q, finder('Toutes'));
    redraw();
  };
  el.querySelector('[type=search]').oninput = (e) => {
    q.q = e.target.value;
    change();
  };
  el.querySelectorAll('[data-f]').forEach(
    (input) =>
      (input.onchange = () => {
        q[input.dataset.f] = input.type === 'checkbox' ? input.checked : input.value;
        if (input.dataset.f === 'cat') {
          q.vegan = false;
          q.shop = '';
          redraw();
        } else change();
      }),
  );
}
function card(p) {
  const id = attr('id', p.id),
    near = state.gps && withPoint(p) ? ' · ≈ ' + km(p) : '';
  return `<article class="place-card">
  <header><span class="badge">${CATS[p.cat][1]} ${CATS[p.cat][0]}</span>${rating(p)}
   <button class="fav ${favs.has(p.id) ? 'active' : ''}" data-action="fav" ${id} aria-label="${favs.has(p.id) ? 'Retirer des favoris' : 'Ajouter aux favoris'} · ${esc(p.name)}">${favs.has(p.id) ? '♥' : '♡'}</button>
  </header>
  <div class="meta">${esc(p.city + ' · ' + p.zone + near)}</div>
  <h3><button data-action="detail" ${id}>${esc(p.name)}</button></h3>
  <p>${esc(p.desc)}</p>
  ${quickReads(p.id)}
  ${p.hours ? `<small class="hours">${esc(p.hours)}</small>` : ''}
  <div class="card-actions">
   ${act('add', '＋ Parcours', 'primary', id)}${act('detail', 'Fiche', 'outline', id)}${gps(p)}
   <button class="text-btn hide" data-action="hide" ${id}>Masquer</button>
  </div>
 </article>`;
}
function explore() {
  $('#hiddenCount').textContent = 'Masquées (' + hidden.size + ')';
  filters($('#finder'), state.search);
  results();
}
function results() {
  const q = state.search,
    items = filtered(q);
  // Seuls le guide et la ville figurent dans le lien, jamais la recherche ni les données personnelles.
  const cityPath = q.city === 'Toutes' ? '' : '/' + norm(q.city);
  setFragment(q.guide ? 'explore/' + guidePaths[q.guide] + cityPath : 'explore');
  $('#resultsCount').innerHTML =
    `<div class="row"><strong>${plural(items.length, 'résultat')}${q.cat === 'shopping' ? ' · Artisanat' : ''}</strong>${act('catalog-map', 'Voir sur la carte', 'outline')}</div>`;
  $('#placeGrid').innerHTML =
    items.map(card).join('') ||
    empty('Aucun lieu avec ces filtres. ' + act('reset-search', 'Voir tous les lieux'));
}
function favorites() {
  const items = PLACES.filter((p) => favs.has(p.id) && !hidden.has(p.id));
  $('#favCount').textContent = items.length + ' favoris';
  $('#favGrid').innerHTML =
    items.map(card).join('') ||
    empty('Touchez le cœur d’une fiche pour la retrouver ici. ' + act('reset-search', 'Explorer'));
}
function detail(id) {
  const p = BYID[id];
  if (!p) return;
  const attrId = attr('id', id);
  const planned = DAYS.flatMap((d, i) =>
    plan[i].steps.flatMap((s, j) => (s.id === id ? [d.date + ' · n° ' + (j + 1)] : [])),
  );
  showDialog(
    p.name,
    `<div class="detail">
  <div class="meta">${CATS[p.cat][1]} ${CATS[p.cat][0]} · ${esc(p.city)} · ${esc(p.zone)}</div>
  <p>${esc(p.desc)}</p>
  ${p.rating ? `<div>${rating(p)} / 5 <small>· Note indicative</small></div>` : ''}
  ${p.hours ? `<p class="hours">${esc(p.hours)}</p>` : ''}
  ${p.price ? `<p>${esc(p.price)}</p>` : ''}
  ${p.tip ? `<p class="tiny-alert">${esc(p.tip)}</p>` : ''}
  ${planned.length ? `<p class="meta">Au programme · ${planned.join(' / ')}</p>` : ''}
  <div class="actions">${act('add', '＋ Ajouter au parcours', 'primary', attrId)} ${act('fav', favs.has(id) ? '♥ Favori' : '♡ Favori', 'outline', attrId)}</div>
  ${placeVisits(p)}
  ${placeReads(id)}
  <h3>Adresse et itinéraire</h3><p>${esc(p.address || p.name)}</p>
  <div class="actions">${gps(p)}
   ${withPoint(p) ? act('goto-map', 'Carte', 'outline', attrId) + act('route-one', 'Itinéraire', 'outline', attrId) : ''}
   ${p.phone ? `<a class="btn btn-outline btn-sm" href="tel:${esc(p.phone.replace(/\s+/g, ''))}">☎ ${esc(p.phone)}</a>` : ''}
   ${p.link ? link(p.link, 'Site et infos') : ''} ${p.ticket ? link(p.ticket, 'Billets') : ''}
  </div>
  <p class="meta">${withPoint(p) ? 'Position indicative. Le lien GPS utilise l’adresse.' : 'Cette adresse personnelle ne comporte pas de coordonnées.'} Vérifiez les horaires des fêtes avant de partir.</p>
  ${act(hidden.has(id) ? 'restore' : 'hide', hidden.has(id) ? 'Restaurer la proposition' : 'Masquer cette proposition', 'ghost', attrId)}
 </div>`,
  );
}
function hiddenList() {
  showDialog(
    'Propositions masquées',
    `<p>Les lieux masqués restent dans les parcours déjà composés. Restaurez une adresse pour la retrouver dans Explorer et les favoris.</p>` +
      ([...hidden]
        .map(
          (id) =>
            `<div class="row hidden-row"><div>${esc(BYID[id].name)}<div class="meta">${esc(BYID[id].city)}</div></div>${act('restore', 'Restaurer', 'outline', attr('id', id))}</div>`,
        )
        .join('') || empty('Aucune proposition masquée.')),
  );
}
async function importBook(e) {
  const input = e.target,
    file = input.files[0];
  if (!file) return;
  input.value = '';
  try {
    const data = JSON.parse(await file.text());
    if (![2, 4, 5].includes(data.version)) throw Error();
    const parsed = parseBook({ ...data, favs: data.favs || [...favs] });
    if (
      !confirm(
        'Remplacer les parcours, le journal, les photos et les préférences de ce navigateur par cette sauvegarde ?',
      )
    )
      return;
    await restoreVisits(parsed, data.media);
  } catch {
    alert('Sauvegarde incompatible ou incomplète. Le programme actuel est conservé.');
  }
}
function locate() {
  const b = $('#geoButton');
  if (!navigator.geolocation) {
    toast('Géolocalisation indisponible');
    return;
  }
  b.textContent = 'Recherche…';
  b.disabled = true;
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      state.gps = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      b.disabled = false;
      b.textContent = '◎ Localisé';
      b.classList.add('on');
      if (state.view === 'explore') state.search.order = 'near';
      if (state.view === 'map') state.centerGPS = true;
      refresh();
    },
    () => {
      b.disabled = false;
      state.origin = 'home';
      b.textContent = '◎ Me localiser';
      refresh();
      toast('Position indisponible. Vérifiez l’autorisation GPS.');
    },
    { enableHighAccuracy: true, timeout: 14000, maximumAge: 20000 },
  );
}

function action(e) {
  const b = e.target.closest('[data-action],[data-view]');
  if (!b) return;
  const { action: a, view, uid: key, id, value } = b.dataset,
    i = Number(b.dataset.day ?? state.day);
  if (view) return nav(view);
  if (a !== 'undo' && lastUndo) {
    lastUndo = null;
    $('#toast').hidden = true;
  }
  if (a === 'undo' && lastUndo) {
    lastUndo();
    lastUndo = null;
    $('#toast').hidden = true;
    changed();
    return;
  }
  if (a === 'close') return dismiss();
  if (a === 'more') return showSheet('menu');
  if (a === 'close-install' || a === 'close-sheet') return closeSheets();
  if (a === 'install') {
    closeSheets();
    return installHelp();
  }
  if (a === 'install-native') return installNative();
  if (a === 'print') return window.print();
  if (a === 'share-app') return shareApp();
  if (a === 'geolocate') return locate();
  if (a === 'prev' || a === 'next') {
    setDay(Math.max(0, Math.min(5, state.day + (a === 'prev' ? -1 : 1))));
    state.single = null;
    state.focusId = null;
    refresh();
    return;
  }
  if (a === 'filter') {
    state.status = value;
    home();
    return;
  }
  if (a === 'all-days') {
    state.home = 'all';
    home();
    return;
  }
  if (a === 'detail') return detail(id);
  if (a === 'visit') return visitDialog(i, key, id);
  if (a === 'remove-visit') return removeVisitDialog(i, key);
  if (a === 'photo') return openPhoto(key, Number(value));
  if (a === 'journal-day') {
    state.journalDay = value;
    renderJournal();
    return;
  }
  if (a === 'edit-day') {
    setDay(i);
    nav('planner');
    return;
  }
  if (a === 'rename') {
    showDialog(
      'Renommer la journée',
      `<form id="renameForm" class="form"><label>${nameDay(i)}<input id="newTitle" value="${esc(titleDay(i))}" maxlength="90" placeholder="${esc(DAYS[i].title)}"></label><button class="btn btn-primary">Enregistrer</button></form>`,
    );
    $('#renameForm').onsubmit = (event) => {
      event.preventDefault();
      plan[i].title = $('#newTitle').value.trim();
      dismiss();
      changed('Titre enregistré');
    };
    return;
  }
  if (a === 'plan-backup') return exportVisits(b);
  if (a === 'plan-import') return $('#planImport').click();
  if (a === 'add') {
    const city = BYID[id].city;
    const dest =
      plan[state.day].steps.some((s) => BYID[s.id].city === city) || city === dayCity(state.day)
        ? state.day
        : { Turin: 1, Milan: 3, Aoste: 4, Trajet: 5 }[city];
    return editStep(id, dest);
  }
  if (a === 'pick') return openPicker(i);
  if (a === 'pick-one') return pickPlace(id);
  if (a === 'finish-pick') {
    const n = state.picker.n;
    dismiss();
    if (n) {
      if (state.view === 'agenda' && state.status !== 'all') {
        state.status = 'todo';
        home();
      }
      toast(plural(n, 'étape') + (n > 1 ? ' ajoutées' : ' ajoutée'));
    }
    return;
  }
  if (a === 'custom') return customDialog();
  if (['up', 'down', 'edit-step', 'remove', 'archive-step', 'check'].includes(a))
    return modifyStep(a, i, key);
  if (['day-archive', 'fold', 'archive-done', 'plan-clear', 'plan-reset'].includes(a)) return changeDay(a, i);
  if (a === 'explore-category') {
    state.search = finder(state.view === 'foods' ? 'Turin' : dayCity(state.day));
    state.search.cat = b.dataset.cat;
    nav('explore');
    return;
  }
  if (a === 'reset-search') {
    state.search = finder('Toutes');
    nav('explore');
    return;
  }
  if (a === 'fav') {
    if (favs.has(id)) favs.delete(id);
    else favs.add(id);
    changed();
    if (modal.open) detail(id);
    return;
  }
  if (a === 'export-favs') {
    closeSheets();
    const txt = PLACES.filter((p) => favs.has(p.id) && !hidden.has(p.id)).map(
      (p) => p.name + ' — ' + p.address + '\n' + p.desc + '\n' + (p.link || p.ticket || ''),
    );
    return downloadText('Mes_favoris_Italie_2026.txt', txt.join('\n\n') || 'Aucun favori');
  }
  if (a === 'clear-favs') {
    if (confirm('Effacer les favoris de cet appareil ?')) {
      favs.clear();
      changed();
    }
    return;
  }
  if (a === 'hidden-toggle') return hiddenList();
  if (a === 'hide') {
    if (modal.open) dismiss();
    hidden.add(id);
    if (state.focusId === id || state.single === id) {
      state.focusId = null;
      state.single = null;
    }
    changed('Proposition masquée', () => hidden.delete(id));
    return;
  }
  if (a === 'restore') {
    hidden.delete(id);
    changed();
    if (state.view === 'explore') hiddenList();
    else dismiss();
    return;
  }
  mapAction(a, b.dataset);
}
function startCarnet() {
  initBook();
  setupJournal();
  state.mode = plan[state.day].mode;
  $('#planImport').addEventListener('change', importBook);
  document.addEventListener('click', action, true);
  document.addEventListener('change', (e) => {
    const { id, value } = e.target;
    if (['homeDaySelect', 'plannerDay', 'mapDay'].includes(id)) {
      if (/^[0-5]$/.test(value)) setDay(+value);
      else state.home = value;
      state.single = null;
      state.focusId = null;
      refresh();
    }
    if (id === 'planMode' || id === 'mapMode') {
      state.mode = value;
      if (id === 'planMode' || state.mapDay) plan[state.day].mode = value;
      changed();
    }
    if (id === 'routeFilter') {
      state.routeFilter = value;
      state.focusId = null;
      refresh();
    }
  });
  modal.addEventListener('close', () => document.body.classList.remove('no-scroll'));
  modal.addEventListener('click', (e) => {
    if (e.target === modal && e.clientX !== 0) {
      const r = modal.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dismiss();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.open) closeSheets();
  });
  const fromHash = () => {
    const [v, slug, city] = location.hash.slice(1).split('/');
    if (v === 'explore' && guideData) {
      const guide = Object.keys(guidePaths).find((key) => guidePaths[key] === slug);
      if (guide) {
        state.search = finder(cities.find((c) => norm(c) === city) || 'Toutes');
        state.search.guide = guide;
      } else state.search.guide = '';
    }
    nav(Object.hasOwn(labels, v) ? v : 'agenda');
  };
  window.addEventListener('hashchange', fromHash);
  fromHash();
}
