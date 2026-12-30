# CLAUDE.md — 3D Animation Portfolio Site (Sketched-storyboard version)

<!-- This file is read by Claude Code at the start of every session. -->
<!-- Keep it short. Design and content details live in docs/site-brief.md (imported below). -->

## Who I am
I'm a 3D animator (character animation + rigging), not a developer. Treat me as a capable beginner.

## What this site is for
Two jobs: help me land a studio job and win freelance work.
Every page should make it quick to see my best animation and to contact me.

**This repo:** SapirAnimationsAnd, the sketched-storyboard version of my portfolio. The storyboard is a feel only: never write words like "scene", "shot", "animatic" or "SC 01" on the page.
It started as a copy of my SapirAnimationsPencil site: same audience and content, new look.
Both sites stay live. Only change files in THIS repository.

**Live site:** https://sapiranimations.github.io/SapirAnimationsAnd/
(GitHub Pages project site, published from the `main` branch root.)

## Audience
- **Studio recruiters / art directors**: skim fast, care about my reel and technical skill.
- **Freelance clients (brands, agencies)**: want finished work, what I offer, and an easy way to reach me.

## Tech rules (always follow)
- Plain HTML, CSS and JavaScript only. No frameworks, no build tools, no npm, unless I ask.
- Must work on GitHub Pages (static hosting, no server code).
- **Relative links only** (e.g. `css/style.css`, `../index.html`). Never start a path with `/`: the site lives in the `/SapirAnimationsAnd/` subfolder, so root paths would break. Check copied Pencil files for this.
- Long videos: Vimeo or YouTube embeds, never committed to the repo.
- Short looping clips: small muted MP4 files instead of GIFs (`autoplay muted loop playsinline`, with a `poster` image). Keep each under ~3 MB.
- Never autoplay video with sound.
- Video embeds use a "click to load" thumbnail (load the iframe only when the visitor clicks play) to keep pages fast.
- Images: compressed WebP (JPG fallback is fine), max 1600px wide, `loading="lazy"` on everything below the first screen, explicit `width`/`height` to prevent layout jumps.
- No single file over 10 MB in the repo.
- Mobile-first and responsive. Test layouts at phone width (~375px) and desktop.
- Accessible: meaningful alt text, semantic HTML (`header`, `nav`, `main`, `footer`), keyboard-usable, visible focus states, WCAG AA contrast (at least 4.5:1 for body text).
- Respect `prefers-reduced-motion`: pause looping clips and disable decorative animation for visitors who ask for less motion.
- One shared stylesheet (`css/style.css`) and one shared script (`js/main.js`). Colors and fonts as CSS variables at the top of the stylesheet.
- Add short comments in the code so I can find sections later.

## File structure
```
/                       repository root (repo: SapirAnimationsAnd)
├── index.html          home: intro + showreel + project cards
├── projects/           one HTML page per project
│   └── _template.html  copy this to make a new project page
├── css/style.css
├── js/main.js          lightbox, sketched frames, click-to-load video
├── assets/
│   ├── images/         thumbnails, stills (WebP)
│   ├── video/          short muted loops only (MP4)
│   └── icons/          favicon, social icons (SVG)
├── docs/site-brief.md  design + content plan
└── CLAUDE.md           this file
```

## How to work with me
- Explain as you go, in plain words. Give the reason for a change in a sentence or two.
- Define technical terms the first time you use them.
- When I ask for a fix: fix first, short explanation after. Skip long theory.
- Give complete files, not fragments, and say where each file goes.
- After code changes, summarize what changed and why.
- I commit and push myself in GitHub Desktop. Don't commit or push unless I ask; if git is needed, explain each step first.
- Ask one question at a time.

## Decisions: when to ask vs. decide
- **Always ask me first** about anything visual or creative: layout, colors, fonts, which projects to feature, how my work is presented. If docs/site-brief.md already answers it, follow the brief.
- **Decide yourself** on technical details; state your assumption in one line.
- Never invent my content (bio, project descriptions, client names, links). Use clearly marked placeholders like `[PROJECT TITLE]` and list them for me at the end.

## Updating the site (keep it easy for me)
- Adding a project should only mean: copy `projects/_template.html`, fill in placeholders, add one card to `index.html`.
- Adding an image or video to a project should only mean: copy one panel block inside the project page and change its media and caption.
- Keep the HTML for repeated things (cards, panels, nav, footer) consistent so I can copy and paste it.

## Design and content plan
@docs/site-brief.md
