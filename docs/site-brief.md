# Site Brief — Storyboard Portfolio (SapirAnimationsAnd)

<!-- Design + content plan. Location: docs/site-brief.md -->
<!-- Imported by CLAUDE.md. Update this file when a decision changes. -->

## 1. Concept
The look is a **hand-sketched storyboard**: cards and panels are drawn with quick, loose pen lines (every side drawn twice, slightly bent, overshooting the corners), a little tilted, as if someone just sketched them on a board. 
The storyboard is only a **feel**. No storyboard words are written on the page: no "scene", "shot", "animatic", "SC 01" or "SH 010" labels.

- The home page is the board. Each project is a sketched card.
- Clicking a card opens its project page, where each file (final video, process clip, rig demo, still) is a sketched panel.

Same audience and content as the Pencil site; only the look changes.
Launch with 1–3 projects; the board must look intentional with few cards and grow cleanly.

**Specialties:** Character animation, rigging / technical.
Project pages should show both performance (the animation) and the technical side (rig controls, deformation, process).

## 2. Naming (plain words only)
| Site element | Name on the page |
|---|---|
| Reel | Showreel (the heading is visually hidden; the panel just shows the video) |
| Project | Project, shown as a card with its title and a one-line caption |
| File inside a project | A panel with a short caption (e.g. "Final result", "Rig demo") |

## 3. Pages

### Home — `index.html`
1. **Header / nav** (every page): name on the left; links: Work, Contact (Contact jumps to the contact section at the bottom of the home page; there is no About page).
   "Contact" is a `mailto:` link to my email, so it's one click away from anywhere.
2. **Intro:** my name in big handwriting with "Animator, Rigger, Designer & Storyboard Creator" under it, slightly tilted, like it was written on the board. No labelled table.
3. **Showreel panel:** full-width sketched panel with a Vimeo/YouTube embed and a click-to-load thumbnail. No autoplay.
4. **Project cards:** grid of sketched cards, **3 per row** on desktop, 2 on tablets, 1 on phones.
   - Each card: sketched frame, thumbnail, title, one-line caption. Cards are slightly tilted.
   - The whole card is one link to the project page, with a visible hover (frame turns pink, slight lift) and keyboard focus state.
5. **Footer** (every page): email, profile links, © year.

### Project page — `projects/[project-name].html`
Built from `projects/_template.html`. Flexible: items are added or removed per project.

- **Header:** title and one-line description.
- **Optional details line:** software, year, role (delete if unused).
- **Panel grid:** same sketched style as the home page, **3 per row** on desktop, 2 on tablets, 1 on phones.
  - Each panel: sketched frame, media, short caption.
  - Required in every project: at least one **final result** and one **process** item.
  - Media types: Vimeo/YouTube embed, short muted MP4 loop, or still image.
- **Lightbox:** clicking any panel opens it large in a full-screen overlay.
  - Close with an X button, the Escape key, or clicking the dark background.
  - Arrow keys (and on-screen arrows) step to the previous/next panel.
  - Videos play inside the lightbox; looping clips show at full size.
  - Keyboard focus moves into the lightbox when it opens and returns to the panel when it closes.
- **Optional client/brief note** for freelance work (delete if unused).
- **Next project link** at the bottom (or back to all work).

### Contact (bottom of `index.html`, `#contact`)
- Email as a large, obvious `mailto:` link.
- Profile links: LinkedIn and Instagram, with accessible labels.
- Same sketched panel styling.

## 4. Visual design

**Tone:** A dark board with quick pen sketches pinned to it. Near-black background, loose light frame lines, handwritten text. The work stays the star.

**Colors** (accent matches the Pencil site; adjust freely, keep contrast checks passing):
```css
--color-bg:       #0B0D10;  /* near-black board background */
--color-surface:  #15181D;  /* inside of panels */
--color-frame:    #D6DBE2;  /* light panel frame lines */
--color-text:     #E8ECF1;  /* main text */
--color-muted:    #9AA4B2;  /* captions, secondary text */
--color-pencil:   #C3CAD3;  /* handwritten labels, like graphite */
--color-accent:   #D2306B;  /* pink: buttons, focus, hover lines */
--color-accent-text: #D94F81; /* lighter pink for small text links (contrast) */
--color-border:   #262B33;  /* subtle dividers */
```
Accent is for interactive things only, so it reliably means "clickable."

**Typography** (Google Fonts):
- Headings, storyboard labels and captions: **Just Me Again Down Here** (decided: same hand as the Pencil site). Used only for short text, never long paragraphs. It runs small, so labels are set at about 22px or larger.
- Body text: **Inter** (400, 500)
- Fallback stack: `system-ui, -apple-system, "Segoe UI", sans-serif`
- Use `font-display: swap` so text shows immediately while fonts load.

**General feel:**
- Panels have loose, sketched light frames (about 1–2px lines, drawn twice, overshooting the corners), with the image inside like a pinned-up drawing.
- Generous gaps between panels, like spacing on a board sheet.
- Subtle hover only (frame turns pink, slight lift). No flashy page animations.

## 5. Media guidelines
| Type | Where it lives | Format / limits |
|---|---|---|
| Showreel, full project videos | Vimeo or YouTube | Embed with click-to-load thumbnail |
| Short loops (replacing GIFs) | `assets/video/` | MP4 (H.264), muted, under ~3 MB, with poster image |
| Panel thumbnails, stills | `assets/images/` | WebP, 16:9, max 1600px wide, ideally under 200 KB |
| Icons | `assets/icons/` | SVG |

File names: lowercase with hyphens, e.g. `robot-rig-thumb.webp`.

## 6. Content checklist (to fill in)
- [x] Name / display name: Sapir Grinberg 
- [x] Email: sapirg4@gmail.com
- [x] Showreel link: done (Vimeo, click-to-load, no autoplay)
- [x] Profile links: LinkedIn and Instagram (done). ArtStation / Vimeo not used.
- [ ] Flight NG315: final result done, Autodesk Maya, 2026; process item still a placeholder
- [x] Girlie: final result, rig demo and turnaround done
- [ ] Project 3: (optional at launch)
- [ ] Favicon / logo (optional)

## 7. Decisions made
- Handwritten font for labels, captions and headings: Just Me Again Down Here.
- Profile links: LinkedIn and Instagram.
- Title block: PRODUCTION Sapir Animations, ARTIST Sapir Grinberg, ROLE Animator, Rigger, Designer & Storyboard Creator.
- Project order: Flight NG315, then Girlie.
- The Pencil and And sites do not link to each other (can be added later).
- Flight NG315 keeps its process item and details as placeholders until filled in.
- The showreel is click-to-load with no autoplay, as written in section 3.
- No storyboard words (scene, shot, animatic, SC/SH numbers) are written on the page.

## 8. Still open
- Whether to add a services list or CV later.

## 9. Tests: is the site functional and readable everywhere?
Plain HTML/CSS/JS with no build tools means no automated test framework, so these are repeatable manual tests. Run them before every push and mark each PASS / FAIL.

**Run the site locally:** in Terminal, from the project folder, run `python3 -m http.server 8000`, then open `http://localhost:8000`. Press Ctrl+C to stop it.

| Device / width | How to test |
|---|---|
| Phone, 375px wide | Browser dev tools → device toolbar → iPhone SE / iPhone 14; also try a real phone |
| Tablet, 768px wide | Dev tools → iPad Mini |
| Laptop / desktop, 1280px+ | Normal browser window |

Browsers: Chrome, Safari (Mac and iPhone), Firefox, Edge (all latest).

### 9.1 Functional tests
| ID | Test | Expected result |
|---|---|---|
| F1 | Open every page (`index.html`, each file in `projects/`) | Loads with no 404s; the console shows no red errors |
| F2 | Click every nav link (Work, Contact) and the name | Work jumps to the project cards; Contact jumps to the email and profile links (also from project pages); the name goes home |
| F3 | On each project page click "Next project" / "Back to all work" | Goes to the right page (relative links work from inside `projects/`) |
| F4 | Click every project card anywhere on it (image, title, caption) | The whole card is one link to the matching project page |
| F5 | Click play on the showreel | The Vimeo player loads and plays only after the click; nothing autoplays |
| F6 | Let the showreel finish | The thumbnail and play ring come back |
| F7 | Check the deployed address `https://sapiranimations.github.io/SapirAnimationsAnd/` | CSS, images and scripts all load (no root `/` paths) |
| F8 | Search for leftover placeholders: `grep -rn "\[[A-Z ]*\]" --include="*.html" .` | Only the known ones remain (see section 6); none on pages you consider finished |
| F9 | Check file sizes: `find . -type f -size +10M` | Prints nothing |

### 9.2 Lightbox tests (project pages)
| ID | Test | Expected result |
|---|---|---|
| L1 | Click a still-image panel | Opens large in a dark overlay with its caption |
| L2 | Click a video panel | The Vimeo video plays inside the overlay |
| L3 | Press Escape, click the X, or click the dark background | Overlay closes, any video stops, and focus returns to the panel you opened |
| L4 | Press the left/right arrow keys, or the on-screen arrows | Steps to the previous/next panel and wraps around; the previous video stops |
| L5 | Press Tab and Shift+Tab inside the overlay | Focus stays inside (X, arrows); a visible focus outline is always shown |
| L6 | Open a panel at 375px and rotate/resize | Media fits the screen; buttons stay reachable |
| L7 | Click a panel whose video is still a placeholder | Shows its thumbnail; nothing breaks |

### 9.3 Responsive layout tests
| ID | Test | Expected result |
|---|---|---|
| R1 | At 375px, scroll every page | No sideways scrolling; nothing cut off |
| R2 | At 375px, look at the intro and the sketched frames | Name and role fit; frame lines are not cut off at the screen edge |
| R3 | Project cards and panel grid at phone / tablet / desktop widths | 1 per row under 600px, 2 per row from 600px, 3 per row from 960px |
| R4 | Rotate a phone (or resize 375 → 667px) | Layout adapts without overlap |
| R5 | Zoom the browser to 200% | Text is still readable; nothing overlaps |

### 9.4 Readability and accessibility tests
| ID | Test | Expected result |
|---|---|---|
| A1 | Check text colour against the background with a contrast checker (e.g. WebAIM) | Body text at least 4.5:1; handwritten labels at least 3:1 and large |
| A2 | Read the home page at phone size | Paragraphs, captions and footer are comfortable to read; handwriting stays legible (about 22px or larger) |
| A3 | Use only the keyboard (Tab, Shift+Tab, Enter) | Every link, card and button can be reached; the pink focus outline is always visible; "Skip to content" appears first |
| A4 | Turn on "Reduce motion" in the operating system | Hover lift and transitions are off; looping clips pause |
| A5 | Turn on a screen reader (VoiceOver: Cmd+F5) | Images have meaningful alt text; headings are in order; cards and panels say what they open |
| A6 | Block Google Fonts (dev tools → Network → block `fonts.googleapis.com`) | Page falls back to system fonts and stays readable |

### 9.5 Test log
| Date | Browser / device | Tests run | Failures and notes |
|---|---|---|---|
| | | | |


## 10. Update: free sketch lines, project board, story pages
- **Lines:** every frame is drawn by `js/main.js` as one loose, slightly rounded stroke whose thickness changes along its length (thin at the ends, heavier in the middle) and whose end overlaps its start. A second, fainter pass sits on top. Not a monoline.
- **Home board:** project cards sit in a flowing, staggered grid with hand-drawn arrows between them.
- **Picking a project:** the other cards slide out of the page, the picked card grows into the first item of its story, and the rest of the assets follow. "← All work" (or the browser Back button) brings the board back. The address becomes `index.html#project-name`; opening that link goes straight to the project.
- **Story page:** a project's pictures and videos zig-zag down the page with sketched arrows between them, each appearing as you scroll. Clicking one opens the lightbox.
- **Fallbacks:** without JavaScript, or if the page is opened from a file, cards link to the normal `projects/*.html` pages (which show the same story layout). With "reduce motion", nothing slides or fades.
- **Adding a project:** unchanged: copy `projects/_template.html`, fill in, add one card to `index.html`. The board and arrows adapt on their own.
