# Brootal Space Shopify theme

The theme source is in `shopify-theme/`. `brootal-space-theme.zip` (repo root) is the upload-ready file.
These screenshots are a local mock preview with sample products, not a real Shopify render.

## Install
1. Shopify admin → Online Store → Themes → Add theme → Upload zip file → pick `brootal-space-theme.zip`.
2. Click **Customize** on the new theme:
   - Home page → MySpace profile: pick your **Top 8** and **Shop** collections, add your TikTok/IG links, edit the bulletin, interests and songs.
   - Header: pick your menu, edit the scrolling announcements.
   - Footer: add TikTok/IG links and footer menu.
   - Theme settings → Colors to change the neon colors.
3. When it looks right, click **Publish**.

Rebuild the zip after edits: `cd shopify-theme && zip -qr ../brootal-space-theme.zip layout templates sections snippets assets config locales`
