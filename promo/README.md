# Brootal Goblin promo

- `brootal-goblin-promo.png`: 1080 × 1920 post for stories, TikTok and reels. Left plain, with no camera/VHS effect, so it can be added on top.
- `brootal-goblin-fitted.png` / `brootal-goblin-unisex.png`: the design printed on each purple shirt, with transparent backgrounds, for shop listings.
- `source/`: the blank shirt photos.

To rebuild: `python3 promo/mockups.py`, then `node promo/render.js` (needs Playwright), from the repo root. Add `BIG=1` before `node` for the oversized-print version (`*-big.png`).
