'use strict';

const DATASETS = {
  pilot: {
    label: 'Pilot',
    root: './assets/',
    heroSub: 'Interactive view of the pilot drainage network and coupled flood replay.',
    badges: ['253 manholes', '30 x 34 @ 30 m', '83 mm/hr peak', '2-hour storm'],
    data: {
      boundary: 'data/boundary_wgs84.geojson',
      roads: 'data/roads_wgs84.geojson',
      buildings: 'data/buildings_wgs84.geojson',
      trunkNodes: 'data/trunk_nodes_wgs84.geojson',
      trunkEdges: 'data/trunk_edges_wgs84.geojson',
      fullNodes: 'data/full_nodes_wgs84.geojson',
      fullEdges: 'data/full_edges_wgs84.geojson',
      gridBounds: 'data/grid_bounds.json',
      mode3NodeColors: 'data/mode3_node_colors.json',
      mode3NodesStatic: null,
      mode3Timeline: null,
    },
    overview: {
      subtitle: 'Compact pilot domain with roads, buildings, trunk drainage, and the full mapped network shown together.',
      caption: 'All available layers are turned on by default. Use the layer control to simplify the view.',
      note: 'The pilot view includes buildings as well as the trunk and full drainage layers.',
      chips: ['All layers on by default', 'Buildings included', 'Trunk and full network visible'],
      figureTitle: 'Road subset used for network design',
      figureNote: 'Road classes define candidate drainage corridors before the network is simplified for simulation.',
      legend: [
        { color: '#1a6b3c', label: 'Trunk network' },
        { color: '#2A7B9B', label: 'Full network' },
        { color: '#8b949e', label: 'Roads' },
        { color: '#c8d4de', label: 'Buildings' },
      ],
    },
    compare: {
      subtitle: 'Swipe between the trunk representation and the full mapped network.',
      caption: 'Use the slider or drag the center handle directly.',
      leftText: 'Trunk network — 8 manholes, 9 pipes',
      rightText: 'Full network — 253 manholes, 254 pipes',
    },
    flood: {
      subtitle: 'Coupled flood replay for the pilot domain.',
      caption: 'Surface overlay with drainage markers and lines.',
      note: 'Surface colours show street water depth through time.',
      miniNote: 'Pilot markers update with each exported frame.',
      colorbar: {
        title: 'Surface water depth',
        gradient: 'linear-gradient(to right, #fff5f0, #fcbba1, #fb6a4a, #cb181d, #67000d)',
        labels: ['0 cm', '8 cm', '15 cm', '23 cm', '30 cm'],
      },
      variant: 'animatedNodes',
      edgePath: 'data/full_edges_wgs84.geojson',
      references: [
        {
          title: 'Peak flooding',
          note: 'Final pilot depth view.',
          src: 'img/full_mode3_depth.png',
          alt: 'Pilot flood depth map',
        },
        {
          title: 'Storm forcing',
          note: 'Rainfall used for the pilot replay.',
          src: 'img/full_mode3_forcing.png',
          alt: 'Pilot storm forcing',
        },
      ],
    },
  },
  full: {
    label: 'Full City',
    root: './assets_bhubaneswar_full/',
    heroSub: 'Interactive view of the full-city network and trunk-coupled flood replay.',
    badges: ['1712 trunk manholes', '192 x 218 @ 80 m', '40 mm/hr peak', '6-hour storm'],
    data: {
      boundary: 'data/boundary_wgs84.geojson',
      roads: 'data/roads_wgs84.geojson',
      buildings: null,
      trunkNodes: 'data/trunk_nodes_wgs84.geojson',
      trunkEdges: 'data/trunk_edges_wgs84.geojson',
      fullNodes: 'data/full_nodes_wgs84.geojson',
      fullEdges: 'data/full_edges_wgs84.geojson',
      gridBounds: 'data/grid_bounds.json',
      mode3NodeColors: null,
      mode3NodesStatic: 'data/mode3_nodes_static.json',
      mode3Timeline: 'data/mode3_timeline.json',
    },
    overview: {
      subtitle: 'Full-city domain with roads, the trunk system, and the mapped network shown together.',
      caption: 'All available layers are turned on by default. Buildings are omitted in the citywide view.',
      note: 'The full-city map keeps the view light by omitting buildings while leaving roads and both network layers visible.',
      chips: ['All layers on by default', 'Roads included', 'Buildings omitted'],
      figureTitle: 'Road subset used for network design',
      figureNote: 'The same road-class filtering supports the citywide drainage abstraction used in the full network views.',
      legend: [
        { color: '#1a6b3c', label: 'Trunk network' },
        { color: '#2A7B9B', label: 'Mapped full network' },
        { color: '#8b949e', label: 'Roads' },
      ],
    },
    compare: {
      subtitle: 'Swipe between the tractable trunk system and the mapped citywide network.',
      caption: 'Use the slider or drag the center handle directly.',
      leftText: 'Trunk network — 1712 manholes, 1712 pipes',
      rightText: 'Full network — 23,906 manholes, 23,906 pipes',
    },
    flood: {
      subtitle: 'Trunk-coupled flood replay for the full-city domain.',
      caption: 'Saved surface frames with trunk drainage lines and manholes.',
      note: 'The full-city coupled outputs are trunk-only for drainage. Surface colours come from exported frames.',
      miniNote: 'Use the timeline to step through the 18 exported frames.',
      colorbar: {
        title: 'Surface water depth',
        gradient: 'linear-gradient(to right, #fff5f0, #fcbba1, #fb6a4a, #cb181d, #67000d)',
        labels: ['0 m', '1 m', '2 m', '3 m', '4.5 m'],
      },
      variant: 'staticNodes',
      edgePath: 'data/trunk_edges_wgs84.geojson',
      references: [
        {
          title: 'Peak flooding',
          note: 'Full-city depth summary.',
          src: 'img/mode3_depth.png',
          alt: 'Full-city flood depth map',
        },
        {
          title: 'Storm forcing',
          note: 'Rainfall used for the full-city replay.',
          src: 'img/mode3_forcing.png',
          alt: 'Full-city storm forcing',
        },
      ],
    },
  },
};

const BOUNDARY_STYLE = {
  color: '#1a3a52',
  weight: 2.4,
  fill: false,
  dashArray: '6 4',
};

const state = {
  dataset: 'full',
  activeTab: 'overview',
  cache: {},
  maps: {
    overview: null,
    compareLeft: null,
    compareRight: null,
    flood: null,
  },
  cleanups: {
    overview: [],
    compare: [],
    flood: [],
  },
};

function currentConfig() {
  return DATASETS[state.dataset];
}

function assetURL(relPath) {
  return currentConfig().root + relPath;
}

async function loadJSON(path) {
  if (state.cache[path]) return state.cache[path];
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`Failed to load ${path}: ${response.status}`);
  }
  const payload = await response.json();
  state.cache[path] = payload;
  return payload;
}

function fmtTime(tSeconds) {
  const roundedMinutes = Math.round(Number(tSeconds || 0) / 60);
  const hours = Math.floor(roundedMinutes / 60);
  const minutes = roundedMinutes % 60;
  return hours > 0 ? `t = ${hours} h ${minutes} min` : `t = ${minutes} min`;
}

function fmtDepth(depthM) {
  const depth = Number(depthM || 0);
  if (depth >= 1) return `${depth.toFixed(2)} m`;
  return `${(depth * 100).toFixed(0)} cm`;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

function applyInitialZoom(map, zoomInLevels = 1, levelsBelowDefault = 1) {
  const maxZoom = Number.isFinite(map.getMaxZoom()) ? map.getMaxZoom() : 19;
  const defaultZoom = Math.min(maxZoom, map.getZoom() + zoomInLevels);
  map.setZoom(defaultZoom);
  map.setMinZoom(Math.max(0, defaultZoom - levelsBelowDefault));
}

function osmLayer() {
  return L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    maxZoom: 19,
  });
}

function addLegendControl(map, title, items) {
  if (!items || !items.length) return;
  const control = L.control({ position: 'bottomleft' });
  control.onAdd = () => {
    const div = L.DomUtil.create('div', 'dd-map-legend');
    div.innerHTML = `<h4>${title}</h4>`;
    items.forEach(item => {
      div.innerHTML += `<div><span style="display:inline-block;width:0.9rem;height:0.9rem;background:${item.color};border-radius:0.16rem;margin-right:0.45rem;"></span>${item.label}</div>`;
    });
    return div;
  };
  control.addTo(map);
}

function nodePopupHTML(props) {
  const role = props.node_role === 'outfall' ? 'Outfall' : 'Manhole';
  let html = `<b>${role}: ${props.node_id || '-'}</b>`;
  if (props.surface_elevation_m !== undefined) {
    html += `<br>Surface elev: ${props.surface_elevation_m !== null ? `${Number(props.surface_elevation_m).toFixed(1)} m` : '-'}`;
  }
  if (props.drainage_sector !== undefined) {
    html += `<br>Drainage sector: ${props.drainage_sector || '-'}`;
  }
  if (props.distance_to_outfall_m !== undefined) {
    html += `<br>Distance to outlet: ${props.distance_to_outfall_m !== null ? `${Number(props.distance_to_outfall_m).toFixed(0)} m` : '-'}`;
  }
  return html;
}

function registerCleanup(key, fn) {
  state.cleanups[key].push(fn);
}

function runCleanups(key) {
  while (state.cleanups[key].length) {
    const fn = state.cleanups[key].pop();
    try {
      fn();
    } catch (err) {
      console.warn(`Cleanup failed for ${key}`, err);
    }
  }
}

function destroyOverviewMap() {
  runCleanups('overview');
  if (state.maps.overview) {
    state.maps.overview.remove();
    state.maps.overview = null;
  }
  const host = document.getElementById('map-overview');
  if (host) host.innerHTML = '';
}

function destroyCompareMap() {
  runCleanups('compare');
  if (state.maps.compareLeft) {
    state.maps.compareLeft.remove();
    state.maps.compareLeft = null;
  }
  if (state.maps.compareRight) {
    state.maps.compareRight.remove();
    state.maps.compareRight = null;
  }
  const host = document.getElementById('compare-map');
  if (host) {
    host.classList.remove('dd-map--swipe-compare');
    host.innerHTML = '';
  }
}

function destroyFloodMap() {
  runCleanups('flood');
  if (state.maps.flood) {
    state.maps.flood.remove();
    state.maps.flood = null;
  }
  const host = document.getElementById('map-flood');
  if (host) host.innerHTML = '';
}

function destroyAllMaps() {
  destroyOverviewMap();
  destroyCompareMap();
  destroyFloodMap();
}

function renderHero() {
  const cfg = currentConfig();
  document.querySelectorAll('.dataset-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.dataset === state.dataset);
  });
  document.getElementById('hero-sub').textContent = cfg.heroSub;
  document.getElementById('hero-kpis').innerHTML = cfg.badges
    .map(item => `<span class="dd-inline-kpi">${item}</span>`)
    .join('');
}

function renderOverviewSection() {
  const cfg = currentConfig();
  document.getElementById('overview-sub').textContent = cfg.overview.subtitle;
  document.getElementById('overview-caption').textContent = cfg.overview.caption;
  document.getElementById('overview-note').textContent = cfg.overview.note;
  document.getElementById('overview-chips').innerHTML = cfg.overview.chips
    .map(item => `<span class="section-chip">${item}</span>`)
    .join('');
  document.getElementById('road-figure-title').textContent = cfg.overview.figureTitle;
  document.getElementById('road-figure-note').textContent = cfg.overview.figureNote;
}

function renderCompareSection() {
  const cfg = currentConfig();
  document.getElementById('compare-sub').textContent = cfg.compare.subtitle;
  document.getElementById('compare-caption').textContent = cfg.compare.caption;
  document.getElementById('compare-left-text').textContent = cfg.compare.leftText;
  document.getElementById('compare-right-text').textContent = cfg.compare.rightText;
  document.getElementById('compare-slider').value = '50';
}

function renderFloodSection() {
  const cfg = currentConfig();
  document.getElementById('flood-sub').textContent = cfg.flood.subtitle;
  document.getElementById('flood-caption').textContent = cfg.flood.caption;
  document.getElementById('flood-note').textContent = cfg.flood.note;
  document.getElementById('flood-mini-note').textContent = cfg.flood.miniNote;
  document.getElementById('flood-legend-title').textContent = cfg.flood.colorbar.title;
  document.getElementById('flood-legend-bar').style.background = cfg.flood.colorbar.gradient;
  document.getElementById('flood-legend-scale').innerHTML = cfg.flood.colorbar.labels
    .map(label => `<span>${label}</span>`)
    .join('');
  document.getElementById('flood-slider').value = '0';
  document.getElementById('flood-slider').max = '0';
  document.getElementById('flood-time').textContent = 't = 0 min';
  document.getElementById('flood-summary').textContent = '';
  document.getElementById('flood-play').textContent = 'Play';
  document.getElementById('reference-grid').innerHTML = cfg.flood.references
    .map(item => `
      <article class="reference-card">
        <img src="${assetURL(item.src)}" alt="${item.alt}" />
        <div class="card-body">
          <p class="card-kicker">Reference</p>
          <p class="card-title">${item.title}</p>
          <p class="card-note">${item.note}</p>
        </div>
      </article>
    `)
    .join('');
}

function renderAllCopy() {
  renderHero();
  renderOverviewSection();
  renderCompareSection();
  renderFloodSection();
}

function syncTabUI() {
  document.querySelectorAll('.tab-btn').forEach(button => {
    const isActive = button.dataset.tabTarget === state.activeTab;
    button.classList.toggle('active', isActive);
    button.setAttribute('aria-selected', isActive ? 'true' : 'false');
  });

  document.querySelectorAll('.tab-panel').forEach(panel => {
    panel.classList.toggle('active', panel.dataset.tabPanel === state.activeTab);
  });
}

async function initOverviewMap() {
  const datasetKey = state.dataset;
  const cfg = DATASETS[datasetKey];
  const map = L.map('map-overview', { preferCanvas: true, zoomSnap: 0.25 });
  state.maps.overview = map;
  osmLayer().addTo(map);
  const vectorRenderer = L.canvas();

  const [boundaryGJ, trunkNodesGJ, trunkEdgesGJ, roadsGJ, fullNodesGJ, fullEdgesGJ, buildingsGJ] = await Promise.all([
    loadJSON(cfg.root + cfg.data.boundary),
    loadJSON(cfg.root + cfg.data.trunkNodes),
    loadJSON(cfg.root + cfg.data.trunkEdges),
    loadJSON(cfg.root + cfg.data.roads),
    loadJSON(cfg.root + cfg.data.fullNodes),
    loadJSON(cfg.root + cfg.data.fullEdges),
    cfg.data.buildings ? loadJSON(cfg.root + cfg.data.buildings) : Promise.resolve(null),
  ]);
  if (datasetKey !== state.dataset || !state.maps.overview) return;

  const boundaryLayer = L.geoJSON(boundaryGJ, {
    renderer: vectorRenderer,
    style: BOUNDARY_STYLE,
  }).addTo(map);
  map.fitBounds(boundaryLayer.getBounds(), { padding: [24, 24] });
  applyInitialZoom(map, 1, 1);

  const trunkEdges = L.geoJSON(trunkEdgesGJ, {
    renderer: vectorRenderer,
    style: { color: '#1a6b3c', weight: datasetKey === 'full' ? 2.2 : 2.8, opacity: 0.88 },
  });
  const trunkNodes = L.geoJSON(trunkNodesGJ, {
    filter: feature => feature.properties.node_role !== 'outfall',
    pointToLayer: (feature, latlng) => L.circleMarker(latlng, {
      renderer: vectorRenderer,
      radius: datasetKey === 'full' ? 2 : 4,
      fillColor: '#1a6b3c',
      color: '#fff',
      weight: 1.1,
      fillOpacity: 0.92,
    }),
    onEachFeature: (feature, layer) => {
      layer.bindPopup(nodePopupHTML(feature.properties || {}));
    },
  });
  const trunkLayer = L.layerGroup([trunkEdges, trunkNodes]).addTo(map);

  const roadsLayer = L.layerGroup([
    L.geoJSON(roadsGJ, {
      renderer: vectorRenderer,
      style: { color: '#8b949e', weight: datasetKey === 'full' ? 1.05 : 1.45, opacity: 0.72 },
    }),
  ]).addTo(map);

  const fullLayer = L.layerGroup([
    L.geoJSON(fullEdgesGJ, {
      renderer: vectorRenderer,
      style: { color: '#2A7B9B', weight: datasetKey === 'full' ? 0.95 : 1.7, opacity: 0.76 },
    }),
    L.geoJSON(fullNodesGJ, {
      filter: feature => feature.properties.node_role !== 'outfall',
      pointToLayer: (feature, latlng) => L.circleMarker(latlng, {
        renderer: vectorRenderer,
        radius: datasetKey === 'full' ? 2 : 4,
        fillColor: '#2A7B9B',
        color: '#fff',
        weight: datasetKey === 'full' ? 0.4 : 0.85,
        fillOpacity: 0.86,
      }),
    }),
  ]).addTo(map);

  const buildingsLayer = cfg.data.buildings && buildingsGJ
    ? L.layerGroup([
        L.geoJSON(buildingsGJ, {
          renderer: vectorRenderer,
          style: { color: '#9ba9b4', weight: 0.45, fillColor: '#d7e1e8', fillOpacity: 0.45 },
        }),
      ]).addTo(map)
    : null;

  const overlays = {
    'Trunk drainage network': trunkLayer,
    Roads: roadsLayer,
    'Full drainage network': fullLayer,
  };
  if (buildingsLayer) overlays.Buildings = buildingsLayer;
  L.control.layers({}, overlays, { position: 'topright', collapsed: false }).addTo(map);

  addLegendControl(map, 'Map layers', cfg.overview.legend);
  setTimeout(() => map.invalidateSize(), 80);
}

async function initCompareMap() {
  const datasetKey = state.dataset;
  const cfg = DATASETS[datasetKey];
  const host = document.getElementById('compare-map');
  const slider = document.getElementById('compare-slider');

  host.classList.add('dd-map--swipe-compare');
  host.replaceChildren();

  const leftHost = document.createElement('div');
  leftHost.className = 'dd-compare-map-host dd-compare-map-host--left';
  const rightHost = document.createElement('div');
  rightHost.className = 'dd-compare-map-host dd-compare-map-host--right';
  host.appendChild(rightHost);
  host.appendChild(leftHost);

  const divider = document.createElement('div');
  divider.className = 'dd-compare-divider';
  divider.innerHTML = `
    <div class="dd-compare-divider-bar"></div>
    <div class="dd-compare-handle"><span></span><span></span><span></span></div>
  `;
  host.appendChild(divider);

  const leftMap = L.map(leftHost, { preferCanvas: true, zoomSnap: 0.25, attributionControl: false });
  const rightMap = L.map(rightHost, { preferCanvas: true, zoomSnap: 0.25 });
  state.maps.compareLeft = leftMap;
  state.maps.compareRight = rightMap;
  osmLayer().addTo(leftMap);
  osmLayer().addTo(rightMap);
  const leftRenderer = L.canvas();
  const rightRenderer = L.canvas();

  const [boundaryGJ, trunkNodesGJ, trunkEdgesGJ, fullNodesGJ, fullEdgesGJ] = await Promise.all([
    loadJSON(cfg.root + cfg.data.boundary),
    loadJSON(cfg.root + cfg.data.trunkNodes),
    loadJSON(cfg.root + cfg.data.trunkEdges),
    loadJSON(cfg.root + cfg.data.fullNodes),
    loadJSON(cfg.root + cfg.data.fullEdges),
  ]);
  if (datasetKey !== state.dataset || !state.maps.compareLeft || !state.maps.compareRight) return;

  const boundaryLeft = L.geoJSON(boundaryGJ, {
    renderer: leftRenderer,
    style: BOUNDARY_STYLE,
  }).addTo(leftMap);
  L.geoJSON(boundaryGJ, {
    renderer: rightRenderer,
    style: BOUNDARY_STYLE,
  }).addTo(rightMap);

  L.geoJSON(trunkEdgesGJ, {
    renderer: leftRenderer,
    style: { color: '#1a6b3c', weight: datasetKey === 'full' ? 1.9 : 2.9, opacity: 0.92 },
  }).addTo(leftMap);
  L.geoJSON(trunkNodesGJ, {
    renderer: leftRenderer,
    filter: feature => feature.properties.node_role !== 'outfall',
    pointToLayer: (feature, latlng) => L.circleMarker(latlng, {
      renderer: leftRenderer,
      radius: datasetKey === 'full' ? 1.6 : 4,
      fillColor: '#1a6b3c',
      color: '#fff',
      weight: datasetKey === 'full' ? 1.0 : 1.8,
      fillOpacity: 0.94,
    }),
  }).addTo(leftMap);

  L.geoJSON(fullEdgesGJ, {
    renderer: rightRenderer,
    style: { color: '#24557a', weight: datasetKey === 'full' ? 0.9 : 1.8, opacity: 0.86 },
  }).addTo(rightMap);
  L.geoJSON(fullNodesGJ, {
    renderer: rightRenderer,
    filter: feature => feature.properties.node_role !== 'outfall',
    pointToLayer: (feature, latlng) => L.circleMarker(latlng, {
      renderer: rightRenderer,
      radius: datasetKey === 'full' ? 1.6 : 4,
      fillColor: '#24557a',
      color: '#fff',
      weight: datasetKey === 'full' ? 0.25 : 0.9,
      fillOpacity: 0.9,
    }),
  }).addTo(rightMap);

  leftMap.fitBounds(boundaryLeft.getBounds(), { padding: [24, 24] });
  applyInitialZoom(leftMap, 1, 1);
  rightMap.setView(leftMap.getCenter(), leftMap.getZoom(), { animate: false });

  let sliderRatio = Number(slider.value) / 100;
  let syncGuard = false;
  let dragging = false;

  const applyClips = () => {
    const width = host.clientWidth || leftMap.getSize().x || 1;
    const swipeX = clamp(sliderRatio * width, 0, width);
    divider.style.left = `${swipeX}px`;
    leftHost.style.clipPath = `inset(0 ${Math.max(width - swipeX, 0)}px 0 0)`;
    rightHost.style.clipPath = `inset(0 0 0 ${Math.max(swipeX, 0)}px)`;
  };

  const syncView = (source, target) => {
    if (syncGuard) return;
    syncGuard = true;
    target.setView(source.getCenter(), source.getZoom(), { animate: false });
    syncGuard = false;
  };

  const setSliderFromPointer = clientX => {
    const rect = host.getBoundingClientRect();
    sliderRatio = clamp((clientX - rect.left) / Math.max(rect.width, 1), 0, 1);
    slider.value = String(Math.round(sliderRatio * 100));
    applyClips();
  };

  const onSliderInput = () => {
    sliderRatio = Number(slider.value) / 100;
    applyClips();
  };

  const onPointerDown = event => {
    dragging = true;
    document.body.classList.add('dd-is-dragging');
    leftMap.dragging.disable();
    rightMap.dragging.disable();
    const point = event.touches ? event.touches[0] : event;
    setSliderFromPointer(point.clientX);
    event.preventDefault();
  };

  const onPointerMove = event => {
    if (!dragging) return;
    const point = event.touches ? event.touches[0] : event;
    setSliderFromPointer(point.clientX);
  };

  const onPointerUp = () => {
    if (!dragging) return;
    dragging = false;
    document.body.classList.remove('dd-is-dragging');
    leftMap.dragging.enable();
    rightMap.dragging.enable();
  };

  slider.addEventListener('input', onSliderInput);
  divider.addEventListener('mousedown', onPointerDown);
  divider.addEventListener('touchstart', onPointerDown, { passive: false });
  window.addEventListener('mousemove', onPointerMove);
  window.addEventListener('touchmove', onPointerMove, { passive: false });
  window.addEventListener('mouseup', onPointerUp);
  window.addEventListener('touchend', onPointerUp);
  leftMap.on('move', () => syncView(leftMap, rightMap));
  rightMap.on('move', () => syncView(rightMap, leftMap));
  leftMap.on('resize zoom', applyClips);
  rightMap.on('resize zoom', applyClips);

  setTimeout(() => {
    leftMap.invalidateSize();
    rightMap.invalidateSize();
    applyClips();
  }, 80);

  registerCleanup('compare', () => slider.removeEventListener('input', onSliderInput));
  registerCleanup('compare', () => divider.removeEventListener('mousedown', onPointerDown));
  registerCleanup('compare', () => divider.removeEventListener('touchstart', onPointerDown));
  registerCleanup('compare', () => window.removeEventListener('mousemove', onPointerMove));
  registerCleanup('compare', () => window.removeEventListener('touchmove', onPointerMove));
  registerCleanup('compare', () => window.removeEventListener('mouseup', onPointerUp));
  registerCleanup('compare', () => window.removeEventListener('touchend', onPointerUp));
  registerCleanup('compare', () => leftMap.off('move'));
  registerCleanup('compare', () => rightMap.off('move'));
}

function createFloodController() {
  const slider = document.getElementById('flood-slider');
  const btnPlay = document.getElementById('flood-play');
  const btnPrev = document.getElementById('flood-prev');
  const btnNext = document.getElementById('flood-next');
  const btnReset = document.getElementById('flood-reset');
  const timeNode = document.getElementById('flood-time');
  const summaryNode = document.getElementById('flood-summary');

  return {
    slider,
    btnPlay,
    btnPrev,
    btnNext,
    btnReset,
    timeNode,
    summaryNode,
  };
}

function buildPlayback({ nFrames, onFrame, cleanupKey }) {
  const controls = createFloodController();
  let current = 0;
  let playing = false;
  let timer = null;

  const stop = () => {
    if (timer) window.clearInterval(timer);
    timer = null;
    playing = false;
    controls.btnPlay.textContent = 'Play';
  };

  const go = idx => {
    current = clamp(idx, 0, nFrames - 1);
    controls.slider.value = String(current);
    onFrame(current, controls);
  };

  const start = () => {
    if (playing || nFrames <= 1) return;
    playing = true;
    controls.btnPlay.textContent = 'Pause';
    timer = window.setInterval(() => {
      if (current >= nFrames - 1) {
        stop();
        return;
      }
      go(current + 1);
    }, 650);
  };

  const onSlider = event => {
    stop();
    go(Number(event.target.value));
  };
  const onPlay = () => (playing ? stop() : start());
  const onPrev = () => {
    stop();
    go(current - 1);
  };
  const onNext = () => {
    stop();
    go(current + 1);
  };
  const onReset = () => {
    stop();
    go(0);
  };

  controls.slider.max = String(Math.max(0, nFrames - 1));
  controls.slider.value = '0';
  controls.slider.addEventListener('input', onSlider);
  controls.btnPlay.addEventListener('click', onPlay);
  controls.btnPrev.addEventListener('click', onPrev);
  controls.btnNext.addEventListener('click', onNext);
  controls.btnReset.addEventListener('click', onReset);
  go(0);

  registerCleanup(cleanupKey, () => {
    stop();
    controls.slider.removeEventListener('input', onSlider);
    controls.btnPlay.removeEventListener('click', onPlay);
    controls.btnPrev.removeEventListener('click', onPrev);
    controls.btnNext.removeEventListener('click', onNext);
    controls.btnReset.removeEventListener('click', onReset);
  });
}

async function initFloodMap() {
  const datasetKey = state.dataset;
  const cfg = DATASETS[datasetKey];
  const map = L.map('map-flood', { preferCanvas: true, zoomSnap: 0.25 });
  state.maps.flood = map;
  osmLayer().addTo(map);
  const vectorRenderer = L.canvas();
  map.createPane('floodEdgesPane');
  map.createPane('floodNodesPane');
  map.getPane('floodEdgesPane').style.zIndex = 401;
  map.getPane('floodNodesPane').style.zIndex = 402;
  const edgeRenderer = L.canvas({ pane: 'floodEdgesPane' });
  const nodeRenderer = L.canvas({ pane: 'floodNodesPane' });

  const baseLoads = await Promise.all([
    loadJSON(cfg.root + cfg.data.boundary),
    loadJSON(cfg.root + cfg.data.gridBounds),
    loadJSON(cfg.root + cfg.flood.edgePath),
    cfg.flood.variant === 'animatedNodes'
      ? loadJSON(cfg.root + cfg.data.mode3NodeColors)
      : loadJSON(cfg.root + cfg.data.mode3NodesStatic),
    cfg.flood.variant === 'animatedNodes'
      ? Promise.resolve(null)
      : loadJSON(cfg.root + cfg.data.mode3Timeline),
  ]);
  if (datasetKey !== state.dataset || !state.maps.flood) return;

  const boundaryGJ = baseLoads[0];
  const gridBounds = baseLoads[1];
  const edgeGJ = baseLoads[2];
  const primaryPayload = baseLoads[3];
  const staticTimeline = baseLoads[4];

  const boundaryLayer = L.geoJSON(boundaryGJ, {
    renderer: vectorRenderer,
    style: BOUNDARY_STYLE,
  }).addTo(map);
  map.fitBounds(boundaryLayer.getBounds(), { padding: [22, 22] });
  applyInitialZoom(map, 1, 1);

  L.geoJSON(edgeGJ, {
    pane: 'floodEdgesPane',
    renderer: edgeRenderer,
    style: {
      color: datasetKey === 'full' ? '#446174' : '#24557a',
      weight: datasetKey === 'full' ? 0.75 : 1.25,
      opacity: datasetKey === 'full' ? 0.66 : 0.82,
    },
  }).addTo(map);

  const overlayBounds = [gridBounds.sw, gridBounds.ne];
  const overlayCache = {};
  let currentOverlay = null;

  const getOverlay = idx => {
    if (!overlayCache[idx]) {
      overlayCache[idx] = L.imageOverlay(
        `${cfg.root}frames/mode3_frame_${pad2(idx)}.png`,
        overlayBounds,
        { opacity: 1.0, interactive: false }
      );
    }
    return overlayCache[idx];
  };

  const showOverlay = idx => {
    if (currentOverlay) currentOverlay.remove();
    currentOverlay = getOverlay(idx).addTo(map);
  };

  if (cfg.flood.variant === 'animatedNodes') {
    const frames = primaryPayload;
    const markerMap = {};
    frames[0].nodes.forEach(node => {
      if (node.is_outfall) return;
      const radius = Math.max(2.4, Math.min(5.0, 1.5 + node.strahler * 0.8));
      const marker = L.circleMarker([node.lat, node.lon], {
        pane: 'floodNodesPane',
        renderer: nodeRenderer,
        radius,
        fillColor: node.color,
        color: '#fff',
        weight: 0.85,
        fillOpacity: 0.9,
      }).addTo(map);
      marker.bindPopup(`<b>${node.id}</b><br>Depth: ${Number(node.depth).toFixed(3)} m`);
      markerMap[node.id] = marker;
    });

    buildPlayback({
      cleanupKey: 'flood',
      nFrames: frames.length,
      onFrame: (idx, controls) => {
        const frame = frames[idx];
        showOverlay(idx);
        frame.nodes.forEach(node => {
          const marker = markerMap[node.id];
          if (!marker) return;
          marker.setStyle({ fillColor: node.color });
          marker.setPopupContent(`<b>${node.id}</b><br>Depth: ${Number(node.depth).toFixed(3)} m`);
        });
        const maxDepth = Math.max(...frame.nodes.map(node => Number(node.depth)));
        controls.timeNode.textContent = fmtTime(frame.t_s);
        controls.summaryNode.textContent = `Max surface depth: ${fmtDepth(maxDepth)}`;
      },
    });
    setTimeout(() => map.invalidateSize(), 80);
    return;
  }

  primaryPayload.forEach(node => {
    if (node.is_outfall) return;
    const radius = Math.max(2.1, Math.min(4.2, 1.4 + node.strahler * 0.55));
    L.circleMarker([node.lat, node.lon], {
      pane: 'floodNodesPane',
      renderer: nodeRenderer,
      radius,
      fillColor: '#24557a',
      color: '#fff',
      weight: 0.68,
      fillOpacity: 0.84,
    }).addTo(map).bindPopup(`<b>${node.id}</b><br>Max depth: ${Number(node.max_depth_m).toFixed(1)} m`);
  });

  buildPlayback({
    cleanupKey: 'flood',
    nFrames: staticTimeline.length,
    onFrame: (idx, controls) => {
      const step = staticTimeline[idx];
      showOverlay(idx);
      controls.timeNode.textContent = fmtTime(step.t_s);
      controls.summaryNode.textContent = `Max surface depth: ${fmtDepth(step.max_h_m)}`;
    },
  });
  setTimeout(() => map.invalidateSize(), 80);
}

async function initActiveTab() {
  if (state.activeTab === 'overview') {
    await initOverviewMap();
    return;
  }
  if (state.activeTab === 'compare') {
    await initCompareMap();
    return;
  }
  await initFloodMap();
}

async function activateTab(tabKey) {
  state.activeTab = tabKey;
  syncTabUI();
  destroyAllMaps();
  await initActiveTab();
}

async function switchDataset(datasetKey) {
  if (datasetKey === state.dataset) return;
  state.dataset = datasetKey;
  renderAllCopy();
  await activateTab(state.activeTab);
}

function wireEvents() {
  document.querySelectorAll('.dataset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      switchDataset(btn.dataset.dataset).catch(err => {
        console.error(err);
      });
    });
  });

  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      activateTab(btn.dataset.tabTarget).catch(err => {
        console.error(err);
      });
    });
  });
}

window.addEventListener('DOMContentLoaded', () => {
  wireEvents();
  renderAllCopy();
  syncTabUI();
  initActiveTab().catch(err => {
    console.error(err);
    document.body.insertAdjacentHTML(
      'beforeend',
      `<div class="studio-shell"><div class="info-card"><h3>Dashboard failed to load</h3><p>${err.message}</p></div></div>`
    );
  });
});
