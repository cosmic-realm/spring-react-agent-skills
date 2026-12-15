'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const BIN = path.join(__dirname, '..', 'bin', 'install.js');
const { skills } = require('../sources.json');
const tmp = (t) => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'sras-'));
  t.after(() => fs.rmSync(d, { recursive: true, force: true }));
  return d;
};
const run = (cwd, ...args) =>
  spawnSync(process.execPath, [BIN, ...args], { cwd, encoding: 'utf8', env: { ...process.env, HOME: cwd, USERPROFILE: cwd } });
const has = (...p) => fs.existsSync(path.join(...p));

test('project install reaches all four tools', (t) => {
  const d = tmp(t);
  assert.equal(run(d).status, 0);
  for (const s of skills) {
    assert.ok(has(d, '.claude/skills', s.name, 'SKILL.md'));
    assert.ok(has(d, '.agents/skills', s.name, 'SKILL.md'));
  }
});

test('global install uses each tool\'s user folder', (t) => {
  const d = tmp(t);
  assert.equal(run(d, '--global', '--skill', 'tdd').status, 0);
  for (const p of ['.claude/skills', '.agents/skills', '.gemini/config/skills']) assert.ok(has(d, p, 'tdd/SKILL.md'));
});

test('pack and tool filters', (t) => {
  const d = tmp(t);
  assert.equal(run(d, '--tool', 'claude', '--pack', 'spring').status, 0);
  assert.ok(has(d, '.claude/skills/spring-data-jpa'));
  assert.ok(!has(d, '.claude/skills/ponytail'));
  assert.ok(!has(d, '.agents'));
});

test('dry run writes nothing', (t) => {
  const d = tmp(t);
  assert.match(run(d, '--dry-run').stdout, /would add/);
  assert.deepEqual(fs.readdirSync(d), []);
});

test('never overwrites or removes a skill it did not create', (t) => {
  const d = tmp(t);
  const mine = path.join(d, '.claude/skills/tdd');
  fs.mkdirSync(mine, { recursive: true });
  fs.writeFileSync(path.join(mine, 'SKILL.md'), 'mine');
  const args = ['--tool', 'claude', '--skill', 'tdd'];
  assert.match(run(d, ...args).stdout, /skip/);
  run(d, ...args, '--uninstall', '--force');
  assert.equal(fs.readFileSync(path.join(mine, 'SKILL.md'), 'utf8'), 'mine');
  run(d, ...args, '--force');
  assert.notEqual(fs.readFileSync(path.join(mine, 'SKILL.md'), 'utf8'), 'mine');
});

test('keeps your edits on reinstall and uninstall', (t) => {
  const d = tmp(t);
  const args = ['--tool', 'codex', '--skill', 'tdd'];
  run(d, ...args);
  const f = path.join(d, '.agents/skills/tdd/SKILL.md');
  fs.appendFileSync(f, 'my edit');
  run(d, ...args);
  run(d, ...args, '--uninstall');
  assert.match(fs.readFileSync(f, 'utf8'), /my edit$/);
});

test('reinstall works and uninstall removes everything it added', (t) => {
  const d = tmp(t);
  run(d);
  assert.match(run(d).stdout, /replace/);
  run(d, '--uninstall');
  assert.deepEqual(fs.readdirSync(path.join(d, '.claude/skills')), []);
  assert.deepEqual(fs.readdirSync(path.join(d, '.agents/skills')), []);
});

test('an edited manifest cannot delete other folders', (t) => {
  const d = tmp(t);
  fs.mkdirSync(path.join(d, '.claude/skills'), { recursive: true });
  fs.mkdirSync(path.join(d, 'precious'));
  fs.writeFileSync(path.join(d, '.claude/skills/.spring-react-agent-skills.json'), JSON.stringify({ skills: { '../../precious': 'x' } }));
  run(d, '--uninstall', '--force');
  assert.ok(has(d, 'precious'));
});

test('bad input fails clearly', (t) => {
  const d = tmp(t);
  for (const a of [['--tool', 'cursor'], ['--pack', 'nope'], ['--skill', '../x'], ['--wat'], ['--dir', 'missing']]) {
    const r = run(d, ...a);
    assert.equal(r.status, 1, a.join(' '));
    assert.match(r.stderr, /Error:/);
  }
});
