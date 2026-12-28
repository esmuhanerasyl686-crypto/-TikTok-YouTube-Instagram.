import { promises as fs } from 'node:fs';
import path from 'node:path';

const dayKey = date => date.toISOString().slice(0, 10);
export function createStats(directory) {
  const file = path.join(directory, 'daily.json');
  let days = {};
  let queue = fs.readFile(file, 'utf8').then(raw => { days = JSON.parse(raw); })
    .catch(error => { if (error.code !== 'ENOENT') console.error('Stats load:', error.message); });
  function update(change) {
    const operation = queue.then(async () => {
      change();
      const cutoff = new Date(); cutoff.setUTCDate(cutoff.getUTCDate() - 30);
      for (const day of Object.keys(days)) if (day < dayKey(cutoff)) delete days[day];
      await fs.mkdir(directory, { recursive: true });
      await fs.writeFile(file + '.tmp', JSON.stringify(days));
      await fs.rename(file + '.tmp', file);
    });
    queue = operation.catch(error => console.error('Stats save:', error.message));
    return operation;
  }
  function today() {
    const key = dayKey(new Date());
    return days[key] ||= { sessions: [], downloads: 0 };
  }
  return {
    visit(id) {
      if (typeof id !== 'string' || !/^[a-f0-9-]{36}$/i.test(id)) return Promise.resolve();
      return update(() => { const d = today(); if (!d.sessions.includes(id)) d.sessions.push(id); });
    },
    download() { return update(() => { today().downloads++; }); },
    async report(period) {
      await queue;
      const count = [1, 7, 30].includes(period) ? period : 7;
      const rows = [], visitors = new Set();
      for (let i = count - 1; i >= 0; i--) {
        const date = new Date(); date.setUTCDate(date.getUTCDate() - i);
        const day = dayKey(date), data = days[day] || { sessions: [], downloads: 0 };
        data.sessions.forEach(id => visitors.add(id));
        rows.push({ day, visits: data.sessions.length, downloads: data.downloads });
      }
      return { visitors: visitors.size, downloads: rows.reduce((n, d) => n + d.downloads, 0), rows };
    }
  };
}
