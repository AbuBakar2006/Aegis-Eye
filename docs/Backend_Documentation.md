<div align="center">

# 🛡️ Aegis Eye

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=24&duration=3000&pause=1000&color=89B4FA&center=true&vCenter=true&width=700&lines=Real-Time+Road+Accident+Detection;Computer+Vision+%2B+Deep+Learning;Detect+%E2%86%92+Classify+%E2%86%92+Score+%E2%86%92+Alert;Every+Second+Saves+Lives" alt="Typing SVG" />

**An AI-powered road accident detection system that watches CCTV feeds, detects crashes the moment they happen, estimates how severe they are, preserves pre-crash video evidence, and alerts emergency responders — all automatically.**

<br/>

![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![YOLO11](https://img.shields.io/badge/YOLO11m-Ultralytics-00FFFF?style=for-the-badge&logo=yolo&logoColor=black)
![OpenCV](https://img.shields.io/badge/OpenCV-4.9+-5C3EE8?style=for-the-badge&logo=opencv&logoColor=white)
![ONNX](https://img.shields.io/badge/ONNX_Runtime-CPU_Optimized-005CED?style=for-the-badge&logo=onnx&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-REST_API-009688?style=for-the-badge&logo=fastapi&logoColor=white)

![License](https://img.shields.io/badge/License-MIT-a6e3a1?style=flat-square)
![Status](https://img.shields.io/badge/Status-Active_Development-89b4fa?style=flat-square)
![Platform](https://img.shields.io/badge/Platform-Windows_|_Linux-585b70?style=flat-square)
![FYP](https://img.shields.io/badge/University_of_Lahore-FYP_2026-f9e2af?style=flat-square)

<br/>

[Quick Start](#-quick-start) •
[Introduction](#-introduction) •
[Architecture](#%EF%B8%8F-system-architecture) •
[AI Pipeline](#-the-ai-pipeline) •
[Configuration](#%EF%B8%8F-configuration) •
[FAQ](#-faq)

</div>

---

## 🚀 Quick Start

Four steps from clone to a running detection window.

### Step 1 — Clone the Repository

```bash
git clone https://github.com/MianDaniyalHassan/Aegis-Eye-FYP-.git
cd "Aegis-Eye-FYP-/Aegis Eye Backend Code/Aegis-Eye-Complete-Code-Backend-Version#1 -By-Daniyal"
```

### Step 2 — Download Model Files

The trained YOLO11m model weights are too large for GitHub. Download them from Google Drive:

**Google Drive Link:** [Daniyal's Google Drive](https://github.com/MianDaniyalHassan/Aegis-Eye-FYP-)

Download both files and place them in the `models/` folder. Rename them:

| Downloaded File       | Rename To     | Place In   |
|-----------------------|---------------|------------|
| `model_A_v2_best.pt`  | `Model_A.pt`  | `models/`  |
| `model_B_best.pt`     | `Model_B.pt`  | `models/`  |

Optional (recommended for 2–4× faster CPU inference):

```bash
python aegiseye/export_onnx.py
```

This creates `Model_A.onnx` and `Model_B.onnx` alongside the `.pt` files.

### Step 3 — Run System Check

```bash
python aegiseye/check_dependencies.py
```

This does three things automatically:

1. Checks if all required Python libraries are installed (offers to install missing ones)
2. Verifies every file in every folder is present and accounted for
3. Confirms model files exist and suggests ONNX export if not done

The output looks like:

```
──────────────────────────────────────────────
  AegisEye System Check — Summary
──────────────────────────────────────────────
    Dependencies:   12/12 installed        [OK]
    Source Files:   19/19 present          [OK]
    Model Files:    ONNX available         [OK]
    Storage Dirs:   4/4 ready              [OK]
    Test Videos:    16 files found         [OK]
──────────────────────────────────────────────
    Status: READY TO RUN
    Launch: python aegiseye/main.py
──────────────────────────────────────────────
```

### Step 4 — Run AegisEye

```bash
python aegiseye/main.py
```

Pick a video from the GUI (or drop your own into `test_videos/`) → **Run** → watch it detect.

Skip the GUI and go straight to a specific video:

```bash
python aegiseye/main.py test_videos/sample.mp4
```

Press **`q`** in the video window to stop.

---

## 📖 Introduction

### Why Aegis Eye exists

When a road accident happens, the clock starts. Medical research on trauma care calls the first hour after a crash the **"golden hour"** — the window where fast emergency response makes the biggest difference between life and death. Yet in most of the world, the emergency response chain still begins with a human: a bystander who notices the crash, decides to get involved, finds a phone, and describes a location — often vaguely, often minutes or hours late, and sometimes never (crashes on empty roads at night can go unreported until morning).

Meanwhile, the infrastructure to *see* these crashes already exists. Cities like Lahore operate thousands of CCTV cameras through safe-city programs (the PSCA network alone runs thousands of feeds). But those cameras are passive — they record what happens; they don't act on it. A crash on camera is only useful *after* someone goes looking for the footage.

**Aegis Eye closes that gap.** It turns any passive camera feed into an active accident sentinel:

- It **watches** the feed continuously using a deep-learning accident detector.
- The moment it sees a crash, it **classifies** which vehicles are involved.
- It **scores** the severity of the impact using motion analysis of the actual crash physics.
- It **preserves** the 10 seconds of footage *before* the crash — the evidence that normally gets overwritten.
- It **alerts** responders with the severity, vehicle types, GPS location, a Google Maps link, a PDF report, and the video clip — attached, not linked.

No bystander needed. No phone call. No delay.

### Project objectives

| # | Objective | Status |
|---|-----------|--------|
| F1 | Detect road accidents in real time from video feeds | ✅ Implemented |
| F2 | Classify vehicles involved (8 local vehicle classes) | ✅ Implemented |
| F3 | Estimate crash severity (Low / Medium / High) | ✅ Implemented |
| F4 | Preserve pre-crash "blackbox" video evidence | ✅ Implemented |
| F5 | Send automatic emergency alerts with full context | ✅ Implemented |
| F6 | Auto-generate PDF incident reports | ✅ Implemented |
| F7 | Serve incidents to a web dashboard via REST API | ✅ API ready, frontend planned |
| F8 | Multi-camera simultaneous monitoring demo | ✅ Implemented |

### Scope

Aegis Eye is a **backend detection engine**. It ingests video (files today; webcams and IP/RTSP streams are supported through the same `cv2.VideoCapture` interface), runs the complete detect → classify → score → preserve → alert pipeline, and exposes results through files (clips, PDFs) and a REST API. The web dashboard frontend is a separate planned component (see [Roadmap](#%EF%B8%8F-roadmap)).

A deliberate design constraint: **everything runs on CPU**. The system was built and tuned on a dual-core Intel i5-6300U with no discrete GPU, because real deployments on existing CCTV infrastructure can't assume CUDA hardware. Every performance decision in this codebase (ONNX export, frame skipping, the three-thread broadcast-delay architecture) exists because of this constraint.

---

## 🚨 Problem Statement

Three specific failures in the current emergency response chain, each addressed by a specific part of this system:

**1. Detection latency.** Accident reporting depends on human witnesses. Response time correlates directly with mortality, and the reporting step is the slowest, least reliable link. An unmonitored camera doesn't shorten it at all.
→ *Addressed by continuous automated detection (Model A) on every camera feed.*

**2. Information poverty.** Even when a call comes in, responders usually get a vague location and no sense of scale. Is it a motorcycle clip or a bus rollover? Do they send one ambulance or three? They find out when they arrive.
→ *Addressed by vehicle classification (Model B), severity scoring (optical-flow physics analysis), GPS metadata, and a maps link — all in the first alert.*

**3. Evidence loss.** CCTV systems overwrite footage on a rolling basis. The seconds *before* a crash — the part that explains what actually happened, which matters for insurance and legal liability — are the first thing lost unless someone manually exports them in time.
→ *Addressed by the rolling frame buffer + blackbox clip export, which permanently saves the 10 seconds before every detected crash as a compressed H.264 file.*

---

## 💡 Solution Overview

Aegis Eye is a pipeline of eight stages wired into a real-time video loop:

```
Camera Feed → Accident Detection → Vehicle Classification → Severity Scoring
     → Blackbox Clip → Email Alert → PDF Report → Dashboard API
```

Two custom-trained **YOLO11m** models do the perception work. Everything downstream of them is classical engineering: OpenCV optical flow for crash physics, FFmpeg for evidence encoding, SMTP for alerting, fpdf2 for reports, FastAPI for serving. The entire system is plain Python — no GPU, no cloud dependency, no external inference service.

What makes it feel like a production system rather than a script:

- A **three-thread broadcast-delay architecture** that keeps video playback perfectly smooth even when AI inference is slower than the frame rate (the same trick live TV uses).
- A **frame-based cooldown** system so one crash produces one alert, not thirty.
- A **fallback classification scan** so vehicles get identified even when the crash frame itself is a blur of wreckage.
- A **deferred-alert pre-processing mode** that lets a modest laptop demo four simultaneous "camera feeds" with frame-accurate synchronized alerts.

---

## ✨ Key Features

### 1. Real-Time Accident Detection (Model A)

**What it does:** Scans video frames continuously and flags any frame containing a road accident, with a confidence score and bounding box.

**Why it exists:** This is the trigger for everything else. Nothing downstream runs until Model A fires.

**How it works internally:** A YOLO11m object-detection model fine-tuned on a road-accident dataset with two classes: `accident` and `noaccident`. Frames pass to the model at **native resolution** — Ultralytics letterboxes them to 640×640 internally, matching the exact geometry the model saw during training (`imgsz=640`). An earlier version of this pipeline downscaled frames to 320×240 before inference to save CPU; detection accuracy collapsed, because the model never saw that input distribution during training. The lesson is baked into the code now: *never feed a model something it wasn't trained on*. A detection counts only when `class == "accident"` and `confidence > 0.5` ([config.py](aegiseye/config.py) → `CONFIDENCE_THRESHOLD`).

**Benefits:** Detection latency measured in frames, not minutes. Confidence measured up to **0.88** on real crash test footage.

**Limitations:** Binary accident/no-accident — it doesn't distinguish collision types. Trained primarily on daytime footage; extreme night/weather conditions are future work.

### 2. Vehicle Classification (Model B)

**What it does:** When a crash is detected, identifies every vehicle type in the scene from 8 classes tuned to South Asian roads: `rickshaw`, `e-rickshaw`, `cng`, `motorcycle`, `car`, `bus`, `truck`, `van`.

**Why it exists:** "Accident involving a bus and a motorcycle" and "accident involving two cars" demand different emergency responses. Generic COCO-trained detectors don't even have rickshaw or CNG classes — this model exists because the deployment context (Pakistani roads) demanded it.

**How it works internally:** A second YOLO11m model (mAP50: **0.957**) runs *only* on accident frames — not continuously — which keeps its cost out of the main loop. Detections above `MODEL_B_CONFIDENCE = 0.3` are collected into a de-duplicated set ([Vehicle_Classifier.py](aegiseye/core/Vehicle_Classifier.py)).

The clever part is the **pre-crash fallback scan**. Crash frames are frequently unclassifiable — vehicles are deformed, overlapping, or motion-blurred at the exact moment of impact. If the crash frame yields zero vehicles, `classify_vehicles()` walks back through the rolling buffer and re-runs Model B on frames at the 25%, 50%, and 75% marks — moments when the same vehicles were intact and clearly visible. First frame with hits wins. During testing this turned a report reading *"Vehicles: None detected"* into *"Vehicles: car"* on every crash video tried.

**Benefits:** Region-appropriate classes; near-zero steady-state cost; robust to crash-frame chaos.

**Limitations:** Reports vehicle *types* present, not the count per type, and doesn't determine which specific vehicle caused the crash.

### 3. Severity Estimation (Optical Flow Physics)

**What it does:** Labels every crash **Low**, **Medium**, or **High** severity, with a full published score breakdown.

**Why it exists:** Severity drives dispatch decisions. It's the difference between sending a patrol car and sending three ambulances.

**How it works internally** ([Severity_Estimator.py](aegiseye/core/Severity_Estimator.py)): The insight is that *severity lives in the motion history, not the crash frame*. A violent crash means high speed that stops suddenly — which is a **motion discontinuity**, and optical flow measures exactly that.

The estimator samples ~30 frames from the pre-crash buffer, crops each to the region around the accident bounding box (+40px padding, so a small crash in a busy scene isn't drowned out by background traffic), and computes **Farneback dense optical flow** between consecutive samples. From each flow field it takes the 95th-percentile motion magnitude — capturing the fastest-moving object while ignoring noise. Four normalized components combine into a weighted score:

| Component | Weight | What it captures |
|---|---|---|
| **Motion spike** — largest jump between consecutive flow readings | 40% | The impact discontinuity itself |
| **Model A confidence** | 30% | How unmistakable the crash looks |
| **Peak motion magnitude** | 20% | Absolute speed involved |
| **Vehicle count** (÷3, capped) | 10% | Multi-vehicle pile-up bonus |

`score ≥ 0.60` → **High** • `score ≥ 0.35` → **Medium** • else → **Low**. The full breakdown is printed to the console and embedded as a table in the PDF report, so every label is auditable:

```
[Severity Breakdown]
  Motion spike:   0.431 x 0.40 = 0.172
  Confidence:     0.837 x 0.30 = 0.251
  Motion mag:     0.737 x 0.20 = 0.147
  Vehicle bonus:  0.333 x 0.10 = 0.033
  Total:          0.604 → High
```

**Benefits:** Zero extra ML cost; based on physical motion evidence; fully explainable (no black-box severity).

**Limitations:** Camera shake can inflate flow readings; the normalization constants (spike/20, magnitude/25) were tuned empirically on the test corpus.

### 4. Digital Blackbox (Evidence Preservation)

**What it does:** The moment a crash is confirmed, saves the previous 10 seconds of footage as a compressed, universally playable H.264 MP4.

**Why it exists:** The pre-crash seconds are the forensic record — and the first thing rolling CCTV storage destroys.

**How it works internally:** [buffer.py](aegiseye/core/buffer.py) maintains a `collections.deque` with `maxlen = 10s × 30fps = 300` frames. Every frame is `.copy()`-ed in (so later in-place drawing can't corrupt evidence) and old frames fall off the far end automatically — constant memory, no bookkeeping. On detection, [Blackbox.py](aegiseye/services/Blackbox.py) streams the frames through **imageio-ffmpeg** (which bundles its own FFmpeg binary — no system install needed) into `libx264` output.

This module has a war story: the first implementation used `cv2.VideoWriter` with the `mp4v` codec. The files played in nothing — Windows Media Player, browsers, all rejected them (error `0xc00d36c4`), because `mp4v` (MPEG-4 Part 2) has effectively no modern decoder support. The fix — piping raw frames to real FFmpeg for H.264 — is why clips now play everywhere including email previews.

**Benefits:** Evidence survives; plays on any device; ~300 frames ≈ only a few hundred MB of RAM even at 1080p.

**Limitations:** Buffer length is fixed pre-crash footage only; post-crash recording is future work.

### 5. Emergency Alerts (Rich Email)

**What it does:** Sends a styled HTML email with severity color-coding, vehicle list, GPS coordinates, camera name, a **"View on Google Maps"** button — and the **PDF report and blackbox clip attached**.

**Why it exists:** An alert with everything attached means a responder opens one email and has the complete picture — no logins, no "see attached system".

**How it works internally** ([SMS_Alert.py](aegiseye/services/SMS_Alert.py)): Builds a MIME multipart message (HTML body + PDF + MP4 attachments) and sends via Gmail SMTP over SSL using an app password. The header color shifts with severity (red/orange/green). An `ALERT_ENABLED` flag turns real sending on/off — when off, the alert is printed to console instead, which keeps development from spamming inboxes. The module's git history includes four alternative delivery channels left as commented reference implementations: Twilio SMS, SendPK SMS (Pakistani gateway), and Telegram Bot — the email channel won because it's the only free one that carries attachments.

**Limitations:** Sending is synchronous within the (already-decoupled) inference thread; Gmail attachment limit is 25 MB.

### 6. Automated PDF Incident Reports

**What it does:** Generates a professional PDF per incident: timestamp, camera ID, GPS, severity, vehicles, detection confidence, the full severity-breakdown table, and a **clickable link to the blackbox clip**.

**How it works internally** ([report.py](aegiseye/services/report.py)): Built with `fpdf2`. The clip link is embedded as a `file:///` URI rendered as blue underlined text showing just the filename — click it in any PDF viewer on the machine and the evidence video opens.

**Why it exists:** Insurance claims and legal proceedings need a document, not a database row. The report exists the moment the crash does.

### 7. Broadcast-Delay Display *(the architectural heart)*

**What it does:** Shows the annotated feed (bounding boxes, labels) in a live window that plays **perfectly smoothly at the video's real FPS**, a configurable ~3 seconds behind the live edge — exactly like live TV broadcast delay.

**Why it exists:** On CPU, YOLO inference takes ~0.7s/frame — you cannot run it synchronously in a display loop at 30 FPS. The naive approach froze the window ("Not Responding") — the GUI thread was busy doing inference. The tempting fix (show raw frames immediately, annotate when ready) violates a hard project requirement: *every displayed frame must carry its bounding boxes*. Broadcast delay solves the trilemma: smooth display + every frame annotated + full-quality inference — by spending latency, the one resource a monitoring system can afford.

**How it works internally** ([Vehicle_Detector.py](aegiseye/core/Vehicle_Detector.py)): three threads connected by bounded queues (`maxsize=300`, providing back-pressure so memory can't run away):

- **Reader** — pulls frames from `cv2.VideoCapture` into `read_q`. Sends `None` as an end-of-stream sentinel.
- **Inference** — the brain. Buffers every frame, runs Model A every Nth frame (see frame skipping below), fires the full pipeline on detections, draws boxes, timestamps each frame, and pushes `(annotated_frame, t_produced)` to `display_q`.
- **Display** — holds each frame until `t_produced + DISPLAY_DELAY_SECONDS`, then paces playback with a drift-free scheduler (`expected = t_start + frames_shown × interval` — sleep errors never accumulate). Auto-sizes the window to 85% of screen with letterboxed aspect ratio.

**Measured result:** 356-frame test video, i5-6300U CPU only — smooth 3-second-delayed playback while full 640-quality inference runs underneath.

### 8. Frame Skipping with Persistent Annotations

**What it does:** Runs Model A on every 15th frame (configurable 1–30 from the GUI) instead of all of them — a ~15× reduction in inference cost.

**Why it's safe:** An accident isn't a single-frame event — a crash and its aftermath stay in view for many seconds. At 30 FPS with skip 15, the AI still checks the scene **twice per second**, which cannot miss a real crash. Between checks, the last detection results keep being drawn on every displayed frame, so the boxes never flicker. Crucially, **every frame still enters the rolling buffer** — skipping affects when the AI *looks*, never what evidence gets *saved*.

### 9. Multi-Camera Grid Demo

**What it does:** Plays up to 4 videos simultaneously in a 2×2 grid with camera labels, firing full alert pipelines (clip + PDF + email + on-screen banner) at the exact frames where accidents occur.

**How it works internally:** Real-time inference on 4 streams is impossible on this CPU, so the system splits the work across time — a legitimate pattern (it's how many real VMS analytics systems handle burst load):

1. **Pre-processing** ([annotated_export.py](aegiseye/core/annotated_export.py)) — each video runs through the *full* pipeline headless (no window). Annotated frames are written to `Storage/Annotated-Videos/`, and every detection is captured as a **deferred event** in a `_events.json` sidecar: frame number, confidence, severity breakdown, vehicles, GPS, and the buffer frame range — everything needed to fire the alert later.
2. **Grid playback** ([multi_playback.py](aegiseye/core/multi_playback.py)) — pure video playback, zero inference, trivially real-time. 1 video = fullscreen, 2 = side-by-side, 3 = 2×2 with a "No Camera Connected" placeholder, 4 = full grid.
3. **Synchronized alerts** ([playback_alerts.py](aegiseye/core/playback_alerts.py)) — `PlaybackAlertManager` loads the sidecars and watches frame counters. When playback hits a recorded accident frame, a **background thread** re-extracts the buffer range from the video, saves the blackbox clip, generates the PDF, sends the email, and pushes a fading red banner onto the grid — playback never stutters because the alert work happens off-thread.

The GUI manages this lifecycle: `[RAW]` videos get pre-processed, `[AI]` videos get grid-played, and raw entries disappear from the list once their annotated version exists.

---

## 🏗️ System Architecture

```mermaid
flowchart TB
    subgraph INPUT["📹 Input Layer"]
        V["Video File / Webcam / IP Stream<br/>(cv2.VideoCapture)"]
    end

    subgraph GUI["🖥️ Launcher — main.py"]
        SEL["Video Selector GUI (tkinter)"]
        SET["Settings Panel<br/>Frame Skip • Display Delay<br/>(persisted to settings.json)"]
        MC["Multi-Camera Demo Window"]
    end

    subgraph ENGINE["⚙️ Detection Engine — core/Vehicle_Detector.py"]
        direction LR
        RT["Reader Thread"] -->|read_q<br/>maxsize 300| IT["Inference Thread"]
        IT -->|display_q<br/>annotated + timestamp| DT["Display Thread<br/>(broadcast delay)"]
    end

    subgraph AI["🧠 AI Layer"]
        MA["Model A — YOLO11m<br/>accident / noaccident<br/>ONNX, 640px"]
        MB["Model B — YOLO11m<br/>8 vehicle classes<br/>ONNX, 640px"]
        SEV["Severity Estimator<br/>Farneback Optical Flow"]
    end

    subgraph MEM["💾 Memory"]
        BUF["Rolling Frame Buffer<br/>deque, 300 frames / 10s"]
    end

    subgraph OUT["📤 Output Services"]
        BB["Blackbox Clip<br/>H.264 via imageio-ffmpeg"]
        PDF["PDF Report<br/>fpdf2"]
        EM["Email Alert<br/>Gmail SMTP + attachments"]
        API["FastAPI Server<br/>in-memory incident store"]
    end

    V --> RT
    SEL --> ENGINE
    MC --> ENGINE
    IT --> MA
    MA -->|accident conf > 0.5| MB
    MA --> SEV
    IT --> BUF
    BUF --> MB
    BUF --> SEV
    BUF --> BB
    MB --> PDF
    SEV --> PDF
    BB --> EM
    PDF --> EM
    IT --> API
```

### Why three threads?

CPU inference (~0.7s/frame) is ~20× slower than the display budget (33ms/frame at 30 FPS). Any single-threaded design must choose between a frozen window and skipped annotations. The three-thread design turns the problem into a pipeline: the reader is I/O-bound, inference is CPU-bound, display is timer-bound — they overlap instead of blocking each other, and the broadcast delay absorbs inference jitter so the viewer sees perfectly steady video. The queues' `maxsize=300` bound is the safety valve: if inference falls behind, the reader blocks instead of ballooning memory.

---

## 🔄 Complete Control Flow

```mermaid
flowchart TD
    A["🎬 Frame arrives from reader thread"] --> B["Add copy to rolling buffer<br/>(EVERY frame, always)"]
    B --> C{"frame_count % FRAME_SKIP == 0<br/>or first frame?"}
    C -- No --> D["Re-draw last known boxes<br/>on this frame"]
    C -- Yes --> E["🧠 Model A inference<br/>(native res → letterboxed 640)"]
    E --> F{"'accident' class<br/>with conf > 0.5?"}
    F -- No --> G["Clear stale vehicle boxes<br/>store new Model A results"] --> D
    F -- Yes --> H{"Cooldown expired?<br/>(900 frames = 30 video-sec)<br/>AND buffer ≥ 150 frames?"}
    H -- No --> D
    H -- Yes --> I["🚗 Model B on crash frame"]
    I --> J{"Vehicles found?"}
    J -- No --> K["Fallback: Model B on buffer<br/>frames at 25% / 50% / 75%"]
    K --> L
    J -- Yes --> L["📊 Severity: optical flow on<br/>ROI across ~30 buffer samples<br/>→ weighted score → label"]
    L --> M["💾 Blackbox: buffer → H.264 MP4"]
    M --> N["📄 PDF report with breakdown<br/>+ clickable clip link"]
    N --> O["📧 Email alert<br/>PDF + clip attached"]
    O --> P["🌐 log_incident() → API store"]
    P --> Q["Reset cooldown to current frame"]
    Q --> D
    D --> R["Push (annotated frame, timestamp)<br/>to display queue"]
    R --> S["📺 Display thread: hold until<br/>timestamp + 3s, show at real FPS"]
```

Two details here were hard-won bug fixes:

- **The cooldown is frame-based, not wall-clock.** With frame skipping, the inference thread processes video much faster than real time (a 12-second video in ~17s of wall time originally, but the *relationship* between wall time and video time is unpredictable). A wall-clock cooldown of 30s could span wildly different amounts of *video*. Counting frames (`900 frames = 30 seconds of video at 30 FPS`) makes the cooldown mean what it says regardless of processing speed.
- **The minimum-buffer gate** (`≥ 150 frames` = 5 seconds of footage) prevents the "1-second blackbox clip" failure mode: without it, a crash in the opening seconds of a feed would trigger a clip export from a nearly-empty buffer, producing a worthless sliver of evidence.

---

## 📁 Folder Structure

```
Aegis-Eye/
│
├── aegiseye/                          # 🧠 Core backend package
│   ├── main.py                        #   Entry point: GUI launcher, settings, multi-cam demo
│   ├── config.py                      #   Every constant, path, threshold; loads settings.json
│   ├── export_onnx.py                 #   One-time .pt → .onnx converter (2-4x CPU speedup)
│   ├── detect_cameras.py              #   Standalone tool: scan webcams/IP streams, save GPS metadata
│   ├── check_dependencies.py          #   Pre-flight verifier: deps, files, models, storage dirs
│   │
│   ├── core/                          #   The detection engine
│   │   ├── Vehicle_Detector.py        #     3-thread pipeline; orchestrates everything below
│   │   ├── Vehicle_Classifier.py      #     Model B wrapper + pre-crash fallback scan
│   │   ├── Severity_Estimator.py      #     Optical-flow severity scoring
│   │   ├── buffer.py                  #     Rolling deque frame buffer (the "blackbox memory")
│   │   ├── annotated_export.py        #     Headless pre-processing → annotated MP4 + events.json
│   │   ├── multi_playback.py          #     2x2 grid playback of pre-annotated videos
│   │   └── playback_alerts.py         #     Frame-accurate deferred alert firing during playback
│   │
│   ├── services/                      #   Everything triggered BY a detection
│   │   ├── Blackbox.py                #     H.264 evidence clip encoding (imageio-ffmpeg)
│   │   ├── report.py                  #     PDF incident report generation (fpdf2)
│   │   └── SMS_Alert.py               #     Email alerts (Gmail SMTP, HTML + attachments)
│   │
│   └── api/
│       └── server.py                  #   FastAPI: incident list + clip/report download endpoints
│
├── models/                            # 🏋️ Trained weights (git-ignored, from Kaggle training)
│   ├── Model_A.pt / Model_A.onnx      #   Accident detector  (YOLO11m, mAP50 0.856)
│   └── Model_B.pt / Model_B.onnx      #   Vehicle classifier (YOLO11m, mAP50 0.957)
│
├── Storage/                           # 📦 All runtime outputs (git-ignored)
│   ├── BlackBox-Clips/                #   blackbox_YYYYMMDD_HHMMSS.mp4 evidence clips
│   ├── Reports/                       #   incident_YYYYMMDD_HHMMSS.pdf reports
│   ├── Annotated-Videos/              #   Pre-processed videos + _events.json sidecars
│   └── Logs/                          #   Reserved for execution logs
│
├── test_videos/                       # 🎞️ 24 test clips (PSCA CCTV, bikes, rickshaws, crashes)
├── Documentation/                     # 📚 Build guide, pipeline docs, training notebooks
│   └── NoteBooks/                     #   AegisEye-Model(A/B).ipynb — the actual training runs
├── FrontEnd/                          # 🖼️ Placeholder for the F7 dashboard (React/Reflex)
├── camera_locations.json              # Camera registry written by detect_cameras.py
├── settings.json                      # User settings (created by GUI; git-ignored)
├── requirements.txt
└── README.md
```

**What breaks if removed:** `Vehicle_Detector.py` is the spine — everything imports into it. `config.py` is imported by every module; removing it kills the app at import time. `buffer.py` takes down blackbox clips, severity, *and* the Model B fallback (all three consume buffer frames). The `services/` modules degrade gracefully in one direction only — alerts are wrapped in `try/except` so a failed email never kills detection, but a missing `Blackbox.py` or `report.py` import fails at startup. `Storage/` subdirectories self-create via `os.makedirs(exist_ok=True)`.

---

## 🧭 Codebase Tour

*How to read this codebase like a new team member, in order:*

**Stop 1 — [config.py](aegiseye/config.py) (5 min).** Every path, threshold, and credential placeholder. Notice the layering: hardcoded defaults → overridden by `settings.json` if present. `BASE_DIR`/`PROJECT_ROOT` are derived from `__file__`, so the app works from any working directory — a real Windows papercut that bit this project early.

**Stop 2 — [main.py](aegiseye/main.py) (15 min).** Follow `main()`: CLI path → straight to detection; no args → `select_video_gui()`. The GUI is plain tkinter with a Catppuccin-style dark palette. Note how Run/Browse copy the spinbox values into `config` *before* launching — settings are session-live, and only "Save as Default" persists them.

**Stop 3 — [core/Vehicle_Detector.py](aegiseye/core/Vehicle_Detector.py) (30 min — the heart).** Read `run_detection_loop()` bottom-up first: model loading (`_load_model` prefers `.onnx` next to the `.pt`), capture, three `threading.Thread` starts, `display.join()` as the lifetime anchor. Then read `_inference_thread()` top to bottom — it is the entire product in one function: buffer → skip gate → Model A → cooldown gate → Model B → severity → blackbox → report → alert → draw → queue. Finally `_display_thread()` for the broadcast-delay math and the drift-free FPS pacing.

**Stop 4 — the specialists (20 min).** `Vehicle_Classifier.py` (fallback scan), `Severity_Estimator.py` (ROI extraction → Farneback flow → weighted score), `buffer.py` (12 lines that make the blackbox possible), `services/*` (each one consumes the `event` dict built in the inference thread).

**Stop 5 — the multi-camera trio (15 min).** `annotated_export.py` → `_events.json` sidecar format → `playback_alerts.py` re-hydration → `multi_playback.py` grid compositor. Notice `defer_alerts=True` threading through `run_detection_loop`'s signature — the same engine serves both live and batch modes.

**The `event` dict** is the system's shared language — built in the inference thread, enriched at each stage, consumed by every service:

```python
event = {
    "accident": True,
    "confidence": 0.84,             # Model A
    "vehicles": ["car"],            # Model B (+ fallback)
    "severity": "High",             # Severity engine
    "severity_breakdown": {...},    # full component scores
    "timestamp": "...", "camera_id": "cam_01",
    "gps": {"lat": 31.3656, "lng": 74.2190},
    "maps_url": "...", "clip_path": "...", "report_path": "...",
}
```

---

## 🧠 The AI Pipeline

### Model selection

**YOLO11m** was chosen for both models after comparing scales (see `Documentation/NoteBooks/AegisEye_Model_Comparison.md`):

- **Single-stage detection** — one forward pass per frame; two-stage detectors (Faster R-CNN family) are more accurate on small objects but far too slow for CPU real-time.
- **The `m` scale** is the sweet spot: `n`/`s` lost noticeable mAP on the messy accident imagery; `l`/`x` gained little and cost seconds per frame on CPU.
- **Same architecture for both models** — one export path, one inference API, one set of quirks.

### Training (Kaggle GPUs — see `Documentation/NoteBooks/`)

| | Model A | Model B |
|---|---|---|
| Task | Accident detection | Vehicle classification |
| Classes | `accident`, `noaccident` | `rickshaw`, `e-rickshaw`, `cng`, `motorcycle`, `car`, `bus`, `truck`, `van` |
| Architecture | YOLO11m | YOLO11m |
| Input size | 640×640 (letterboxed) | 640×640 (letterboxed) |
| **mAP50** | **0.856** | **0.957** |

Model A's task is intrinsically harder — "what an accident looks like" is visually diverse (angles, vehicle types, damage states), whereas vehicle classes are consistent shapes. The gap between 0.856 and 0.957 reflects the task, not the training.

### Training vs. inference

Training happened **offline on Kaggle GPU notebooks** — the repository contains no training code paths, only the resulting weights. Inference is **CPU-only via ONNX Runtime**: `export_onnx.py` converts each `.pt` to `.onnx` (opset 12, simplified) once, and `_load_model()` automatically prefers the `.onnx` if it sits next to the `.pt`. This split matters: the deployment machine needs zero training dependencies, no CUDA, and never touches the original PyTorch weights.

### The inference contract

The single most important rule in this codebase: **frames go to the model at native resolution**. Ultralytics handles letterboxing to 640×640 internally — identical to training preprocessing. The project learned this the hard way: manually downscaling frames to 320×240 "for speed" silently destroyed Model B's detection ability (reports came back "None detected" on clear crash footage). Post-processing (NMS, coordinate scale-back to original frame space) is also handled inside Ultralytics — box coordinates arrive ready to draw, which is why `_draw_boxes()` contains no scaling math.

### Thresholds and detection logic

```python
CONFIDENCE_THRESHOLD = 0.5   # Model A — accident trigger; balances misses vs false alarms
MODEL_B_CONFIDENCE   = 0.3   # Model B — deliberately permissive: partially occluded
                             # crash vehicles matter more than the odd false vehicle label
```

An accident event requires **three simultaneous conditions**: `accident` class above 0.5 **and** frame-based cooldown expired **and** minimum buffer filled. Confidence alone never fires the pipeline.

---

## 👁️ The Computer Vision Pipeline

Everything around the neural networks is classical OpenCV:

**Capture & threading** — `cv2.VideoCapture` behind a dedicated reader thread; the same interface handles files, webcam indices, and RTSP/HTTP streams (which is why `detect_cameras.py` can test phone-camera streams with the identical code path).

**Rolling buffer** — every frame `.copy()`-ed into a 300-slot deque *before* any drawing happens, so saved evidence is always clean footage, never annotated frames.

**Annotation** — `_draw_boxes()` draws rectangles + filled label backgrounds + white text. Color is state: 🟥 red = accident detected, 🟩 green = normal monitoring, 🟨 yellow = vehicle classifications. Between inference frames, the last results persist so boxes never flicker.

**Optical flow** — `cv2.calcOpticalFlowFarneback` (dense flow: pyr_scale 0.5, 3 levels, winsize 15) on grayscale ROI crops; magnitude via `cv2.cartToPolar`; 95th percentile per frame-pair. Dense flow was chosen over sparse (Lucas-Kanade) because crash motion is *chaotic* — there are no stable corner features to track through an impact.

**Display** — letterboxed rendering into an auto-sized window (85% of screen, aspect preserved via a tkinter screen probe), drift-free FPS pacing, `q` to quit. The `cv2.waitKey` timeout doubles as the frame-interval sleep — one call does both jobs.

**Encoding** — raw BGR frames piped to bundled FFmpeg (`libx264`), producing clips that play in browsers, email clients, and every OS media player.

### FPS reality (i5-6300U, CPU only)

| Configuration | Result |
|---|---|
| Naive: inference every frame, same thread as display | Window freezes ("Not Responding") |
| 3 threads, inference every frame | Smooth but delay grows unboundedly on long feeds |
| 3 threads + skip 15 + 3s broadcast delay | **Smooth ~12-30 FPS display, stable delay** ✅ |

---

## 🔀 Data Flow

```mermaid
flowchart LR
    subgraph HOT["Hot path — every frame"]
        F["Frame"] --> BUF["Rolling buffer<br/>(copy)"]
        F --> DRAW["Annotate with<br/>last known boxes"]
        DRAW --> DQ["Display queue<br/>+ timestamp"]
        DQ --> WIN["Window<br/>(t + 3s)"]
    end

    subgraph WARM["Warm path — every 15th frame"]
        F2["Frame"] --> A["Model A"]
        A --> RES["Detection results<br/>(persist until next check)"]
        RES --> DRAW
    end

    subgraph COLD["Cold path — on confirmed accident"]
        RES --> B["Model B<br/>(+ buffer fallback)"]
        BUF --> B
        BUF --> S["Severity engine"]
        BUF --> CLIP["H.264 clip"]
        B --> EV["event dict"]
        S --> EV
        CLIP --> EV
        EV --> RPT["PDF report"]
        EV --> MAIL["Email + attachments"]
        EV --> STORE["API incident store"]
    end
```

The three temperatures are the performance model of the whole system: the hot path must never block (it's pure memory ops + drawing), the warm path is throttled by `FRAME_SKIP`, and the cold path is throttled by the cooldown — expensive work only happens when something real occurred.

### Multi-camera data flow

```mermaid
flowchart LR
    RAW["Raw video"] -->|"headless full pipeline<br/>(annotated_export.py)"| ANN["annotated_*.mp4"]
    RAW -->|"deferred events"| EJ["*_events.json<br/>frame no, severity,<br/>vehicles, buffer range"]
    ANN --> GRID["2x2 grid playback<br/>(zero inference)"]
    EJ --> PAM["PlaybackAlertManager"]
    PAM -->|"frame counter match"| BG["Background thread:<br/>clip + PDF + email + banner"]
```

---

## 🎬 Sequence Diagram — one accident, end to end

```mermaid
sequenceDiagram
    autonumber
    participant U as User
    participant G as GUI (main.py)
    participant R as Reader Thread
    participant I as Inference Thread
    participant A as Model A (ONNX)
    participant B as Model B (ONNX)
    participant S as Services
    participant D as Display Thread

    U->>G: Select video, adjust settings, Run
    G->>R: run_detection_loop() → threads start
    loop Every frame
        R->>I: frame via read_q
        I->>I: buffer.add(frame.copy())
    end
    Note over I,A: Every 15th frame
    I->>A: model_a(frame) — letterboxed to 640
    A-->>I: "accident" conf 0.84 + bbox
    I->>I: cooldown ✓ (900 frames)  buffer ✓ (≥150)
    I->>B: classify_vehicles(frame, buffer)
    B-->>I: [] on crash frame → fallback scan
    B-->>I: ["car"] from buffer @ 25%
    I->>S: compute_severity(buffer, ...) → "High" (0.604)
    I->>S: save_blackbox_clip(buffer) → .mp4
    I->>S: generate_report(event) → .pdf
    I->>S: send_alert(event, pdf, clip) → 📧
    I->>S: log_incident(event) → API store
    I->>D: annotated frame + timestamp
    D->>D: hold until t + 3s
    D-->>U: smooth annotated playback, red boxes
```

---

## 📦 Installation

### Prerequisites

- **Python 3.10+** (developed on 3.11, Windows 10)
- ~2 GB disk (models ≈ 80 MB, plus room for clips)
- No GPU required. No system FFmpeg required (bundled via `imageio-ffmpeg`).

### Setup

```bash
git clone https://github.com/MianDaniyalHassan/Aegis-Eye-FYP-.git
cd "Aegis-Eye-FYP-/Aegis Eye Backend Code/Aegis-Eye-Complete-Code-Backend-Version#1 -By-Daniyal"
```

```bash
python -m venv aegiseye-env
```

```bash
aegiseye-env\Scripts\activate
```

*(Linux/macOS: `source aegiseye-env/bin/activate`)*

```bash
pip install -r requirements.txt
```

**Model weights** are git-ignored (too large). Download `Model_A.pt` and `Model_B.pt` from the project's Kaggle training output and place them in `models/`. Then (optional but recommended for CPU):

```bash
python aegiseye/export_onnx.py
```

**Verify everything** before first launch — checks all 14 dependencies, the file tree, model presence, and auto-creates storage directories (offers to pip-install anything missing):

```bash
python aegiseye/check_dependencies.py
```

### Run

```bash
python aegiseye/main.py
```

Or skip the GUI:

```bash
python aegiseye/main.py test_videos/sample.mp4
```

Press **`q`** in the video window to stop.

### Email alerts & credentials

`services/SMS_Alert.py` sends via Gmail SMTP using an **app password** (Google Account → Security → 2-Step Verification → App passwords). Set `GMAIL_USER`, `GMAIL_APP_PASSWORD`, and `ALERT_TO`, or set `ALERT_ENABLED = False` to log alerts to console instead. ⚠️ *Credentials currently live in source — moving them to environment variables is on the roadmap; never commit real credentials to a public fork.*

### Optional: dashboard API

```bash
uvicorn api.server:app --reload --port 8000
```

| Endpoint | Returns |
|---|---|
| `GET /` | Status + incident count |
| `GET /api/incidents` | All incidents, newest first (frames stripped) |
| `GET /api/incidents/{i}/clip` | Blackbox MP4 download |
| `GET /api/incidents/{i}/report` | PDF download |

---

## ⚙️ Configuration

All in [config.py](aegiseye/config.py); the two starred settings are also live in the GUI:

| Setting | Default | What it controls / why it exists |
|---|---|---|
| `CONFIDENCE_THRESHOLD` | `0.5` | Model A trigger floor. Lower → more sensitive, more false alarms. |
| `MODEL_B_CONFIDENCE` | `0.3` | Vehicle acceptance floor. Deliberately low — crash vehicles are occluded/deformed. |
| `COOLDOWN_SECONDS` | `30` | Re-alert suppression per crash, **counted in video frames** (× fps) so processing speed can't distort it. |
| `BUFFER_SECONDS` | `10` | Blackbox memory length. 10s × 30fps = 300 frames resident in RAM. |
| ⭐ `FRAME_SKIP` | `15` | Inference cadence (1–30 via GUI). At 30 FPS = 2 AI checks/sec. Higher = smoother, slower reaction. |
| ⭐ `DISPLAY_DELAY_SECONDS` | `3` | Broadcast delay (1–10 via GUI). The latency budget that buys smooth annotated playback. |
| `CAMERAS` | 1 entry | Camera registry: id, name, source URL, GPS, maps link. Multi-entry = thread per camera. |
| `MODEL_A_PATH` / `MODEL_B_PATH` | `models/…` | `.pt` paths; matching `.onnx` auto-preferred at load. |
| `CLIPS_DIR` / `REPORTS_DIR` / `ANNOTATED_DIR` | `Storage/…` | Output locations, auto-created. |

**Persistence model:** GUI settings live for the session; **Save as Default** writes `settings.json`, which `config.py` reads on every startup; **Reset Defaults** restores 15 / 3 everywhere. `settings.json` is git-ignored — per-machine tuning never pollutes the repo.

---

## 🛠️ Technologies

| Technology | Why it was chosen | Tradeoffs / alternatives considered |
|---|---|---|
| **Ultralytics YOLO11m** | State-of-the-art single-stage detection; training-to-ONNX toolchain built in; handles letterbox pre/post-processing correctly so the app can't get it wrong | Heavier dependency than raw ONNX calls. *Alternatives:* YOLOv8 (older), Faster R-CNN (too slow for CPU real-time) |
| **ONNX Runtime (CPU)** | Runs exported models without PyTorch on the deployment box; graph-level optimizations | Speedup on this dual-core CPU was modest (bottleneck is raw compute), but the deployment-dependency win stands. *Alternative:* OpenVINO (Intel-specific, worth trying) |
| **OpenCV** | Capture, drawing, optical flow, display — one library for the entire CV layer | `cv2.VideoWriter` proved unusable for output (codec support) — kept for capture/display only |
| **imageio-ffmpeg** | Real H.264 via a *bundled* FFmpeg binary — zero system-install friction on Windows | Adds ~30 MB. *Alternative:* system FFmpeg on PATH (exactly the setup pain this avoids) |
| **Farneback optical flow** | Dense per-pixel motion → robust severity signal on chaotic crash motion; no extra ML model | CPU cost bounded by sampling ~30 frames + ROI cropping. *Alternative:* sparse LK flow (fails on crash chaos — no stable features) |
| **tkinter** | Ships with Python — the launcher GUI needs zero extra dependencies | Dated look, mitigated with a custom dark theme. *Alternatives:* PyQt (licensing/size), web UI (overkill for a launcher) |
| **FastAPI** | Async, typed, auto-documented REST layer for the future dashboard | In-memory store is process-lifetime only. *Roadmap:* SQLite persistence |
| **fpdf2** | Pure-Python PDF: tables, colors, embedded links, no native deps | *Alternative:* ReportLab (heavier for the same output) |
| **smtplib + Gmail** | Free, reliable, supports attachments natively | 25 MB attachment cap; needs app password. *Rejected:* Twilio (paid, no attachments), SendPK (unreliable), Telegram (receiver must install app) — all four attempts preserved as comments in `SMS_Alert.py` |

---

## 🧩 Engineering Decisions

*The five decisions that shaped this codebase, and the reasoning trail behind each:*

**1. Latency is a currency — spend it.** The core trade: a monitoring system doesn't need zero-latency display; it needs *reliable detection* and *watchable video*. Selling 3 seconds of latency bought full-resolution inference and perfectly smooth annotated playback on a laptop CPU. This reframing (from "make inference faster" to "make delay acceptable") is the project's central architectural idea.

**2. Never resize what the model sees.** Inference-time downscaling (320×240) was tried for speed and silently gutted accuracy — the models were trained at 640 letterboxed, and out-of-distribution input degrades detection unpredictably. The rule now: frames reach Ultralytics untouched; only *when* inference runs (frame skip) is negotiable, never *what quality*.

**3. Count frames, not seconds.** Cooldown and buffer-fill gates are measured in video frames, because with frame-skipping the wall-clock/video-time relationship is unstable. Every temporal guarantee in the system ("30s between alerts", "5s minimum evidence") is expressed in frames × fps so it holds at any processing speed. Both bugs this fixed (machine-gun duplicate alerts; 1-second blackbox clips) are documented in the git history.

**4. Fall back through time, not thresholds.** When the crash frame yields no vehicles, the obvious fixes — lower the confidence floor, or accept junk — both degrade data quality. The buffer fallback instead *changes which frame is asked*: the same vehicles, seconds earlier, intact and classifiable. Better input beats looser acceptance.

**5. Split real-time from playback-time.** Four simultaneous live inferences is impossible on this CPU, so the multi-camera demo doesn't pretend: inference runs once, headless, offline; playback replays annotated output with frame-accurate deferred alerts firing from JSON sidecars in background threads. Honest engineering within a hardware budget — and the same pattern (pre-compute + synchronized replay) that real video-management systems use for analytics review.

---

## ⚔️ Challenges

Real problems hit during development, in the order they hurt:

1. **The frozen window.** Running YOLO inside the display loop froze the OpenCV window into Windows' "Not Responding" state — inference starved the message pump. → Solved by the 3-thread architecture; the display thread now only draws and sleeps.

2. **The unplayable evidence.** `cv2.VideoWriter` + `mp4v` produced MP4s that no player would open (`0xc00d36c4`) — worthless as evidence. → Diagnosed as codec obsolescence; solved with true H.264 via bundled FFmpeg, and `imageio-ffmpeg` chosen specifically so graders/users don't need FFmpeg installed.

3. **"Vehicles: None detected."** Model B returned nothing on crash frames — first cause: frames were being downscaled (see Decision 2); second cause even at full res: impact frames are motion-blurred wreckage. → Solved twice: native-resolution inference + the pre-crash buffer fallback.

4. **Machine-gun alerts.** One crash stays visible for many frames; every inference pass re-fired the whole pipeline — dozens of emails and clips per crash. → 30-second cooldown; then re-fixed when frame skipping broke wall-clock timing (frame-based cooldown).

5. **The 1-second blackbox.** Early-video crashes exported nearly-empty buffers. → Minimum-buffer gate (150 frames) before any alert can fire.

6. **Flickering boxes.** Boxes drawn only on inference frames vanished for the 14 frames between — unwatchable strobing. → Detection results persist and re-draw on every frame until superseded.

7. **Four cameras, two cores.** The multi-camera requirement was physically impossible live. → Reframed as pre-processing + synchronized playback (Decision 5).

---

## ⚡ Performance

**Reference hardware:** Intel i5-6300U (2C/4T, 2.4 GHz), 16 GB RAM, integrated graphics, Windows 10. Deliberately modest — see [Scope](#scope).

| Metric | Measured |
|---|---|
| Model A single inference (640, ONNX, CPU) | ~0.6–0.8 s |
| End-to-end on 356-frame test video, skip 15 | ~30 s wall time |
| Display smoothness | Real-FPS pacing, stable 3s delay |
| Full alert pipeline (severity + clip + PDF + email) | ~2–4 s per incident, off the display path |
| Buffer memory (300 frames @ 1080p BGR) | ~1.8 GB worst case; ~500 MB at 720p |

**Where the time actually goes:** convolution compute in the YOLO backbone. That's why ONNX gave only a modest win here (it optimizes graph overhead, not raw FLOPs) and why frame skipping — which removes 93% of inferences outright — is the single most effective optimization in the system.

**Bottlenecks & scaling path:** one python process per camera thread shares the GIL (inference releases it inside native code, but drawing/copying don't) → process-per-camera is the natural next step. The API's in-memory store resets on restart → SQLite. Beyond that: OpenVINO for Intel iGPU inference, INT8 quantization (~2-3× on modern CPUs), or any entry-level CUDA GPU (~10-30×, enabling true multi-camera live inference).

---

## 📸 Screenshots & Demo Outputs

The repository ships with real pipeline outputs you can inspect right now:

- 🎞️ **`Storage/Annotated-Videos/`** — 8 fully-annotated demo videos (PSCA CCTV feeds, bike and rickshaw crashes) with their `_events.json` sidecars showing exactly what the system detected and when.
- 📼 **`Storage/BlackBox-Clips/`** — dozens of real 10-second pre-crash evidence clips produced during testing.
- 📄 **`Storage/Reports/`** — the matching PDF incident reports with severity breakdown tables.

Run `python aegiseye/main.py`, pick `sample.mp4`, and within ~30 seconds you'll watch a live detection: green boxes → red **accident 0.84** → console severity breakdown → clip, PDF, and alert generated before the video even finishes playing.

---

## 💻 Code Examples

**The broadcast delay, complete** (`Vehicle_Detector.py` — display thread):

```python
frame, t_produced = item
wait = (t_produced + delay) - time.time()   # hold until its air-time
if wait > 0:
    time.sleep(wait)
...
expected = t_start + frames_shown * frame_interval   # drift-free pacing:
sleep_time = expected - time.time()                  # errors never accumulate
if cv2.waitKey(max(1, int(sleep_time * 1000))) & 0xFF == ord("q"):
    stop.set()
```

**The fallback scan** (`Vehicle_Classifier.py`) — when the crash frame is unreadable, ask an earlier one:

```python
if not vehicles and buffer is not None:
    pre_frames = buffer.get_frames()
    for idx in [len(pre_frames) // 4, len(pre_frames) // 2, int(len(pre_frames) * 0.75)]:
        r = model_b(pre_frames[idx], verbose=False)
        for box in r[0].boxes:
            if float(box.conf[0]) >= config.MODEL_B_CONFIDENCE:
                vehicles.add(r[0].names[int(box.cls[0])])
        if vehicles:
            break
```

**The impact detector** (`Severity_Estimator.py`) — a crash is a motion discontinuity:

```python
flow = cv2.calcOpticalFlowFarneback(prev_gray, curr_gray, None,
                                    pyr_scale=0.5, levels=3, winsize=15,
                                    iterations=3, poly_n=5, poly_sigma=1.2, flags=0)
mag, _ = cv2.cartToPolar(flow[..., 0], flow[..., 1])
magnitudes.append(float(np.percentile(mag, 95)))     # fastest object, noise ignored
...
max_spike = max(abs(magnitudes[i] - magnitudes[i-1]) for i in range(1, len(magnitudes)))
```

**The entire blackbox memory** (`buffer.py`) — the highest value-per-line module in the repo:

```python
class FrameBuffer:
    def __init__(self, max_seconds: int = 10, fps: int = 30):
        self.buffer = deque(maxlen=max_seconds * fps)   # old frames self-evict

    def add(self, frame):
        self.buffer.append(frame.copy())    # copy: evidence stays annotation-free
```

---

## ❓ FAQ

<details>
<summary><b>Why is the display a few seconds behind? Is that a bug?</b></summary>
<br/>
It's the design. The delay is the budget that lets full-quality AI inference run on CPU while you watch perfectly smooth, fully-annotated video. Live TV does the same thing for the same reason. Tune it (1–10s) in the GUI.
</details>

<details>
<summary><b>Does it work with live cameras or only files?</b></summary>
<br/>
Both. The engine consumes anything <code>cv2.VideoCapture</code> opens — files, webcam indices, HTTP/RTSP streams. <code>detect_cameras.py</code> exists precisely to scan webcams, test phone-camera stream URLs, and register them with GPS metadata.
</details>

<details>
<summary><b>Won't checking only every 15th frame miss accidents?</b></summary>
<br/>
No — a crash isn't a single-frame event. The scene stays visibly "accident" for many seconds, and at skip 15 the AI still looks twice per second. Meanwhile <i>every</i> frame enters the evidence buffer regardless — skipping affects when the AI looks, never what gets saved.
</details>

<details>
<summary><b>Why two separate models instead of one?</b></summary>
<br/>
Separation of concerns with a real performance payoff: Model A answers one cheap, constant question ("accident?") on every checked frame; the 8-class Model B runs <i>only</i> after a confirmed crash — a handful of times per video instead of thousands. Each model also trains on a dataset purpose-built for its single task.
</details>

<details>
<summary><b>How can severity be judged without an ML model?</b></summary>
<br/>
Severity correlates with physics: speed and its sudden loss. Farneback optical flow measures exactly that from the pre-crash footage, combined with detection confidence and vehicle count into a weighted, fully-auditable score. No training data needed, no black box — every PDF shows the arithmetic.
</details>

<details>
<summary><b>Why email instead of SMS for something urgent?</b></summary>
<br/>
Email carries the evidence — PDF and video <i>attached</i>. SMS carries 160 characters and a prayer. The team tried four channels (Twilio, SendPK, Telegram, email — the attempts are preserved as comments in <code>SMS_Alert.py</code>); email was the only free channel that delivers the full incident package. Production would layer SMS on top for paging, not instead.
</details>

<details>
<summary><b>Can it run without any display, on a server?</b></summary>
<br/>
Yes — <code>run_detection_loop(camera, headless=True)</code> skips the window entirely (this is exactly how multi-camera pre-processing works). The full pipeline including alerts runs unchanged.
</details>

---

## 🔧 Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| `ModuleNotFoundError` on launch | Venv not active / deps missing | Activate venv → `python aegiseye/check_dependencies.py` (offers auto-install) |
| "Model files not found" | Weights are git-ignored | Place `Model_A.pt` / `Model_B.pt` in `models/`, run `export_onnx.py` |
| Window opens then freezes | `FRAME_SKIP` too low for your CPU | Raise it in GUI settings (15 is the i5 sweet spot) |
| Blackbox clip won't play | Clip predates the H.264 fix | Any clip from the current code plays everywhere; delete ancient ones |
| Email alert fails | Normal password instead of app password | Google Account → Security → 2-Step Verification → App passwords |
| "Vehicles: None detected" in PDF | Genuinely no classifiable vehicle in buffer either | Rare by design (fallback scan); check the clip — if a vehicle is clearly visible, lower `MODEL_B_CONFIDENCE` |
| Video window lags badly | 4K input or overloaded CPU | Raise `FRAME_SKIP` and/or `DISPLAY_DELAY_SECONDS` |
| API returns empty list | Server started fresh (in-memory store) | Incidents accrue while detection runs in the same process; persistence is on the roadmap |

---

## 🗺️ Roadmap

**Phase 1 — Hardening**
- [ ] Move all credentials (Gmail, Twilio) from source to environment variables / `.env`
- [ ] SQLite persistence behind the FastAPI incident store
- [ ] Structured logging into `Storage/Logs/`
- [ ] Post-crash recording (buffer keeps filling N seconds after detection)

**Phase 2 — The Dashboard (F7)**
- [ ] Web frontend on the existing API: live incident feed, clip playback, report downloads, severity-colored camera map
- [ ] WebSocket push for real-time incident notifications

**Phase 3 — Scale**
- [ ] Process-per-camera for true parallel multi-stream inference
- [ ] OpenVINO / INT8 quantization for faster CPU inference
- [ ] GPU deployment profile (10-30× headroom → many live cameras per node)
- [ ] Wire `camera_locations.json` registry directly into the live pipeline

**Phase 4 — Smarter AI**
- [ ] Night / adverse-weather training data for Model A
- [ ] Per-type vehicle counting and collision-type classification
- [ ] Learned severity model (current optical-flow scores become training labels)
- [ ] Pedestrian involvement detection

---

## 🤝 Contributing

1. Fork → branch (`feat/your-feature`)
2. Read the [Codebase Tour](#-codebase-tour) — 90 minutes to full context
3. Match the existing style: module docstrings stating pipeline role, section-comment headers, `snake_case`
4. Test with `test_videos/sample.mp4` end-to-end (detection → clip → PDF must all succeed)
5. **Never commit**: credentials, model weights, `Storage/` outputs, or `settings.json` (`.gitignore` covers these — keep it that way)
6. PR with a clear description of what changed in the pipeline and why

---

## 📄 License

MIT License — free to use, modify, and distribute with attribution. See `LICENSE`.

---

## 👥 Authors

**Aegis Eye** — Final Year Project, **University of Lahore**, Class of 2026

### Mian Daniyal Hassan — Lead Engineer *(~70%)*

[github.com/MianDaniyalHassan](https://github.com/MianDaniyalHassan)

- Trained both **YOLO11m models** (A: accident detector, B: 8-class vehicle classifier) on Kaggle
- Built the **entire 3-thread pipeline** from scratch (reader / inference / display with broadcast delay)
- Designed and coded the **severity engine** — Farneback optical flow, weighted scoring, ROI extraction
- Built the **blackbox clip system** (H.264 via imageio-ffmpeg) and the **PDF report generator** (fpdf2 with severity breakdown + clickable clip links)
- Debugged all critical issues: the native-resolution accuracy bug, the frame-based cooldown, the frozen-display bug, the unplayable-mp4v codec disaster, the 1-second blackbox bug
- Implemented the **email alert system** — tried Twilio SMS, SendPK, and Telegram (all preserved as commented reference implementations in `SMS_Alert.py`); landed on Gmail SMTP with PDF + clip attachments
- Built the **entire multi-camera system**: annotated headless export, deferred `_events.json` sidecar format, 2×2 grid playback, frame-accurate `PlaybackAlertManager`
- **ONNX optimization** — export script, auto-preference at load time
- **Auto-resize display window** (letterboxed to 85% of screen, aspect preserved)
- **All architecture documentation** — handoff prompt, changelog, backend docs, pipeline docs

### Muhammad Abu Bakar — Systems & Structure *(~25%)*

[github.com/AbuBakar2006](https://github.com/AbuBakar2006)

- **Restructured** the flat folder into a professional package layout (`aegiseye/core/`, `services/`, `api/`)
- Built [detect_cameras.py](aegiseye/detect_cameras.py) — webcam scanner + phone-stream tester + location metadata GUI
- Created the **FastAPI server skeleton** ([server.py](aegiseye/api/server.py)) — incident store, clip/report endpoints
- Created [check_dependencies.py](aegiseye/check_dependencies.py) — verifier with auto-installer
- Wrote the initial README, `Tree.txt`, and early changelog entries
- **Settings UI** with save/load persistence via `settings.json`
- **Documentation sync** across all architecture docs

### Hammad Ur Rehman — Contribution TBD *(~5%)*

Contributions to this repository could not be independently verified from the codebase, commit history, or documentation available at the time of writing. If work was contributed outside the code (dataset collection, field testing, report writing, presentation materials), this section should be updated to reflect it accurately.

### Supervisor

**Sir Majid Hussain** — Project Supervisor, University of Lahore

---

📦 **Repository:** [github.com/MianDaniyalHassan/Aegis-Eye-FYP-](https://github.com/MianDaniyalHassan/Aegis-Eye-FYP-)

---

<div align="center">

*Built because the minutes between a crash and the call for help shouldn't depend on luck.*

**🛡️ Aegis Eye — the camera that calls for help.**

</div>
