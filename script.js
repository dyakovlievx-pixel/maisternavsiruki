const form = document.querySelector('#booking');
const { service, date, time, phone } = form.elements;
const button = form.querySelector('[type="submit"]');
const statusText = document.querySelector('#status');
const dateHint = document.querySelector('#dateHint');
const HOURS = ['08:00', '9:00', '11:00', '13:00', '14:00', '16:00', '17:00', '18:00', '19:00'];

// Поточні дата й час за Києвом у форматі РРРР-ММ-ДД ГГ:ХХ
function kyivNow(offsetDays = 0) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Kyiv', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  }).formatToParts(new Date(Date.now() + offsetDays * 86400000));
  const p = Object.fromEntries(parts.map(x => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}`;
}

function fillTimes() {
  const now = kyivNow();
  const sunday = date.value && new Date(`${date.value}T12:00:00Z`).getUTCDay() === 0;
  const free = !date.value || sunday ? [] : HOURS.filter(h => `${date.value} ${h}` > now);
  const label = free.length ? 'Оберіть час' : 'Спочатку оберіть дату';
  time.replaceChildren(new Option(label, ''), ...free.map(h => new Option(h)));
  dateHint.textContent = sunday ? 'У неділю не працюємо. Оберіть інший день.'
    : date.value && !free.length ? 'На цю дату вільного часу для заявки немає.' : '';
}

date.min = kyivNow().slice(0, 10);
date.max = kyivNow(30).slice(0, 10);
date.addEventListener('change', fillTimes);
fillTimes();

document.querySelectorAll('[data-service]').forEach(card => {
  card.addEventListener('click', () => {
    service.value = card.dataset.service;
    document.querySelector('#book').scrollIntoView();
    date.focus({ preventScroll: true });
  });
});

function showStatus(text, type) {
  statusText.textContent = text;
  statusText.className = `wide ${type}`;
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  const digits = data.phone.replace(/\D/g, '');
  data.phone = '+' + (digits.startsWith('0') ? '38' + digits : digits);
  if (!/^\+380\d{9}$/.test(data.phone)) {
    showStatus('Перевірте телефон. Приклад: +380671234567', 'error');
    phone.focus();
    return;
  }

  button.disabled = true;
  button.textContent = 'Надсилаємо…';
  showStatus('', '');
  let message = 'Заявку не надіслано. Спробуйте ще раз або зателефонуйте нам.';
  try {
    const response = await fetch('/api/booking', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const result = await response.json();
    if (!response.ok) {
      message = result.error || message;
      throw new Error(message);
    }
    form.reset();
    fillTimes();
    showStatus('Заявку прийнято. Ми зателефонуємо для підтвердження.', 'ok');
  } catch {
    showStatus(message, 'error');
  } finally {
    button.disabled = false;
    button.textContent = 'Записатись';
  }
});

// Об'ємне колесо: шари дають йому товщину
const wheel = document.querySelector('.wheel');
for (let i = 15; i >= 0; i--) {
  const layer = document.createElement('i');
  layer.style.setProperty('--z', `${i * 3 - 24}px`);
  wheel.prepend(layer);
}

// 3D-нахил за курсором
if (matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
  document.querySelectorAll('[data-tilt]').forEach(el => {
    el.addEventListener('pointermove', e => {
      const box = el.getBoundingClientRect();
      el.style.setProperty('--ry', `${((e.clientX - box.left) / box.width - 0.5) * 18}deg`);
      el.style.setProperty('--rx', `${(0.5 - (e.clientY - box.top) / box.height) * 18}deg`);
    });
    el.addEventListener('pointerleave', () => {
      el.style.removeProperty('--rx');
      el.style.removeProperty('--ry');
    });
  });
}
