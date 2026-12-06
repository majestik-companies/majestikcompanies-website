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
- `assets/` — stylesheet and images

Every page repeats the same header and footer; change them in all pages together.
