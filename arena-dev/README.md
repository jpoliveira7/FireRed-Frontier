# Pokémon Arena development

Edit `src/foundation.js` and `src/combat.js`, then run `node arena-dev/build.mjs` to bundle the standalone HTML. Run `node arena-dev/build.mjs --check` and `node arena-dev/test.mjs` before release. Foundation owns save validation and move metadata; Combat owns geometry, damage, difficulty profiles and state helpers. The browser runtime and UI remain in `pokemon-arena/game.html`. Physical device testing remains required.

Animation Studio: `src/animation.js` supplies a 4×5 triangular artwork mesh with 39 species profiles. It is an approximate regional warp, not hand-rigged anatomical animation. High graphics uses the mesh at up to 30 Hz; economy and reduced-motion modes use existing whole-image transforms. Real-device visual and performance validation is required.

Living World: `src/world.js` defines 20 local zones, movement/collision, regional gates, links and nearby interactions. Local maps are procedural SVG, not bespoke painted assets. Position is persisted in the existing save. Test actual touch navigation on iPhone.

Trainer Journey: `src/journey.js` defines up to six active party members, Pokéball purchases and capture probability, daily objectives and replay-adjusted rewards. Gym/League battles use eligible reserves on knockout. League retains six progress milestones, now qualification, four Elite members and Champion. Teams are adapted to the available roster. Test on a real device before release.

Ultimate Edition: `src/ultimate.js` defines sound presets, independent volumes and artwork cache validation. The service worker caches the published shell/game for offline relaunch; Settings prepares normal artwork for 39 species and five Mega forms. Shiny artwork caches on use. Browser eviction and physical Safari behavior still need validation.

Story Revolution: `src/story.js` defines fourteen chapters, eleven additional narrative battles, four side quests and one-time chapter rewards. Existing badge, route and League achievements count toward objectives. The story is presented through illustrated cards and dialogue; new explorable story-specific locations are planned for 12.0. Physical-device testing remains required.

Adventure Expansion: `src/adventure.js` adds eight navigable SVG story sites, sixteen clue interactions, eight one-time supply rewards, chapter battle gates, and Safari encounters using the existing roster. Previously completed story battles remain complete. Maps are vector layouts, not multi-floor painted environments. Device validation remains required.

Battle Universe: `src/universe.js` defines tournament rounds with simulated other participants, boss rush, expeditions, weekly modifiers, shiny hunt, elite gym rematches and master trials. Survival upgrades, training medals and free-duel settings are integrated. True simultaneous 2v2 and a separate master story campaign remain planned. Device validation remains required.
