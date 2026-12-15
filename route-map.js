(function () {
  const stopsCoords = [
    { id: "lobachevsky", num: 1, lat: 55.792030, lng: 49.119819, ru: "1. Улица Лобачевского", tt: "1. Лобачевский урамы" },
    { id: "butlerov",    num: 2, lat: 55.787414, lng: 49.129287, ru: "2. Улица Бутлерова", tt: "2. Бутлеров урамы" },
    { id: "zinin",       num: 3, lat: 55.792049, lng: 49.156753, ru: "3. Улица Зинина", tt: "3. Зинин урамы" },
    { id: "bekhterev",   num: 4, lat: 55.789847, lng: 49.143398, ru: "4. Улица Бехтерева", tt: "4. Бехтерев урамы" },
    { id: "arbuzov",     num: 5, lat: 55.813900, lng: 49.187077, ru: "5. Улица Академика Арбузова", tt: "5. Академик Арбузов урамы" },
    { id: "zavoisky",    num: 6, lat: 55.758084, lng: 49.240954, ru: "6. Улица Академика Завойского", tt: "6. Академик Завойский урамы" },
    { id: "nasyri",      num: 7, lat: 55.780374, lng: 49.118179, ru: "7. Улица Каюма Насыри", tt: "7. Каюм Насыри урамы" },
    { id: "mardzhani",   num: 8, lat: 55.775252, lng: 49.121255, ru: "8. Улица Шигабутдина Марджани", tt: "8. Шиһабетдин Мәрҗани урамы" },
    { id: "tolstoy",     num: 9, lat: 55.795310, lng: 49.139466, ru: "9. Улица Толстого", tt: "9. Толстой урамы" },
    { id: "khalfin",     num: 10, lat: 55.797141, lng: 49.114343, ru: "10. Первая Казанская гимназия (И. Хальфин)", tt: "10. Беренче Казан гимназиясе (И. Хәлфин)" },
    { id: "ilminsky",    num: 11, lat: 55.791873, lng: 49.157929, ru: "11. Памятное место Н. Ильминского", tt: "11. Николай Ильминский истәлекле урыны" }
  ];

  function loadLeaflet(callback) {
    if (window.L) return callback();

    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(css);

    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js';
    script.onload = callback;
    script.onerror = function () {
      const backup = document.createElement('script');
      backup.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      backup.onload = callback;
      document.head.appendChild(backup);
    };
    document.head.appendChild(script);
  }

  let mapInstance = null;
  let markersLayer = null;

  function renderMap() {
    const routeSection = document.getElementById('route');
    if (!routeSection || !window.L) return;

    let mapCard = document.getElementById('routeMapCard');
    if (!mapCard) {
      mapCard = document.createElement('div');
      mapCard.id = 'routeMapCard';
      mapCard.className = 'card';
      mapCard.style.padding = '12px';
      mapCard.innerHTML = '<div id="kazanRouteMap" style="width:100%;height:360px;border-radius:10px;z-index:1;"></div>';
      const firstCard = routeSection.querySelector('.card');
      routeSection.insertBefore(mapCard, firstCard);
    }

    const isTt = document.documentElement.lang === 'tt';

    if (!mapInstance) {
      mapInstance = L.map('kazanRouteMap').setView(L.latLng(55.790, 49.145), 12);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap'
      }).addTo(mapInstance);

      const latlngs = stopsCoords.map(s => L.latLng(s.lat, s.lng));
      L.polyline(latlngs, { color: '#1e7a4c', weight: 3, dashArray: '6, 6' }).addTo(mapInstance);
      markersLayer = L.layerGroup().addTo(mapInstance);
    }

    markersLayer.clearLayers();
    stopsCoords.forEach(s => {
      const icon = L.divIcon({
        className: '',
        html: '<div style="width:26px;height:26px;background:#c8102e;color:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px;border:2px solid #fff;box-shadow:0 0 0 2px #d4a017;">' + s.num + '</div>',
        iconSize: L.point(26, 26),
        iconAnchor: L.point(13, 13)
      });

      const title = isTt ? s.tt : s.ru;
      const btnLabel = isTt ? 'Карточканы ачу →' : 'Открыть карточку →';
      const popupHtml =
        '<div style="font-family:inherit;font-size:13px;">' +
          '<strong style="color:#145c38;display:block;margin-bottom:6px;">' + title + '</strong>' +
          '<button onclick="openHero(\'' + s.id + '\')" style="background:#1e7a4c;color:#fff;border:none;padding:5px 10px;border-radius:6px;cursor:pointer;font-size:12px;">' + btnLabel + '</button>' +
        '</div>';

      L.marker(L.latLng(s.lat, s.lng), { icon: icon }).bindPopup(popupHtml).addTo(markersLayer);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => loadLeaflet(renderMap));
  } else {
    loadLeaflet(renderMap);
  }

  const origSetLang = window.setLang;
  window.setLang = function (lang) {
    if (typeof origSetLang === 'function') origSetLang(lang);
    if (window.L) renderMap();
  };
})();
