import './i18n.js';
const $ = id => document.getElementById(id);
try {
  let visit = sessionStorage.getItem('video-studio-visit');
  if (!visit) { visit = crypto.randomUUID(); sessionStorage.setItem('video-studio-visit', visit); }
  fetch('/api/visit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: visit }) }).catch(() => {});
} catch {}
const form = $('form'), url = $('url'), status = $('status'), result = $('result');
let current = '', heights = [];
function message(text, error = false) {
  status.textContent = text;
  status.classList.toggle('error', error);
}
function qualityOptions() {
  const audio = $('format').value === 'mp3';
  $('quality').replaceChildren();
  const options = audio ? [['best', 'Автоматически']] : [['best', 'Лучшее доступное'], ...heights.map(h => [String(h), h + 'p'])];
  for (const [value, label] of options) $('quality').add(new Option(label, value));
  $('quality').disabled = audio;
}
async function request(endpoint, data) {
  const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
  if (!res.ok) {
    let error;
    try { error = (await res.json()).error; } catch {}
    throw new Error(error || 'Сервер не ответил. Попробуйте снова.');
  }
  return res;
}
url.addEventListener('input', () => { current = ''; result.hidden = true; message(''); });
$('format').addEventListener('change', qualityOptions);
form.addEventListener('submit', async e => {
  e.preventDefault();
  const link = url.value.trim();
  $('submit').disabled = true;
  result.hidden = true;
  current = '';
  message('Проверяем видео…');
  try {
    const info = await (await request('/api/info', { url: link })).json();
    if (url.value.trim() !== link) { message('Ссылка изменилась. Проверь её снова.'); return; }
    current = link;
    heights = info.heights;
    $('video-title').textContent = info.title;
    $('format').value = 'mp4';
    qualityOptions();
    result.hidden = false;
    message('Видео найдено. Выбери формат и качество.');
  } catch (err) { message(err.message, true); }
  finally { $('submit').disabled = false; }
});
$('save').addEventListener('click', async () => {
  if (!current) return;
  const format = $('format').value;
  const height = $('quality').value === 'best' ? 'best' : Number($('quality').value);
  $('save').disabled = true;
  message('Готовим файл. Это может занять несколько минут…');
  try {
    const response = await request('/api/download', { url: current, format, height });
    const blob = await response.blob();
    const href = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = href; a.download = 'video.' + format;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(href), 60000);
    message('Файл готов. Проверь загрузки браузера.');
  } catch (err) { message(err.message, true); }
  finally { $('save').disabled = false; }
});
