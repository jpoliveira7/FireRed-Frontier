# 25.7.0 Release Candidate

- Version synchronized in launcher, game footer, settings and service worker.
- Offline direct game requests use the current cached build; explicitly older requests use only their exact cache. Newer caches are not removed during activation. One previous cache is retained by numeric version order.
- 14 cache helper assertions and 24 existing combat logic assertions executed in isolated JavaScript; two main inline scripts parsed successfully.
- Full browser integration, visual inspection on iPhone, FPS and production rollout remain separate acceptance gates. No account data or combat balance changes.

Run: `node pokemon-arena/release-cache.test.cjs` and `node pokemon-arena/battle/battle-perfection-v255.test.mjs`.
