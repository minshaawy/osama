# Osama Alaa, portfolio

Live at https://o-alaa.com. Every push to `main` publishes the site.

## To edit

Open https://o-alaa.com/?draft to see each draft piece outlined in orange. All of them are in `content.js`:

1. `email` and `links`: the real email, LinkedIn and Behance addresses.
2. `steps` and `end` in each project: the story and the closing line.
3. After changing the email or links, open `cv.html` in Chrome and print it to A4 PDF as `Osama-Alaa-CV.pdf`. The PDF does not update by itself.

## Run

    python3 -m http.server 8000

Then open http://localhost:8000. It has to be served: the 3D models do not load when `index.html` is opened as a file.

## Files

- `index.html`, `style.css`: the page
- `site.js`: the ring of badges, scrolling, small interactions. Badge text is in `JOBS`
- `objects.js`: the live 3D objects, any element with `data-obj="name"` shows `assets/models/name.glb`
- `assets/*.webp`: pictures shown until a model is ready, or when WebGL is missing
- `content.js`: contact details and project text
- `cases.js`: the project pages and their small demos
- `play.js`: the SuperPay payment, the light on the roll-neck, and the box of skills. The box loads matter-js 0.20.0 from jsDelivr; without it the skills show as a plain list
- `cv.html`: source of the CV PDF
- `vendor/`: three.js, MIT licence

No build step. `.github/workflows/static.yml` publishes the folder to GitHub Pages.
