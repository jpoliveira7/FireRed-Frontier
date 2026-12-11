# Arena 38.7.0 — Deep Clean & Optimization

Base: ec96ad1eb2aab2086a6a33169305cc9413f5d9ba. Production tree inventory: 164 files, 10533743 bytes. Render serves pokemon-arena/ only.

## Removals from production
- pokemon-arena/battle/engine-v37.mjs (33446 bytes): obsolete prototype, old test grant page, or unreferenced duplicate engine.
- pokemon-arena/combat-vision.html (17984 bytes): obsolete prototype, old test grant page, or unreferenced duplicate engine.
- pokemon-arena/teste-20-7c9e6a31.html (2882 bytes): obsolete prototype, old test grant page, or unreferenced duplicate engine.

24 historical release notes relocated to docs/arena/releases/ without changing their content. Total original bytes removed from published directory: 68720.

## Runtime changes
- The 2D parent loop polls at approximately 10 Hz while the separate 3D iframe is active, instead of requesting a callback every display frame. The 3D engine is unchanged.
- Summon cinematic uses metadata preload instead of auto preload before playback. Browser behavior varies; the existing playback/fallback logic is preserved.
- Version manifest, launcher and service worker updated together; save keys and caches migration rules unchanged.

## Kept intentionally
Active modules, 3D models/import tools, migration and integration flows, regression tests, JPG and MP4 assets. Older names alone do not prove a module is unused.

## Validation
Checked entry-point/module references, representative QA files, CI workflows, and code search for the three obsolete file names. Static release metadata checked before commit. Full WebKit, regression and device tests must pass before production promotion. No FPS or memory improvement claimed without measurement.
