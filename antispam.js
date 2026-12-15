(function () {
  const COOLDOWN_MS = 10 * 60 * 1000; // 10 минут
  const MAX_PER_DAY = 2;              // Максимум 2 отзыва в день
  const STORAGE_KEY = 'kazan_antispam_v2';

  function getLog() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      const dayAgo = Date.now() - 24 * 60 * 60 * 1000;
      return Array.isArray(raw) ? raw.filter(ts => ts > dayAgo) : [];
    } catch (e) {
      return [];
    }
  }

  function saveLog(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (e) {}
  }

  // Сохраняем оригинальную функцию отправки из index.html
  const originalAddReview = window.addReview;

  // Подменяем её на защищённую версию
  window.addReview = async function () {
    const nameInput = document.getElementById('name');
    const textInput = document.getElementById('text');
    const name = (nameInput ? nameInput.value : '').trim();
    const text = (textInput ? textInput.value : '').trim();

    if (!name || !text) {
      if (typeof originalAddReview === 'function') return originalAddReview();
      return;
    }

    if (text.length < 5) {
      alert('Напишите более подробный отзыв (минимум 5 символов).');
      return;
    }

    const log = getLog();
    const now = Date.now();

    if (log.length >= MAX_PER_DAY) {
      alert('С одного устройства можно оставить не более 2 отзывов в день.');
      return;
    }

    const lastTime = log[log.length - 1] || 0;
    if (now - lastTime < COOLDOWN_MS) {
      const mins = Math.ceil((COOLDOWN_MS - (now - lastTime)) / 60000);
      alert('Вы недавно отправляли отзыв. Повторно можно через ' + mins + ' мин.');
      return;
    }

    // Записываем время ДО отправки, чтобы двойной клик не прошёл
    log.push(now);
    saveLog(log);

    if (typeof originalAddReview === 'function') {
      return originalAddReview();
    }
  };
})();
