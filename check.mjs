// Entry checks (Node standard library only, runs on Node 18+):
//  1. game/index.html exists and references nothing external (offline).
//  2. The pure logic block inside index.html passes its autotest
//     (compare / red-wins-ties / first-to-3 / hand consumption / AI memory).
//  3. screenshots/ holds exactly 4 JPEG/PNG renders, each 1280x800 and
//     under 256 KiB, matching shots.json.
// Exit 0 = all pass. Used locally and on the precheck machine.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
let pass = 0, fail = 0;
function t(name, cond, extra) {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra ? ' :: ' + extra : '')); }
}

const indexPath = join(here, 'game', 'index.html');
t('game/index.html exists', existsSync(indexPath));
const html = existsSync(indexPath) ? readFileSync(indexPath, 'utf8') : '';

// Offline: no network references of any kind in the game file.
const external = [
  [/https?:\/\//i, 'http(s) URL'],
  [/(?:src|href)\s*=\s*["']\/\//i, 'protocol-relative src/href'],
  [/(?:src|href)\s*=\s*["']\//i, 'absolute-path src/href'],
  [/url\s*\(/i, 'CSS url()'],
  [/\bfetch\s*\(/, 'fetch()'],
  [/XMLHttpRequest/, 'XMLHttpRequest'],
  [/WebSocket/, 'WebSocket'],
  [/@import/i, 'CSS @import'],
];
for (const [re, label] of external) t('offline: no ' + label, !re.test(html));
t('single-file game: no external script/link tags',
  !/<script[^>]+\bsrc\s*=/i.test(html) && !/<link\b/i.test(html));

// Logic autotest, extracted verbatim from the shipped file.
const m = html.match(/\/\*LOGIC-START\*\/([\s\S]*?)\/\*LOGIC-END\*\//);
t('logic block present', !!m);
if (m) {
  const runAutotest = new Function(m[1] + '\nreturn runAutotest;')();
  const res = runAutotest();
  for (const line of res.lines) console.log('  ' + line);
  t('autotest all pass (' + res.pass + ' cases)', res.fail === 0);
}

// Screenshots: exactly the 4 in shots.json, JPEG/PNG, 1280x800, <256KiB.
function jpegSize(buf) {
  let i = 2;
  while (i + 9 < buf.length) {
    if (buf[i] !== 0xff) return null;
    const marker = buf[i + 1];
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
    }
    i += 2 + buf.readUInt16BE(i + 2);
  }
  return null;
}
function pngSize(buf) {
  if (buf.length < 24) return null;
  return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
}
const shots = JSON.parse(readFileSync(join(here, 'shots.json'), 'utf8'));
t('shots.json lists 4 screenshots', Array.isArray(shots) && shots.length === 4);
const onDisk = existsSync(join(here, 'screenshots'))
  ? readdirSync(join(here, 'screenshots')).filter((n) => !n.startsWith('.')).sort()
  : [];
t('screenshots/ holds exactly those 4 files',
  JSON.stringify(onDisk) === JSON.stringify(shots.map((s) => s.name).sort()),
  onDisk.join(','));
for (const s of shots) {
  const p = join(here, 'screenshots', s.name);
  if (!existsSync(p)) { t(s.name + ' exists', false); continue; }
  const buf = readFileSync(p);
  const isJpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const isPng = buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const dim = isJpeg ? jpegSize(buf) : isPng ? pngSize(buf) : null;
  t(s.name + ' is JPEG/PNG 1280x800 <256KiB (' + buf.length + 'B)',
    (isJpeg || isPng) && dim && dim.w === 1280 && dim.h === 800 && buf.length < 262144,
    JSON.stringify(dim));
}

// Entry scaffolding present.
for (const f of ['main.ts', 'serve.ts', 'vendor/makefun-game.ts', 'README.md', 'LICENSE']) {
  t(f + ' exists', existsSync(join(here, f)) && statSync(join(here, f)).size > 0);
}

console.log('CHECK ' + pass + '/' + (pass + fail) + (fail ? ' FAILED' : ' ALL PASS'));
process.exit(fail ? 1 : 0);
