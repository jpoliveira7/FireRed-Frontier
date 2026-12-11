# Arena 38.8.0 — Optimization

- Removed 6 exact repeated CSS rules within the same stylesheet; retained final declarations, cascade and all distinct rules.
- Avoided redundant DOM attribute updates in 3D; guarded late texture loads; released renderer caches on disposal; avoided redundant shadow updates.
- Added QA-only WebGL resource counts, rendered FPS, and heap bytes when supported. Safari does not expose JS heap bytes; GPU resource counts are not byte measurements.
- Media candidate workflow encodes JPEG and H.264 MP4, verifies dimensions, duration, audio-stream count and decoding, and retains originals unless smaller with SSIM ≥ 0.97. Every retry starts from the immutable 38.7.0 original, never from an already compressed asset. Original binaries remain in Git history.
- Existing gameplay, save keys and user-imported assets unchanged. No visual or iPhone performance gain asserted before tests.
- Candidate must pass smoke tests before promotion; the menu smoke now verifies all 63 exact IDs from the approved roster, replacing its obsolete 13-species fixture.
