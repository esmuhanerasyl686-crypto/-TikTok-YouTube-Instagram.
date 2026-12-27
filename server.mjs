import http from 'node:http';
import { spawn } from 'node:child_process';
import { promises as fs, createReadStream, existsSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const localTools = path.join(root, 'tools');
const localYt = path.join(localTools, process.platform === 'win32' ? 'yt-dlp.exe' : 'yt-dlp');
const localFfmpeg = path.join(localTools, process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg');
const hosts = ['youtube.com', 'youtu.be', 'tiktok.com', 'instagram.com'];
export function normalizeUrl(value) {
  if (typeof value !== 'string' || value.length > 2048) throw new Error('Вставьте ссылку на видео.');
  let url;
  try { url = new URL(value.trim()); } catch { throw new Error('Введите полную ссылку на видео.'); }
  const host = url.hostname.toLowerCase();
  if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.port ||
      !hosts.some(h => host === h || host.endsWith('.' + h))) {
    throw new Error('Поддерживаются ссылки TikTok, YouTube и Instagram.');
  }
  url.hash = '';
  return url.href;
}

export function downloadError(message) {
  if (/not a bot|confirm you.?re not a bot/i.test(message))
    return 'YouTube ограничил доступ с сервера сайта. Попробуйте позже. Некоторые видео доступны только при локальном запуске.';
  if (/confirm your age|age.restricted|age verification/i.test(message))
    return 'Для этого видео платформа требует подтверждения возраста. Сайт не поддерживает вход.';
  if (/sign in to confirm|login required|log in|login to|authentication|cookies|private video|private account/i.test(message))
    return 'Платформа требует вход или видео закрыто. Используйте общедоступную ссылку на видео.';
  if (/429|too many requests|rate.limit/i.test(message))
    return 'Платформа временно ограничила запросы. Попробуйте позже.';
  if (/403|forbidden/i.test(message))
    return 'Платформа отказала серверу в доступе к видео. Попробуйте позже или другую общедоступную ссылку.';
  if (/javascript runtime|js runtime|\bejs\b|challenge solver/i.test(message))
    return 'Не удалось подготовить компонент для YouTube. Администратору нужно проверить обновление сервера.';
  if (/ffmpeg|ffprobe/i.test(message))
    return 'Не удалось объединить видео и звук. Попробуйте другое качество.';
  if (/not available|unavailable|removed|does not exist|no video|unsupported url/i.test(message))
    return 'Видео удалено, недоступно в регионе сервера или ссылка не ведёт на отдельное видео.';
  return 'Не удалось получить видео. Проверьте общедоступность ссылки и попробуйте позже.';
}

function run(args, timeout = 90000) {
  return new Promise((resolve, reject) => {
    const tool = process.env.YTDLP_PATH || (existsSync(localYt) ? localYt : 'yt-dlp');
    const extra = ['--js-runtimes', 'node:' + process.execPath];
    if (existsSync(localFfmpeg)) extra.push('--ffmpeg-location', localTools);
    const child = spawn(tool, ['--ignore-config', '--no-playlist', ...extra, ...args], { windowsHide: true });
    let out = '', err = '', done = false;
    const timer = setTimeout(() => { child.kill(); finish(new Error('Время ожидания истекло. Попробуйте снова.')); }, timeout);
    function finish(error, result) {
      if (done) return;
      done = true; clearTimeout(timer);
      error ? reject(error) : resolve(result);
    }
    child.stdout.on('data', chunk => {
      out += chunk;
      if (out.length > 16000000) { child.kill(); finish(new Error('Ответ сервиса слишком большой.')); }
    });
    child.stderr.on('data', chunk => { err = (err + chunk).slice(-5000); });
    child.on('error', () => finish(new Error('Не найден yt-dlp. Установите его по инструкции в README.')));
    child.on('close', code => {
      if (code === 0) finish(null, out);
      else finish(new Error(downloadError(err)));
    });
  });
}

async function readBody(req) {
  let body = '';
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 4096) throw new Error('Слишком большой запрос.');
  }
  try { return JSON.parse(body); } catch { throw new Error('Некорректный запрос.'); }
}
function json(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(data));
}
async function musicCatalog() {
  const raw = await fs.readFile(path.join(root, 'music-catalog.json'), 'utf8');
  return JSON.parse(raw.replace(/^\uFEFF/, ''));
}
function validVariant(v) {
  return v && typeof v.id === 'string' && /^[a-zA-Z0-9_-]+$/.test(v.id) &&
    typeof v.file === 'string' && /^[a-zA-Z0-9_-]+\.(mp3|m4a|wav|ogg)$/i.test(v.file);
}
let active = 0;
export function createServer() {
  return http.createServer(async (req, res) => {
    const pathname = new URL(req.url, 'http://localhost').pathname;
    if (req.method === 'GET' && pathname === '/api/music/search') {
      const term = new URL(req.url, 'http://localhost').searchParams.get('q')?.trim() || '';
      if (!term || term.length > 200) { json(res, 400, { error: 'Введите название трека.' }); return; }
      try {
        const url = new URL('https://itunes.apple.com/search');
        url.search = new URLSearchParams({ term, media: 'music', entity: 'song', limit: '20' });
        const response = await fetch(url, { signal: AbortSignal.timeout(12000) });
        if (!response.ok) throw new Error();
        const data = await response.json();
        const tracks = (data.results || []).filter(t => t.kind === 'song' && t.trackName && t.artistName &&
          typeof t.trackViewUrl === 'string' && /^https:\/\/(music|itunes)\.apple\.com\//.test(t.trackViewUrl))
          .map(t => ({ title: t.trackName, artist: t.artistName, duration: t.trackTimeMillis || 0, url: t.trackViewUrl }));
        json(res, 200, tracks);
      } catch { json(res, 503, { error: 'Каталог Apple Music временно недоступен. Попробуйте позже.' }); }
      return;
    }
    if (req.method === 'GET' && pathname === '/api/music') {
      try {
        const catalog = await musicCatalog();
        json(res, 200, catalog.filter(t => typeof t.title === 'string' && typeof t.artist === 'string' && Array.isArray(t.variants))
          .map(t => ({ title: t.title, artist: t.artist, variants: t.variants.filter(validVariant).map(v => ({ id: v.id, label: String(v.label || v.file.split('.').pop()) })) })));
      } catch { json(res, 500, { error: 'Не удалось загрузить библиотеку.' }); }
      return;
    }
    if (req.method === 'GET' && pathname.startsWith('/api/music/file/')) {
      try {
        const id = pathname.slice('/api/music/file/'.length);
        const catalog = await musicCatalog();
        const variant = catalog.flatMap(t => Array.isArray(t.variants) ? t.variants : []).find(v => validVariant(v) && v.id === id);
        if (!variant) throw new Error();
        const file = path.join(root, 'music-files', variant.file);
        const data = await fs.readFile(file);
        res.writeHead(200, { 'Content-Type': 'application/octet-stream', 'Content-Disposition': 'attachment; filename="' + variant.file + '"' });
        res.end(data);
      } catch { json(res, 404, { error: 'Файл недоступен.' }); }
      return;
    }
    if (req.method === 'GET' && ['/robots.txt', '/sitemap.xml'].includes(pathname)) {
      let publicUrl;
      try {
        const parsed = new URL(process.env.PUBLIC_URL || process.env.RENDER_EXTERNAL_URL);
        if (['https:', 'http:'].includes(parsed.protocol)) publicUrl = parsed.origin + '/';
      } catch {}
      if (pathname === '/robots.txt') {
        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('User-agent: *\nAllow: /\n' + (publicUrl ? 'Sitemap: ' + publicUrl + 'sitemap.xml\n' : ''));
      } else if (publicUrl) {
        const escaped = publicUrl.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
        res.writeHead(200, { 'Content-Type': 'application/xml; charset=utf-8' });
        res.end('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>' + escaped + '</loc></url><url><loc>' + escaped + 'music</loc></url></urlset>');
      } else { res.writeHead(404); res.end(); }
      return;
    }
    if (req.method === 'GET' && ['/', '/app.js', '/style.css', '/music', '/music.js'].includes(pathname)) {
      const file = pathname === '/' ? 'index.html' : pathname === '/music' ? 'music.html' : pathname.slice(1);
      const type = file.endsWith('.html') ? 'text/html' : file.endsWith('.js') ? 'text/javascript' : 'text/css';
      try { res.writeHead(200, { 'Content-Type': type + '; charset=utf-8' }); res.end(await fs.readFile(path.join(root, file))); }
      catch { res.end(); }
      return;
    }
    if (req.method !== 'POST' || !['/api/info', '/api/download'].includes(pathname)) {
      json(res, 404, { error: 'Страница не найдена.' }); return;
    }
    if (active >= 2) { json(res, 429, { error: 'Сервер занят. Попробуйте немного позже.' }); return; }
    active++;
    let temp;
    try {
      const body = await readBody(req);
      const url = normalizeUrl(body.url);
      if (pathname === '/api/info') {
        const raw = await run(['--dump-single-json', '--skip-download', '--', url]);
        const info = JSON.parse(raw);
        if (info._type === 'playlist' || !info.formats?.length) throw new Error('Выберите ссылку на отдельное видео.');
        const heights = [...new Set(info.formats.filter(f => f.vcodec && f.vcodec !== 'none' && f.height).map(f => f.height))].sort((a,b) => b-a);
        json(res, 200, { title: info.title || 'Видео', duration: info.duration || null, heights });
      } else {
        const format = body.format;
        const height = body.height;
        if (!['mp4', 'mp3'].includes(format) || !(height === 'best' || Number.isInteger(height) && height > 0 && height <= 8640))
          throw new Error('Выберите доступный формат и качество.');
        temp = await fs.mkdtemp(path.join(os.tmpdir(), 'video-studio-'));
        const args = ['--no-progress', '--restrict-filenames', '-o', path.join(temp, 'video.%(ext)s')];
        if (format === 'mp3') args.push('-x', '--audio-format', 'mp3');
        else {
          const cap = height === 'best' ? '' : `[height<=${height}]`;
          args.push('-f', `bv*${cap}+ba/b${cap}`, '--merge-output-format', 'mp4', '--remux-video', 'mp4');
        }
        await run([...args, '--', url], 600000);
        const files = await fs.readdir(temp);
        const file = files.find(f => f === 'video.' + format);
        if (!file) throw new Error('Не удалось подготовить выбранный формат.');
        const full = path.join(temp, file);
        const stat = await fs.stat(full);
        res.writeHead(200, { 'Content-Type': format === 'mp4' ? 'video/mp4' : 'audio/mpeg',
          'Content-Length': stat.size, 'Content-Disposition': `attachment; filename="video.${format}"`, 'Cache-Control': 'no-store' });
        await new Promise((resolve, reject) => {
          const stream = createReadStream(full);
          stream.on('error', reject);
          res.on('close', () => { stream.destroy(); resolve(); });
          stream.pipe(res);
        });
      }
    } catch (error) {
      if (!res.headersSent) json(res, 400, { error: error.message || 'Не удалось выполнить запрос.' });
      else res.end();
    } finally {
      active--;
      if (temp) await fs.rm(temp, { recursive: true, force: true }).catch(() => {});
    }
  });
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 37841);
  const host = process.env.HOST || '127.0.0.1';
  createServer().listen(port, host, () => console.log(`Video Studio: http://${host}:${port}`));
}
