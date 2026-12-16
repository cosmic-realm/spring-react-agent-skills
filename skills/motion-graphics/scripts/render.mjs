#!/usr/bin/env node
// Exports a page made from templates/scene.html to MP4, or to still PNG frames.
//   node render.mjs scene.html out.mp4
//   node render.mjs scene.html --stills 0.5,2,4
// Needs FFmpeg and the playwright package with Chromium.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

function fail(message) {
  console.error(`Error: ${message}`);
  process.exit(1);
}

const [page, target, times] = process.argv.slice(2);
if (!page || !target) fail('usage: render.mjs <scene.html> <out.mp4> | --stills <seconds,seconds>');
if (!existsSync(page)) fail(`file not found: ${page}`);
const stills = target === '--stills' ? (times || '').split(',').map(Number) : null;
if (stills && (!times || stills.some((t) => !Number.isFinite(t) || t < 0))) fail('--stills needs times in seconds, such as 0.5,2,4');
if (!stills && !target.endsWith('.mp4')) fail('the output file must end in .mp4');

const { chromium } = await import('playwright').catch(() =>
  fail('playwright not found. Copy this script into your project and run: npm install --save-dev playwright'));

const browser = await chromium.launch();
try {
  const tab = await browser.newPage();
  const problems = [];
  tab.on('pageerror', (e) => problems.push(e.message));
  tab.on('requestfailed', (r) => problems.push(`could not load ${r.url()}`));
  await tab.goto(`${pathToFileURL(resolve(page)).href}#export`, { waitUntil: 'load' });
  const info = await tab.evaluate(async () => {
    await document.fonts.ready;
    const m = window.motion;
    return m && typeof m.seek === 'function' ? { width: m.width, height: m.height, fps: m.fps, duration: m.duration } : null;
  });
  if (problems.length) throw new Error(problems.join('; '));
  if (!info || !Object.values(info).every((v) => Number.isFinite(v) && v > 0)) {
    throw new Error('the page must set window.motion with width, height, fps, duration and seek');
  }
  if (info.width % 2 || info.height % 2) throw new Error('width and height must be even numbers');
  await tab.setViewportSize({ width: info.width, height: info.height });

  const shoot = async (ms, options) => {
    await tab.evaluate((t) => window.motion.seek(t), ms);
    if (problems.length) throw new Error(problems.join('; '));
    return tab.screenshot(options);
  };

  if (stills) {
    for (const t of stills) {
      if (t > info.duration) throw new Error(`${t} is after the end of the video (${info.duration} seconds)`);
      await shoot(t * 1000, { path: `still-${t}.png` });
      console.log(`still-${t}.png`);
    }
  } else {
    const frames = Math.round(info.duration * info.fps);
    const ffmpeg = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(info.fps),
      '-c:v', 'mjpeg', '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-c:v', 'libx264', '-crf', '17',
      '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
      '-movflags', '+faststart', target], { stdio: ['pipe', 'inherit', 'inherit'] });
    let stopped;
    const done = new Promise((ok) => {
      ffmpeg.on('error', (e) => ok((stopped = e.code === 'ENOENT' ? 'FFmpeg not found. Install it first.' : e.message)));
      ffmpeg.on('close', (code) => ok((stopped ??= code ? `FFmpeg failed with code ${code}` : '')));
    });
    ffmpeg.stdin.on('error', () => {}); // The reason is reported by "done".
    for (let i = 0; i < frames && stopped === undefined; i++) {
      const image = await shoot((i * 1000) / info.fps, { type: 'jpeg', quality: 95 });
      if (!ffmpeg.stdin.write(image)) await Promise.race([once(ffmpeg.stdin, 'drain').catch(() => {}), done]);
      if (i % info.fps === 0) console.log(`${Math.round((i / frames) * 100)}%`);
    }
    ffmpeg.stdin.end();
    await done;
    if (stopped) throw new Error(stopped);
    console.log(`${target}: ${frames} frames, ${info.duration} seconds, ${info.width}x${info.height}`);
  }
} catch (e) {
  process.exitCode = 1;
  console.error(`Error: ${e.message}`);
} finally {
  await browser.close();
}
