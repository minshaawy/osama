# Osama Alaa — Portfolio

Personal portfolio site for Osama Alaa, Product Designer @ Tawuniya. Cairo, Egypt.

## Stack

- Single-file HTML/CSS/JS (no build step)
- Fonts: Fraunces (serif) + Inter (sans), via Google Fonts
- Light/dark theme toggle with `localStorage` persistence
- Scroll-reveal motion, magnetic hover, infinite marquee

## Run locally

Just open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Deploy

### GitHub Pages
1. Push this folder to a GitHub repo
2. Settings → Pages → Source: `main` branch, `/` root
3. Site will be live at `https://<username>.github.io/<repo>/`

### Netlify / Vercel
Drag-and-drop the folder, or connect the repo. No build command needed — set the publish directory to the project root.

## Files

- `index.html` — the entire site
- `osama.png` — hero portrait
- `superpay.png` — SuperPay project visual

## Edit

All content lives in `index.html`. Search for `<!-- === Hero` / `<!-- === Selected Work` / etc. to find each section. Design tokens (colors, type, spacing) are CSS variables at the top of the `<style>` block.
