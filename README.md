# majestikcompanies.com

Website of Majestik Companies LLC: architecture & interiors, technology and marketing, plus the Haven for 2 privacy policy and support pages (the app itself is presented on the Technology page).

Plain HTML, CSS and a small vanilla JavaScript file. No build step, no dependencies, no cookies, no analytics and no third-party requests.

## Preview locally

```bash
python3 -m http.server 8765 --bind 127.0.0.1
```

Then open http://127.0.0.1:8765/.

## Structure

- `index.html` — home
- `architecture/`, `technology/`, `marketing/` — one page per practice
- `haven-for-2/` — redirects to `/technology/#haven`; `privacy/` and `support/` are the App Store URLs
- `privacy/` — website privacy notice
- `assets/` — stylesheets, scripts, images and client videos (`assets/video/`, H.264 720x1280 with a poster JPEG each)
  - `css/site.css` and `js/site.js` — design system, navigation and reveals used on every page
  - `css/scenes.css` and `js/scenes.js` — pinned, scroll-driven scenes (home tour, Haven phone, Team Work, AI team). A scene is a tall `[data-scene]` section with a sticky stage; the script gives it `--p` (0 to 1) and, with `data-steps`, marks each `[data-item]` as `on` or `past`. Every scene also has a plain layout for reduced motion.

Every page repeats the same header and footer; change them in all pages together.

## Work shown on the site

Featured case: `marketing/saint-roofing/` (the Saint Roofing film "Under the Same Roof"), linked from the top of the Marketing page. Its files live in `assets/video/saint-roofing/under-the-same-roof/`: the film in 16:9 and 9:16, posters, and the ten keyframes (`stills/`) with their six-second shots (`shots/`, muted). The same shots play in order behind the featured block on Marketing.

The home page has no work gallery: each practice page shows its own work (Architecture, Technology, Marketing). Label AI-generated pieces as such, and never show a client's name or street address without permission.
