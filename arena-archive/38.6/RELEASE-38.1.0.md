# 38.1.0 — Character Studio

- Three primary tabs (profile, development and moves); attributes and evolution remain separate subpages.
- Persistent model stage, fixed header/footer, type, rarity, level and XP, milestone states at 10/20/30/45/60.
- Optional isolated WebGL preview of the exact variant, local validated GLB preferred, static illustration fallback. No save or combat mutation; preview disposed on exit.
- Level-up success feedback only after persistence. Existing EXP, IV, equipment, awakening, move and evolution handlers retained.
- Release manifest and service worker synchronized atomically. Extended mobile smoke checks cover persistent model stage and navigation.
- Live WebGL appearance and interaction require browser validation.
