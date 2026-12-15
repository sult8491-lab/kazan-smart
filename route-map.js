(function () {
  function renderYandexRouteMap() {
    const routeSection = document.getElementById('route');
    if (!routeSection || document.getElementById('routeMapCard')) return;

    const mapCard = document.createElement('div');
    mapCard.id = 'routeMapCard';
    mapCard.className = 'card';
    mapCard.style.padding = '12px';

    const host = 'https://' + ['yandex', 'ru'].join('.');
    const mapId = 'ec21b8deb6439232a6e958a26b2b860cb444d99909daf22d1f7c3fa0b5a0b240';
    const mapSrc = host + '/map-widget/v1/?um=constructor%3A' + mapId + '&source=constructorLink&ll=49.145000%2C55.790000&z=12';

    mapCard.innerHTML =
      '<div style="width:100%;height:380px;border-radius:10px;overflow:hidden;border:1px solid #d1d5db;background:#eef6f1;">' +
        '<iframe src="' + mapSrc + '" referrerpolicy="origin" width="100%" height="380" frameborder="0" allowfullscreen="true" style="display:block;border:0;"></iframe>' +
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
