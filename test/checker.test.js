import test from 'node:test';
import assert from 'node:assert/strict';
import { checkLinks } from '../src/checker.js';

test('reports ok and broken links', async () => {
  const fakeFetch = async (url) => {
    if (url.includes('good')) return { ok: true, status: 200, url };
    return { ok: false, status: 404, url };
  };

  const results = await checkLinks(['https://good.test', 'https://bad.test'], { fetchImpl: fakeFetch, concurrency: 2 });
  const good = results.find((r) => r.url.includes('good'));
  const bad = results.find((r) => r.url.includes('bad'));

  assert.equal(good.ok, true);
  assert.equal(good.status, 200);
  assert.equal(bad.ok, false);
  assert.equal(bad.status, 404);
});
