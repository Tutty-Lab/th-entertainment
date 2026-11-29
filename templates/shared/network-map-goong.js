// Goong's documented flat style; geography and labels come from the provider.
// https://help.goong.io/kb/website-javascrip-api/maplibre/tich-hop-goong-map-sdk-vao-trang-web/
export function mountGoongMap(canvas, key, countryBounds) {
  const status = canvas.nextElementSibling;
  const message = status.querySelector('span');
  const retry = status.querySelector('button');
  const buttons = [...document.querySelectorAll('[data-map-country]')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let map, timer, failed = false, active = 'world';
  const state = (value, text = '') => {
    canvas.dataset.mapState = value;
    canvas.setAttribute('aria-busy', String(value === 'loading'));
    status.hidden = value === 'ready';
    message.textContent = text;
    retry.hidden = value !== 'error';
  };
  const fail = () => {
    failed = true;
    clearTimeout(timer);
    state('error', 'Không tải được bản đồ');
  };
  const fit = (animate = false) => {
    const duration = animate && !reduced ? 800 : 0;
    if (active === 'world') {
      map.easeTo({ center: [0, 15], zoom: Math.max(0, Math.log2(canvas.clientWidth / 512)), duration });
    } else {
      const bounds = countryBounds[active].map(([lat, lon]) => [lon, lat]);
      map.fitBounds(bounds, { padding: 24, duration });
    }
  };
  const loadAsset = (tag, filename) => new Promise((resolve, reject) => {
    const element = document.createElement(tag);
    const url = new URL('./vendor/maplibre/' + filename, import.meta.url);
    if (tag === 'link') { element.rel = 'stylesheet'; element.href = url; }
    else element.src = url;
    element.onload = resolve;
    element.onerror = () => { element.remove(); reject(new Error('Map library unavailable')); };
    document.head.append(element);
  });
  let assets;
  async function start() {
    if (map) { map.remove(); map = null; }
    failed = false;
    clearTimeout(timer);
    state('loading', 'Đang tải bản đồ');
    timer = setTimeout(fail, 20000);
    try {
      assets ||= Promise.all([
        loadAsset('link', 'maplibre-gl.css'),
        window.maplibregl ? Promise.resolve() : loadAsset('script', 'maplibre-gl.js')
      ]).catch(error => { assets = null; throw error; });
      await assets;
      const api = window.maplibregl;
      map = new api.Map({
        container: canvas,
        style: 'https://tiles.goong.io/assets/goong_map_web.json?api_key=' + encodeURIComponent(key),
        center: [0, 15], zoom: Math.max(0, Math.log2(canvas.clientWidth / 512)),
        maxZoom: 18, renderWorldCopies: false, scrollZoom: false,
        dragRotate: false, pitchWithRotate: false,
        locale: { 'NavigationControl.ZoomIn': 'Phóng to', 'NavigationControl.ZoomOut': 'Thu nhỏ' }
      });
      map.touchZoomRotate.disableRotation();
      map.addControl(new api.NavigationControl({ showCompass: false }), 'bottom-right');
      map.on('error', fail);
      map.on('load', () => fit());
      map.on('idle', () => {
        if (!failed) { clearTimeout(timer); state('ready'); }
      });
    } catch { fail(); }
  }
  buttons.forEach(button => button.addEventListener('click', () => {
    active = button.dataset.mapCountry;
    buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    if (map) fit(true);
  }));
  retry.addEventListener('click', start);
  let width = canvas.clientWidth;
  new ResizeObserver(() => {
    if (!map || canvas.clientWidth === width) return;
    width = canvas.clientWidth;
    map.resize();
    fit();
  }).observe(canvas);
  canvas.dataset.mapState = 'waiting';
  new IntersectionObserver((entries, observer) => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    start();
  }, { rootMargin: '400px' }).observe(canvas);
}
