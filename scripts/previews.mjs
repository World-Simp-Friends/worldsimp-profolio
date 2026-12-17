// Run with Node and cwebp (libwebp) after adding or replacing an event photo.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const source = readFileSync('js/events.js', 'utf8');
const events = JSON.parse(source.slice(source.indexOf('['), source.lastIndexOf(']') + 1));

for (const width of [480, 960]) {
  const dir = 'assets/previews/' + width;
  mkdirSync(dir, {recursive:true});
  for (const {photo, useOriginal} of events) {
    // The hero is already cached. The last photo is smaller than the 2x preview.
    if (useOriginal) continue;
    execFileSync('cwebp', ['-quiet', '-resize', String(width), '0', '-q', '85', photo.replace(/^\//, ''), '-o', dir + '/' + basename(photo)]);
  }
}

// Network avatars, partner avatars and the moving logo strip use much smaller slots.
const marks = 'assets/previews/marks';
mkdirSync(marks, {recursive:true});
const html = readFileSync('index.html', 'utf8');
for (const [,file] of html.matchAll(/src="assets\/previews\/marks\/([\w-]+\.webp)"/g)) {
  const strip = file.includes('-logo.');
  const input = strip ? 'assets/partners/' + file.replace('-logo.', '.') : 'assets/imgs/' + file;
  execFileSync('cwebp', ['-quiet', '-resize', strip ? '640' : '256', '0', '-q', '91', input, '-o', marks + '/' + file]);
}
execFileSync('cwebp', ['-quiet', '-resize', '740', '0', '-q', '86', 'assets/portfolio/portrait.webp', '-o', 'assets/previews/portrait.webp']);
