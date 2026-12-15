(function () {
  const stops = [
    { id: "lobachevsky", num: 1, lat: 55.792030, lng: 49.119819, shortRu: "ул. Лобачевского", shortTt: "Лобачевский ур.", ru: "1. Улица Лобачевского", tt: "1. Лобачевский урамы" },
    { id: "butlerov",    num: 2, lat: 55.787414, lng: 49.129287, shortRu: "ул. Бутлерова", shortTt: "Бутлеров ур.", ru: "2. Улица Бутлерова", tt: "2. Бутлеров урамы" },
    { id: "zinin",       num: 3, lat: 55.792450, lng: 49.155800, shortRu: "ул. Зинина", shortTt: "Зинин ур.", ru: "3. Улица Зинина", tt: "3. Зинин урамы" },
    { id: "bekhterev",   num: 4, lat: 55.789847, lng: 49.143398, shortRu: "ул. Бехтерева", shortTt: "Бехтерев ур.", ru: "4. Улица Бехтерева", tt: "4. Бехтерев урамы" },
    { id: "arbuzov",     num: 5, lat: 55.813900, lng: 49.187077, shortRu: "ул. Ак. Арбузова", shortTt: "Ак. Арбузов ур.", ru: "5. Улица Академика Арбузова", tt: "5. Академик Арбузов урамы" },
    { id: "zavoisky",    num: 6, lat: 55.758084, lng: 49.240954, shortRu: "ул. Ак. Завойского", shortTt: "Ак. Завойский ур.", ru: "6. Улица Академика Завойского", tt: "6. Академик Завойский урамы" },
    { id: "nasyri",      num: 7, lat: 55.780374, lng: 49.118179, shortRu: "ул. Каюма Насыри", shortTt: "Каюм Насыри ур.", ru: "7. Улица Каюма Насыри", tt: "7. Каюм Насыри урамы" },
    { id: "mardzhani",   num: 8, lat: 55.775252, lng: 49.121255, shortRu: "ул. Ш. Марджани", shortTt: "Ш. Мәрҗани ур.", ru: "8. Улица Шигабутдина Марджани", tt: "8. Шиһабетдин Мәрҗани урамы" },
    { id: "tolstoy",     num: 9, lat: 55.795310, lng: 49.139466, shortRu: "ул. Толстого", shortTt: "Толстой ур.", ru: "9. Улица Толстого", tt: "9. Толстой урамы" },
    { id: "khalfin",     num: 10, lat: 55.797141, lng: 49.114343, shortRu: "ул. К. Маркса, 10 (Хальфин)", shortTt: "К. Маркс ур., 10 (Хәлфин)", ru: "10. Первая Казанская гимназия (И. Хальфин)", tt: "10. Беренче Казан гимназиясе (И. Хәлфин)" },
    { id: "ilminsky",    num: 11, lat: 55.791300, lng: 49.159200, shortRu: "ул. Ершова (Ильминский)", shortTt: "Ершов ур. (Ильминский)", ru: "11. Памятное место Н. Ильминского", tt: "11. Николай Ильминский истәлекле урыны" }
  ];

  const minLng = 49.095, maxLng = 49.255;
  const minLat = 55.750, maxLat = 55.822;
  const W = 800, H = 420;

  let scale = 1;
  let panX = 0;
  let panY = 0;
  let isDragging = false;
  let hasMoved = false;
  let startX = 0, startY = 0;

  function toXY(lat, lng) {
    const x = ((lng - minLng) / (maxLng - minLng)) * (W - 90) + 45;
    const y = H - (((lat - minLat) / (maxLat - minLat)) * (H - 90) + 45);
    return { x: Math.round(x), y: Math.round(y) };
  }

  function applyTransform() {
    const g = document.getElementById('mapViewport');
    if (g) {
      g.setAttribute('transform', `translate(${panX}, ${panY}) scale(${scale})`);
    }
  }

  function zoomBy(factor) {
    const newScale = Math.min(4, Math.max(0.85, scale * factor));
    const cx = W / 2;
    const cy = H / 2;
    panX = cx - (cx - panX) * (newScale / scale);
    panY = cy - (cy - panY) * (newScale / scale);
    scale = newScale;
    applyTransform();
  }

  function resetView() {
    scale = 1;
    panX = 0;
    panY = 0;
    applyTransform();
  }

  function renderInteractiveMap() {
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

    const waterVolga = '-200,-200 130,-200 110,180 120,620 -200,620';
    const waterKazanka = '115,155 260,145 450,115 650,95 1000,75 1000,110 650,125 450,145 260,175 115,180';
    const waterKaban = '165,245 190,245 215,345 195,355';

    const hintText = isTt
      ? 'Картаны күчерегез һәм якынайтыгыз · Ноктага басыгыз'
      : 'Перетаскивайте карту и меняйте масштаб · Нажмите на точку';

    const markersSvg = points.map(p => {
      const fullLabel = isTt ? p.tt : p.ru;
      const shortLabel = isTt ? p.shortTt : p.shortRu;
      // Смещаем подпись для 11-й точки вниз, чтобы не перекрывалась с 3-й точкой
      const labelDy = p.id === 'ilminsky' ? 24 : -16;

      return `
        <g class="map-pin" style="cursor:pointer" data-id="${p.id}" data-title="${fullLabel}">
          <rect x="${p.x - 46}" y="${p.y + labelDy - 10}" width="92" height="14" rx="4" fill="rgba(255,255,255,0.9)" stroke="#d1d5db" stroke-width="0.8"></rect>
          <text x="${p.x}" y="${p.y + labelDy}" text-anchor="middle" fill="#145c38" font-size="9.5" font-weight="600" font-family="sans-serif">${shortLabel}</text>
          <circle cx="${p.x}" cy="${p.y}" r="13" fill="#c8102e" stroke="#ffffff" stroke-width="2.2"></circle>
          <circle cx="${p.x}" cy="${p.y}" r="14.5" fill="none" stroke="#d4a017" stroke-width="1.4"></circle>
          <text x="${p.x}" y="${p.y + 4}" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="700" font-family="sans-serif">${p.num}</text>
        </g>
      `;
    }).join('');

    mapCard.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px;">
        <span style="font-size:13px;font-weight:600;color:#145c38;">🗺️ ${hintText}</span>
        <span id="mapHoverLabel" style="font-size:13px;font-weight:700;color:#c8102e;min-height:20px;"></span>
      </div>
      <div id="mapBox" style="position:relative;width:100%;overflow:hidden;border-radius:10px;border:1px solid #d1d5db;background:#f4f7f4;touch-action:none;cursor:grab;">
        <!-- Кнопки управления масштабом -->
        <div style="position:absolute;right:10px;top:10px;z-index:5;display:flex;flex-direction:column;gap:4px;">
          <button id="zoomInBtn" title="Приблизить" style="width:32px;height:32px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;color:#145c38;font-size:18px;font-weight:700;cursor:pointer;box-shadow:0 2px 5px rgba(0,0,0,.1);">+</button>
          <button id="zoomOutBtn" title="Отдалить" style="width:32px;height:32px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;color:#145c38;font-size:18px;font-weight:700;cursor:pointer;box-shadow:0 2px 5px rgba(0,0,0,.1);">−</button>
          <button id="zoomResetBtn" title="Сбросить вид" style="width:32px;height:32px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;color:#145c38;font-size:13px;font-weight:700;cursor:pointer;box-shadow:0 2px 5px rgba(0,0,0,.1);">⟲</button>
        </div>

        <svg id="kazanSvgMap" viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;max-height:400px;user-select:none;">
          <g id="mapViewport" transform="translate(${panX}, ${panY}) scale(${scale})">
            <rect x="-400" y="-400" width="1600" height="1200" fill="#f4f7f4"/>
            <!-- Основные магистрали Казани (ориентиры) -->
            <path d="M120,200 L900,130 M130,260 L900,220 M150,320 L900,310 M240,160 L280,500 M380,130 L440,500 M540,110 L620,500" stroke="#e2e8e4" stroke-width="5" fill="none"/>
            <!-- Водные объекты -->
            <polygon points="${waterVolga}" fill="#cfe8f3"/>
            <polygon points="${waterKazanka}" fill="#cfe8f3"/>
            <polygon points="${waterKaban}" fill="#cfe8f3"/>
            <!-- Ориентиры города -->
            <text x="55" y="290" fill="#6b9eb8" font-size="13" font-weight="600" transform="rotate(-85 55,290)" font-family="sans-serif">${isTt ? 'Идел елгасы' : 'р. Волга'}</text>
            <text x="340" y="135" fill="#6b9eb8" font-size="12" font-weight="600" transform="rotate(-7 340,135)" font-family="sans-serif">${isTt ? 'Казансу елгасы' : 'р. Казанка'}</text>
            <text x="155" y="310" fill="#6b9eb8" font-size="11" font-weight="600" transform="rotate(75 155,310)" font-family="sans-serif">${isTt ? 'Кабан күле' : 'оз. Кабан'}</text>
            <text x="135" y="192" fill="#9ca3af" font-size="10" font-weight="600" font-family="sans-serif">${isTt ? 'Казан Кремле' : 'Казанский Кремль'}</text>
            <!-- Линия маршрута -->
            <polyline points="${polyPoints}" fill="none" stroke="#1e7a4c" stroke-width="3" stroke-dasharray="7,5" stroke-linecap="round" stroke-linejoin="round"/>
            <!-- Остановки -->
            ${markersSvg}
          </g>
        </svg>
      </div>
    `;

    // Кнопки масштаба
    document.getElementById('zoomInBtn').onclick = () => zoomBy(1.3);
    document.getElementById('zoomOutBtn').onclick = () => zoomBy(1 / 1.3);
    document.getElementById('zoomResetBtn').onclick = resetView;

    const mapBox = document.getElementById('mapBox');
    const svgEl = document.getElementById('kazanSvgMap');

    // Масштабирование колёсиком мыши
    mapBox.addEventListener('wheel', (e) => {
      e.preventDefault();
      zoomBy(e.deltaY < 0 ? 1.18 : 1 / 1.18);
    }, { passive: false });

    // Перетаскивание мышью и пальцем (Pointer Events)
    mapBox.addEventListener('pointerdown', (e) => {
      if (e.target.tagName === 'BUTTON') return;
      isDragging = true;
      hasMoved = false;
      startX = e.clientX;
      startY = e.clientY;
      mapBox.style.cursor = 'grabbing';
    });

    window.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) hasMoved = true;
      const rect = svgEl.getBoundingClientRect();
      const ratioX = W / (rect.width || W);
      const ratioY = H / (rect.height || H);
      panX += dx * ratioX;
      panY += dy * ratioY;
      startX = e.clientX;
