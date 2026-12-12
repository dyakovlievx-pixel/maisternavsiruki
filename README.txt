МАЙСТЕР НА ВСІ РУКИ: запуск

СТРУКТУРА
public/index.html   головна сторінка
public/styles.css   оформлення та анімації
public/script.js    форма та 3D-ефекти
src/worker.js       надсилання заявки в Telegram
wrangler.jsonc      налаштування хостингу

ПУБЛІКАЦІЯ (безплатний план Cloudflare)
1. У Telegram створіть бота через @BotFather і збережіть токен.
2. Напишіть боту будь-яке повідомлення та відкрийте
   https://api.telegram.org/bot<ТОКЕН>/getUpdates
   Число в полі "chat":{"id": ...} це CHAT_ID.
3. Розпакуйте архів і завантажте ВМІСТ папки sto-maister у репозиторій GitHub.
4. У Cloudflare: Workers & Pages -> Create -> Import a repository.
   Назва проєкту: maister-sto (як у wrangler.jsonc).
5. У проєкті: Settings -> Variables and Secrets. Додайте BOT_TOKEN і CHAT_ID
   з типом Secret та збережіть (Deploy).
6. Відкрийте адресу *.workers.dev і надішліть тестову заявку з телефона.

ЗАМІНИТИ ПЕРЕД ЗАПУСКОМ
- телефон (двічі в рядку з tel:) та адресу в index.html;
- ціни та графік (години: HOURS у script.js і worker.js);
- назви послуг змінюйте одночасно в index.html та worker.js.

Якщо відкрити index.html з комп'ютера, буде видно дизайн,
але форма працює тільки після публікації.
Токен бота не записуйте у файли та не завантажуйте на GitHub.
