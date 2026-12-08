# Pokémon Arena development

Run `node arena-dev/build.mjs` after editing `src/foundation.js`. The standalone HTML remains compatible with the ZIP installer. Run `node arena-dev/build.mjs --check` and `node arena-dev/test.mjs` before publishing. The foundation module owns save validation/migration, backup and explicit move effects. Combat and UI remain in the standalone HTML pending further modularization. Real Safari testing remains required.
