#!/usr/bin/env python3
"""Build a private prospect gallery at /for/<slug>/.

Usage (macOS, uses the built-in `sips` and `zip`):
    python3 tools/make-gallery.py "<prospect folder>/gallery.json"

The gallery.json lives in the prospect's folder (outside this repo), next to the
images it lists. Paths in it are relative to that folder. Fields:
    slug, business, short, greeting, intro, accent, grid, film_pitch,
    reply_subject, images: [{file, real (optional), title, line}]

Output, all inside for/<slug>/:
    index.html          the page (noindex, unlisted)
    grid.jpg            the 3x3 grid used in the email
    web/NN.jpg          display size (1080 wide)
    real/NN.jpg         the business's own photo, display size (only if given)
    2k/<short>-NN.jpg   full-size copies to download
    <slug>-images.zip   all full-size copies in one file
"""
import html, json, os, shutil, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def sips(src, dst, width, quality=82):
    subprocess.run(["sips", "-s", "format", "jpeg", "-s", "formatOptions", str(quality),
                    "--resampleWidth", str(width), src, "--out", dst],
                   check=True, stdout=subprocess.DEVNULL)


def size(path):
    out = subprocess.run(["sips", "-g", "pixelWidth", "-g", "pixelHeight", path],
                         check=True, capture_output=True, text=True).stdout
    vals = [int(l.split(":")[1]) for l in out.splitlines() if "pixel" in l]
    return vals[0], vals[1]


def main(cfg_path):
    cfg = json.load(open(cfg_path))
    base = os.path.dirname(os.path.abspath(cfg_path))
    slug = cfg["slug"]
    out = os.path.join(ROOT, "for", slug)
    for d in ("web", "real", "2k"):
        shutil.rmtree(os.path.join(out, d), ignore_errors=True)
        os.makedirs(os.path.join(out, d))
    e = html.escape
    name = cfg["short"].lower().replace(" ", "-")

    sips(os.path.join(base, cfg["grid"]), os.path.join(out, "grid.jpg"), 1200, 85)

    slides, thumbs, files = [], [], []
    for i, im in enumerate(cfg["images"], 1):
        n = f"{i:02d}"
        src = os.path.join(base, im["file"])
        full = f"{name}-{n}.jpg"
        shutil.copyfile(src, os.path.join(out, "2k", full))
        files.append(full)
        sips(src, os.path.join(out, "web", f"{n}.jpg"), 1080)
        w, h = size(os.path.join(out, "web", f"{n}.jpg"))
        real = ""
        compare_btn = ""
        if im.get("real"):
            sips(os.path.join(base, im["real"]), os.path.join(out, "real", f"{n}.jpg"), 1080)
            real = (f'<div class="cmp-real" aria-hidden="true"><img src="real/{n}.jpg" alt="" loading="lazy" decoding="async"></div>'
                    f'<div class="cmp-bar" aria-hidden="true"><i></i></div>'
                    f'<span class="cmp-tag l" aria-hidden="true">Your photo</span><span class="cmp-tag r" aria-hidden="true">Our image</span>'
                    f'<input class="cmp-range" type="range" min="0" max="100" value="50" aria-label="Compare with your original photo" tabindex="-1">')
            compare_btn = '<button class="g-btn cmp-toggle" type="button" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18M8 7l-4 5 4 5M16 7l4 5-4 5"/></svg><span>Compare with your photo</span></button>'
        lazy = "" if i == 1 else ' loading="lazy"'
        slides.append(f'''
        <li class="slide" id="s{n}" aria-roledescription="slide" aria-label="{i} of {len(cfg['images'])}: {e(im['title'])}">
          <figure>
            <div class="stage">
              <img class="ours" src="web/{n}.jpg" alt="{e(im['title'])}: {e(im['line'])}" width="{w}" height="{h}"{lazy} decoding="async">
              {real}
            </div>
            <figcaption>
              <span class="n">{n}</span>
              <h3>{e(im['title'])}</h3>
              <p>{e(im['line'])}</p>
              <div class="g-actions">{compare_btn}<a class="g-btn" href="2k/{full}" download><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg><span>Download</span></a></div>
            </figcaption>
          </figure>
        </li>''')
        thumbs.append(f'<button type="button" data-go="{i-1}" aria-label="Image {i}, {e(im["title"])}"><img src="web/{n}.jpg" alt="" loading="lazy" decoding="async"></button>')

    zip_name = f"{slug}-images.zip"
    zpath = os.path.join(out, zip_name)
    if os.path.exists(zpath):
        os.remove(zpath)
    subprocess.run(["zip", "-q", "-j", "-0", zpath] + [os.path.join(out, "2k", f) for f in files], check=True)
    zmb = os.path.getsize(zpath) / 1e6

    order = list(range(1, len(cfg["images"]) + 1))
    h = len(order) // 2
    order = order + order[h:] + order[:h] + order[2:] + order[:2]
    mosaic = "".join(f'<img src="web/{n:02d}.jpg" alt="" style="--i:{k}" decoding="async">' for k, n in enumerate(order))
    mailto = f"mailto:fm@majestikcompanies.com?subject={cfg['reply_subject'].replace(' ', '%20')}"
    count_word = {6: "Six", 7: "Seven", 8: "Eight", 9: "Nine", 10: "Ten", 12: "Twelve"}.get(len(cfg["images"]), str(len(cfg["images"])))

    page = f'''<!doctype html>
<html lang="en" class="no-js">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>Made for {e(cfg['business'])} — Majestik Companies</title>
  <meta name="robots" content="noindex, nofollow, noarchive">
  <meta name="referrer" content="no-referrer">
  <meta name="description" content="{count_word} images made for {e(cfg['business'])} by Majestik Companies.">
  <meta property="og:title" content="Made for {e(cfg['business'])}">
  <meta property="og:description" content="{count_word} images made for you by Majestik Companies.">
  <meta property="og:image" content="https://majestikcompanies.com/for/{slug}/grid.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/assets/img/favicon-64.png" type="image/png">
  <meta name="theme-color" content="#0b0a09">
  <script>document.documentElement.classList.replace('no-js','js');if(matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('reduce');</script>
  <link rel="stylesheet" href="/assets/css/for.css">
  <style>:root {{ --accent: {cfg['accent']}; }}</style>
</head>
<body>
  <header class="fbar">
    <a class="fbar-logo" href="/" aria-label="Majestik Companies, home"><img src="/assets/img/logo-wordmark-white.png" alt="Majestik Companies" width="631" height="162"></a>
    <span class="fbar-tag">Private · for {e(cfg['short'])}</span>
  </header>

  <main>
    <section class="open" aria-labelledby="open-title">
      <div class="mosaic" aria-hidden="true">{mosaic}</div>
      <div class="open-in">
        <p class="kicker">Made for</p>
        <h1 id="open-title">{e(cfg['business'])}</h1>
        <p class="hello"><b>{e(cfg['greeting'])}</b> {e(cfg['intro'])}</p>
        <a class="go" href="#gallery"><span>See your {count_word.lower()} images</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1v13M3 9l5 5 5-5"/></svg></a>
      </div>
    </section>

    <section class="gal" id="gallery" aria-label="Your images" aria-roledescription="carousel">
      <ol class="track" tabindex="0">{"".join(slides)}
      </ol>
      <div class="gal-ui">
        <button class="arrow prev" type="button" aria-label="Previous image"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
        <p class="count" aria-live="polite"><b>01</b> / {len(cfg['images']):02d}</p>
        <button class="arrow next" type="button" aria-label="Next image"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
      </div>
      <nav class="thumbs" aria-label="All images">{"".join(thumbs)}</nav>
    </section>

    <section class="keep" aria-labelledby="keep-title">
      <div class="keep-in">
        <div>
          <p class="kicker">No strings attached</p>
          <h2 id="keep-title">They’re yours.</h2>
          <p>Use them on your website, Instagram, Google profile or menus. Every image is full size, ready to print or post.</p>
          <a class="cta" href="{zip_name}" download><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg><span>Download all {len(cfg['images'])}</span><small>ZIP · {zmb:.0f} MB</small></a>
        </div>
        <img class="keep-grid" src="grid.jpg" alt="All {len(cfg['images'])} images together in a grid." loading="lazy" decoding="async">
      </div>
    </section>

    <section class="film" aria-labelledby="film-title">
      <p class="kicker">What we do next</p>
      <h2 id="film-title">Pictures are the start. <span>Film is the story.</span></h2>
      <a class="case" href="/marketing/saint-roofing/">
        <img src="/assets/video/saint-roofing/under-the-same-roof/poster-16x9.jpg" alt="A grandmother and her granddaughter under a blanket on a rainy night, a still from the film Under the Same Roof." width="1920" height="1080" loading="lazy" decoding="async">
        <span class="case-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"/></svg></span>
        <span class="case-cap"><small>A film we made for Saint Roofing</small><b>Under the Same Roof · 53 s</b><em>Watch the case →</em></span>
      </a>
    </section>

    <section class="reply" aria-labelledby="reply-title">
      <h2 id="reply-title">Want a film of <em>{e(cfg['short'])}</em>?</h2>
      <p>{e(cfg['film_pitch'])}</p>
      <a class="cta light" href="{mailto}"><span>Reply to Fernando</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1 8h13M9 3l5 5-5 5"/></svg></a>
      <p class="sig">Fernando Mogollón · Majestik Companies<br><a href="mailto:fm@majestikcompanies.com">fm@majestikcompanies.com</a> · <a href="tel:+15616988257">+1 (561) 698-8257</a></p>
    </section>
  </main>

  <footer class="ffoot">
    <p>A private page for {e(cfg['business'])}. Images made by Majestik Companies with AI tools, from photos of your own work.</p>
    <a href="/">majestikcompanies.com</a>
  </footer>
  <script src="/assets/js/for.js"></script>
</body>
</html>
'''
    with open(os.path.join(out, "index.html"), "w") as f:
        f.write(page)
    print(f"Built for/{slug}/ ({len(files)} images, zip {zmb:.1f} MB)")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
