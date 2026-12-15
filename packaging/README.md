# Packaging

- `mailer-bag-black-9x12.png`: one-color (black ink) design for the small 9×12 in mailer bag, 2700×3600 px @ 300 dpi, transparent background. Upload this to the bag editor.
- `mailer-bag-black-9x12-preview.jpg`: how it looks on a light bag.
- `brootal-kids-black.png`, `stay-brootal-black.png`: one-color versions of the lettering, reusable for other one-ink items.

Rebuild: `python3 packaging/onecolor_text.py <neon lettering> <out>` then `node packaging/render-bag.js` (needs Playwright).
