import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';
import { STRINGS } from '../i18n/strings.de.mjs';

const root = new URL('../../', import.meta.url);
const home = readFileSync(new URL('index.html', root), 'utf8');
const classic = readFileSync(new URL('game.html', root), 'utf8');
const game = readFileSync(new URL('skate-3d/index.html', root), 'utf8');

test('homepage opens Rush without losing query or fragment', () => {
  const script = home.match(/<script>([\s\S]*?)<\/script>/)[1];
  for (const href of ['https://wiegero.com/', 'https://wiegero.com/index.html?from=home#play', 'http://127.0.0.1:4173/?next=https://example.com/#local']) {
    const original = new URL(href);
    let destination;
    vm.runInNewContext(script, { URL, window: { location: { href, search: original.search, hash: original.hash, replace: value => { destination = new URL(value); } } } });
    assert.equal(destination.origin, original.origin);
    assert.equal(destination.pathname, '/skate-rush/');
    assert.equal(destination.search, original.search);
    assert.equal(destination.hash, original.hash);
  }
  assert.ok(!home.includes('id="game-area"'));
  assert.match(home, /<noscript><meta http-equiv="refresh" content="0; url=skate-rush\/">/);
});
test('the original game remains playable at game.html instead of redirecting', () => {
  assert.ok(classic.includes('id="game-area"'));
  assert.ok(!classic.includes('http-equiv="refresh"'));
  assert.ok(!classic.includes('location.replace'));
  for (const match of classic.matchAll(/(?:src|href)="((?:js|css|assets)\/[^"?#]+)"/g)) {
    assert.ok(existsSync(new URL(match[1], root)), match[1]);
  }
});
test('3D navigation and WebGL fallback preserve the classic, training and shared board', () => {
  for (const path of ['game.html', 'gym-tracker/', 'board.html']) {
    assert.ok(game.includes(`href="../${path}"`));
    assert.ok(existsSync(new URL(path, root)), path);
  }
  assert.match(game, /href="\.\.\/game\.html"\s+class="secondary"\s+data-i18n="error\.classic"/);
  assert.equal(STRINGS.error.classic, 'ZUM 2D-SPIEL');
});

test('Rush links to the playable archive and both games retain their original URLs', () => {
  const rush = readFileSync(new URL('skate-rush/index.html', root), 'utf8');
  const archive = readFileSync(new URL('archiv/index.html', root), 'utf8');
  assert.ok(home.includes('href="https://wiegero.com/skate-rush/"'));
  assert.ok(rush.includes('id="back" href="../archiv/"'));
  for (const path of ['game.html', 'skate-3d/', 'skate-rush/', 'gym-tracker/', 'board.html']) {
    assert.ok(archive.includes('href="../' + path + '"'));
    assert.ok(existsSync(new URL(path, root)));
  }
});
