# Chapter edits to match the code (2026-12-07)

Edited copies of the Drive chapters (Drive is read-only here). Front matter and Chapter 2 needed no changes.

| Conflict | What the code does | Edits |
|---|---|---|
| Blackbox pre vs pre/post | Saves only the frames before the trigger | Ch3 FR-08, Ch4 §4.1, Ch5 module table (removed "pre/post-event") |
| 10 s vs 300 frames | Buffer is 300 frames (10 s only at 30 FPS) | Ch1 summary, objectives, scope, significance; Ch3 FR-07, NFR-07, use-case precondition (150 frames) and normal flow step 2; Ch4 §4.1 |
| Severity vehicle term | `vehicle_bonus` = min(distinct vehicle types / 3, 1) × 0.10 | Ch3 FR-05; Ch5 §5.3.2 |
| Model B frame vs crops | Whole triggering frame; fallback rescans buffer at 25/50/75% | Ch3 use-case step 6; Ch4 §4.1; Ch5 Vehicle_Classifier row and §5.3.2 |
| API step in Fig 4.4 | `log_incident()` after the email (live mode) | Ch4 §4.4 text; new Fig 4.4 shows it as step 21 |

Figures: Ch3 Figs 3.1–3.2 and Ch4 Figs 4.1–4.8 were replaced with the rebuilt diagrams. Ch4 §4.2 now names the entity VehicleType (the code stores class names only).
