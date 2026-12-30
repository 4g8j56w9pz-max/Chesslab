import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const route = 'games/rivet-run/';
const read = path => readFileSync(resolve(root, path), 'utf8');

test('Rivet Run is reachable from each game switcher', () => {
  for (const page of ['index.html', 'chesslab.html', 'games/water-sort/index.html',
    'games/lock-pop/index.html', 'games/soundboard/index.html', 'games/nightfall/index.html']) {
    const links = [...read(page).matchAll(/href="([^"]+)">Rivet Run<\/a>/g)];
    assert.equal(links.length, 1, page);
    assert.equal(new URL(links[0][1], new URL(page, 'https://example.org/Chesslab/')).pathname,
      '/Chesslab/games/rivet-run/', page);
  }
});

test('Rivet Run stays self-contained under the Pages project path', () => {
  const html = read(route + 'index.html');
  assert.match(html, /<title>Rivet Run/);
  const worker = read('service-worker.js');
  const files = readdirSync(resolve(root, route), {recursive:true, withFileTypes:true})
    .filter(entry => entry.isFile())
    .map(entry => resolve(entry.parentPath, entry.name).slice(resolve(root, route).length + 1).replaceAll('\\', '/'));
  assert.ok(files.some(name => name.endsWith('.js')));
  assert.ok(files.some(name => name.endsWith('.css')));
  assert.ok(files.includes('licenses.txt'));
  assert.ok(worker.includes('"./' + route + '"'));
  for (const name of files) {
    assert.match(name, /^(index\.html|licenses\.txt|bot\.svg|title\.svg|assets\/[\w.-]+\.(woff2?|css|js))$/);
    if (name === 'licenses.txt') continue;
    assert.ok(worker.includes('"./' + route + name + '"'), 'Missing offline asset ' + name);
    if (/\.(js|css)$/.test(name)) assert.ok(html.includes('"./' + name + '"'), 'Unlinked ' + name);
    if (name.endsWith('.js')) {
      const code = read(route + name);
      assert.ok(code.includes('midnight-games/rivet-run'));
      assert.ok(!code.includes('/api/'));
    }
  }
  for (const [, path] of worker.matchAll(/"\.\/games\/rivet-run\/([^"]+)"/g)) {
    assert.ok(files.includes(path), 'Old offline asset ' + path);
  }
  if (existsSync(resolve(root, '_site'))) {
    for (const name of files) assert.ok(existsSync(resolve(root, '_site', route, name)), name);
  }
});
