import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import vm from 'node:vm';
import { STRINGS } from '../i18n/strings.de.mjs';

const root = new URL('../../', import.meta.url);
const home = readFileSync(new URL('index.html', root), 'utf8');
const classic = readFileSync(new URL('game.html', root), 'utf8');
const game = readFileSync(new URL('skate-3d/index.html', root), 'utf8');

const map = new URL('blickpunkt-erde/', root);
const { L, T, X } = vm.runInNewContext(readFileSync(new URL('data.js', map), 'utf8') + ';D');
const alt = target => target.alt ?? [];

test('the homepage is Blickpunkt Erde and links to every project', () => {
  assert.match(home, /<title>Blickpunkt Erde/);
  assert.ok(!home.includes('http-equiv="refresh"'));
  assert.ok(!home.includes('location.replace'));
  for (const path of ['skate-rush/', 'archiv/', 'gym-tracker/', 'board.html']) {
    // menu, start screen without WebGL 2, page without JavaScript
    assert.equal(home.split('href="' + path + '"').length - 1, 3, path);
    assert.ok(existsSync(new URL(path, root)), path);
  }
});
test('the star map ships exactly the files it loads, all from this site', () => {
  const local = [...home.matchAll(/<(?:script|link)[^>]*?(?:src|href)="([^"]+)"/g)].map(match => match[1]);
  for (const href of local.filter(href => !/^(?:data:|https:\/\/wiegero\.com\/)/.test(href))) {
    assert.ok(existsSync(new URL(href, root)), href);
  }
  const css = readFileSync(new URL('style.css', map), 'utf8');
  for (const match of css.matchAll(/url\(["']?([^"')]+)["']?\)/g)) assert.ok(existsSync(new URL(match[1], map)), match[1]);
  for (const file of ['stars1.json', 'stars2.json', 'sky.json', 'astronaut.json', 'vorschau.jpg']) assert.ok(existsSync(new URL(file, map)), file);
  const pictures = new Set([...X, ...T.flatMap(target => [target.neu, ...alt(target)].flatMap(set => set.l))]);
  for (const name of pictures) assert.equal(L[name]?.length, 12, name);
  const shipped = readdirSync(new URL('img/', map)).map(file => file.replace('.webp', '')).sort();
  assert.deepEqual(shipped, [...pictures, 'atlas', 'sky', 'sky_s'].sort());
});
test('every target of the star map lies where its picture lies', () => {
  const rad = Math.PI / 180, vector = (ra, de) => [Math.cos(de * rad) * Math.cos(ra * rad), Math.cos(de * rad) * Math.sin(ra * rad), Math.sin(de * rad)];
  for (const target of T) {
    const [ra0, de0, ox, oy, ux, uy, vx, vy] = L[target.neu.l[0]], arc = rad / 3600;
    const centre = vector(ra0, de0), east = [-Math.sin(ra0 * rad), Math.cos(ra0 * rad), 0], north = vector(ra0, de0 + 90);
    const x = (ox + (ux + vx) / 2) * arc, y = (oy + (uy + vy) / 2) * arc, there = vector(target.ra, target.de);
    const picture = centre.map((c, i) => c + east[i] * x + north[i] * y), length = Math.hypot(...picture);
    const off = Math.hypot(...picture.map((c, i) => c / length - there[i])) / arc;
    assert.ok(off < 0.1, target.id + ': ' + off.toFixed(3) + ' arcsec');
  }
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
  assert.ok(home.includes('href="skate-rush/"'));
  assert.ok(rush.includes('id="back" href="../archiv/"'));
  for (const path of ['game.html', 'skate-3d/', 'skate-rush/', 'gym-tracker/', 'board.html']) {
    assert.ok(archive.includes('href="../' + path + '"'));
    assert.ok(existsSync(new URL(path, root)));
  }
});
