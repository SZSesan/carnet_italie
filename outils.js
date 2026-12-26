'use strict';
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));
function esc(s) {
  return String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
}
function hav(a, b, c, d) {
  const rad = Math.PI / 180,
    R = 6371,
    q = ((c - a) * rad) / 2,
    w = ((d - b) * rad) / 2;
  const x = Math.sin(q) ** 2 + Math.cos(a * rad) * Math.cos(c * rad) * Math.sin(w) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}
function km(p) {
  const o = state.gps || BYID.home;
  if (!o || !Number.isFinite(p.lat)) return '';
  const k = hav(o.lat, o.lng, p.lat, p.lng);
  if (k > 45 && !state.gps) return '';
  return k < 1 ? Math.round(k * 1000) + ' m' : k.toFixed(1).replace('.', ',') + ' km';
}
function gpsLabel(p) {
  if (p.address) return p.address;
  if (Number.isFinite(p.lat) && Number.isFinite(p.lng)) return p.lat + ',' + p.lng;
  return [p.name, p.city === 'Trajet' ? '' : p.city, 'Italia'].filter(Boolean).join(', ');
}
function mapsSearch(p) {
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(gpsLabel(p));
}
function googleRoute(ids, mode, fromGPS = false) {
  const pts = ids.map((x) => BYID[x]).filter(Boolean);
  if (pts.length < 1) return '';
  if (pts.length === 1) {
    const p = pts[0];
    let c = p.city === 'Milan' ? 'milan' : p.city === 'Aoste' ? 'aoste' : 'home';
    let origin = fromGPS && state.gps ? `${state.gps.lat},${state.gps.lng}` : BYID[c].address;
    return (
      'https://www.google.com/maps/dir/?api=1&origin=' +
      encodeURIComponent(origin) +
      '&destination=' +
      encodeURIComponent(gpsLabel(p)) +
      '&travelmode=' +
      (mode === 'transit' ? 'transit' : mode === 'driving' ? 'driving' : 'walking')
    );
  }
  let origin = fromGPS && state.gps ? `${state.gps.lat},${state.gps.lng}` : gpsLabel(pts[0]);
  let last = pts[pts.length - 1];
  let wp = pts.slice(1, -1).map(gpsLabel).join('|');
  return (
    'https://www.google.com/maps/dir/?api=1&origin=' +
    encodeURIComponent(origin) +
    '&destination=' +
    encodeURIComponent(gpsLabel(last)) +
    (wp ? '&waypoints=' + encodeURIComponent(wp) : '') +
    '&travelmode=' +
    (mode === 'transit' ? 'transit' : mode === 'driving' ? 'driving' : 'walking')
  );
}
function renderFoods() {
  const title = { sale: '\u00c0 table \u00b7 sal\u00e9', sucre: 'Go\u00fbters, chocolat et desserts' };
  $('#foodColumns').innerHTML = ['sale', 'sucre']
    .map(
      (group) =>
        `<section class="food-col"><h3>${title[group]}</h3>${FOODS.filter((f) => f.group === group)
          .map(
            (x) =>
              `<div class="food-item"><h4>${esc(x.name)} ${x.kind === 'veg' ? '🌱' : ''}</h4><p>${esc(x.desc)}</p>${x.note ? `<small>↳ ${esc(x.note)}</small>` : ''}</div>`,
          )
          .join('')}</section>`,
    )
    .join('');
}
function downloadText(name, text) {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
let deferredInstallPrompt = null;
const appSheets = {
  menu: document.querySelector('#appSheet'),
  install: document.querySelector('#installSheet'),
};
function closeSheets() {
  for (const v of ['appSheetShade', 'installShade']) document.getElementById(v).classList.remove('open');
  for (const s of Object.values(appSheets)) {
    s.classList.remove('open');
    s.setAttribute('aria-hidden', 'true');
  }
  document.body.classList.remove('no-scroll');
}
function showSheet(name) {
  closeSheets();
  const id = name === 'menu' ? 'appSheet' : 'installSheet';
  const shade = name === 'menu' ? 'appSheetShade' : 'installShade';
  document.getElementById(shade).classList.add('open');
  const sheet = document.getElementById(id);
  sheet.classList.add('open');
  sheet.setAttribute('aria-hidden', 'false');
  document.body.classList.add('no-scroll');
}
function getTripDay() {
  const d = new Date();
  const year = d.getFullYear(),
    m = d.getMonth(),
    day = d.getDate();
  if (year === 2026 && m === 11 && day >= 25 && day <= 30) return day - 25;
  return 0;
}
function setNetwork() {
  const badge = document.querySelector('#networkBadge');
  if (!badge) return;
  const offline = !navigator.onLine;
  badge.textContent = offline ? 'Hors connexion' : 'En ligne';
  badge.classList.toggle('offline', offline);
}
window.addEventListener('online', setNetwork);
window.addEventListener('offline', setNetwork);
setNetwork();
function installHelp() {
  const v = document.querySelector('#installText'),
    b = document.querySelector('#nativeInstall');
  let msg = '';
  const secure =
    location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  const standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
  if (standalone) {
    msg = 'Le carnet est déjà installé et s’ouvre comme une application.';
    b.style.display = 'none';
  } else if (!secure) {
    msg =
      'Pour installer cette application, publiez ce dossier sur un site HTTPS (par exemple GitHub Pages), ouvrez le lien dans Chrome puis ajoutez-la à votre écran d’accueil.';
    b.style.display = 'none';
  } else if (deferredInstallPrompt) {
    msg = 'Vous pouvez installer le carnet en un clic et retrouver son icône sur votre téléphone.';
    b.style.display = 'block';
  } else if (/iPad|iPhone|iPod/.test(navigator.userAgent)) {
    msg =
      'Sur iPhone : ouvrez cette page dans Safari, appuyez sur Partager puis sur « Sur l’écran d’accueil ».';
    b.style.display = 'none';
  } else {
    msg =
      'Dans Chrome sur Android : ouvrez le menu ⋮ puis choisissez « Ajouter à l’écran d’accueil » ou « Installer l’application ». Si ce choix est absent, rechargez la page.';
    b.style.display = 'none';
  }
  v.textContent = msg;
  showSheet('install');
}
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
});
window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  closeSheets();
});
if ('serviceWorker' in navigator && ['https:', 'http:'].includes(location.protocol)) {
  window.addEventListener('load', () =>
    navigator.serviceWorker
      .register('./sw.js', { updateViaCache: 'none' })
      .catch((e) => console.warn('Service worker non disponible', e)),
  );
}
async function installNative() {
  if (!deferredInstallPrompt) {
    installHelp();
    return;
  }
  const p = deferredInstallPrompt;
  deferredInstallPrompt = null;
  closeSheets();
  p.prompt();
  try {
    await p.userChoice;
  } catch (e) {
    console.warn(e);
  }
}
function shareApp() {
  closeSheets();
  const content = {
    title: "Carnet d'Italie",
    text: 'Notre carnet de voyage Turin – Milan – Aoste',
    url: location.href,
  };
  if (navigator.share) {
    navigator.share(content).catch(() => {});
  } else if (navigator.clipboard && location.protocol !== 'file:') {
    navigator.clipboard
      .writeText(location.href)
      .then(() => alert('Lien copié'))
      .catch(() => prompt('Copiez le lien', location.href));
  } else prompt('Copiez le lien', location.href);
}
