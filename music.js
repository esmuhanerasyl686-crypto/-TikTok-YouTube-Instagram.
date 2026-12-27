const form = document.querySelector('#music-form');
const query = document.querySelector('#query');
const status = document.querySelector('#music-status');
const tracks = document.querySelector('#tracks');
const spotify = document.querySelector('#spotify');
let catalog = [];
function render() {
  const term = query.value.trim().toLocaleLowerCase('ru');
  spotify.href = 'https://open.spotify.com/search/' + encodeURIComponent(query.value.trim());
  const matches = catalog.filter(t => (t.title + ' ' + t.artist).toLocaleLowerCase('ru').includes(term));
  tracks.replaceChildren();
  status.textContent = matches.length ? 'Найдено треков: ' + matches.length :
    catalog.length ? 'Ничего не найдено. Попробуй другое название.' : 'Музыкальная библиотека пока пуста.';
  for (const track of matches) {
    const card = document.createElement('article');
    card.className = 'track-card';
    const title = document.createElement('h3');
    title.textContent = track.title;
    const artist = document.createElement('p');
    artist.className = 'music-muted';
    artist.textContent = track.artist;
    card.append(title, artist);
    for (const variant of track.variants) {
      const link = document.createElement('a');
      link.className = 'track-download';
      link.href = '/api/music/file/' + encodeURIComponent(variant.id);
      link.textContent = '↓ ' + variant.label;
      link.setAttribute('download', '');
      card.append(link);
    }
    tracks.append(card);
  }
}
form.addEventListener('submit', e => { e.preventDefault(); render(); });
try {
  const response = await fetch('/api/music');
  if (!response.ok) throw new Error();
  catalog = await response.json();
  render();
} catch { status.textContent = 'Не удалось загрузить библиотеку. Обнови страницу.'; }
