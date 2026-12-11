# Arena 39.3.0 — Living Arenas

- Separate lighting/fog/audio profiles for all 16 arenas, with subtle ultimate light response.
- Snow chapter: layered distant mountains, irregular layered branch meshes and stone details. Lake, swamp and garden: textured bark and clustered foliage. Added scenery details to caves, volcanoes, beaches and architectural arenas. Water ripple shader for lake/beach/swamp with fixed per-frame uniform. Existing forest/custom photo retained.
- Two reusable soft contact shadows complement existing dynamic shadows; opacity and size respond to height.
- Ambient synthesized audio filtered and accented per biome, using the existing sound setting.
- 49/49 Node tests. Browser smoke and visual checks in forest, final snow and lake, no JavaScript or shader errors recorded. The remote runner uses software rendering; observed 11–12 FPS. No physical iPhone measurement or visual validation of all 16 arenas.
- No changes to rewards, combat balance, roster or save format.
