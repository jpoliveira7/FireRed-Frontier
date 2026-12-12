# Pokémon Arena — 20.16 preview audit

Scope: static source and isolated JavaScript logic, not a physical iPhone/Safari playthrough. Production remains separate. GitHub and Render are checked separately.

## Verified
- 154 unique IDs agree in the eligible set, model registry and fighter roster; 4 V37 cards each (616).
- 61 Kanto/Treecko-line shiny files listed by the upstream directory at review time; actual rig/texture verification not performed.
- On 20.14, 27,605 checks: 154 fighter constructions, 3,696 procedural poses (154 × 8 states × 3 samples), 23,716 first-card damage matchups, 8 save/handoff checks, 3 quality checks, 5 AI checks, 8 combat checks, 15 syntax checks. One initial quality recovery test used too short a window (20 seconds). The corrected 30-second test reached tier zero after 24 seconds. Final 20.16 game and engine syntax checked again.
- The existing save schema, reward routines and original production branch were not replaced.
- V37 preview bridges free duels, best-of-three, 3v3, training, route trainers, wild/legend capture, eligible regional/competition waves, Tower and sequential Survival.
- Potions and capture use the parent inventory and save rules; unsupported assets require legacy compatibility.
 
## Gaps and next priorities
P0 Release gate: Render must deploy the exact branch SHA and verify actual browser boot. Current build command merely checks four files exist; add syntax checks and browser smoke tests as CI gates. Validate real progress backup/restore and replay/idempotence of reward and item messages. No promotion until these pass.
P0 Device gate: test iPhone portrait safe areas, input, overlays, audio unlock, resume, low memory, model loading and WebGL loss. Validate every actual GLB (including shiny), not just pose numbers. Missing rigs must fail closed, not silently use static models.
P1 Battle parity: V37 has 4 fixed cards per species, not legacy equipped moves, full special-stat/IV handling, evolution, all conditions, or full boss phases. Opponent uses a common ranged AI; build species/type-specific action kits and difficulty.
P1 Assets: externally hosted GLBs/Three.js and CDN availability; package/cache version-pinned models with licensing/attribution review, download retry and bounded memory. SW caches shell, not full playable 3D content.
P1 World and visual parity: integrated fights share Ancient Forest HD rather than all regional arenas. Implement Kanto biome art and stage selection. Replace sequential-survival adaptation with simultaneous 3D opponents if desired; current original mode retains that mechanic.
P1 UI: audit all menu navigation and touch target sizes on actual devices. Capture controls, potion controls and lesson UI require visual QA. 
P2 Balance: playtest species-specific attack ranges, damage, difficulty, progression, replay rewards, shiny rates, PvE endgame and achievements. Numerical checks do not prove good gameplay.
P2 Architecture: split 1.6MB legacy HTML into modules, consolidate version metadata, add regression fixtures and performance budgets before broad releases.

This report is not a certification of 100% completion.