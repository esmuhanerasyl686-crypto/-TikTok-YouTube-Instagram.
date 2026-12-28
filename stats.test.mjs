import test from 'node:test';
import assert from 'node:assert/strict';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createStats } from './stats.mjs';

test('Считает сессии и загрузки и сохраняет историю', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'studio-stats-test-'));
  try {
    const stats = createStats(dir);
    await stats.visit('11111111-1111-1111-1111-111111111111');
    await stats.visit('11111111-1111-1111-1111-111111111111');
    await stats.visit('22222222-2222-2222-2222-222222222222');
    await stats.download();
    const report = await createStats(dir).report(7);
    assert.equal(report.visitors, 2);
    assert.equal(report.downloads, 1);
    assert.equal(report.rows.length, 7);
  } finally { await fs.rm(dir, { recursive: true, force: true }); }
});
