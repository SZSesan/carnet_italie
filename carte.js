'use strict';
// Carte et liste partagent les mêmes étapes, y compris les passages répétés au même endroit.
let lastRoute;
let map,
  pointsLayer,
  linesLayer,
  tiles,
  routeController,
  mapRevision = 0,
  displayed = [],
  loading = false,
  tilesSeen = false;
const validRow = (r) => withPoint(r.p);
function mapRows() {
  if (!state.mapDay) return filtered(state.search).map((p) => ({ p }));
  return plan[state.day].steps
    .map((s, j) => ({ s, j, p: BYID[s.id] }))
    .filter((r) => matchesStep(r.s, state.routeFilter));
}
function cancelRoute() {
  mapRevision++;
  routeController?.abort();
  routeController = null;
}
function mapAction(action, data) {
  const i = Number(data.day ?? state.day);
  switch (action) {
    case 'route-day':
    case 'list-day':
    case 'pin':
      if (i !== state.day) setDay(i);
      Object.assign(state, {
        mapDay: true,
        single: null,
        focusId: action === 'pin' ? data.uid : null,
        mode: plan[i].mode,
        display: action === 'list-day' ? 'list' : 'map',
      });
      if (action !== 'pin') state.routeFilter = state.view === 'agenda' ? state.status : 'all';
      nav('map', false);
      return;
    case 'map-display':
      state.display = data.value;
      state.focusId = null;
      break;
    case 'map-scope':
      state.mapDay = data.value === 'day';
      state.focusId = null;
      state.single = null;
      state.routeFilter = 'all';
      if (state.mapDay) state.mode = plan[i].mode;
      break;
    case 'catalog-map':
      Object.assign(state, { mapDay: false, display: 'map', single: null, focusId: null });
      nav('map', false);
      return;
    case 'goto-map':
    case 'route-one': {
      const p = BYID[data.id];
      state.search = finder(p.city === 'Trajet' ? 'Toutes' : p.city);
      Object.assign(state, {
        mapDay: false,
        display: 'map',
        single: action === 'route-one' ? p.id : null,
        focusId: p.id,
        mode: 'walking',
      });
      nav('map', false);
      return;
    }
    case 'route-origin':
      state.origin = data.value;
      if (data.value === 'gps' && !state.gps) {
        locate();
        return;
      }
      break;
    case 'clear-route':
      state.focusId = null;
      state.single = null;
      state.mapDay = false;
      break;
    case 'fit':
      state.focusId = null;
      break;
    case 'retry-map':
      if (!window.L) loading = false;
      tiles?.redraw();
      break;
    default:
      return;
  }
  renderMap();
}
function renderMap(rebuild = true, ready = false) {
  if (state.view !== 'map') return;
  cancelRoute();
  const list = state.display === 'list',
    day = state.mapDay;
  if (rebuild) {
    $('#mapHead').innerHTML = `<div class="row wrap map-switch">
   <div class="tabset">${chip('map-scope', 'Parcours', 'day', day)}${chip('map-scope', 'Lieux', 'places', !day)}</div>
   <div class="tabset">${chip('map-display', 'Carte', 'map', !list)}${chip('map-display', 'Liste', 'list', list)}</div></div>
   ${
     day
       ? `<div class="row mode-row">${changeDate('mapDay')}<select id="routeFilter" aria-label="Étapes affichées">${choices({ all: 'Toutes', todo: 'À faire', done: 'Faites', archive: 'Archivées' }, state.routeFilter)}</select></div>
     <div class="row map-title"><b>${esc(titleDay(state.day))}</b>${act('edit-day', 'Modifier', 'outline', attr('day', state.day))}</div>`
       : '<div id="mapFilters"></div>'
   }`;
    if (!day) filters($('#mapFilters'), state.search);
  } else if (!ready) {
    state.focusId = null;
    state.single = null;
  }
  displayed = mapRows();
  const rows = displayed,
    geo = rows.filter(validRow);
  $('#mapPanel').hidden = list;
  $('#mapRouteList').hidden = !list;
  if (list) {
    $('#mapRouteList').className = day ? 'box' : 'catalog';
    $('#mapRouteList').innerHTML = rows.length
      ? day
        ? rows.map((r) => stepRow(state.day, r.s, r.j, true)).join('') +
          `<div class="pad-foot">${navigation(rows)}</div>`
        : rows.map((r) => card(r.p)).join('')
      : empty('Aucun résultat pour cette sélection.');
    renderThumbnails();
    return;
  }
  const selected = state.single ? BYID[state.single] : null;
  const origin = selected
    ? state.origin === 'gps' && state.gps
      ? state.gps
      : BYID[{ Milan: 'milan', Aoste: 'aoste' }[selected.city] || 'home']
    : null;
  const active = day || selected;
  const pts = selected ? [origin, selected] : geo.map((r) => r.p);
  const missing = rows.length - geo.length;
  const status = missing
    ? 'Coordonnées manquantes. Consultez la liste pour les adresses.'
    : geo.length
      ? 'Repères indicatifs. Le lien GPS utilise les adresses.'
      : 'Aucun lieu à afficher.';
  $('#mapSide').innerHTML =
    `<div class="row"><strong>${selected ? esc(selected.name) : day ? plural(geo.length, 'étape') : geo.length + (geo.length > 1 ? ' lieux' : ' lieu')}</strong>${act('fit', 'Recentrer', 'outline')}</div>
  ${selected ? `<div class="actions">${chip('route-origin', origin === BYID.home ? 'Parella' : 'Repère ville', 'home', state.origin === 'home')}${chip('route-origin', 'Ma position', 'gps', state.origin === 'gps')}</div>` : ''}
  ${active ? `<div class="row"><select id="mapMode" aria-label="Mode de transport">${choices(modes, state.mode)}</select>${act('clear-route', 'Effacer le tracé', 'ghost')}</div>` : ''}
  <div id="routeStatus" role="status">${status}</div>
  ${day ? `<div class="actions">${navigation(rows)}</div>` : selected ? link(googleRoute([selected.id], state.mode, state.origin === 'gps'), 'Navigation GPS', 'primary') : ''}
  ${day ? `<div class="map-index">${rows.map(({ p, s, j }) => `<button data-action="${withPoint(p) ? 'pin' : 'detail'}" data-id="${p.id}" data-uid="${s.uid}">${marked(s, j)}<span>${esc(p.name)}</span><small>${esc(s.completed && s.visitedAt ? visitTime(s) : s.time)}</small></button>`).join('')}</div>` : ''}
  <small>Positions indicatives. Les points proches sont décalés pour rendre leurs numéros lisibles. Vérifiez le guidage dans le GPS.</small>`;
  const rev = mapRevision;
  if (!window.L || loading) {
    $('#leafletMap').hidden = true;
    $('#schematic').hidden = false;
    schematic(geo);
    loadLibrary();
    return;
  }
  $('#schematic').hidden = true;
  $('#leafletMap').hidden = false;
  if (!map) setupMap();
  map.invalidateSize({ animate: false });
  linesLayer.clearLayers();
  const focus = geo.find((r) => (r.s?.uid || r.p.id) === state.focusId);
  const bounds = pts.map((p) => [p.lat, p.lng]);
  if (state.centerGPS && state.gps && !selected) {
    map.setView([state.gps.lat, state.gps.lng], 15, { animate: false });
    state.centerGPS = false;
  } else if (focus && !selected) map.setView([focus.p.lat, focus.p.lng], 16, { animate: false });
  else if (bounds.length) map.fitBounds(bounds, { padding: [38, 42], maxZoom: 16, animate: false });
  else map.setView([45.5, 8.15], 8, { animate: false });
  drawPins();
  if (!selected) state.focusId = null;
  if (active && pts.length > 1 && !missing) {
    drawLine(pts, rev);
  } else if (day && missing)
    $('#routeStatus').textContent =
      plural(missing, 'étape') + ' sans coordonnées. Ouvrez la liste pour accéder à toutes les adresses.';
}
function navigation(rows) {
  if (!rows.length) return '';
  if (rows.length === 1) return gps(rows[0].p);
  const chunk = state.mode === 'transit' ? 1 : 4,
    links = [];
  for (let i = 0; i < rows.length - 1; i += chunk) {
    const seg = rows.slice(i, i + chunk + 1);
    links.push(
      link(
        googleRoute(
          seg.map((r) => r.p.id),
          state.mode,
        ),
        rows.length <= chunk + 1 ? 'Itinéraire GPS' : 'GPS ' + (seg[0].j + 1) + ' → ' + (seg.at(-1).j + 1),
        i ? 'outline' : 'primary',
      ),
    );
  }
  return links.join('');
}
// Le schéma reste utilisable même sans avoir chargé les tuiles ou Leaflet.
function loadLibrary() {
  if (loading || window.L) return;
  loading = true;
  const css = document.createElement('link'),
    script = document.createElement('script');
  css.rel = 'stylesheet';
  css.href = './vendor/leaflet.css?v=6';
  script.src = './vendor/leaflet.js?v=6';
  const ready = (file) =>
    new Promise((resolve, reject) => {
      file.onload = resolve;
      file.onerror = reject;
      document.head.append(file);
    });
  Promise.all([ready(css), ready(script)])
    .then(() => {
      loading = false;
      if (state.view === 'map' && state.display === 'map') renderMap(false, true);
    })
    .catch(() => {
      loading = false;
    });
}
function setupMap() {
  map = L.map('leafletMap', {
    zoomControl: false,
    preferCanvas: true,
    zoomAnimation: false,
    fadeAnimation: false,
  }).setView([45.075, 7.68], 13);
  L.control.zoom({ position: 'topright' }).addTo(map);
  tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  });
  tiles.on('tileload', () => {
    tilesSeen = true;
    $('#tileNotice').hidden = true;
  });
  tiles.on('tileerror', () => {
    if (!tilesSeen) {
      $('#tileNotice').hidden = false;
      $('#tileNotice').textContent = 'Repères sans fond de carte';
    }
  });
  tiles.addTo(map);
  linesLayer = L.layerGroup().addTo(map);
  pointsLayer = L.layerGroup().addTo(map);
  map.on('zoomend', drawPins);
}
function spread(x, y, used, w, h) {
  for (let ring = 0; ring < 12; ring++) {
    const n = ring === 0 ? 1 : ring * 8;
    for (let j = 0; j < n; j++) {
      const a = (j * 2 * Math.PI) / n;
      const px = x + ring * 36 * Math.cos(a),
        py = y + ring * 36 * Math.sin(a);
      if (ring && (px < 16 || py < 16 || px > w - 16 || py > h - 16)) continue;
      if (used.every(([u, v]) => Math.hypot(u - px, v - py) > 33)) {
        used.push([px, py]);
        return [px, py];
      }
    }
  }
  return [x, y];
}
function drawPins() {
  if (!map || !pointsLayer || state.view !== 'map' || state.display !== 'map') return;
  pointsLayer.clearLayers();
  const size = map.getSize(),
    used = [];
  let focusMarker;
  for (const { p, s, j } of displayed.filter(validRow)) {
    const active = (s?.uid || p.id) === state.focusId;
    const anchor = L.latLng(p.lat, p.lng),
      pt = map.latLngToContainerPoint(anchor);
    const [x, y] =
      s && pt.x >= 0 && pt.y >= 0 && pt.x <= size.x && pt.y <= size.y
        ? spread(pt.x, pt.y, used, size.x, size.y - 18)
        : [pt.x, pt.y];
    const offset = pt.x !== x || pt.y !== y,
      coord = offset ? map.containerPointToLatLng([x, y]) : anchor;
    if (offset)
      L.polyline([anchor, coord], { color: '#465f54', weight: 1.6, interactive: false }).addTo(pointsLayer);
    const title = (s ? 'Étape ' + (j + 1) + ' · ' : '') + p.name;
    const icon = L.divIcon({
      html: `<div class="route-pin ${s?.completed ? 'visited' : ''} ${active ? 'focus' : ''} ${!s ? 'poi' : ''}">${s ? j + 1 : CATS[p.cat][1]}</div>`,
      className: 'number-pin',
      iconSize: [32, 32],
      iconAnchor: [16, 16],
      popupAnchor: [0, -16],
    });
    const marker = L.marker(coord, { icon, title, zIndexOffset: active ? 5000 : 1000, keyboard: true }).addTo(
      pointsLayer,
    );
    marker.bindPopup(`<b>${esc(title)}</b><p>${esc(s?.completed && s.visitedAt ? 'Faite à ' + visitTime(s) : s?.time || p.zone)} · ${esc(stripped(p.address))}</p>
    ${act('detail', 'Fiche', 'outline', attr('id', p.id))} ${s ? visitButton(state.day, s) + gps(p) : act('route-one', 'Itinéraire', 'ghost', attr('id', p.id))}`);
    if (active && !state.single) focusMarker = marker;
  }
  if (state.gps)
    L.circleMarker([state.gps.lat, state.gps.lng], {
      radius: 8,
      color: 'white',
      fillColor: '#265edb',
      fillOpacity: 1,
    })
      .addTo(pointsLayer)
      .bindPopup('Ma position');
  if (focusMarker) focusMarker.openPopup();
}
function schematic(rows) {
  const el = $('#schematic');
  const w = el.clientWidth || 320,
    h = el.clientHeight || 350,
    used = [];
  const xs = rows.map(({ p }) => p.lng * Math.cos(Math.PI / 4)),
    ys = rows.map(({ p }) => -p.lat);
  const minX = Math.min(...xs),
    minY = Math.min(...ys),
    dx = Math.max(...xs) - minX,
    dy = Math.max(...ys) - minY;
  const scale = Math.min((w - 56) / (dx || 0.00001), (h - 109) / (dy || 0.00001));
  const pts = rows.map((r, i) => [
    (xs[i] - minX - dx / 2) * scale + w / 2,
    (ys[i] - minY - dy / 2) * scale + h / 2 - 14,
  ]);
  const polyline =
    state.mapDay && rows.length === displayed.length
      ? `<svg width="100%" height="100%" aria-hidden="true"><polyline points="${pts.map((x) => x.join(',')).join(' ')}" fill="none" stroke="#698978" stroke-width="2.5" stroke-dasharray="5 6"/></svg>`
      : '';
  el.innerHTML =
    polyline +
    rows
      .map(({ p, s, j }, i) => {
        const [x, y] = s ? spread(...pts[i], used, w, h - 66) : pts[i];
        return `<button class="route-pin ${s?.completed ? 'visited' : ''} ${!s ? 'poi' : ''} ${(s?.uid || p.id) === state.focusId ? 'focus' : ''}" style="left:${x}px;top:${y}px" data-action="detail" data-id="${p.id}" aria-label="${esc((s ? j + 1 + ' · ' : '') + p.name)}">${s ? j + 1 : CATS[p.cat][1]}</button>`;
      })
      .join('') +
    `<div class="schema-label">Schéma sans fond de carte ${navigator.onLine ? act('retry-map', 'Recharger', 'outline') : ''}</div>`;
}
async function drawLine(pts, rev) {
  const el = $('#routeStatus'),
    coords = pts.map((p) => [p.lat, p.lng]);
  const dotted = L.polyline(coords, { color: '#97541d', weight: 3, opacity: 0.85, dashArray: '6,8' }).addTo(
    linesLayer,
  );
  const fallback = 'Pointillés · ordre des arrêts à vol d’oiseau. Utilisez le GPS pour le guidage.';
  if (state.mode === 'transit' || !navigator.onLine || pts.some((p) => p.id?.startsWith('custom-'))) {
    el.textContent = fallback;
    return;
  }
  const mode = state.mode;
  const root =
    mode === 'walking'
      ? 'https://routing.openstreetmap.de/routed-foot/route/v1/driving/'
      : 'https://router.project-osrm.org/route/v1/driving/';
  el.textContent = 'Calcul du trajet… Les pointillés relient les étapes à vol d’oiseau.';
  const cacheKey = mode + JSON.stringify(coords);
  if (lastRoute?.key === cacheKey) {
    linesLayer.removeLayer(dotted);
    lastRoute.line.addTo(linesLayer);
    el.textContent = lastRoute.caption;
    return;
  }
  const ctrl = new AbortController();
  routeController = ctrl;
  const timer = setTimeout(() => ctrl.abort(), 10000);
  try {
    let distance = 0,
      duration = 0,
      path = [];
    for (let i = 0; i < pts.length - 1; i += 20) {
      const points = pts
        .slice(i, i + 21)
        .map((p) => p.lng + ',' + p.lat)
        .join(';');
      const res = await fetch(root + points + '?overview=full&geometries=geojson&steps=false', {
        signal: ctrl.signal,
      });
      if (!res.ok) throw Error();
      const rt = (await res.json()).routes[0];
      if (rev !== mapRevision) return;
      const line = rt.geometry.coordinates.map((c) => [c[1], c[0]]);
      path.push(...line);
      distance += rt.distance;
      duration += rt.duration;
    }
    if (rev !== mapRevision || path.length < 2) throw Error();
    linesLayer.removeLayer(dotted);
    const route = L.polyline(path, { color: '#246856', weight: 5, opacity: 0.88 }).addTo(linesLayer);
    const min = Math.round(duration / 60);
    el.textContent = `≈ ${(distance / 1000).toFixed(1).replace('.', ',')} km · ${min >= 60 ? Math.floor(min / 60) + ' h ' : ''}${min % 60} min hors arrêts. Estimation ${mode === 'driving' ? 'en voiture' : 'à pied'}.`;
    lastRoute = { key: cacheKey, line: route, caption: el.textContent };
  } catch {
    if (rev === mapRevision) el.textContent = fallback;
  } finally {
    clearTimeout(timer);
  }
}
window.addEventListener('online', () => {
  if (state.view === 'map') {
    tilesSeen = false;
    tiles?.redraw();
    renderMap();
  }
});
window.addEventListener('resize', () => {
  if (state.view === 'map' && state.display === 'map' && !map) schematic(displayed.filter(validRow));
});
