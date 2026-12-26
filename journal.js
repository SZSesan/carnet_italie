'use strict';

// Le jour du parcours et l'heure locale forment l'horodatage. L'horaire prévu reste indépendant.
const tripDate = (i) => '2026-12-' + DAYS[i].date.slice(0, 2);
const romeClock = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Rome',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hourCycle: 'h23',
  hour: '2-digit',
  minute: '2-digit',
});
function romeNow() {
  const values = Object.fromEntries(romeClock.formatToParts(new Date()).map((x) => [x.type, x.value]));
  return `${values.year}-${values.month}-${values.day}T${values.hour}:${values.minute}`;
}
const visitTime = (s) => (s.visitedAt ? s.visitedAt.slice(11) : '');
const photoKeys = (days) => days.flatMap((d) => d.steps.flatMap((s) => s.photoIds || []));
const hasMemories = (s) => !!(s.comment || s.photoIds?.length);
function visitFields(s, day) {
  const at = String(s.visitedAt || '');
  const valid = at.startsWith(tripDate(day) + 'T') && /^\d{4}-\d\d-\d\dT(?:[01]\d|2[0-3]):[0-5]\d$/.test(at);
  if (
    s.photoIds != null &&
    (!Array.isArray(s.photoIds) ||
      !s.photoIds.every((k) => typeof k === 'string' && /^pic-[a-zA-Z0-9-]{1,90}$/.test(k)))
  )
    throw Error('Photos invalides');
  return {
    visitedAt: valid && (s.completed || s.archived) ? at : '',
    comment: typeof s.comment === 'string' ? s.comment : '',
    photoIds: [...new Set(s.photoIds || [])],
  };
}
function moveVisitDate(s, i) {
  if (s.visitedAt) s.visitedAt = tripDate(i) + 'T' + visitTime(s);
}
function confirmVisitLoss(steps) {
  return (
    !steps.some(hasMemories) ||
    confirm('Cette action retirera aussi les photos et les commentaires de ces visites. Continuer ?')
  );
}
const stepSchedule = (s) =>
  s.time ? (s.completed ? 'Prévu · ' : '') + esc(s.time) : s.completed ? 'Visite libre' : 'Horaire libre';
const cameraIcon =
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 6h3l2-3h6l2 3h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z"/><circle cx="12" cy="13" r="4"/></svg>';
function visitButton(i, s, short = false) {
  const txt = short
    ? 'Photos'
    : s.completed
      ? (s.visitedAt ? visitTime(s) : 'Heure à préciser') +
        ' · ' +
        (s.photoIds?.length ? plural(s.photoIds.length, 'photo') : 'Ajouter des photos')
      : 'Noter la visite';
  return `<button class="visit-button" data-action="visit" data-day="${i}" data-uid="${s.uid}" aria-label="${esc(txt)} · ${esc(BYID[s.id].name)}">${cameraIcon}${esc(txt)}</button>`;
}
function journalTools(i) {
  const count = plan.reduce((n, d) => n + countDone(d.steps), 0);
  return `<div class="journal-tools">
    <button class="text-btn" data-action="visit" data-day="${i}">＋ Visite faite</button>
    <button class="text-btn" data-view="journal">${cameraIcon} Mon journal${count ? ' (' + count + ')' : ''}</button>
  </div>`;
}
function photoStrip(s, limit = 4) {
  if (!s.photoIds?.length) return '';
  const count = s.photoIds.length;
  return `<div class="photo-strip">${s.photoIds
    .slice(0, limit)
    .map(
      (photo, j) => `
    <button type="button" class="photo-thumb" data-action="photo" data-uid="${s.uid}" data-value="${j}" aria-label="Voir la photo ${j + 1} sur ${count}">
      <img alt="" data-thumb="${photo}">${j === limit - 1 && count > limit ? '<span>+' + (count - limit) + '</span>' : ''}
    </button>`,
    )
    .join('')}</div>`;
}
function visitSummary(i, s) {
  if (!s.completed && !hasMemories(s)) return '';
  return `<div class="visit-summary">${visitButton(i, s)}
    ${s.comment ? '<p class="visit-comment">' + esc(s.comment) + '</p>' : ''}
    ${photoStrip(s, 3)}</div>`;
}
function placeVisits(p) {
  const entries = plan.flatMap((d, i) => d.steps.filter((s) => s.id === p.id).map((s) => ({ i, s })));
  const dest =
    plan[state.day].steps.some((s) => BYID[s.id].city === p.city) || p.city === dayCity(state.day)
      ? state.day
      : ({ Turin: 1, Milan: 3, Aoste: 4, Trajet: 5 }[p.city] ?? state.day);
  return `<div class="place-visits">${entries.map(({ s, i }) => `<button class="visit-button" data-action="visit" data-uid="${s.uid}" data-day="${i}">${cameraIcon}${DAYS[i].date} · ${s.completed ? (visitTime(s) || 'Heure à préciser') + ' · ' + (s.photoIds?.length ? plural(s.photoIds.length, 'photo') : 'Modifier la visite') : 'Noter la visite prévue'}</button>`).join('')}
  <button class="text-btn" data-action="visit" data-id="${p.id}" data-day="${dest}">＋ ${entries.length ? 'Autre visite' : 'Visite faite'}</button></div>`;
}
function renderJournal() {
  const filter = state.journalDay || 'all';
  const days = plan
    .map((d, i) => ({
      i,
      visits: d.steps
        .filter((s) => s.completed)
        .sort((a, b) => (a.visitedAt || '9999').localeCompare(b.visitedAt || '9999')),
    }))
    .filter((d) => d.visits.length);
  const visits = days.flatMap((d) => d.visits);
  const pictures = visits.reduce((n, s) => n + (s.photoIds?.length || 0), 0);
  const shown = days.filter(({ i }) => filter === 'all' || filter === String(i)).reverse();
  const day = filter === 'all' ? state.day : +filter;
  $('#page-journal').innerHTML = `
    <div class="journal-header">
    <div><h1 class="section-title">Mon journal</h1>
    <div class="meta">25 – 30 décembre 2026 · ${plural(visits.length, 'visite')} · ${plural(pictures, 'photo')}</div></div>
    ${act('visit', '＋ Visite faite', 'primary', attr('day', day))}</div>
    <div class="journal-tabs" aria-label="Filtrer par date">${chip('journal-day', 'Tout le séjour', 'all', filter === 'all')}${DAYS.map((d, i) => chip('journal-day', d.date, '' + i, filter === String(i))).join('')}</div>
    <div id="journalEntries">${
      shown
        .map(
          ({ i, visits: rows }) => `
      <section class="journal-day">
       <div class="row"><h2>${esc(DAYS[i].weekday)} ${DAYS[i].date.slice(0, 2)} décembre</h2>
       ${act('visit', '＋ Visite', 'ghost', attr('day', i))}</div>
       ${rows
         .map((s) => {
           const p = BYID[s.id];
           return `<article class="box journal-entry">
          <div class="entry-head">
          <span class="entry-hour">${visitTime(s) || '—'}</span>
          <div><button class="stop-title" data-action="detail" data-id="${p.id}">${esc(p.name)}</button>
          <div class="meta">${esc(p.city === 'Trajet' ? 'Autre lieu' : p.city)}${s.archived || plan[i].archived ? ' · Archivée' : ''}${!s.visitedAt ? ' · Heure à préciser' : ''}</div></div>
          <button type="button" class="remove-visit" data-action="remove-visit" data-day="${i}" data-uid="${s.uid}"
            title="Retirer du journal" aria-label="Retirer du journal · ${esc(p.name)} · ${DAYS[i].date} ${visitTime(s)}">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M9 6V3h6v3M5 6l1 14a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1l1-14M10 10v7m4-7v7"/></svg>
            <span>Retirer du journal</span>
          </button></div>
          ${s.comment ? '<p class="visit-comment">' + esc(s.comment) + '</p>' : ''}
          ${photoStrip(s, 5)}
          <div class="entry-footer">
            <button class="visit-button" data-action="visit" data-day="${i}" data-uid="${s.uid}">${cameraIcon} Modifier · ${s.photoIds?.length ? plural(s.photoIds.length, 'photo') : 'Ajouter des photos'}</button>
            ${act('edit-day', 'Parcours', 'ghost', attr('day', i))}
          </div>
        </article>`;
         })
         .join('')}
      </section>`,
        )
        .join('') ||
      `<div class="box journal-empty">${cameraIcon}<h2>${visits.length ? 'Aucune visite ce jour-là' : 'Votre première visite'}</h2><p>Cochez une étape du parcours ou notez ici un lieu découvert en chemin.</p>${act('visit', '＋ Noter une visite', 'primary', attr('day', day))}</div>`
    }
    </div>
    <div class="journal-privacy"><p>Vos souvenirs restent dans ce navigateur. Gardez une copie privée avant de changer d’appareil ou d’effacer les données du site.</p>${act('plan-backup', 'Sauvegarder avec les photos', 'outline')}</div>`;
  renderThumbnails();
}

function removeVisitDialog(i, key) {
  const steps = plan[i].steps;
  const step = steps.find((s) => s.uid === key && s.completed);
  if (!step) return;
  const n = step.photoIds?.length || 0;
  const details = [step.comment && 'son commentaire', n && (n === 1 ? 'sa photo' : 'ses ' + n + ' photos')]
    .filter(Boolean)
    .join(' et ');
  showDialog(
    'Retirer du journal ?',
    `
    <div class="remove-visit-dialog">
      <div><strong>${esc(BYID[step.id].name)}</strong>
        <div class="meta">${nameDay(i)}${step.visitedAt ? ' à ' + visitTime(step) : ''} · Étape n° ${steps.indexOf(step) + 1}</div>
      </div>
      <p>La visite sera supprimée${details ? ' avec ' + details : ''}.${n ? ' Les photos originales restent sur votre appareil.' : ''}</p>
      <label><input id="removeFromPlan" type="checkbox" aria-describedby="removeEffect">Retirer aussi l’étape du parcours</label>
      <p id="removeEffect" aria-live="polite"></p>
      <p role="alert" id="removeError" hidden></p>
      <div class="remove-actions">
        <button class="btn btn-outline" data-action="close">Annuler</button>
        <button class="btn" type="button" id="confirmRemoveVisit">Supprimer</button>
      </div>
    </div>`,
  );
  const option = $('#removeFromPlan');
  const explain = () => {
    $('#removeEffect').textContent = option.checked
      ? 'L’étape' +
        (step.note ? ' et sa note seront retirées' : ' sera retirée') +
        ' du parcours. La fiche du lieu restera disponible.'
      : 'L’étape repassera dans « À faire » pour le ' +
        DAYS[i].date +
        (plan[i].archived ? '. La journée restera archivée.' : '.');
  };
  option.onchange = explain;
  explain();
  $('#confirmRemoveVisit').onclick = () => {
    const index = steps.indexOf(step);
    if (index < 0 || !step.completed || plan[i].steps !== steps) return;
    const removeStep = option.checked;
    if (removeStep) steps.splice(index, 1);
    else
      steps[index] = { ...step, completed: false, archived: false, visitedAt: '', comment: '', photoIds: [] };
    const restore = () => steps.splice(index, removeStep ? 0 : 1, step);
    if (!persist()) {
      restore();
      $('#removeError').textContent =
        'Suppression impossible. La visite est conservée. Vérifiez le stockage du navigateur.';
      $('#removeError').hidden = false;
      return;
    }
    dismiss();
    retirePhotos(step.photoIds);
    refresh();
    toast(removeStep ? 'Visite et étape supprimées' : 'Visite retirée du journal', restore);
  };
}

// Les fichiers ne quittent pas ce navigateur. Seuls leurs identifiants sont dans le parcours.
let photoDb;
function openPhotoDB() {
  if (photoDb) return photoDb;
  photoDb = new Promise((resolve, reject) => {
    const req = indexedDB.open('carnet-italie-2026-photos', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('photos');
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {
      req.result.onversionchange = () => {
        req.result.close();
        photoDb = null;
      };
      resolve(req.result);
    };
  }).catch((err) => {
    photoDb = null;
    throw err;
  });
  return photoDb;
}
async function photoTransaction(mode, operate) {
  const db = await openPhotoDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('photos', mode);
    tx.onabort = () => reject(tx.error || Error('Transaction interrompue'));
    const req = operate(tx.objectStore('photos'));
    tx.oncomplete = () => resolve(req?.result);
  });
}
const loadPhoto = (key) => photoTransaction('readonly', (store) => store.get(key));
const savePhotos = (entries) =>
  entries.size
    ? photoTransaction('readwrite', (store) => {
        for (const [key, value] of entries) store.add(value, key);
      })
    : Promise.resolve();
const deletePhotos = (ids) =>
  ids.length
    ? photoTransaction('readwrite', (store) => {
        for (const key of ids) store.delete(key);
      })
    : Promise.resolve();
function retirePhotos(ids) {
  if (!ids?.length) return;
  // Conserver les fichiers le temps de pouvoir annuler le retrait ou l'import.
  // Si la page est fermée entre-temps, reprendre le nettoyage à l'ouverture.
  const key = KEY + '-retraits';
  try {
    const pending = new Set([...read(key, []), ...ids]);
    localStorage.setItem(key, JSON.stringify([...pending]));
  } catch {}
  setTimeout(() => cleanPhotos(ids), 12000);
}
async function cleanPhotos(ids) {
  try {
    const current = JSON.parse(localStorage.getItem(KEY));
    if (unwritable || current?.version !== 5) return;
    const used = new Set(photoKeys(current.plan));
    await deletePhotos(ids.filter((k) => !used.has(k)));
    const key = KEY + '-retraits',
      processed = new Set(ids);
    const rest = read(key, []).filter((k) => !processed.has(k));
    if (rest.length) localStorage.setItem(key, JSON.stringify(rest));
    else localStorage.removeItem(key);
  } catch {}
}
function readDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}
async function makePicture(blob, importing = false) {
  if (!blob.size || (blob.type && !/^image\/(?:jpe?g|png|webp|heic|heif|avif|gif|bmp)$/i.test(blob.type)))
    throw Error('Image non prise en charge');
  const img = new Image();
  const url = URL.createObjectURL(blob);
  try {
    img.src = url;
    await img.decode();
    if (!img.naturalWidth || !img.naturalHeight) throw Error();
    const canvas = document.createElement('canvas');
    const render = async (length, quality) => {
      const scale = Math.min(1, length / Math.max(img.naturalWidth, img.naturalHeight));
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const ctx = canvas.getContext('2d', { alpha: false });
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      return new Promise((resolve, reject) =>
        canvas.toBlob((b) => (b ? resolve(b) : reject(Error())), 'image/jpeg', quality),
      );
    };
    const full =
      importing && Math.max(img.naturalWidth, img.naturalHeight) <= 1600 ? blob : await render(1600, 0.84);
    const thumb = await render(320, 0.78);
    canvas.width = canvas.height = 0;
    return { full, thumb };
  } finally {
    URL.revokeObjectURL(url);
  }
}
const pictureId = () => 'pic-' + uid().slice(7);
async function fillThumbnail(img) {
  if (img.dataset.bound) return;
  img.dataset.bound = '1';
  const key = img.dataset.thumb;
  try {
    const file = visitDraft?.pending.get(key) || (await loadPhoto(key));
    if (!img.isConnected) return;
    img.src = await readDataUrl(file.thumb);
  } catch {
    img.alt = 'Photo indisponible';
  }
}
const thumbObserver =
  typeof IntersectionObserver !== 'undefined'
    ? new IntersectionObserver(
        (records) => {
          for (const entry of records)
            if (entry.isIntersecting) {
              thumbObserver.unobserve(entry.target);
              fillThumbnail(entry.target);
            }
        },
        { rootMargin: '160px' },
      )
    : null;
function renderThumbnails() {
  thumbObserver?.disconnect();
  for (const img of $$(
    '.page.active img[data-thumb]:not([data-bound]), #modal[open] img[data-thumb]:not([data-bound])',
  )) {
    if (thumbObserver) thumbObserver.observe(img);
    else fillThumbnail(img);
  }
}
let album,
  photoSequence = 0;
function openPhoto(key, index) {
  const step = key ? plan.flatMap((d) => d.steps).find((s) => s.uid === key) : null;
  const ids = step ? step.photoIds : visitDraft?.ids;
  if (!ids?.[index]) return;
  album = {
    ids,
    index,
    name: step ? BYID[step.id].name : $('#visitName')?.value || $('#visitPlaceName')?.textContent || 'Visite',
  };
  const viewer = $('#viewer');
  if (!viewer.open) viewer.showModal();
  showPhoto(0);
}
async function showPhoto(delta) {
  const n = album.ids.length,
    seq = ++photoSequence;
  album.index = (album.index + n + delta) % n;
  const i = album.index,
    key = album.ids[i];
  const viewer = $('#viewer');
  viewer.innerHTML = `<header><div>${esc(album.name)} · ${i + 1} / ${n}</div><button type="button" aria-label="Fermer la photo" id="viewerClose">✕</button></header>
   <div id="fullPicture" role="status">Chargement…</div>
   ${n > 1 ? '<div class="viewer-nav"><button id="backPic" aria-label="Photo précédente">‹</button><button id="nextPic" aria-label="Photo suivante">›</button></div>' : ''}`;
  $('#viewerClose').onclick = () => viewer.close();
  if (n > 1) {
    $('#backPic').onclick = () => showPhoto(-1);
    $('#nextPic').onclick = () => showPhoto(1);
  }
  $('#viewerClose').focus();
  try {
    const file = visitDraft?.pending.get(key) || (await loadPhoto(key));
    if (seq !== photoSequence || !viewer.open) return;
    const url = URL.createObjectURL(file.full);
    const img = new Image();
    img.onload = img.onerror = () => URL.revokeObjectURL(url);
    img.alt = album.name + ' · Photo ' + (i + 1);
    img.src = url;
    $('#fullPicture').replaceChildren(img);
  } catch {
    if (seq === photoSequence && viewer.open)
      $('#fullPicture').textContent = 'Cette photo est indisponible sur cet appareil.';
  }
}

// Brouillon local. Une visite n'est inscrite au parcours qu'à la validation du formulaire.
let visitDraft = null,
  importingPhotos = false;
function canCloseVisit() {
  if (importingPhotos) return false;
  if (!visitDraft) return true;
  if (visitDraft.saving || visitDraft.busy) return false;
  if (visitDraft.dirty && !confirm('Fermer sans enregistrer cette visite et les modifications des photos ?'))
    return false;
  visitDraft = null;
  return true;
}
function setupJournal() {
  const pending = read(KEY + '-retraits', []);
  if (Array.isArray(pending) && pending.length) setTimeout(() => cleanPhotos(pending), 12000);
  const viewer = $('#viewer');
  viewer.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      showPhoto(e.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  let touchStart;
  viewer.addEventListener(
    'touchstart',
    (e) => {
      touchStart = e.touches.length === 1 ? e.touches[0].clientX : null;
    },
    { passive: true },
  );
  viewer.addEventListener(
    'touchend',
    (e) => {
      if (touchStart == null || !album) return;
      const dx = e.changedTouches[0].clientX - touchStart;
      if (Math.abs(dx) > 60 && album.ids.length > 1) showPhoto(dx < 0 ? 1 : -1);
      touchStart = null;
    },
    { passive: true },
  );
  viewer.addEventListener('close', () => {
    photoSequence++;
    album = null;
    viewer.replaceChildren();
  });
  modal.addEventListener('cancel', (e) => {
    if (!canCloseVisit()) e.preventDefault();
  });
  window.addEventListener('beforeunload', (event) => {
    if (importingPhotos || visitDraft?.dirty || visitDraft?.busy || visitDraft?.saving) {
      event.preventDefault();
      event.returnValue = '';
    }
  });
}
function renderDraftPhotos() {
  const box = $('#visitPhotos'),
    draft = visitDraft;
  box.innerHTML = draft.ids
    .map(
      (key, i) => `<div class="draft-photo">
    <button class="photo-thumb" type="button" data-action="photo" data-value="${i}" aria-label="Voir la photo ${i + 1}"><img data-thumb="${key}" alt=""></button>
    <button class="remove-photo" type="button" aria-label="Retirer la photo ${i + 1}" data-remove="${i}">✕</button>
    </div>`,
    )
    .join('');
  for (const button of box.querySelectorAll('[data-remove]'))
    button.onclick = () => {
      if (draft.busy || draft.saving) return;
      const [key] = draft.ids.splice(+button.dataset.remove, 1);
      draft.pending.delete(key);
      draft.dirty = true;
      renderDraftPhotos();
      $('#photoStatus').textContent = 'La photo sera retirée à l’enregistrement.';
    };
  renderThumbnails();
}
function visitBusy(busy) {
  $('#visitFields').disabled = busy;
  $('#saveVisit').disabled = busy;
  $('#modal [data-action="close"]').disabled = busy;
}
async function ingestPhotos(event) {
  const input = event.target,
    draft = visitDraft,
    files = Array.from(input.files);
  input.value = '';
  if (!files.length || draft.busy || draft.saving) return;
  draft.busy = true;
  visitBusy(true);
  let errors = 0;
  try {
    for (let i = 0; i < files.length; i++) {
      $('#photoStatus').textContent = 'Préparation de la photo ' + (i + 1) + ' / ' + files.length + '…';
      try {
        const picture = await makePicture(files[i]);
        const key = pictureId();
        draft.pending.set(key, picture);
        draft.ids.push(key);
        draft.dirty = true;
      } catch {
        errors++;
      }
    }
    renderDraftPhotos();
    $('#photoStatus').textContent = errors
      ? plural(errors, 'image') + ' illisible' + (errors > 1 ? 's' : '') + '. Essayez un fichier JPEG ou PNG.'
      : plural(draft.ids.length, 'photo') + ' · Appuyez sur Enregistrer pour conserver les photos.';
  } finally {
    draft.busy = false;
    visitBusy(false);
  }
}
function visitDialog(i, key, id) {
  const step = key ? plan[i].steps.find((s) => s.uid === key) : null;
  if (key && !step) return;
  const place = BYID[step?.id || id],
    customPlace = place?.id.startsWith('custom-');
  const editable = !place || customPlace;
  const when = romeNow();
  const time = step?.completed ? visitTime(step) : when.startsWith(tripDate(i)) ? when.slice(11) : '';
  visitDraft = {
    i,
    step,
    place,
    editable,
    ids: [...(step?.photoIds || [])],
    pending: new Map(),
    busy: false,
    saving: false,
    dirty: false,
  };
  const formTitle = step?.completed ? 'Modifier la visite' : 'Noter une visite';
  showDialog(
    formTitle,
    `<form id="visitForm">
    <fieldset id="visitFields" class="form">
    ${
      editable
        ? `<label>Lieu ou activité<input id="visitName" placeholder="Nom libre ou lieu du carnet" maxlength="160" autocomplete="off" value="${esc(place?.name)}" required></label>
    ${!place ? '<div id="visitSuggestions" hidden></div><div id="chosenPlace" hidden></div>' : ''}
    <div id="freeFields" class="visit-pair free-fields">
      <label>Ville<select id="visitCity">${[...cities.slice(0, 3), 'Trajet'].map((c) => opt(c, c === 'Trajet' ? 'Autre ville' : c, place?.city || dayCity(i))).join('')}</select></label>
      <label>Adresse facultative<input id="visitAddress" maxlength="300" placeholder="Rue, quartier, ville…" value="${esc(place?.address)}"></label>
    </div>`
        : `<div><strong id="visitPlaceName">${esc(place.name)}</strong><div class="meta">${esc(place.zone)} · ${esc(place.city)}${step?.time ? ' · Prévu à ' + esc(step.time) : ''}</div></div>`
    }
    <div class="visit-pair">
      <label>Jour de visite<select id="visitDay">${DAYS.map((d, j) => opt(j, d.weekday.slice(0, 3) + '. ' + d.date + '/2026', i)).join('')}</select></label>
      <label>Heure de visite<input id="visitTime" type="time" value="${time}"></label>
    </div>
    <div class="row time-help"><small id="visitHelp">Heure locale en Italie</small><button type="button" class="text-btn" id="visitNow">Maintenant</button></div>
    <label>Commentaire<textarea id="visitComment" rows="3" placeholder="Un plat à retenir, une rencontre, un moment en famille…">${esc(step?.comment)}</textarea></label>
    <div class="visit-photo-area">
      <div class="row"><strong>Photos</strong><small>Sur cet appareil</small></div>
      <div id="visitPhotos"></div>
      <div class="photo-actions">
        <button type="button" class="btn btn-outline btn-sm" id="choosePhotos">＋ Galerie</button>
        <button type="button" class="btn btn-outline btn-sm" id="takePicture">${cameraIcon} Appareil photo</button>
      </div>
      <input type="file" id="photoFiles" accept="image/*" multiple hidden>
      <input type="file" id="cameraFile" accept="image/*" capture="environment" hidden>
      <small id="photoStatus" role="status">Copies compressées enregistrées dans ce navigateur. Les originaux restent intacts.</small>
    </div>
    </fieldset>
    <div id="visitError" role="alert" hidden></div>
    <button class="btn btn-primary" type="submit" id="saveVisit">Enregistrer la visite</button>
    </form>`,
  );
  const form = $('#visitForm');
  form.addEventListener('input', () => {
    visitDraft.dirty = true;
  });
  const day = $('#visitDay'),
    clock = $('#visitTime');
  const explain = () => {
    const moving = step && +day.value !== i;
    $('#visitHelp').textContent = moving
      ? 'L’étape passera au ' + DAYS[+day.value].date + '.'
      : clock.value
        ? 'Heure locale en Italie'
        : 'Heure inconnue ? Laissez le champ vide.';
  };
  let autoTime = !step?.completed,
    autoCity = !place;
  if (!place)
    $('#visitCity').onchange = () => {
      autoCity = false;
    };
  day.onchange = () => {
    if (autoCity && !visitDraft.place) $('#visitCity').value = dayCity(+day.value);
    if (autoTime) {
      const now = romeNow();
      clock.value = now.startsWith(tripDate(+day.value)) ? now.slice(11) : '';
    }
    if (!step && !place) visitSuggestions();
    explain();
  };
  clock.oninput = () => {
    autoTime = false;
    explain();
  };
  $('#visitNow').onclick = () => {
    const now = romeNow();
    const today = DAYS.findIndex((_, j) => now.startsWith(tripDate(j)));
    if (today < 0) {
      $('#visitHelp').textContent = 'Choisissez l’heure de la visite pendant le séjour.';
      return;
    }
    day.value = String(today);
    clock.value = now.slice(11);
    autoTime = true;
    visitDraft.dirty = true;
    day.onchange();
  };
  explain();
  if (!place)
    $('#visitName').oninput = () => {
      visitDraft.place = null;
      $('#freeFields').hidden = false;
      $('#chosenPlace').hidden = true;
      visitSuggestions();
    };
  $('#choosePhotos').onclick = () => $('#photoFiles').click();
  $('#takePicture').onclick = () => $('#cameraFile').click();
  $('#photoFiles').onchange = $('#cameraFile').onchange = ingestPhotos;
  form.onsubmit = saveVisit;
  renderDraftPhotos();
}
function visitSuggestions() {
  const holder = $('#visitSuggestions'),
    draft = visitDraft,
    query = norm($('#visitName').value),
    i = +$('#visitDay').value;
  const pending = plan[i].steps.filter((s) => !s.completed);
  if (draft.place) {
    const ix = plan[i].steps.findIndex((s) => !s.completed && s.id === draft.place.id);
    $('#chosenPlace').textContent =
      draft.place.city + ' · ' + (ix >= 0 ? 'Étape prévue n° ' + (ix + 1) : 'Lieu du carnet');
    $('#chosenPlace').hidden = false;
    return;
  }
  const prefer = (p) => (pending.some((s) => s.id === p.id) ? 0 : p.city === dayCity(i) ? 1 : 2);
  const matches = query
    ? PLACES.filter((p) => !hidden.has(p.id) && norm(p.name + ' ' + p.zone).includes(query))
        .sort((a, b) => prefer(a) - prefer(b))
        .slice(0, 5)
    : [];
  holder.hidden = !matches.length;
  holder.innerHTML =
    '<small>Choisissez un lieu ou gardez votre texte libre.</small>' +
    matches
      .map(
        (p) =>
          `<button type="button" data-place="${p.id}">${esc(p.name)} <small>${esc(p.city)}${prefer(p) === 0 ? ' · au programme' : ''}</small></button>`,
      )
      .join('');
  for (const button of holder.querySelectorAll('button'))
    button.onclick = () => {
      draft.place = BYID[button.dataset.place];
      draft.dirty = true;
      $('#visitName').value = draft.place.name;
      $('#freeFields').hidden = true;
      holder.hidden = true;
      visitSuggestions();
    };
}
async function saveVisit(e) {
  e.preventDefault();
  const draft = visitDraft;
  if (!draft || draft.saving || draft.busy) return;
  const dest = +$('#visitDay').value,
    time = $('#visitTime').value,
    comment = $('#visitComment').value.trim();
  const name = $('#visitName')?.value.trim();
  if ($('#visitName') && !name) {
    $('#visitName').focus();
    return;
  }
  const before = JSON.stringify(snapshot());
  const showDay =
    state.view === 'agenda' || state.view === 'planner' || (state.view === 'map' && state.mapDay);
  const prev = draft.step;
  const free =
    draft.editable && (!draft.place || (draft.place.id.startsWith('custom-') && !$('#freeFields').hidden));
  let target = prev;
  if (!target && draft.place && $('#chosenPlace') && !$('#chosenPlace').hidden) {
    target = plan[dest].steps.find((s) => s.id === draft.place.id && !s.completed);
    if (target && hasMemories(target)) {
      if (!confirm('Cette étape possède déjà des souvenirs. Créer une autre visite pour les conserver ?'))
        return;
      target = null;
    }
  }
  const originalPhotos = target?.photoIds || [];
  const address = $('#visitAddress')?.value.trim() || '';
  const city = $('#visitCity')?.value;
  const updates = {
    visitedAt: time ? tripDate(dest) + 'T' + time : '',
    comment,
    photoIds: draft.ids,
    completed: true,
  };
  draft.saving = true;
  visitBusy(true);
  $('#visitError').hidden = true;
  $('#saveVisit').textContent = 'Enregistrement…';
  let inserted = false;
  try {
    await savePhotos(draft.pending);
    inserted = true;
    let place = draft.place;
    if (free) {
      const was = place;
      if (!was || name !== was.name || city !== was.city || address !== was.address) {
        const shared = was && plan.some((d) => d.steps.some((s) => s.id === was.id && s !== prev));
        const pid = was && !shared ? was.id : uid();
        const unchanged = was && was.address === address && was.city === city;
        place = {
          id: pid,
          name,
          city,
          address,
          zone: address ? 'Adresse personnelle' : 'Lieu personnel',
          cat: 'utility',
          desc: 'Ajouté dans votre carnet.',
          lat: unchanged ? was.lat : null,
          lng: unchanged ? was.lng : null,
          approx: !!(unchanged && was.approx),
        };
        if (was && !shared) custom[custom.indexOf(was)] = place;
        else custom.push(place);
        PLACES = [...original, ...custom];
        BYID[pid] = place;
      }
    }
    if (!target) {
      target = { uid: uid(), id: place.id, time: '', note: '', archived: false };
      plan[dest].steps.push(target);
    } else if (prev && draft.i !== dest) {
      plan[draft.i].steps.splice(plan[draft.i].steps.indexOf(prev), 1);
      plan[dest].steps.push(target);
    }
    target.id = place.id;
    Object.assign(target, updates);
    if (showDay) plan[dest].collapsed = false;
    if (!persist()) throw Error();
  } catch {
    loadBook(parseBook(JSON.parse(before)));
    if (inserted) deletePhotos([...draft.pending.keys()]).catch(() => {});
    if (prev) draft.step = plan[draft.i].steps.find((s) => s.uid === prev.uid);
    if (draft.place) draft.place = BYID[draft.place.id];
    $('#visitError').textContent =
      'Visite non enregistrée. Vérifiez le stockage du navigateur ou retirez des photos, puis réessayez.';
    $('#visitError').hidden = false;
    $('#saveVisit').textContent = 'Réessayer';
    visitBusy(false);
    draft.saving = false;
    return;
  }
  retirePhotos(originalPhotos.filter((k) => !draft.ids.includes(k)));
  visitBusy(false);
  visitDraft = null;
  dismiss();
  if (showDay) {
    if (state.day !== dest) setDay(dest);
    state.home = 'day';
    if (state.status !== 'all') state.status = target.archived ? 'archive' : 'done';
    if (state.view === 'map' && state.routeFilter !== 'all') state.routeFilter = state.status;
  }
  if (state.view === 'journal' && state.journalDay && state.journalDay !== 'all')
    state.journalDay = '' + dest;
  refresh();
  toast(
    'Visite enregistrée · ' + DAYS[dest].date + (time ? ' à ' + time : ''),
    null,
    '<button data-view="journal">Journal</button>',
  );
}

// Les sauvegardes complètes contiennent les copies JPEG, jamais des références à un autre appareil.
async function exportVisits(button) {
  const title = button.textContent;
  button.disabled = true;
  const book = snapshot();
  const ids = [...new Set(photoKeys(book.plan))];
  const parts = [JSON.stringify(book).slice(0, -1), ',"media":{'];
  try {
    let count = 0;
    for (const key of ids) {
      button.textContent = 'Photo ' + ++count + ' / ' + ids.length;
      const file = await loadPhoto(key);
      if (!file?.full) throw Error();
      const url = await readDataUrl(file.full);
      parts.push(new Blob([(count > 1 ? ',' : '') + JSON.stringify(key) + ':' + JSON.stringify(url)]));
    }
    parts.push('}}');
    const blob = new Blob(parts, { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Carnet_Italie_Parcours.json';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    toast('Sauvegarde préparée · ' + plural(ids.length, 'photo'));
  } catch {
    alert(
      'La sauvegarde complète a échoué. Vérifiez que toutes les photos sont encore disponibles dans le journal.',
    );
  } finally {
    button.textContent = title;
    button.disabled = false;
  }
}
function fromJPEG(data) {
  const prefix = 'data:image/jpeg;base64,';
  if (typeof data !== 'string' || !data.startsWith(prefix)) throw Error();
  const decoded = atob(data.slice(prefix.length));
  if (!decoded.startsWith('\xff\xd8\xff')) throw Error();
  const bytes = new Uint8Array(decoded.length);
  for (let i = 0; i < bytes.length; i++) bytes[i] = decoded.charCodeAt(i);
  return new Blob([bytes], { type: 'image/jpeg' });
}
async function restoreVisits(parsed, media) {
  const keys = [...new Set(photoKeys(parsed.plan))];
  const files = new Map(),
    replace = new Map();
  const old = JSON.stringify(snapshot()),
    oldFlag = unwritable;
  if (keys.length) {
    showDialog('Import des photos', '<p id="importStatus" role="status">Vérification de la sauvegarde…</p>');
    importingPhotos = true;
    $('#modal [data-action="close"]').disabled = true;
  }
  let inserted = false;
  try {
    for (const k of keys) {
      if (!media || !Object.hasOwn(media, k)) throw Error();
      if ($('#importStatus'))
        $('#importStatus').textContent = 'Préparation de la photo ' + (files.size + 1) + ' / ' + keys.length;
      const key = pictureId();
      files.set(key, await makePicture(fromJPEG(media[k]), true));
      replace.set(k, key);
    }
    for (const d of parsed.plan)
      for (const step of d.steps) step.photoIds = step.photoIds.map((k) => replace.get(k));
    await savePhotos(files);
    inserted = true;
    if (JSON.stringify(snapshot()) !== old) throw Error();
    loadBook(parsed);
    unwritable = false;
    if (!persist()) {
      loadBook(parseBook(JSON.parse(old)));
      unwritable = oldFlag;
      throw Error();
    }
  } catch (err) {
    if (inserted) await deletePhotos([...files.keys()]).catch(() => {});
    throw err;
  } finally {
    if (importingPhotos) {
      importingPhotos = false;
      $('#modal [data-action="close"]').disabled = false;
      if (modal.open) dismiss();
    }
  }
  $('#storageError')?.remove();
  setDay(state.day);
  retirePhotos(photoKeys(JSON.parse(old).plan));
  refresh();
  toast('Carnet importé · ' + plural(keys.length, 'photo'), () => {
    loadBook(parseBook(JSON.parse(old)));
    retirePhotos([...files.keys()]);
  });
}
