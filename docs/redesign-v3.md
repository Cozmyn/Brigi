# BRIGITTA v3 — navigation and public design

Public routes keep their existing URLs. New entry points: /evenimente, /portofoliu, /resurse, /intrebari-frecvente and English counterparts. Every public page now uses one header/footer in its locale root layout. Menus are generated from published CMS records; editor previews are not added to public navigation. Tool pages have persistent sibling navigation. All hubs have self-canonical metadata, index gating and sitemap integration; empty evidence hubs remain noindex. 

The redesign uses local DM Sans (SIL OFL) and warm ivory, burgundy and charcoal. Temporary AI event illustrations are explicitly labelled and must not be used as evidence of real performances. Existing approved photographs take priority. No prices, reviews, events or claims were invented. Existing CMS content and private media remain unchanged.

Before merging: CI lint/typecheck/integration/build/Playwright must pass; review real mobile and desktop pages and verify accessibility, images, legal pages, form, analytics consent and production index gate. The existing cPanel deploy process remains atomic and now uses the Knex API rather than a hardcoded CLI location.

Outstanding: real high-resolution image replacements, external Core Web Vitals and Search Console measurements, and optional new business features (availability calendar, audio player) that require real media or booking data. Never merge merely because an artifact exists; verify the checks.
