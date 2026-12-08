<div align="center">

# AegisEye

**Real-time road accident detection and emergency response from CCTV**

![YOLO11](https://img.shields.io/badge/Model-YOLO11m-blue) ![OpenCV](https://img.shields.io/badge/OpenCV-optical%20flow-green) ![Python](https://img.shields.io/badge/Python-3-yellow) ![Status](https://img.shields.io/badge/Status-Models%20finalized-brightgreen)

Final Year Project, BS Computer Science, University of Lahore
Team: Muhammad Abu Bakar, Mian Daniyal Hassan, Hammad-Ur-Rehman · Supervisor: Sir Majid Hussain

</div>

## What it does

AegisEye watches live CCTV feeds and, the moment a crash happens, works out what happened and calls for help:

1. **Detects the accident** in the video frame (Model A).
2. **Identifies the vehicles involved**, including rickshaws and CNGs common on South Asian roads (Model B).
3. **Estimates severity** (low, medium, high) from vehicle speed and collision angle using optical flow.
4. **Saves a 10-second "blackbox" clip** of the moments before the crash.
5. **Alerts emergency services** by SMS or call with location, severity and vehicle types.
6. **Generates an insurance report** as a PDF.

## Pipeline

```
CCTV / IP camera
      │  every 5th–10th frame
      ▼
Model A: accident detector (YOLO11m, 2 classes)
      │  only if an accident is found
      ▼
Model B: vehicle classifier (YOLO11m, 8 classes)
      ▼
Severity engine (OpenCV optical flow) → Digital blackbox (deque + FFmpeg)
      ▼
Emergency alert (Twilio) → Insurance report (PDF) → Dashboard
```

Model B only runs when Model A fires, which keeps idle camera feeds cheap to process. Full design: [docs/Pipeline.md](docs/Pipeline.md).

## Results

| Model | Task | Training images | mAP50 | mAP50-95 | Precision | Recall |
|---|---|---:|---:|---:|---:|---:|
| A (v2) | Accident vs no accident | 34,938 | **85.9%** | 70.1% | 81.2% | 84.8% |
| B (final) | 8 vehicle types | 3,151 | **95.8%** | 75.3% | 92.9% | 91.3% |

The `accident` class alone reaches **98.2% mAP50** with 97.3% recall, so very few real crashes are missed. Trained on dual Kaggle T4 GPUs. Per-class results and version history: [notebooks/Model_Comparison.md](notebooks/Model_Comparison.md).

**Vehicle classes:** rickshaw, e-rickshaw, CNG, motorcycle, car, bus, truck, van.

## Tech stack

Python · Ultralytics YOLO11 · OpenCV · FFmpeg · Twilio API · Kaggle (training)

## Repository

| Path | Contents |
|---|---|
| `backend/` | Python detection system: pipeline, alerts, reports, FastAPI |
| `frontend/` | React dashboard |
| `notebooks/` | Training notebooks for Model A and Model B, and the model comparison |
| `docs/` | Pipeline specification, backend documentation, diagrams, starter book |

## Known limitations

- `e-rickshaw` has only 2 training examples, so it is not reliably detected yet.
- `rickshaw` is trained mostly on Bangladeshi rickshaws and needs fine-tuning on Pakistani auto-rickshaws.
