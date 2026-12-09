# Arena 20.0

Production baseline: 4001db08c74164d5048179bc19526f35ee590b93. Battle baseline: 0e7245b7a7c04f55fac55e776c7e88c99c4d64b7.

The legacy game.html is unchanged. V37 is vendored under battle/ and exposed through the preview menu only. The import tool preserves all fields and archives the exact export and previous local state. No battle rewards are connected yet. Final migration must retain the original origin and storage key; installed ZIPs and real user saves require testing. Do not merge to production before mode-by-mode validation.
