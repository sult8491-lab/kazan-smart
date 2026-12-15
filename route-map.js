(function () {
  var stops = [
    { id: "lobachevsky", num: 1, lat: 55.792030, lng: 49.119819, sRu: "ул. Лобачевского", sTt: "Лобачевский ур.", ru: "1. Улица Лобачевского", tt: "1. Лобачевский урамы" },
    { id: "butlerov",    num: 2, lat: 55.787414, lng: 49.129287, sRu: "ул. Бутлерова", sTt: "Бутлеров ур.", ru: "2. Улица Бутлерова", tt: "2. Бутлеров урамы" },
    { id: "zinin",       num: 3, lat: 55.792450, lng: 49.155800, sRu: "ул. Зинина", sTt: "Зинин ур.", ru: "3. Улица Зинина", tt: "3. Зинин урамы" },
    { id: "bekhterev",   num: 4, lat: 55.789847, lng: 49.143398, sRu: "ул. Бехтерева", sTt: "Бехтерев ур.", ru: "4. Улица Бехтерева", tt: "4. Бехтерев урамы" },
    { id: "arbuzov",     num: 5, lat: 55.813900, lng: 49.187077, sRu: "ул. Ак. Арбузова", sTt: "Ак. Арбузов ур.", ru: "5. Улица Академика Арбузова", tt: "5. Академик Арбузов урамы" },
    { id: "zavoisky",    num: 6, lat: 55.758084, lng: 49.240954, sRu: "ул. Ак. Завойского", sTt: "Ак. Завойский ур.", ru: "6. Улица Академика Завойского", tt: "6. Академик Завойский урамы" },
    { id: "nasyri",      num: 7, lat: 55.780374, lng: 49.118179, sRu: "ул. Каюма Насыри", sTt: "Каюм Насыри ур.", ru: "7. Улица Каюма Насыри", tt: "7. Каюм Насыри урамы" },
    { id: "mardzhani",   num: 8, lat: 55.775252, lng: 49.121255, sRu: "ул. Ш. Марджани", sTt: "Ш. Мәрҗани ур.", ru: "8. Улица Шигабутдина Марджани", tt: "8. Шиһабетдин Мәрҗани урамы" },
    { id: "tolstoy",     num: 9, lat: 55.795310, lng: 49.139466, sRu: "ул. Толстого", sTt: "Толстой ур.", ru: "9. Улица Толстого", tt: "9. Толстой урамы" },
    { id: "khalfin",     num: 10, lat: 55.797141, lng: 49.114343, sRu: "ул. К. Маркса, 10", sTt: "К. Маркс ур., 10", ru: "10. Первая Казанская гимназия (И. Хальфин)", tt: "10. Беренче Казан гимназиясе (И. Хәлфин)" },
    { id: "ilminsky",    num: 11, lat: 55.791300, lng: 49.159200, sRu: "ул. Ершова", sTt: "Ершов ур.", ru: "11. Памятное место Н. Ильминского", tt: "11. Николай Ильминский истәлекле урыны" }
  ];

  // Центр Казани и текущий масштаб (от 12 до 17)
  var centerLat = 55.7900, centerLng = 49.1450, zoom = 13;
  var drag = false, moved = false, sx = 0, sy = 0;

  function lng2x(lng, z) { return ((lng + 180) / 360) * Math.pow(2, z) * 256; }
  function lat2y(lat, z) {
    var rad = lat * Math.PI / 180;
    return (1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2 * Math.pow(2, z) * 256;
  }
  function x2lng(x, z) { return (x / (Math.pow(2, z) * 256)) * 360 - 180; }
  function y2lat(y, z) {
    var n = Math.PI - 2 * Math.PI * y / (Math.pow(2, z) * 256);
    return 180 / Math.PI * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  }

  function tileUrl(x, y, z) {
    var sub = ["a", "b", "c"][Math.abs(x + y) % 3];
    var host = [sub, "basemaps", "cartocdn", "com"].join(".");
    return "https://" + host + "/rastertiles/voyager/" + z + "/" + x + "/" + y + ".png";
  }

  function renderRealMap() {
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
    var boxW = card.clientWidth - 28 || 800;
    var boxH = 520;

    var cx = lng2x(centerLng, zoom);
    var cy = lat2y(centerLat, zoom);
    var topLeftX = cx - boxW / 2;
    var topLeftY = cy - boxH / 2;

    var minTileX = Math.floor(topLeftX / 256);
    var maxTileX = Math.floor((topLeftX + boxW) / 256);
    var minTileY = Math.floor(topLeftY / 256);
    var maxTileY = Math.floor((topLeftY + boxH) / 256);

    var tilesHtml = "";
    for (var tx = minTileX; tx <= maxTileX; tx++) {
      for (var ty = minTileY; ty <= maxTileY; ty++) {
        var left = Math.round(tx * 256 - topLeftX);
        var top = Math.round(ty * 256 - topLeftY);
        tilesHtml += '<img src="' + tileUrl(tx, ty, zoom) + '" referrerpolicy="no-referrer" draggable="false" style="position:absolute;left:' + left + 'px;top:' + top + 'px;width:256px;height:256px;pointer-events:none;user-select:none;">';
      }
    }

    var polyPoints = [];
    var pinsHtml = stops.map(function (s) {
      var px = Math.round(lng2x(s.lng, zoom) - topLeftX);
      var py = Math.round(lat2y(s.lat, zoom) - topLeftY);
      polyPoints.push(px + "," + py);
      var lbl = isTt ? s.sTt : s.sRu;
      var full = isTt ? s.tt : s.ru;
      var lblTop = (s.id === "ilminsky" && zoom < 15) ? 18 : -24;

      return '<div class="real-pin" data-id="' + s.id + '" data-title="' + full + '" style="position:absolute;left:' + px + 'px;top:' + py + 'px;transform:translate(-50%,-50%);z-index:4;cursor:pointer;">' +
        '<div style="position:absolute;left:50%;top:' + lblTop + 'px;transform:translateX(-50%);background:rgba(255,255,255,0.95);border:1px solid #94a3b8;border-radius:5px;padding:1px 6px;font-size:11px;font-weight:600;color:#145c38;white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,.15);">' + lbl + '</div>' +
        '<div style="width:28px;height:28px;background:#c8102e;color:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px;border:2px solid #fff;box-shadow:0 0 0 2px #d4a017, 0 2px 5px rgba(0,0,0,.3);">' + s.num + '</div>' +
      '</div>';
    }).join("");

    card.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:6px;">' +
        '<span style="font-size:14px;font-weight:600;color:#145c38;">🗺️ ' + (isTt ? "Казан картасы · Якынайтыгыз (+ / −) һәм күчерегез" : "Карта маршрута Казани · Приближайте (+ / −) и двигайте мышью") + '</span>' +
        '<span id="mapHoverLabel" style="font-size:14px;font-weight:700;color:#c8102e;min-height:20px;"></span>' +
      '</div>' +
      '<div id="realMapBox" style="position:relative;width:100%;height:' + boxH + 'px;overflow:hidden;border-radius:12px;border:1px solid #cbd5e1;background:#e8ece8;touch-action:none;cursor:grab;user-select:none;">' +
        tilesHtml +
        '<svg style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3;">' +
          '<polyline points="' + polyPoints.join(" ") + '" fill="none" stroke="#1e7a4c" stroke-width="3.5" stroke-dasharray="8,6" stroke-linecap="round" stroke-linejoin="round"/>' +
        '</svg>' +
        pinsHtml +
        '<div style="position:absolute;right:12px;top:12px;z-index:6;display:flex;flex-direction:column;gap:6px;">' +
          '<button id="rZoomIn" type="button" style="width:38px;height:38px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;color:#145c38;font-size:22px;font-weight:700;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.15);">+</button>' +
          '<button id="rZoomOut" type="button" style="width:38px;height:38px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;color:#145c38;font-size:22px;font-weight:700;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.15);">−</button>' +
          '<button id="rZoomReset" type="button" style="width:38px;height:38px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;color:#145c38;font-size:15px;font-weight:700;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.15);">⟲</button>' +
        '</div>' +
      '</div>';

    document.getElementById("rZoomIn").onclick = function () { if (zoom < 17) { zoom++; renderRealMap(); } };
    document.getElementById("rZoomOut").onclick = function () { if (zoom > 11) { zoom--; renderRealMap(); } };
    document.getElementById("rZoomReset").onclick = function () { centerLat = 55.7900; centerLng = 49.1450; zoom = 13; renderRealMap(); };

    var box = document.getElementById("realMapBox");
    box.addEventListener("wheel", function (e) {
      e.preventDefault();
      if (e.deltaY < 0 && zoom < 17) { zoom++; renderRealMap(); }
      else if (e.deltaY > 0 && zoom > 11) { zoom--; renderRealMap(); }
    }, { passive: false });

    box.addEventListener("pointerdown", function (e) {
      if (e.target.tagName === "BUTTON") return;
      drag = true; moved = false; sx = e.clientX; sy = e.clientY; box.style.cursor = "grabbing";
    });

    window.onpointermove = function (e) {
      if (!drag) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) moved = true;
      centerLng = x2lng(lng2x(centerLng, zoom) - dx, zoom);
      centerLat = y2lat(lat2y(centerLat, zoom) - dy, zoom);
      sx = e.clientX; sy = e.clientY;
      renderRealMap();
    };

    window.onpointerup = function () { drag = false; if (box) box.style.cursor = "grab"; };

    var hl = document.getElementById("mapHoverLabel");
    card.querySelectorAll(".real-pin").forEach(function (p) {
      p.addEventListener("mouseenter", function () { if (hl) hl.textContent = p.getAttribute("data-title"); });
      p.addEventListener("mouseleave", function () { if (hl) hl.textContent = ""; });
      p.addEventListener("click", function () { if (!moved && typeof openHero === "function") openHero(p.getAttribute("data-id")); });
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", renderRealMap);
  else renderRealMap();

  window.addEventListener("resize", renderRealMap);
  var origLang = window.setLang;
  window.setLang = function (l) { if (typeof origLang === "function") origLang(l); renderRealMap(); };
})();
