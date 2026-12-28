import './i18n.js';
const buttons = [...document.querySelectorAll('[data-days]')];
let selected = 7;
async function load(days) {
  selected = days;
  buttons.forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.days) === days)));
  const status = document.querySelector('#stats-status');
  status.textContent = 'Загрузка…';
  try {
    const response = await fetch('/api/stats?period=' + days);
    if (!response.ok) throw new Error();
    const data = await response.json();
    if (selected !== days) return;
    document.querySelector('#visitors').textContent = data.visitors;
    document.querySelector('#downloads').textContent = data.downloads;
    const chart = document.querySelector('#chart');
    chart.replaceChildren();
    const max = Math.max(1, ...data.rows.flatMap(r => [r.visits, r.downloads]));
    for (const row of data.rows) {
      const line = document.createElement('div'); line.className = 'chart-row';
      const day = document.createElement('span'); day.textContent = row.day.slice(5);
      const bars = document.createElement('div'); bars.className = 'chart-bars';
      for (const [value, type] of [[row.visits, 'visits'], [row.downloads, 'downloads']]) {
        const bar = document.createElement('div'); bar.className = 'bar ' + type;
        bar.style.width = (value / max * 100) + '%';
        bar.title = (type === 'visits' ? 'Посетители' : 'Файлы') + ': ' + value;
        bars.append(bar);
      }
      const numbers = document.createElement('span'); numbers.textContent = row.visits + ' / ' + row.downloads;
      line.append(day, bars, numbers); chart.append(line);
    }
    status.textContent = 'Фиолетовый — посетители, зелёный — файлы. Числа справа в том же порядке.';
  } catch { if (selected === days) status.textContent = 'Не удалось загрузить статистику.'; }
}
buttons.forEach(b => b.addEventListener('click', () => load(Number(b.dataset.days))));
load(7);
