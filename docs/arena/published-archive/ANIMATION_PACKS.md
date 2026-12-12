# Professional Animation 17.0

The game now loads optional authorized PNG animation atlases. No new third-party artwork is included. The previous HD artwork remains the fallback; the 16.9 vector characters and mesh deformation are disabled in battle.

## Add a pack
Place a transparent PNG in `animation-packs/` and register it in `animation-packs.json`. Each pack requires numeric species/form id, boolean shiny, relative atlas path, unitHeight (reference height in pixels), bodyWidth (collision width in pixels), rights (author, source, license, permission), and clips for: idle, walk, back, wind, strike, cast, guard, dash, jump, land, hurt, heavy, super, ko, win, sleep.

Each clip requires at least two frame objects: x, y, w, h (atlas crop in pixels), footX and footY (contact point relative to crop), ms (frame duration). Draw facing right; game mirrors for opposing side. Keep proportions consistent across frames. No automatic third-party downloads are added by this loader. Permission metadata is a record, not verification of rights. Validate licensing before adding any artwork.

Looped clips: idle, walk, back, guard, sleep. Remaining clips are synchronized to gameplay phases or played once. Missing or invalid packs fall back safely. Installable offline packages need to embed authorized atlases separately; the online loader currently requires a same-origin HTTP(S) deployment.
