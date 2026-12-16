---
name: motion-graphics
description: Makes short motion graphics videos (MP4) from HTML, CSS and SVG, such as title cards, logo reveals, animated charts, feature promos and social clips. Use when the user wants a motion graphic, animated explainer, intro, or video file. For animation inside a live website, use the animate or gsap skills instead.
license: MIT
---

# Motion graphics

The video is a web page whose whole animation can be set to any moment. The exporter steps through it one frame at a time, so a slow computer gives the same video as a fast one.

## Steps

1. Agree on the message, length, size and where it will be shown. If the user did not say, use 8 seconds at 1920x1080, or 1080x1920 for Reels and Shorts. Say what you chose.
2. Write the shot list first: time, what is on screen, what moves, why. One idea per shot.
3. Copy [templates/scene.html](templates/scene.html) and build the scenes in it. Open it in a browser to watch it.
4. Export a few still frames and look at them: the start, the middle and the end of each shot.
5. Fix what is wrong, then export the video. Check its length and size.

Use the user's own logo, colours, screenshots and numbers. Never invent statistics, quotes or customer names. If something is missing, mark it clearly as a placeholder.

## Rules for the page

- Animate with CSS `@keyframes` or `element.animate()`, with `animation-fill-mode: both`. The template pauses them and sets their time.
- Use `animation-delay` for start times. All times count from the start of the video.
- Set `window.motion = { width, height, fps, duration }`, with `duration` in seconds.
- For motion that code must draw, such as a counter, define `window.motion.draw = (ms) => { ... }`. It must give the same picture for the same time.
- Do not use `setTimeout`, `setInterval`, `Date.now()`, transitions, or `Math.random()` without a fixed seed. The exporter cannot control them.
- Keep fonts and images in the project folder, not on another website.
- To use GSAP, build one paused timeline and call `tl.time(ms / 1000)` inside `draw`.

## Make it look good

- **Reading time:** keep text on screen for at least 1 second plus 0.3 seconds per word.
- **Entrances:** 400 to 800 ms, with a curve that starts fast and settles, such as `cubic-bezier(0.16, 1, 0.3, 1)`. Exits are shorter than entrances.
- **Order:** start related items 60 to 120 ms apart. The eye should have one place to look.
- **Movement:** prefer `transform` and `opacity`. Move things a short way, and give each move a reason.
- **Hold:** let the finished picture rest for at least 1 second at the end.
- **Text size:** at least 48 px on a 1920x1080 video and 56 px on a 1080x1920 one. Keep text away from the outer 10% of the frame.
- **Flashing:** never flash more than three times in one second. It can cause seizures.

## Export

[scripts/render.mjs](scripts/render.mjs) needs Node.js 18 or newer, FFmpeg and the `playwright` package with Chromium. Ask the user before installing any of these:

```bash
npm install --save-dev playwright
npx playwright install chromium
```

Copy `render.mjs` into the project, so that it finds the package there. Then run:

```bash
node render.mjs scene.html --stills 0.5,2,4    # writes still-0.5.png and so on
node render.mjs scene.html out.mp4             # writes the video
```

The video has no sound. Add music the user has the right to use:

```bash
ffmpeg -i out.mp4 -i music.mp3 -c:v copy -c:a aac -shortest final.mp4
```

Tell the user what you checked. If you could not export the video, say so and give them the page and the commands.
