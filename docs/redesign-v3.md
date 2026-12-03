# BRIGITTA v3 — navigation and public design

Public routes keep their existing URLs. New entry points: /evenimente, /portofoliu, /resurse, /intrebari-frecvente and English counterparts. Every public page now uses one header/footer in its locale root layout. Menus are generated from published CMS records; editor previews are not added to public navigation. Tool pages have persistent sibling navigation. All hubs have self-canonical metadata, index gating and sitemap integration; empty evidence hubs remain noindex. 

The redesign uses local DM Sans (SIL OFL) and warm ivory, burgundy and charcoal. Temporary AI event illustrations are explicitly labelled and must not be used as evidence of real performances. Existing approved photographs take priority. No prices, reviews, events or claims were invented. Existing CMS content and private media remain unchanged.

Before merging: CI lint/typecheck/integration/build/Playwright must pass; review real mobile and desktop pages and verify accessibility, images, legal pages, form, analytics consent and production index gate. The existing cPanel deploy process remains atomic and now uses the Knex API rather than a hardcoded CLI location.

Outstanding: real high-resolution image replacements, external Core Web Vitals and Search Console measurements, and optional new business features (availability calendar, audio player) that require real media or booking data. Never merge merely because an artifact exists; verify the checks.

## Hosting update after CI and merge

Ensure a recent verified database backup. In the cPanel terminal, activate Node 24 and run:

```bash
cd /home/tavroro/brigi-app
source /home/tavroro/nodevenv/brigi-app/24/bin/activate
git pull --ff-only origin main && bash scripts/update-cpanel.sh
```

The helper reads GitHub's artifact metadata, matches the exact commit, verifies the GitHub SHA-256 digest, runs the existing atomic deploy and preserves uploads, configuration and prior releases. If GitHub public API rate limits anonymous requests, use a securely entered read-only Actions token. The production index gate is never changed automatically.

Portfolio search and filters only use published recordings and approved case studies. Repertoire search uses the CMS song list. Guide cards prefer approved social or section photographs, falling back to explicitly labelled AI illustrations. Replace placeholder visuals by approving and selecting the corresponding CMS media. The planning illustration used on generic hub pages can also be replaced in the local asset/component. The six temporary illustrations share a small WebP contact sheet, not a high-resolution photographic portfolio.
