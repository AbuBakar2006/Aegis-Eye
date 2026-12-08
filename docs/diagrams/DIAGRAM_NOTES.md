# AegisEye diagrams: what changed (2026-12-07)

All diagrams were checked against the Dec 2 backend branch (`origin/Aegis-Eye-Complete-Code-Backend-Version-1`), which is what the chapters describe. The local `Code-Improvement` checkout is older (Twilio SMS, no multi-camera).

## Rebuilt (overlaps removed, labels corrected)
| File | Main fixes |
|---|---|
| System_Architecture | Edges no longer run through boxes; components named after real modules; added multi-camera path and storage. |
| Class_Module_Diagram | Attributes/methods were floating outside the boxes. Wrong names fixed: `classify_vehicle(frame)`/`scan_buffer()` → `classify_vehicles(model_b, frame, buffer)`; `run_detection()` → `run_detection_loop(...)`; CameraSetupGUI methods are private (`_test_connection`, `_on_save`). Added Blackbox, report, SMS_Alert, api.server, annotated_export, multi_playback, main. |
| Activity_Detection_Alert_Pipeline | Arrows crossed shapes; "Email delivered?" overlapped the failure box. Now proper UML with merge nodes; order matches code (clip → PDF → email → log_incident); deferred multi-camera branch added. |
| Sequence_FR01_Detect_Accident | Labels were struck through by arrows. Now labels above arrows, opt fragments for the 15-frame check, the accident guard and the Model B fallback. |
| Entity_Relationship_Diagram | Attributes floated outside entities; crow's-foot lines crossed. VEHICLE_DETECTION.confidence removed (code stores only class names). |
| System_Level_Use_Case | «include» labels overlapped. Added Start Detection, Download Clip/Report. |
| FR01_Functional_Use_Case | «include» arrows were chained on top of each other; now fan out from FR-01. |
| DFD_Level_1 | Operator was wired to 4.0 Manage Buffer (wrong). Added D1→2.0 fallback, D1→5.0, 8.0→5.0 deferred events, 9.0 Register Camera + D4. |
| DFD_Level_2_Severity_Scoring | Flows crossed the formula box. Now 3.1–3.5 match `compute_severity()` (sampling, ROI crop, Farneback, normalise, weighted score). |
| DFD_Level_0_Context | Already clean; unchanged. |

The six numbered files (01_, 02_, 05_–08_) were older duplicates of the same diagrams with the same problems. They are moved to `_originals_2026-12-04/numbered_drafts/`. Every original is kept in `_originals_2026-12-04/`.

## Chapter vs code conflicts (please decide which the chapters should say)
1. **Blackbox pre vs pre/post**: code saves pre-crash frames only (buffer contents at the trigger). Diagrams say pre-crash.
2. **10 s vs 300 frames**: buffer is 300 frames (`BUFFER_SECONDS × 30`, FPS hard-coded). That is 10 s only for 30 FPS video (12 s at 25 FPS). Diagrams say "300 frames (10 s at 30 FPS)".
3. **Severity vehicle term**: code calls it `vehicle_bonus` = min(distinct vehicle types / 3, 1) × 0.10 (`vehicles` is a set of class names). Diagrams say "distinct vehicle types".
4. **Model B frame vs crops**: code runs Model B on the whole trigger frame, then (if nothing ≥ 0.3) on buffer frames at 25/50/75%. No crops.
5. **API step in Fig 4.4**: code does call `log_incident(event)` after the email in live mode, so it is shown (step 21). Multi-camera playback alerts skip it.

## Code issues found while checking (not fixed here)
- `camera_locations.json` is saved by CameraSetupGUI but never read; every alert uses `config.CAMERAS[0]` GPS.
- FastAPI runs as a separate uvicorn process, so `log_incident` in the detector process never reaches the API's list.
- `/api/incidents` returns newest-first, but `/clip` and `/report` index oldest-first.
- Alerts go out on two channels: email (Gmail SMTP, PDF + MP4 attached) and SMS (Twilio). Diagrams relabelled on 2026-12-08: Fig 3.1, 3.2, 4.1, 4.4, 4.5, 4.6, 4.7.
