(function () {
  var stops = [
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

  var W = 960, H = 560, scale = 1.15, panX = 40, panY = -10, drag = false, moved = false, sx = 0, sy = 0;

  function rawXY(lat, lng) {
    return {
      x: ((lng - 49.095) / 0.16) * 840 + 60,
      y: H - (((lat - 55.75) / 0.072) * 440 + 60)
    };
  }

  function screenXY(lat, lng) {
    var r = rawXY(lat, lng);
    return {
      x: Math.round(r.x * scale + panX),
      y: Math.round(r.y * scale + panY)
    };
  }

  function zoom(f) {
    var ns = Math.min(6, Math.max(0.8, scale * f));
    panX = (W / 2) - ((W / 2) - panX) * (ns / scale);
    panY = (H / 2) - ((H / 2) - panY) * (ns / scale);
    scale = ns;
    draw();
  }

  function draw() {
    var sec = document.getElementById("route");
    if (!sec) return;
    var card = document.getElementById("routeMapCard");
    if (!card) {
      card = document.createElement("div");
      card.id = "routeMapCard";
      card.className = "card";
      card.style.padding = "14px";
      sec.insertBefore(card, sec.querySelector(".card"));
    }

    var isTt = document.documentElement.lang === "tt";
    var pts = stops.map(function (s) {
      var p = screenXY(s.lat, s.lng);
      return { id: s.id, num: s.num, x: p.x, y: p.y, lbl: isTt ? s.sTt : s.sRu, full: isTt ? s.tt : s.ru };
    });

    var poly = pts.map(function (p) { return p.x + "," + p.y; }).join(" ");
    var pins = pts.map(function (p) {
      var dy = p.id === "ilminsky" ? 26 : -18;
      return '<g class="map-pin" style="cursor:pointer" data-id="' + p.id + '" data-title="' + p.full + '">' +
        '<rect x="' + (p.x - 52) + '" y="' + (p.y + dy - 11) + '" width="104" height="16" rx="4" fill="#fff" fill-opacity="0.94" stroke="#94a3b8" stroke-width="0.9"/>' +
        '<text x="' + p.x + '" y="' + (p.y + dy + 1) + '" text-anchor="middle" fill="#145c38" font-size="11" font-weight="600" font-family="sans-serif">' + p.lbl + '</text>' +
        '<circle cx="' + p.x + '" cy="' + p.y + '" r="15" fill="#c8102e" stroke="#fff" stroke-width="2.5"/>' +
        '<circle cx="' + p.x + '" cy="' + p.y + '" r="16.5" fill="none" stroke="#d4a017" stroke-width="1.5"/>' +
        '<text x="' + p.x + '" y="' + (p.y + 4) + '" text-anchor="middle" fill="#fff" font-size="12" font-weight="700" font-family="sans-serif">' + p.num + '</text>' +
      '</g>';
    }).join("");

    var bgTransform = "translate(" + panX + "," + panY + ") scale(" + scale + ")";

    card.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:6px">' +
        '<span style="font-size:14px;font-weight:600;color:#145c38">🗺️ ' + (isTt ? "Картаны күчерегез һәм якынайтыгыз (+ / −)" : "Приближайте карту (+ / −) и двигайте мышью · Нажмите на точку") + '</span>' +
        '<span id="mapHoverLabel" style="font-size:14px;font-weight:700;color:#c8102e;min-height:20px"></span>' +
      '</div>' +
      '<div id="mapBox" style="position:relative;width:100%;overflow:hidden;border-radius:12px;border:1px solid #cbd5e1;background:#f4f7f4;touch-action:none;cursor:grab">' +
        '<div style="position:absolute;right:12px;top:12px;z-index:5;display:flex;flex-direction:column;gap:6px">' +
          '<button id="zIn" type="button" style="width:38px;height:38px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;color:#145c38;font-size:22px;font-weight:700;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.12)">+</button>' +
          '<button id="zOut" type="button" style="width:38px;height:38px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;color:#145c38;font-size:22px;font-weight:700;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.12)">−</button>' +
          '<button id="zRes" type="button" style="width:38px;height:38px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;color:#145c38;font-size:15px;font-weight:700;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.12)">⟲</button>' +
        '</div>' +
        '<svg id="kSvg" viewBox="0 0 960 560" style="width:100%;height:560px;object-fit:cover;display:block;user-select:none">' +
          '<g transform="' + bgTransform + '">' +
            '<rect x="-600" y="-600" width="2200" height="1800" fill="#f4f7f4"/>' +
            '<path d="M140,260 L1100,170 M150,340 L1100,290 M170,420 L1100,410 M280,210 L330,680 M450,170 L520,680 M650,140 L740,680" stroke="#e2e8e4" stroke-width="6" fill="none"/>' +
            '<polygon points="-300,-300 150,-300 130,240 140,850 -300,850" fill="#cfe8f3"/>' +
            '<polygon points="135,205 310,190 540,150 780,125 1200,100 1200,145 780,165 540,190 310,230 135,240" fill="#cfe8f3"/>' +
            '<polygon points="195,325 225,325 255,460 230,475" fill="#cfe8f3"/>' +
            '<text x="65" y="380" fill="#6b9eb8" font-size="14" font-weight="600" transform="rotate(-85 65,380)" font-family="sans-serif">' + (isTt ? "Идел елгасы" : "р. Волга") + '</text>' +
            '<text x="410" y="178" fill="#6b9eb8" font-size="13" font-weight="600" transform="rotate(-7 410,178)" font-family="sans-serif">' + (isTt ? "Казансу елгасы" : "р. Казанка") + '</text>' +
            '<text x="182" y="410" fill="#6b9eb8" font-size="12" font-weight="600" transform="rotate(75 182,410)" font-family="sans-serif">' + (isTt ? "Кабан күле" : "оз. Кабан") + '</text>' +
          '</g>' +
          '<polyline points="' + poly + '" fill="none" stroke="#1e7a4c" stroke-width="3" stroke-dasharray="7,5" stroke-linecap="round" stroke-linejoin="round"/>' +
          pins +
        '</svg>' +
      '</div>';

    document.getElementById("zIn").onclick = function () { zoom(1.4); };
    document.getElementById("zOut").onclick = function () { zoom(1 / 1.4); };
    document.getElementById("zRes").onclick = function () { scale = 1.15; panX = 40; panY = -10; draw(); };

    var box = document.getElementById("mapBox");
    var svg = document.getElementById("kSvg");
    box.addEventListener("wheel", function (e) { e.preventDefault(); zoom(e.deltaY < 0 ? 1.25 : 1 / 1.25); }, { passive: false });
    box.addEventListener("pointerdown", function (e) {
      if (e.target.tagName === "BUTTON") return;
      drag = true; moved = false; sx = e.clientX; sy = e.clientY; box.style.cursor = "grabbing";
    });
    window.onpointermove = function (e) {
      if (!drag) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) moved = true;
      var r = svg.getBoundingClientRect();
      panX += dx * (W / (r.width || W));
      panY += dy * (H / (r.height || H));
      sx = e.clientX; sy = e.clientY;
      draw();
    };
    window.onpointerup = function () { drag = false; if (box) box.style.cursor = "grab"; };

    var hl = document.getElementById("mapHoverLabel");
    card.querySelectorAll(".map-pin").forEach(function (p) {
      p.addEventListener("mouseenter", function () { if (hl) hl.textContent = p.getAttribute("data-title"); });
      p.addEventListener("mouseleave", function () { if (hl) hl.textContent = ""; });
      p.addEventListener("click", function () { if (!moved && typeof openHero === "function") openHero(p.getAttribute("data-id")); });
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", draw);
  else draw();

  var origLang = window.setLang;
  window.setLang = function (l) { if (typeof origLang === "function") origLang(l); draw(); };
})();
