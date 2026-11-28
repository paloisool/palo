# Brootal Goblin promo

- `brootal-goblin-promo.png`: 1080 × 1450 teaser post with the shirt photos. `brootal-goblin-promo-drawn.png` is the same post with illustrated shirts (`DRAWN=1`).
- `brootal-goblin-fitted.png` / `brootal-goblin-unisex.png`: the design printed on each purple shirt, with transparent backgrounds, for shop listings.
- `source/`: the blank shirt photos.

To rebuild: `python3 promo/mockups.py`, then `node promo/render.js` (needs Playwright), from the repo root.

## Print files (`print/`)
- `brootal-goblin-front.png`: front print, 4500 × 6095 px (15" wide at 300 dpi), transparent background. Ask for the largest print size.
- `brootal-kids-back-neck.png`: small "BROOTAL KIDS" for the back of the neck, 1050 px wide (3.5" at 300 dpi), transparent background.
