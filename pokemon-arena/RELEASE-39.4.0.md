# Arena 39.4.0 — Combat Performance

- Rolling budgeted skinned-vertex ground contact, reusable candidates and shared skeleton update per rig.
- Four quality tiers in Auto; full HD settings unchanged by manual-high mode; mid-tier shadows updated every second draw; severe slowdown tier uses 0.8 pixel ratio. Manual-light mode continues to use 30 FPS target. FPS display counts wall-clock time (rather than clamped simulation time).
- Release temporary local GLB promises after the last matching in-flight load; IndexedDB data unchanged. Dispose audio on non-persisted pagehide. Preserve model and competitive balance settings.
- Node: 50/50; 50 consecutive headless battles with actual fixed-step engine (40 wins, 10 losses, 47 KO, maximum combo 4, no stalls); also tested pause/resume, insufficient energy, queued cards, ultimate and perfect dodge.
- Fresh-profile integrated visual test at 393×852: pause and confirmed abandonment returned to game with byte-identical arena-legends-v1 and backup localStorage, no JS errors.
- Single sequential 12-second software-WebGL comparison in forest/Machamp fixture: 2.33 -> 3.00 rendered FPS (about +29%), Auto ratio 1 -> 0.8; the two runs had different combat events, so this is indicative only and not a matched-quality benchmark. JS heap sample 29.4 -> 33.1 MB, no measured memory improvement in this short run. No 60 FPS claim and no physical iPhone/Safari measurements.
- Imported GLBs, all species, arenas and 3v3 remain to be validated visually on physical device.
