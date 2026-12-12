const SERVICES = ['Заміна оливи', 'Діагностика ходової', 'Комп’ютерна діагностика',
  'Розвал-сходження 3D', 'Заміна гальмівних колодок', 'Шиномонтаж'];
const HOURS = ['08:00', '9:00', '11:00', '13:00', '14:00', '16:00', '17:00', '18:00', '19:00'];

const fail = (error, status = 400) => Response.json({ error }, { status });

function kyivNow(offsetDays = 0) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Kyiv', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  }).formatToParts(new Date(Date.now() + offsetDays * 86400000));
  const p = Object.fromEntries(parts.map(x => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}`;
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname !== '/api/booking' || request.method !== 'POST') {
      return new Response('Not found', { status: 404 });
    }

    let data;
    try { data = await request.json(); } catch { return fail('Некоректні дані.'); }
    if (!data) return fail('Некоректні дані.');
    if (data.website) return Response.json({ ok: true }); // пастка для ботів

    const clean = (value, max) => String(value ?? '').trim().slice(0, max);
    const service = clean(data.service, 60);
    const date = clean(data.date, 10);
    const time = clean(data.time, 5);
    const name = clean(data.name, 50);
    const phone = clean(data.phone, 13);
    const car = clean(data.car, 60);
    const comment = clean(data.comment, 300);

    if (!SERVICES.includes(service)) return fail('Оберіть послугу.');
    const day = new Date(`${date}T12:00:00Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(day.getTime())
      || !day.toISOString().startsWith(date) || day.getUTCDay() === 0
      || date > kyivNow(30).slice(0, 10)) return fail('Оберіть інший день.');
    if (!HOURS.includes(time) || `${date} ${time}` <= kyivNow()) return fail('Оберіть інший час.');
    if (name.length < 2) return fail('Вкажіть ім’я.');
    if (!/^\+380\d{9}$/.test(phone)) return fail('Перевірте телефон.');
    if (data.consent !== 'on') return fail('Потрібна згода на обробку даних.');

    const text = [
      'Нова заявка з сайту',
      `Послуга: ${service}`,
      `Бажаний час: ${date} ${time}`,
      `Клієнт: ${name}`,
      `Телефон: ${phone}`,
      car && `Авто: ${car}`,
      comment && `Коментар: ${comment}`
    ].filter(Boolean).join('\n');

    const telegram = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: env.CHAT_ID, text })
    });
    if (!telegram.ok) {
      console.error('Telegram:', telegram.status, await telegram.text());
      return fail('Не вдалося надіслати заявку. Зателефонуйте нам.', 502);
    }
    return Response.json({ ok: true });
  }
};
