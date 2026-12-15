(function () {
  const COOLDOWN_MS = 10 * 60 * 1000; // 10 минут
  const MAX_PER_DAY = 2;              // Максимум 2 отзыва в день
  const STORAGE_KEY = 'kazan_antispam_v1';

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

  document.addEventListener('DOMContentLoaded', () => {
    const btn = document.getElementById('sendBtn');
    const textInput = document.getElementById('text');
    const nameInput = document.getElementById('name');
    if (!btn) return;

    // Перехватываем нажатие на кнопку ДО срабатывания основного скрипта
    btn.addEventListener('click', function (e) {
      const log = getLog();
      const now = Date.now();
      const name = (nameInput?.value || '').trim();
      const text = (textInput?.value || '').trim();

      if (!name || !text) return; // пустые поля обработает основной скрипт

      if (text.length < 5) {
        e.stopImmediatePropagation();
        alert('Напишите более подробный отзыв (минимум 5 символов).');
        return;
      }

      if (log.length >= MAX_PER_DAY) {
        e.stopImmediatePropagation();
        alert('С одного устройства можно оставить не более 2 отзывов в день.');
        return;
      }

      const lastTime = log[log.length - 1] || 0;
      if (now - lastTime < COOLDOWN_MS) {
        e.stopImmediatePropagation();
        const mins = Math.ceil((COOLDOWN_MS - (now - lastTime)) / 60000);
        alert(`Вы недавно отправляли отзыв. Повторно можно через ${mins} мин.`);
        return;
      }

      // Если проверка пройдена — записываем время отправки
      log.push(now);
      saveLog(log);
    }, true); // true = перехват на этапе погружения (раньше onclick)
  });
})();
