# Pokémon Arena development

Edit `src/foundation.js` and `src/combat.js`, then run `node arena-dev/build.mjs` to bundle the standalone HTML. Run `node arena-dev/build.mjs --check` and `node arena-dev/test.mjs` before release. Foundation owns save validation and move metadata; Combat owns geometry, damage, difficulty profiles and state helpers. The browser runtime and UI remain in `pokemon-arena/game.html`. Physical device testing remains required.
