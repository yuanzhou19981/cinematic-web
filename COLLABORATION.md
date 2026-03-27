# Collaboration Guide

This project is the working source of truth for the 众雪科技 website.

## Workspace

- Project root: `/Users/weixin/Documents/New project/前端第一版/cinematic-web`
- Local preview: `http://127.0.0.1:4178/`

## Main Files

- `src/App.jsx`
  Page structure, hero copy, later sections, content ordering.
- `src/App.css`
  Hero typography, section layout, visual styling.
- `src/index.css`
  Global reset, root typography, base page behavior.
- `src/hero-three.js`
  Three.js scene, sphere, orbits, stars, animation loop.
- `vite.config.js`
  Dev server configuration, including tunnel host allow-list.

## Suggested Ownership

- Person A: hero content and page layout
  Work mainly in `src/App.jsx` and `src/App.css`.
- Person B: 3D scene and motion
  Work mainly in `src/hero-three.js`.
- Shared edits:
  `src/index.css` and `vite.config.js` should be changed carefully and usually by agreement.

## Git Workflow

1. Start from `main`.
2. Create a short branch for each task, for example `codex/hero-copy` or `codex/three-orbits`.
3. Keep each branch focused on one area.
4. Before merging, run `npm run build`.
5. If two people need the same file, coordinate first instead of fixing conflicts later.

## What Not To Edit

- Do not edit `dist/`.
- Do not edit `node_modules/`.
- Do not change tunnel settings in `vite.config.js` unless there is a clear need.

## Practical Split For This Project

- If the task is visual copy, section order, or CTA wording:
  use `src/App.jsx` and `src/App.css`.
- If the task is sphere brightness, orbit motion, star density, or camera feel:
  use `src/hero-three.js`.

## Verification

Use these checks before handing work back:

- `npm run build`
- Open the local preview and check hero text, orbit behavior, and scroll sections.
