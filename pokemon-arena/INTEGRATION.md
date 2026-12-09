# Arena 20.0

Production baseline: 4001db08c74164d5048179bc19526f35ee590b93. Battle baseline: 0e7245b7a7c04f55fac55e776c7e88c99c4d64b7.

The legacy game.html is unchanged. V37 is vendored under battle/ and exposed through the preview menu only. The import tool preserves all fields and archives the exact export and previous local state. No battle rewards are connected yet. Final migration must retain the original origin and storage key; installed ZIPs and real user saves require testing. Do not merge to production before mode-by-mode validation.

## 20.11 preview
V37 now routes eligible non-shiny free sparring (90 seconds, no training rewards) and single route trainer challenges through the existing authenticated result bridge. Starting HP is sent and validated, including route fatigue. Guided lessons, wild capture, boss phases, regional multi-wave modes and shiny variants remain on legacy combat. Original production branch and save schema remain untouched. Browser/device validation is required before promotion.

## 20.12 regional preview
Eligible Gym, League, Story, Tower and regional Battle Universe waves use V37; retain KO-only wins, existing wave healing, party replacements, fatigue, progression and tower rewards. Actor power is carried into V37; bosses have damage escalation at 60% and 30% HP (not full legacy phase parity). Unsupported variants fall back explicitly; survival, captures, shiny models and guided lessons remain legacy. No production merge. Verify in browser before promotion.

## 20.13 preview
Wild and legendary 1v1 encounters use V37; capture requests use the existing inventory, capture odds and specimen persistence in the parent, with a 2.5s cooldown after an escape. Shiny models are requested only for 61 species found in the upstream shiny directory; rig compatibility and rendering must be verified per species. Other shiny species stay legacy. Guided training, multi-enemy survival, battle potions, legacy move-loadout parity and browser validation remain open. No production merge.

## 20.14 preview
Guided training now uses V37 with the original five ordered learning objectives and parent-side lesson completion validation; repeated/first-time rewards still use legacy finish(). The guided timer is displayed as infinite, with a 999-second session safety cap. Capture request timeout prevents a stuck screen. Multi-enemy survival, potion controls and exact move loadout/elemental AI parity remain open. No production merge.

## 20.15 preview
Wild 3D encounters now support Potion (+35%) and Super Potion (+65%) using the existing inventory and persistence path; token-scoped sequential requests prevent replay, the child pauses during requests, and timeout aborts safely. Shiny party bench actors retain their selected variant. Multi-enemy survival, exact move-loadout parity and device validation remain open. No production merge.

## 20.16 preview
Survival now uses sequential V37 duels within each wave: shared player HP, existing upgrade choices, rewards, and five-wave limit. Each opponent has a separate 90-second duel; the original engine retains simultaneous opponents. The 20.15 potion replay protection and shiny bench fixes are preserved. No production merge.

## 20.17 preview
Ported the complete original 18-type effectiveness chart to the V37 engine (2× weakness, 0.5× resistance and immunities, including dual-type multiplication). Exhaustive source comparison: 324 single-type and 5,832 ordered dual-type cases matched. Damage balance and actual browser combat still need playtesting. Exact move-loadout parity and unsupported shiny GLBs remain open. No production merge.

## 20.18 preview
Integrated player-selected Academy loadouts are serialized from moveSpec for each party actor, validated at the V37 boundary, and converted into four real playable cards. Names, elemental types, energy costs and cooldowns are retained; power and animation are adapted to the V37 projectile/rush/beam model, and strong beam/area moves use the cinematic super meter. Defense is a separate button (G on keyboard); guided lessons keep their fixed tutorial loadout. Opponent AI, exact move-specific effects, balance and device testing remain pending. No production merge.
