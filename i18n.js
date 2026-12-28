const pairs = [
  ['Видео по ссылке','Video by link'],
  ['ВИДЕОИНСТРУМЕНТ','VIDEO TOOL'],
  ['Видео в твоём','Videos in your'],
  ['качестве.','quality.'],
  ['Скачивай доступные видео из TikTok и Instagram по ссылке. Выбирай качество и формат в одном месте.','Download available TikTok and Instagram videos by link. Choose quality and format in one place.'],
  ['ЗАГРУЗКА','DOWNLOAD'],
  ['Вставь ссылку','Paste a link'],
  ['Ссылка на видео','Video link'],
  ['Проверить','Check'],
  ['Поддержка','Supported'],
  ['Формат','Format'], ['Качество','Quality'],
  ['MP4 · Видео','MP4 · Video'], ['MP3 · Аудио','MP3 · Audio'],
  ['Скачать','Download'], ['Возможности','Features'],
  ['Выбор качества','Quality selection'], ['Доступные разрешения видео','Available video resolutions'],
  ['Два формата','Two formats'], ['Видео MP4 или звук MP3','MP4 video or MP3 audio'],
  ['Без регистрации','No registration'], ['Для скачивания не нужен аккаунт','No account needed to download'],
  ['Как скачать видео','How to download a video'],
  ['Скопируй ссылку на видео в TikTok или Instagram, вставь её в поле выше и нажми «Проверить». Затем выбери формат и качество.','Copy a TikTok or Instagram video link, paste it above and select Check. Then choose a format and quality.'],
  ['Можно ли скачать видео в 1080p или 4K?','Can I download in 1080p or 4K?'],
  ['Да, если такое разрешение доступно у исходного видео. Список качества появится после проверки ссылки.','Yes, if the original video is available at that resolution. Quality options appear after checking the link.'],
  ['Будет ли водяной знак TikTok?','Will there be a TikTok watermark?'],
  ['Если платформа предоставляет вариант без водяного знака, он может быть доступен для скачивания. Сайт не удаляет знаки с готового видео.','A watermark-free version may be available if the platform provides one. This site does not remove watermarks.'],
  ['Как сохранить только звук?','How do I save just the audio?'],
  ['После проверки ссылки выбери MP3 в списке форматов и нажми «Скачать».','After checking the link, choose MP3 and select Download.'],
  ['Сохраняй только видео, на скачивание которых у тебя есть разрешение.','Only save videos you have permission to download.'],
  ['Статистика','Statistics'], ['← На главную','← Home'],
  ['СТАТИСТИКА','STATISTICS'], ['Посещения и загрузки','Visits and downloads'],
  ['Период','Period'], ['Сегодня','Today'], ['Неделя','Week'], ['30 дней','30 days'],
  ['Посетители (примерно)','Visitors (estimated)'], ['Передано файлов','Files transferred'],
  ['По дням','By day'], ['Даты по UTC. Посетители считаются по сессиям браузера. Переданные файлы включают видео и MP3.','Dates are in UTC. Visitors are estimated from browser sessions. Transferred files include video and MP3.'],
  ['Фиолетовый — посетители, зелёный — файлы. Числа справа в том же порядке.','Purple means visitors, green means files. Numbers on the right follow the same order.'],
  ['Посетители','Visitors'], ['Файлы','Files'], ['Загрузка…','Loading…'],
  ['Не удалось загрузить статистику.','Could not load statistics.'],
  ['Автоматически','Automatic'], ['Лучшее доступное','Best available'],
  ['Проверяем видео…','Checking video…'], ['Ссылка изменилась. Проверь её снова.','The link changed. Check it again.'],
  ['Видео найдено. Выбери формат и качество.','Video found. Choose a format and quality.'],
  ['Готовим файл. Это может занять несколько минут…','Preparing the file. This may take a few minutes…'],
  ['Файл готов. Проверь загрузки браузера.','File ready. Check your browser downloads.'],
  ['Сервер не ответил. Попробуйте снова.','The server did not respond. Try again.'],
  ['Вставьте ссылку на видео.','Paste a video link.'],
  ['Введите полную ссылку на видео.','Enter a full video link.'],
  ['Поддерживаются ссылки TikTok и Instagram.','TikTok and Instagram links are supported.'],
  ['Платформа ограничила доступ с сервера сайта. Попробуйте позже.','The platform restricted access from this server. Try again later.'],
  ['Для этого видео платформа требует подтверждения возраста. Сайт не поддерживает вход.','The platform requires age verification for this video. This site does not support sign-in.'],
  ['Платформа требует вход или видео закрыто. Используйте общедоступную ссылку на видео.','The platform requires sign-in or the video is private. Use a public video link.'],
  ['Платформа временно ограничила запросы. Попробуйте позже.','The platform temporarily limited requests. Try again later.'],
  ['Платформа отказала серверу в доступе к видео. Попробуйте позже или другую общедоступную ссылку.','The platform denied access to this video. Try later or use another public link.'],
  ['Не удалось подготовить компонент загрузки. Администратору нужно проверить обновление сервера.','The download component could not start. The administrator should check the server.'],
  ['Не удалось объединить видео и звук. Попробуйте другое качество.','Could not combine video and audio. Try another quality.'],
  ['Видео удалено, недоступно в регионе сервера или ссылка не ведёт на отдельное видео.','The video was removed, is unavailable in the server region, or the link is not a single video.'],
  ['Не удалось получить видео. Проверьте общедоступность ссылки и попробуйте позже.','Could not retrieve the video. Check that it is public and try later.'],
  ['Выберите ссылку на отдельное видео.','Choose a link to a single video.'],
  ['Выберите доступный формат и качество.','Choose an available format and quality.'],
  ['Не удалось подготовить выбранный формат.','Could not prepare the selected format.'],
  ['Сервер занят. Попробуйте немного позже.','The server is busy. Try again later.'],
  ['Время ожидания истекло. Попробуйте снова.','The request timed out. Try again.'],
  ['Не удалось выполнить запрос.','Could not complete the request.']
];
const en = new Map(pairs);
const originals = new WeakMap();
const cisZones = /^(Europe\/(Moscow|Kalinigrad|Kaliningrad|Samara|Saratov|Volgograd|Astrakhan|Ulyanovsk|Kirov|Minsk|Chisinau|Kyiv|Kiev|Simferopol)|Asia\/(Yekaterinburg|Omsk|Novosibirsk|Krasnoyarsk|Irkutsk|Yakutsk|Vladivostok|Magadan|Kamchatka|Anadyr|Barnaul|Tomsk|Novokuznetsk|Sakhalin|Ust-Nera|Srednekolymsk|Almaty|Qostanay|Qyzylorda|Aqtobe|Aqtau|Atyrau|Oral|Bishkek|Tashkent|Samarkand|Dushanbe|Ashgabat|Yerevan|Baku|Tbilisi))$/;
let zone = '';
try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch {}
let saved;
try { saved = localStorage.getItem('studio-language'); } catch {}
export const language = saved === 'ru' || saved === 'en' ? saved : cisZones.test(zone) ? 'ru' : 'en';
export function t(text) { return language === 'en' ? en.get(text) || text : text; }
function translateNode(node) {
  if (node.parentElement?.closest('script,style,select.language-switch')) return;
  const raw = node.textContent;
  const original = originals.get(node) ?? raw;
  const trimmed = original.trim();
  if (!en.has(trimmed)) return;
  originals.set(node, original);
  const next = original.replace(trimmed, t(trimmed));
  if (raw !== next) node.textContent = next;
}
function walk(root) {
  if (root.nodeType === Node.TEXT_NODE) { translateNode(root); return; }
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node; while ((node = walker.nextNode())) translateNode(node);
}
document.documentElement.lang = language;
if (language === 'en') {
  document.title = document.title.replace('скачать видео из TikTok и Instagram','download TikTok and Instagram videos').replace('Статистика','Statistics');
  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.content = 'Download available TikTok and Instagram videos in MP4 or save audio as MP3.';
}
walk(document.body);
const header = document.querySelector('.top');
if (header) {
  const select = document.createElement('select');
  select.className = 'language-switch';
  select.setAttribute('aria-label', language === 'ru' ? 'Язык' : 'Language');
  for (const [value, label] of [['ru','Русский'], ['en','English']]) select.add(new Option(label, value));
  select.value = language;
  select.addEventListener('change', () => {
    try { localStorage.setItem('studio-language', select.value); } catch {}
    location.reload();
  });
  header.append(select);
}
new MutationObserver(records => {
  for (const record of records) for (const node of record.addedNodes) walk(node);
}).observe(document.body, { childList: true, subtree: true });