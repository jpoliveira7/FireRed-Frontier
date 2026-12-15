# 72.10 — Stability & Performance (development preview)

- Base: ad0090dfeb0b61cd59855fae3f60cd92db82e76c.
- 72.8 CI: combat and lobby passed; atlas startup timed out (run 49539462669).
- Root cause found by source inspection: range() already returns a string, so atlas and exploration templates must not call join() again. Removed both redundant calls.
- Added seven fast render tests spanning chapter boundaries and full completion, using actual source functions with isolated data, and improved browser error reporting.
- Existing browser and combat regression checks preserved. No production publishing or game mechanics changes. CI and physical device verification remain required.
