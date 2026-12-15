# 72.9 — Quality Assurance (development preview)

- Base: d52af6ad580c5141fbffbfdfa3d9dc5ece77f3e2. Previous 72.8 cumulative regression suite passed after listener and shop-selector fixes; WebKit results pending at branch creation.
- Avoid allocating decorative particle elements in static exploration thumbnails; restrict exploration actions to their intended screens.
- Test initial, region-boundary and completed campaign states (0, 40, 360 chapters) across three mobile/landscape viewports, region locks, navigation, save persistence, and dock bounds.
- CI browser checks run independently even if another check fails, provided WebKit installation succeeded; failures still fail the job. Screenshots retained for inspection.
- Production manifest, story content, save format and combat mechanics unchanged. Real-device validation and all CI checks required before promotion.
