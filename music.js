const form = document.querySelector('#music-form');
const query = document.querySelector('#query');
const status = document.querySelector('#music-status');
const tracks = document.querySelector('#tracks');
const spotify = document.querySelector('#spotify');
let catalog = [];
let request = 0;
function addCard(title, artist, duration) {
  const card = document.createElement('article');
  card.className = 'track-card';
  const heading = document.createElement('h3');
  heading.textContent = title;
  const sub = document.createElement('p');
  sub.className = 'music-muted';
  const seconds = Math.round(duration / 1000);
  sub.textContent = artist + (seconds ? ' · ' + Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0') : '');
  card.append(heading, sub);
  tracks.append(card);
  return card;
}
function addLink(card, label, href, external = false) {
  const link = document.createElement('a');
  link.className = 'track-download';
  link.textContent = label;
  link.href = href;
  if (external) { link.target = '_blank'; link.rel = 'noopener noreferrer'; }
  else link.setAttribute('download', '');
  card.append(link);
}
function showLocal(term) {
  const matches = catalog.filter(t => (t.title + ' ' + t.artist).toLocaleLowerCase('ru').includes(term.toLocaleLowerCase('ru')));
  for (const track of matches) {
    const card = addCard(track.title, track.artist, 0);
    for (const variant of track.variants) addLink(card, '↓ ' + variant.label, '/api/music/file/' + encodeURIComponent(variant.id));
  }
  return matches.length;
}
function showLibrary() {
  tracks.replaceChildren();
  showLocal('');
  status.textContent = catalog.length ? 'Бесплатные оригинальные инструментальные треки. Нажми MP3 для скачивания.' : 'Библиотека пока пуста.';
}
async function search() {
  const term = query.value.trim();
  const current = ++request;
  spotify.href = 'https://open.spotify.com/search/' + encodeURIComponent(term);
  tracks.replaceChildren();
  if (!term) { status.textContent = 'Введи название трека или исполнителя.'; return; }
  status.textContent = 'Ищем треки…';
  const localCount = showLocal(term);
  try {
    const response = await fetch('/api/music/search?q=' + encodeURIComponent(term));
    const data = await response.json();
    if (current !== request) return;
    if (!response.ok) throw new Error(data.error || 'Ошибка поиска.');
    for (const track of data) {
      const card = addCard(track.title, track.artist, track.duration);
      addLink(card, 'Apple Music ↗', track.url, true);
    }
    status.textContent = data.length || localCount ? 'Найдено: ' + (data.length + localCount) + '. Ссылки Apple Music открывают официальный каталог.' : 'Ничего не найдено. Попробуй другое название.';
  } catch (error) {
    if (current === request) status.textContent = (localCount ? 'Локальные файлы найдены. ' : '') + error.message;
  }
}
form.addEventListener('submit', e => { e.preventDefault(); if (!query.value.trim()) { ++request; showLibrary(); } else search(); });
status.textContent = 'Загружаем библиотеку…';
fetch('/api/music').then(r => r.json()).then(data => {
  if (Array.isArray(data)) { catalog = data; if (!request) showLibrary(); }
}).catch(() => { status.textContent = 'Не удалось загрузить библиотеку.'; });
