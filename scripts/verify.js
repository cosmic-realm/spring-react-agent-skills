'use strict';
// Checks every skill: matches its recorded hash, has valid metadata, no hidden text.
// Maintainers: `node scripts/verify.js --update` records new hashes after a reviewed change.
const fs = require('node:fs');
const path = require('node:path');
const { hashDir } = require('../lib/hash.js');

const ROOT = path.join(__dirname, '..');
const FILE = path.join(ROOT, 'sources.json');
const data = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const update = process.argv.includes('--update');
const errors = [];
// A zero-width joiner (‍) is allowed only between two emoji, where it is part of the emoji.
const HIDDEN = /[​‌‎‏‪-‮⁠-⁤\u{e0000}-\u{e007f}]|(?<![\p{Extended_Pictographic}\p{Emoji_Modifier}️])‍|‍(?!\p{Extended_Pictographic})/u;

// Reads one-line, folded (>) and plain multi-line YAML descriptions.
function description(fm) {
  const m = fm.match(/^description:(.*(?:\r?\n[ \t]+.*)*)/m);
  return m ? m[1].replace(/^\s*[>|][+-]?\s*\r?\n/, '').replace(/\s+/g, ' ').trim() : '';
}

const onDisk = fs.readdirSync(path.join(ROOT, 'skills')).sort();
const listed = data.skills.map((s) => s.name).sort();
if (onDisk.join() !== listed.join()) errors.push('skills/ and sources.json list different skills');

let listChars = 0;
for (const s of data.skills) {
  const dir = path.join(ROOT, 'skills', s.name);
  const bad = (m) => errors.push(`${s.name}: ${m}`);
  if (!fs.existsSync(path.join(dir, 'SKILL.md'))) { bad('no SKILL.md'); continue; }
  const text = fs.readFileSync(path.join(dir, 'SKILL.md'), 'utf8');
  const fm = (text.match(/^---\r?\n([\s\S]*?)\r?\n---/) || [])[1] || '';
  const name = (fm.match(/^name:[ \t]*(.+?)[ \t]*$/m) || [])[1];
  const desc = description(fm);
  if (name !== s.name) bad(`name "${name}" does not match its folder`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s.name) || s.name.length > 64) bad('invalid name');
  if (!desc || desc.length > 1024) bad(`description length ${desc.length}, must be 1 to 1024`);
  if (Buffer.byteLength(text) > 24000) bad('SKILL.md is over 24,000 bytes');
  if (!s.original) {
    if (!fs.existsSync(path.join(dir, 'UPSTREAM-LICENSE.txt'))) bad('no UPSTREAM-LICENSE.txt');
    if (!/^[0-9a-f]{40}$/.test(s.commit)) bad('commit is not a full SHA');
  }
  for (const f of fs.readdirSync(dir, { recursive: true })) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isFile() && HIDDEN.test(fs.readFileSync(p, 'utf8'))) bad(`hidden characters in ${f}`);
  }
  const hash = hashDir(dir);
  if (update) s.sha256 = hash;
  else if (hash !== s.sha256) bad('files differ from the recorded hash');
  listChars += name ? name.length + desc.length : 0;
}

if (errors.length) {
  console.error(errors.map((e) => `FAIL ${e}`).join('\n'));
  process.exit(1);
}
if (update) fs.writeFileSync(FILE, JSON.stringify(data, null, 2) + '\n');
console.log(`OK ${data.skills.length} skills verified (names and descriptions: ${listChars} characters)`);
