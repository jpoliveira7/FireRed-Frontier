# 25.8.0 — Device QA

Production release 25.7.0 confirmed by Render before this change. This is a validation build, not a certified Definitive Edition.

Open the normal game with `?qa=1` to enable the optional overlay. It counts completed render calls from the active 2D or 3D renderer, reports current FPS, up to 10 seconds of sampled FPS, scene, viewport and DPR. Hidden tabs and scene changes reset the sampling window. The overlay is collapsed initially; tap FPS · QA to inspect or copy the report. Menu FPS is intentionally lower than combat FPS. No diagnostic data is transmitted or stored. Normal launches do not display the overlay.

Validation: 9 isolated FPS calculation assertions, syntax checks of the inline scripts and service worker. Actual Safari/iPhone performance and visual inspection still pending. No changes to saves, rewards, summons or combat balance.

Device checklist: open lobby; navigate all menus; start 1v1 and 3v3; confirm animated fighters; test a special attack, pause, resume, return, a single and ten summons if desired; test background/foreground; report the 3D FPS while actively fighting. Do not spend resources solely for testing unless desired.
