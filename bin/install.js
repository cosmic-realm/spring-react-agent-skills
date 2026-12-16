#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { parseArgs } = require('node:util');
const { hashDir } = require('../lib/hash.js');

const ROOT = path.join(__dirname, '..');
const { skills: CATALOG } = JSON.parse(fs.readFileSync(path.join(ROOT, 'sources.json'), 'utf8'));
const PACKS = [...new Set(CATALOG.map((s) => s.pack))];
const MANIFEST = '.spring-react-agent-skills.json';

// Where each tool looks for skills. Several tools share .agents/skills.
const TOOLS = {
  claude: { project: ['.claude', 'skills'], global: ['.claude', 'skills'] },
  codex: { project: ['.agents', 'skills'], global: ['.agents', 'skills'] },
  gemini: { project: ['.agents', 'skills'], global: ['.agents', 'skills'] },
  antigravity: { project: ['.agents', 'skills'], global: ['.gemini', 'config', 'skills'] },
};

const HELP = `Install agent skills for Java, Spring Boot, React, web UI, motion, DSA and vibe coding.

Usage: npx github:cosmic-realm/spring-react-agent-skills [options]

  --tool <list>    claude, codex, antigravity, gemini or all (default: all)
  --pack <list>    ${PACKS.join(', ')} (default: all packs)
  --skill <list>   only these skills, by name
  --global         install for your user instead of this project
  --dir <path>     project folder (default: current folder)
  --dry-run        show what would change, write nothing
  --force          replace skill folders this installer did not create or you edited
  --uninstall      remove skills this installer added
  --list           list all skills
  --help           show this help`;

function fail(msg) {
  console.error(`Error: ${msg}`);
  process.exit(1);
}

function pick(value, allowed, label) {
  const items = [...new Set(value.split(',').map((s) => s.trim()).filter(Boolean))];
  if (!items.length) fail(`--${label} is empty`);
  const bad = items.filter((i) => !allowed.includes(i));
  if (bad.length) fail(`unknown ${label}: ${bad.join(', ')}. Choose from: ${allowed.join(', ')}`);
  return items;
}

function readManifest(dir) {
  const file = path.join(dir, MANIFEST);
  if (!fs.existsSync(file)) return {};
  try {
    const { skills } = JSON.parse(fs.readFileSync(file, 'utf8'));
    // Keep only catalogue names, so an edited manifest cannot point at other folders.
    return Object.fromEntries(CATALOG.filter((s) => skills[s.name]).map((s) => [s.name, skills[s.name]]));
  } catch {
    return fail(`cannot read ${file}. Fix or delete it, then try again.`);
  }
}

function writeManifest(dir, skills) {
  const file = path.join(dir, MANIFEST);
  if (Object.keys(skills).length) fs.writeFileSync(file, JSON.stringify({ skills }, null, 2) + '\n');
  else fs.rmSync(file, { force: true });
}

// missing | ours (unchanged since we installed it) | foreign (someone else's, or edited)
function stateOf(target, recorded) {
  const st = fs.lstatSync(target, { throwIfNoEntry: false });
  if (!st) return 'missing';
  if (!st.isDirectory() || !recorded) return 'foreign';
  try {
    return hashDir(target) === recorded ? 'ours' : 'foreign';
  } catch {
    return 'foreign';
  }
}

function main() {
  let o;
  try {
    o = parseArgs({
      options: {
        tool: { type: 'string', default: 'all' },
        pack: { type: 'string' },
        skill: { type: 'string' },
        dir: { type: 'string' },
        global: { type: 'boolean' },
        'dry-run': { type: 'boolean' },
        force: { type: 'boolean' },
        uninstall: { type: 'boolean' },
        list: { type: 'boolean' },
        help: { type: 'boolean' },
      },
    }).values;
  } catch (e) {
    fail(`${e.message}\n\n${HELP}`);
  }
  if (o.help) return console.log(HELP);
  if (o.list) {
    for (const p of PACKS) {
      console.log(`\n${p}`);
      for (const s of CATALOG.filter((x) => x.pack === p)) console.log(`  ${s.name.padEnd(30)} ${s.repo}`);
    }
    return undefined;
  }
  if (o.global && o.dir) fail('use --global or --dir, not both');

  const tools = o.tool === 'all' ? Object.keys(TOOLS) : pick(o.tool, Object.keys(TOOLS), 'tool');
  let chosen = CATALOG;
  if (o.pack) {
    const packs = pick(o.pack, PACKS, 'pack');
    chosen = chosen.filter((s) => packs.includes(s.pack));
  }
  if (o.skill) {
    const names = pick(o.skill, chosen.map((s) => s.name), 'skill');
    chosen = chosen.filter((s) => names.includes(s.name));
  }

  const base = o.global ? os.homedir() : path.resolve(o.dir || '.');
  if (!fs.existsSync(base)) fail(`folder not found: ${base}`);
  const scope = o.global ? 'global' : 'project';
  const targets = new Map();
  for (const t of tools) {
    const dir = path.join(base, ...TOOLS[t][scope]);
    targets.set(dir, [...(targets.get(dir) || []), t]);
  }

  const dry = o['dry-run'];
  let skipped = 0;
  for (const [dir, names] of targets) {
    console.log(`\n${dir}  (${names.join(', ')})`);
    const manifest = readManifest(dir);
    for (const { name } of chosen) {
      const target = path.join(dir, name);
      const state = stateOf(target, manifest[name]);
      if (o.uninstall && (state === 'missing' || !manifest[name])) {
        if (state === 'missing') delete manifest[name];
        continue;
      }
      if (state === 'foreign' && !o.force) {
        console.log(`  skip     ${name}  (already there and not ours, or edited; use --force)`);
        skipped++;
        continue;
      }
      const action = o.uninstall ? 'remove' : state === 'missing' ? 'add' : 'replace';
      console.log(`  ${(dry ? `would ${action}` : action).padEnd(dry ? 14 : 8)} ${name}`);
      if (dry) continue;
      fs.rmSync(target, { recursive: true, force: true });
      if (o.uninstall) {
        delete manifest[name];
      } else {
        fs.cpSync(path.join(ROOT, 'skills', name), target, { recursive: true });
        manifest[name] = hashDir(target);
      }
    }
    if (!dry && fs.existsSync(dir)) writeManifest(dir, manifest);
  }
  if (skipped) console.log(`\n${skipped} skipped. Your files were not changed.`);
  if (!dry && !o.uninstall) console.log('\nDone. Restart your coding tool so it finds the skills.');
  return undefined;
}

main();
