(function () {
  function renderYandexRouteMap() {
    const routeSection = document.getElementById('route');
    if (!routeSection || document.getElementById('routeMapCard')) return;

    // Берём готовую рабочую ссылку из вашего же index.html
    const basePano = (typeof mediaData !== 'undefined' && mediaData.lobachevsky && mediaData.lobachevsky.pano)
      ? mediaData.lobachevsky.pano
      : '';

    if (!basePano) return;

    // Убираем режим уличной панорамы (l=stv,sta и panorama[...]), оставляя вашу карту маршрута
    const url = new URL(basePano);
    url.searchParams.delete('l');
    Array.from(url.searchParams.keys()).forEach(key => {
      if (key.startsWith('panorama')) url.searchParams.delete(key);
    });
    url.searchParams.set('ll', '49.145000,55.790000');
    url.searchParams.set('z', '12');

    const mapCard = document.createElement('div');
    mapCard.id = 'routeMapCard';
    mapCard.className = 'card';
    mapCard.style.padding = '12px';

    mapCard.innerHTML =
      '<div style="width:100%;height:380px;border-radius:10px;overflow:hidden;border:1px solid #d1d5db;background:#eef6f1;">' +
        '<iframe src="' + url.toString() + '" referrerpolicy="origin" width="100%" height="380" frameborder="0" allowfullscreen="true" style="display:block;border:0;"></iframe>' +
      '</div>';

    const firstCard = routeSection.querySelector('.card');
    routeSection.insertBefore(mapCard, firstCard);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderYandexRouteMap);
  } else {
    renderYandexRouteMap();
  }
})();
