import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer, normalizeUrl, downloadError } from './server.mjs';

test('Различает причины ошибки загрузки', () => {
  assert.match(downloadError("Sign in to confirm you’re not a bot"), /YouTube ограничил/);
  assert.match(downloadError('Sign in to confirm your age'), /возраста/);
  assert.match(downloadError('Sign in to confirm your age'), /вход/);
  assert.match(downloadError('HTTP Error 429: Too Many Requests'), /ограничила/);
  assert.match(downloadError('HTTP Error 403: Forbidden'), /отказала/);
  assert.match(downloadError('No supported JavaScript runtime'), /YouTube/);
});

test('Принимает ссылки поддерживаемых платформ', () => {
  for (const link of ['https://youtu.be/abc', 'https://www.youtube.com/watch?v=abc',
    'https://www.tiktok.com/@user/video/123', 'https://www.instagram.com/reel/abc/']) {
    assert.equal(normalizeUrl(link), link);
  }
});
test('Сообщает о неподдерживаемой ссылке', () => {
  for (const link of ['', 'not a link', 'https://example.com/video', 'https://youtube.com.example.org/video'])
    assert.throws(() => normalizeUrl(link));
});
test('Страница и сообщения сервера', async () => {
  const server = createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = 'http://127.0.0.1:' + server.address().port;
  try {
    const page = await fetch(base);
    assert.equal(page.status, 200);
    assert.match(await page.text(), /Video Studio/);
    for (const asset of ['/style.css', '/app.js']) assert.equal((await fetch(base + asset)).status, 200);
    const music = await fetch(base + '/music');
    assert.equal(music.status, 200);
    assert.match(await music.text(), /Поиск треков/);
    assert.equal((await fetch(base + '/music.js')).status, 200);
    assert.ok(Array.isArray(await (await fetch(base + '/api/music')).json()));
    const catalog = await (await fetch(base + '/api/music')).json();
    assert.ok(catalog.length >= 4);
    for (const track of catalog) {
      for (const variant of track.variants) {
        const file = await fetch(base + '/api/music/file/' + variant.id);
        assert.equal(file.status, 200);
        assert.ok((await file.arrayBuffer()).byteLength > 1000);
      }
    }
    assert.equal((await fetch(base + '/api/music/file/missing')).status, 404);
    assert.equal((await fetch(base + '/api/music/search?q=')).status, 400);
    const invalid = await fetch(base + '/api/info', { method: 'POST',
      headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url: 'https://example.com' }) });
    assert.equal(invalid.status, 400);
    assert.ok((await invalid.json()).error);
  } finally { await new Promise(resolve => server.close(resolve)); }
});
