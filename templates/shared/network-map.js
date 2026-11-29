import { goongMapKey } from './map-config.js';

const countryBounds = {
  cz: [[48.5, 12.0], [51.1, 18.9]],
  de: [[47.2, 5.8], [55.1, 15.1]],
  pl: [[49.0, 14.1], [54.9, 24.2]],
  gb: [[49.8, -8.7], [59.5, 2.0]],
  at: [[46.3, 9.5], [49.1, 17.2]],
  sk: [[47.7, 16.8], [49.7, 22.6]],
  vn: [[6.0, 101.5], [24.0, 118.0]]
};

function loadLeaflet() {
  const stylesheet = new Promise((resolve, reject) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = new URL('./vendor/leaflet/leaflet.css', import.meta.url);
    link.onload = resolve;
    link.onerror = () => { link.remove(); reject(new Error('Map styles unavailable')); };
    document.head.append(link);
  });
  const library = window.L ? Promise.resolve() : new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = new URL('./vendor/leaflet/leaflet.js', import.meta.url);
    script.onload = resolve;
    script.onerror = () => { script.remove(); reject(new Error('Map library unavailable')); };
    document.head.append(script);
  });
  return Promise.all([stylesheet, library]);
}

export function mountNetworkMap() {
  const canvas = document.querySelector('[data-network-map]');
  if (!canvas || canvas.dataset.mapState) return;
  if (goongMapKey) {
    import('./network-map-goong.js').then(({ mountGoongMap }) => mountGoongMap(canvas, goongMapKey, countryBounds));
    return;
  }
  canvas.dataset.mapState = 'waiting';
  const status = canvas.nextElementSibling;
  const message = status.querySelector('span');
  const retry = status.querySelector('button');
  const buttons = [...document.querySelectorAll('[data-map-country]')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let map, tiles, timeout;
  let active = 'world';
  const setState = (state, text = '') => {
    canvas.dataset.mapState = state;
    canvas.setAttribute('aria-busy', String(state === 'loading'));
    status.hidden = state === 'ready';
    message.textContent = text;
    retry.hidden = state !== 'error';
  };
  const fail = () => {
    clearTimeout(timeout);
    setState('error', 'Không tải được bản đồ');
  };
  const loading = () => {
    clearTimeout(timeout);
    setState('loading', 'Đang tải bản đồ');
    timeout = setTimeout(fail, 20000);
  };
  const worldZoom = () => Math.max(0, Math.log2(canvas.clientWidth / 256));
  const fit = (animate = false) => {
    const options = { animate: animate && !reduced, duration: 0.8 };
    if (active === 'world') map.setView([15, 0], worldZoom(), options);
    else map.fitBounds(countryBounds[active], { ...options, padding: [16, 16] });
  };

  buttons.forEach(button => button.addEventListener('click', () => {
    active = button.dataset.mapCountry;
    buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    if (map) fit(true);
  }));

  async function start() {
    loading();
    try {
      await loadLeaflet();
      const L = window.L;
      map = L.map(canvas, {
        scrollWheelZoom: false, zoomControl: false, zoomSnap: 0,
        minZoom: worldZoom(), maxZoom: 18,
        maxBounds: [[-85, -180], [85, 180]], maxBoundsViscosity: 1
      });
      L.control.zoom({ position: 'bottomright', zoomInTitle: 'Phóng to', zoomOutTitle: 'Thu nhỏ' }).addTo(map);
      map.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
      tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 18, noWrap: true,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      });
      tiles.on('loading', loading);
      tiles.on('load', () => {
        clearTimeout(timeout);
        const loaded = [...canvas.querySelectorAll('.leaflet-tile')].some(image => image.complete && image.naturalWidth > 0);
        if (loaded) setState('ready');
        else fail();
      });
      fit();
      tiles.addTo(map);
      let width = canvas.clientWidth;
      new ResizeObserver(() => {
        if (canvas.clientWidth === width) return;
        width = canvas.clientWidth;
        map.invalidateSize({ pan: false });
        map.setMinZoom(worldZoom());
        fit();
      }).observe(canvas);
    } catch {
      if (map) { map.remove(); map = null; }
      fail();
    }
  }

  retry.addEventListener('click', () => {
    // Re-add the layer so Leaflet rounds fractional viewport zoom to tile zoom.
    if (map) { loading(); tiles.remove(); tiles.addTo(map); }
    else start();
  });
  // Load imagery near the viewport, not while the visitor is still at the hero.
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    start();
  }, { rootMargin: '400px' });
  observer.observe(canvas);
}
