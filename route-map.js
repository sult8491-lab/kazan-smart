(function () {
  const stops = [
    { id: "lobachevsky", num: 1, lat: 55.79203, lng: 49.11982, sRu: "ул. Лобачевского", sTt: "Лобачевский ур.", ru: "1. Улица Лобачевского", tt: "1. Лобачевский урамы" },
    { id: "butlerov",    num: 2, lat: 55.78741, lng: 49.12929, sRu: "ул. Бутлерова", sTt: "Бутлеров ур.", ru: "2. Улица Бутлерова", tt: "2. Бутлеров урамы" },
    { id: "zinin",       num: 3, lat: 55.79245, lng: 49.15580, sRu: "ул. Зинина", sTt: "Зинин ур.", ru: "3. Улица Зинина", tt: "3. Зинин урамы" },
    { id: "bekhterev",   num: 4, lat: 55.78985, lng: 49.14340, sRu: "ул. Бехтерева", sTt: "Бехтерев ур.", ru: "4. Улица Бехтерева", tt: "4. Бехтерев урамы" },
    { id: "arbuzov",     num: 5, lat: 55.81390, lng: 49.18708, sRu: "ул. Ак. Арбузова", sTt: "Ак. Арбузов ур.", ru: "5. Улица Академика Арбузова", tt: "5. Академик Арбузов урамы" },
    { id: "zavoisky",    num: 6, lat: 55.75808, lng: 49.24095, sRu: "ул. Ак. Завойского", sTt: "Ак. Завойский ур.", ru: "6. Улица Академика Завойского", tt: "6. Академик Завойский урамы" },
    { id: "nasyri",      num: 7, lat: 55.78037, lng: 49.11818, sRu: "ул. Каюма Насыри", sTt: "Каюм Насыри ур.", ru: "7. Улица Каюма Насыри", tt: "7. Каюм Насыри урамы" },
    { id: "mardzhani",   num: 8, lat: 55.77525, lng: 49.12126, sRu: "ул. Ш. Марджани", sTt: "Ш. Мәрҗани ур.", ru: "8. Улица Шигабутдина Марджани", tt: "8. Шиһабетдин Мәрҗани урамы" },
    { id: "tolstoy",     num: 9, lat: 55.79531, lng: 49.13947, sRu: "ул. Толстого", sTt: "Толстой ур.", ru: "9. Улица Толстого", tt: "9. Толстой урамы" },
    { id: "khalfin",     num: 10, lat: 55.79714, lng: 49.11434, sRu: "ул. К. Маркса, 10", sTt: "К. Маркс ур., 10", ru: "10. Первая Казанская гимназия (И. Хальфин)", tt: "10. Беренче Казан гимназиясе (И. Хәлфин)" },
    { id: "ilminsky",    num: 11, lat: 55.79130, lng: 49.15920, sRu: "ул. Ершова", sTt: "Ершов ур.", ru: "11. Памятное место Н. Ильминского", tt: "11. Николай Ильминский истәлекле урыны" }
  ];

  const W = 800, H = 420;
  let scale = 1, panX = 0, panY = 0, dragging = false, moved = false, sx = 0, sy = 0;

  function toXY(lat, lng) {
    return {
      x: Math.round(((lng - 49.095) / 0.16) * 710 + 45),
      y: Math.round(H - (((lat - 55.75) / 0.072) * 330 + 45))
    };
  }

  function updateTransform() {
    const vp = document.getElementById('mapViewport');
    if (vp) vp.setAttribute('transform', `translate(${panX},${panY}) scale(${scale})`);
  }

  function zoom(f) {
    const ns = Math.min(4, Math.max(0.85, scale * f));
    panX = 400 - (400 - panX) * (ns / scale);
    panY = 210 - (210 - panY) * (ns / scale);
    scale = ns;
    updateTransform();
  }

  function renderMap() {
    const sec = document.getElementById('route');
    if (!sec) return;
    let card = document.getElementById('routeMapCard');
    if (!card) {
      card = document.createElement('div');
      card.id = 'routeMapCard';
      card.className = 'card';
      card.style.padding = '14px';
      sec.insertBefore(card, sec.querySelector('.card'));
    }

    const isTt = document.documentElement.lang === 'tt';
    const pts = stops.map(s => Object.assign({}, s, toXY(s.lat, s.lng)));
    const poly = pts.map(p => `${p.x},${p.y}`).join(' ');

    const pins = pts.map(p => {
      const dy = p.id === 'ilminsky' ? 24 : -16;
      const lbl = isTt ? p.sTt : p.sRu;
      const full = isTt ? p.tt : p.ru;
      return `<g class="map-pin" style="cursor:pointer" data-id="${p.id}" data-title="${full}">
        <rect x="${p.x - 45}" y="${p.y + dy - 10}" width="90" height="14" rx="4" fill="#fff" fill-opacity="0.92" stroke="#cbd5e1" stroke-width="0.8"/>
        <text x="${p.x}" y="${p.y + dy}" text-anchor="middle" fill="#145c38" font-size="9.5" font-weight="600" font-family="sans-serif">${lbl}</text>
        <circle cx="${p.x}" cy="${p.y}" r="13" fill="#c8102e" stroke="#fff" stroke-width="2"/>
        <circle cx="${p.x}" cy="${p.y}" r="14.5" fill="none" stroke="#d4a017" stroke-width="1.4"/>
        <text x="${p.x}" y="${p.y + 4}" text-anchor="middle" fill="#fff" font-size="11" font-weight="700" font-family="sans-serif">${p.num}</text>
      </g>`;
    }).join('');

    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px">
        <span style="font-size:13px;font-weight:600;color:#145c38">🗺️ ${isTt ? 'Картаны күчерегез һәм якынайтыгыз' : 'Двигайте карту и меняйте масштаб (+ / −)'}</span>
        <span id="mapHoverLabel" style="font-size:13px;font-weight:700;color:#c8102e;min-height:20px"></span>
      </div>
      <div id="mapBox" style="position:relative;width:100%;overflow:hidden;border-radius:10px;border:1px solid #d1d5db;background:#f4f7f4;touch-action:none;cursor:grab">
        <div style="position:absolute;right:10px;top:10px;z-index:5;display:flex;flex-direction:column;gap:4px">
          <button id="zIn" style="width:32px;height:32px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;color:#145c38;font-size:18px;font-weight:700;cursor:pointer">+</button>
          <button id="zOut" style="width:32px;height:32px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;color:#145c38;font-size:18px;font-weight:700;cursor:pointer">−</button>
          <button id="zRes" style="width:32px;height:32px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;color:#145c38;font-size:13px;font-weight:700;cursor:pointer">⟲</button>
        </div>
        <svg id="kSvg" viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;max-height:400px;user-select:none">
          <g id="mapViewport" transform="translate(${panX},${panY}) scale(${scale})">
            <rect x="-400" y="-400" width="1600" height="1200" fill="#f4f7f4"/>
            <path d="M120,200 L900,130 M130,260 L900,220 M150,320 L900,310 M240,160 L280,500 M380,130 L440,500 M540,110 L620,500" stroke="#e2e8e4" stroke-width="5" fill="none"/>
            <polygon points="-200,-200 130,-200 110,180 120,620 -200,620" fill="#cfe8f3"/>
            <polygon points="115,155 260,145 450,115 650,95 1000,75 1000,110 650,125 450,145 260,175 115,180" fill="#cfe8f3"/>
            <polygon points="165,245 190,245 215,345 195,355" fill="#cfe8f3"/>
            <text x="55" y="290" fill="#6b9eb8" font-size="13" font-weight="600" transform="rotate(-85 55,290)" font-family="sans-serif">${isTt ? 'Идел елгасы' : 'р. Волга'}</text>
            <text x="340" y="135" fill="#6b9eb8" font-size="12" font-weight="600" transform="rotate(-7 340,135)" font-family="sans-serif">${isTt ? 'Казансу елгасы' : 'р. Казанка'}</text>
            <text x="155" y="310" fill="#6b9eb8" font-size="11" font-weight="600" transform="rotate(75 155,310)" font-family="sans-serif">${isTt ? 'Кабан күле' : 'оз. Кабан'}</text>
            <polyline points="${poly}" fill="none" stroke="#1e7a4c" stroke-width="3" stroke-dasharray="7,5" stroke-linecap="round" stroke-linejoin="round"/>
            ${pins}
          </g>
        </svg>
      </div>`;

    document.getElementById('zIn').onclick = () => zoom(1.3);
    document.getElementById('zOut').onclick = () => zoom(1 / 1.3);
    document.getElementById('zRes').onclick = () => { scale = 1; panX = 0; panY = 0; updateTransform(); };

    const box = document.getElementById('mapBox');
    const svg = document.getElementById('kSvg');
    box.addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY < 0 ? 1.18 : 1 / 1.18); }, { passive: false });
    box.addEventListener('pointerdown', e => {
      if (e.target.tagName === 'BUTTON') return;
      dragging = true; moved = false; sx = e.clientX; sy = e.clientY; box.style.cursor = 'grabbing';
    });
    window.addEventListener('pointermove', e => {
      if (!dragging) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) moved = true;
      const r = svg.getBoundingClientRect();
      panX += dx * (W / (r.width || W));
      panY += dy * (H / (r.height || H));
      sx = e.clientX; sy = e.clientY;
      updateTransform();
    });
    window.addEventListener('pointerup', () => { dragging = false; if (box) box.style.cursor = 'grab'; });

    const hl = document.getElementById('mapHoverLabel');
    card.querySelectorAll('.map-pin').forEach(p => {
      p.addEventListener('mouseenter', () => { if (hl) hl.textContent = p.dataset.title; });
      p.addEventListener('mouseleave', () => { if (hl) hl.textContent = ''; });
      p.addEventListener('click', () => { if (!moved && typeof openHero === 'function') openHero(p.dataset.id); });
    });
  }

  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', renderMap) : renderMap();
  const origLang = window.setLang;
  window.setLang = function (l) { if (typeof origLang === 'function') origLang(l); renderMap(); };
})();
