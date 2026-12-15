(function () {
  const originalOpenHero = window.openHero;

  window.openHero = function (id) {
    if (typeof originalOpenHero === 'function') {
      originalOpenHero(id);
    }

    const content = document.getElementById('heroContent');
    const data = typeof getHeroes === 'function' ? getHeroes() : [];
    if (!content || !data.length) return;

    const index = data.findIndex(x => x.id === id);
    if (index === -1) return;

    // Удаляем старую панель, если она уже была
    const oldNav = document.getElementById('stopNavBar');
    if (oldNav) oldNav.remove();

    const isTt = document.documentElement.lang === 'tt';
    const prevHero = index > 0 ? data[index - 1] : null;
    const nextHero = index < data.length - 1 ? data[index + 1] : null;

    const navBar = document.createElement('div');
    navBar.id = 'stopNavBar';
    navBar.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:16px;flex-wrap:wrap;';

    const counterText = isTt
      ? `Тукталыш ${index + 1} / ${data.length}`
      : `Остановка ${index + 1} из ${data.length}`;

    navBar.innerHTML = `
      <button class="btn btn-outline" ${!prevHero ? 'style="visibility:hidden"' : ''} id="prevStopBtn">
        ${isTt ? '← Алдагы тукталыш' : '← Предыдущая'}
      </button>
      <span style="font-size:13px;color:#6b7280;font-weight:600">${counterText}</span>
      <button class="btn" id="nextStopBtn">
        ${nextHero 
          ? (isTt ? 'Киләсе тукталыш →' : 'Следующая остановка →') 
          : (isTt ? 'Маршрутны тәмамлау ✓' : 'Завершить маршрут ✓')}
      </button>
    `;

    content.appendChild(navBar);

    if (prevHero) {
      document.getElementById('prevStopBtn').onclick = () => window.openHero(prevHero.id);
    }

    document.getElementById('nextStopBtn').onclick = () => {
      if (nextHero) {
        window.openHero(nextHero.id);
      } else if (typeof backToRoute === 'function') {
        backToRoute();
      }
    };
  };
})();
