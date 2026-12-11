# Arena 39.5.0 — Tropical Arena & Camera

- Rebuilt the tropical beach as a sandbank with irregular shoreline, sea to the horizon, animated ripple/foam shaders, curved palms with individually meshed fronds, distant islands and vegetation. Geometry is batched. Other arenas retained.
- Camera frames actual model dimensions and uses a shorter portrait composition, avoiding oversized margins and cut-off bodies. Occlusion tests include obstacles containing the camera, and are applied to the beach, forest and other arena scenery instances.
- Confirmed hits use fast directional recoil and bounded streaks. Damage, command timings and economy unchanged.
- Parent game shows a dedicated VS loading panel until the embedded 3D engine reports readiness, preventing the old laboratory menu flash.
- Tests: 51/51 Node modules, 9,600 projection checks plus occlusion/hit-response checks. Actual Chromium visual tests in beach and forest at 393×852, with Machamp, and verified VS loading/duel start. No JS or shader errors observed. Not yet validated with the user's imported Pikachu/Sneasel or on physical iPhone.
