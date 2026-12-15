(function () {
  const stops = [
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

  // Перевод географических координат Казани в координаты схемы (800 x 420)
  const minLng = 49.095, maxLng = 49.255;
  const minLat = 55.750, maxLat = 55.822;
  const W = 800, H = 420;

  function toXY(lat, lng) {
    const x = ((lng - minLng) / (maxLng - minLng)) * (W - 80) + 40;
    const y = H - (((lat - minLat) / (maxLat - minLat)) * (H - 80) + 40);
    return { x: Math.round(x), y: Math.round(y) };
  }

  function renderOfflineMap() {
    const routeSection = document.getElementById('route');
    if (!routeSection) return;

    let mapCard = document.getElementById('routeMapCard');
    if (!mapCard) {
      mapCard = document.createElement('div');
      mapCard.id = 'routeMapCard';
      mapCard.className = 'card';
      mapCard.style.padding = '14px';
      const firstCard = routeSection.querySelector('.card');
      routeSection.insertBefore(mapCard, firstCard);
    }

    const isTt = document.documentElement.lang === 'tt';
    const points = stops.map(s => Object.assign({}, s, toXY(s.lat, s.lng)));
    const polyPoints = points.map(p => p.x + ',' + p.y).join(' ');

    const waterVolga = '0,0 130,0 110,180 120,420 0,420';
    const waterKazanka = '115,155 260,145 450,115 650,95 800,85 800,115 650,125 450,145 260,175 115,180';
    const waterKaban = '165,245 190,245 215,345 195,355';

    const hintText = isTt
      ? 'Казан буенча маршрут схемасы · Карточканы ачу өчен ноктага басыгыз'
      : 'Интерактивная схема маршрута по Казани · Нажмите на точку, чтобы открыть карточку';

    const markersSvg = points.map(p => {
      const label = isTt ? p.tt : p.ru;
      return `
        <g class="map-pin" style="cursor:pointer" onclick="openHero('${p.id}')" data-title="${label}">
          <circle cx="${p.x}" cy="${p.y}" r="14" fill="#c8102e" stroke="#ffffff" stroke-width="2.5"></circle>
          <circle cx="${p.x}" cy="${p.y}" r="15.5" fill="none" stroke="#d4a017" stroke-width="1.5"></circle>
          <text x="${p.x}" y="${p.y + 4}" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="700" font-family="sans-serif">${p.num}</text>
        </g>
      `;
    }).join('');

    mapCard.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px;">
        <span style="font-size:13px;font-weight:600;color:#145c38;">🗺️ ${hintText}</span>
        <span id="mapHoverLabel" style="font-size:13px;font-weight:700;color:#c8102e;min-height:20px;"></span>
      </div>
      <div style="width:100%;overflow:hidden;border-radius:10px;border:1px solid #d1d5db;background:#f4f7f4;">
        <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;max-height:380px;">
          <!-- Фон города и кварталы -->
          <rect width="${W}" height="${H}" fill="#f4f7f4"/>
          <path d="M120,200 L800,140 M130,260 L800,220 M150,320 L800,310 M240,160 L280,420 M380,130 L440,420 M540,110 L620,420" stroke="#e2e8e4" stroke-width="4" fill="none"/>
          <!-- Водные объекты Казани -->
          <polygon points="${waterVolga}" fill="#cfe8f3"/>
          <polygon points="${waterKazanka}" fill="#cfe8f3"/>
          <polygon points="${waterKaban}" fill="#cfe8f3"/>
          <text x="55" y="290" fill="#6b9eb8" font-size="13" font-weight="600" transform="rotate(-85 55,290)" font-family="sans-serif">${isTt ? 'Идел елгасы' : 'р. Волга'}</text>
          <text x="340" y="135" fill="#6b9eb8" font-size="12" font-weight="600" transform="rotate(-7 340,135)" font-family="sans-serif">${isTt ? 'Казансу елгасы' : 'р. Казанка'}</text>
          <text x="155" y="310" fill="#6b9eb8" font-size="11" font-weight="600" transform="rotate(75 155,310)" font-family="sans-serif">${isTt ? 'Кабан күле' : 'оз. Кабан'}</text>
          <!-- Линия маршрута -->
          <polyline points="${polyPoints}" fill="none" stroke="#1e7a4c" stroke-width="3" stroke-dasharray="7,5" stroke-linecap="round" stroke-linejoin="round"/>
          <!-- Точки остановок -->
          ${markersSvg}
        </svg>
      </div>
    `;

    const hoverLabel = document.getElementById('mapHoverLabel');
    mapCard.querySelectorAll('.map-pin').forEach(pin => {
      pin.addEventListener('mouseenter', () => {
        if (hoverLabel) hoverLabel.textContent = pin.getAttribute('data-title');
      });
      pin.addEventListener('mouseleave', () => {
        if (hoverLabel) hoverLabel.textContent = '';
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderOfflineMap);
  } else {
    renderOfflineMap();
  }

  const origSetLang = window.setLang;
  window.setLang = function (lang) {
    if (typeof origSetLang === 'function') origSetLang(lang);
    renderOfflineMap();
  };
})();
