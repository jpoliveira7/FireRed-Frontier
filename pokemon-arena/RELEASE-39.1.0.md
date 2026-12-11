# Arena 39.1.0 — Animation Flow

- Pose snapshots and eased interpolation for newly imported final-model rigs and Pikachu 35.1, including mid-combo resets and clip changes.
- Attack clips retain their existing normalised phase. Hit and evade transitions are faster than locomotion, preserving responsiveness.
- Walk/run hysteresis and playback speed proportional to motion for final models, with speed bounds. Pikachu walk/run playback adapts to speed.
- Procedural transitions reuse quaternion and position objects; rival Pikachu receives the same existing launch-aligned phase mapping as native fighters.
- No model, economy, game data or combat damage changes.
- 47/47 Node test files/cases passed, including the new pose interpolation regression test. Chromium test entered Machamp training at 393×852 with no JavaScript errors. Native imported-model animations were tested at interpolation level only; individual imported GLBs remain on the player's device. No guarantee of real-device FPS.
