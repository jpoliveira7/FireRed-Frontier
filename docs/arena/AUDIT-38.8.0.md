# Arena 38.8.0 — Optimization

- Removed 6 exact repeated CSS rules within the same stylesheet; retained final declarations, cascade and all distinct rules.
- Avoided redundant DOM attribute updates in 3D; guarded late texture loads; released renderer caches on disposal; avoided redundant shadow updates.
- Added QA-only WebGL resource counts, rendered FPS, and heap bytes when supported. Safari does not expose JS heap bytes; GPU resource counts are not byte measurements.
- Media candidate workflow encodes JPEG and H.264 MP4, verifies dimensions, duration, audio-stream count and decoding, and retains originals if compression is larger. Original binaries remain in Git history.
- Existing gameplay, save keys and user-imported assets unchanged. No visual or iPhone performance gain asserted before tests.
- Candidate must pass smoke tests before promotion; prior release menu smoke has a pre-existing 63 vs 13 catalog assertion failure.
