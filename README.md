# majestikcompanies.com

Website of Majestik Companies LLC: architecture & interiors, technology and marketing, plus the pages for the Haven for 2 app (overview, privacy policy, support).

Plain HTML, CSS and a small vanilla JavaScript file. No build step, no dependencies, no cookies, no analytics and no third-party requests.

## Preview locally

```bash
python3 -m http.server 8765 --bind 127.0.0.1
```

Then open http://127.0.0.1:8765/.

## Structure

- `index.html` — home
- `architecture/`, `technology/`, `marketing/` — one page per practice
- `haven-for-2/` — app page, `privacy/` and `support/`
- `privacy/` — website privacy notice
- `assets/` — stylesheets, scripts, images and client videos (`assets/video/`, H.264 720x1280 with a poster JPEG each)
  - `css/site.css` and `js/site.js` — design system, navigation and reveals used on every page
  - `css/scenes.css` and `js/scenes.js` — pinned, scroll-driven scenes (home tour, Haven phone, Team Work, AI team). A scene is a tall `[data-scene]` section with a sticky stage; the script gives it `--p` (0 to 1) and, with `data-steps`, marks each `[data-item]` as `on` or `past`. Every scene also has a plain layout for reduced motion.

Every page repeats the same header and footer; change them in all pages together.
