# Arena 20.0

Production baseline: 4001db08c74164d5048179bc19526f35ee590b93. Battle baseline: 0e7245b7a7c04f55fac55e776c7e88c99c4d64b7.

The legacy game.html is unchanged. V37 is vendored under battle/ and exposed through the preview menu only. The import tool preserves all fields and archives the exact export and previous local state. No battle rewards are connected yet. Final migration must retain the original origin and storage key; installed ZIPs and real user saves require testing. Do not merge to production before mode-by-mode validation.

## 20.11 preview
V37 now routes eligible non-shiny free sparring (90 seconds, no training rewards) and single route trainer challenges through the existing authenticated result bridge. Starting HP is sent and validated, including route fatigue. Guided lessons, wild capture, boss phases, regional multi-wave modes and shiny variants remain on legacy combat. Original production branch and save schema remain untouched. Browser/device validation is required before promotion.
