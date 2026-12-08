# AegisEye Facts and Figures Reference Register

This register identifies the source used for each category of statement in Chapters 0–5. It is intended to prevent unsupported facts from entering the final FYP documentation.

## Primary project documents

| Source | Local reference | Use |
|---|---|---|
| Front matter and team information | `upload/0. AegisEye_FYP_FrontMatter_pages1-4.docx`, `upload/FYP Team info.txt` | Project title, institution, supervisor, team names, SAP numbers, declaration, dedication. |
| Chapter 1 | `upload/1. AegisEye_FYP_Chapter1_Introduction.docx` | Problem statement, objectives, scope, delimitations, project purpose, model/pipeline claims. |
| Chapter 2 | `upload/2. AegisEye_FYP_Chapter2_LiteratureReview.docx` | Datasets, related approaches, identified gap, comparative literature claims. |
| Chapter 3 | `upload/3. AegisEye_FYP_Chapter3_RequirementsAnalysis.docx` and revised copy | Interfaces, constraints, assumptions, FR/NFR identifiers, camera setup, alert/location behaviour. |
| Chapter 4 | `upload/4. AegisEye_FYP_Chapter4_SystemDesign.docx` | Architecture, ER model, classes/modules, sequence, activity, and DFD descriptions. |
| Chapter 5 | `output/AegisEye_FYP_Chapter5_Implementation_Revised.docx` | Repository-verified implementation, technology stack, modules, screenshots, and Phase-I status. |
| Official template | `upload/FYP Phase-I Documentation Template_updated.docx` | Required front-matter headings, chapter headings, diagram categories, and document structure. |
| Email guidance | `upload/FYP PHASE - I Email Screenshot.png` | Phase-I requirement for first five chapters, approximately 30% implementation, coded interfaces, and one or two major features. |

## Repository sources

### Backend repository

Local checkout: `aegis-eye-backend/Aegis-Eye-Complete-Code-Backend-Version#1 -By-Daniyal`.

Declared requirements from `requirements.txt`:

- `ultralytics>=8.2.0`
- `opencv-python>=4.9.0`
- `numpy>=1.26.0`
- `onnxruntime>=1.17.0`
- `onnx>=1.15.0`
- `fastapi>=0.111.0`
- `uvicorn[standard]>=0.30.0`
- `python-multipart>=0.0.9`
- `requests>=2.31.0`
- `ffmpeg-python>=0.2.0`
- `imageio-ffmpeg>=0.5.0`
- `Pillow>=10.0.0`
- `fpdf2>=2.7.0`
- `psutil>=5.9.0`

Implementation modules referenced by the code and Chapter 5 include `main.py`, `config.py`, `Vehicle_Detector.py`, `Vehicle_Classifier.py`, `Severity_Estimator.py`, `buffer.py`, `annotated_export.py`, `multi_playback.py`, `playback_alerts.py`, `SMS_Alert.py`, `Blackbox.py`, `report.py`, `api/server.py`, `detect_cameras.py`, and `export_onnx.py`.

### Frontend repository

Local checkout: `aegis-eye-frontend/aegiseye-frontend`.

Declared `package.json` dependencies include React `^18.2.0`, React DOM `^18.2.0`, React Router DOM `^6.22.0`, TanStack React Query `^5.17.0`, Recharts `^2.10.4`, Zustand `^4.5.0`, Framer Motion `^11.0.3`, Lucide React `^0.323.0`, Tailwind Merge `^2.2.1`, and Radix UI packages. Declared development dependencies include TypeScript `^5.2.2`, Vite `^5.1.0`, Tailwind CSS `^3.4.1`, the React Vite plugin `^4.2.1`, ESLint `^8.56.0`, and PostCSS `^8.4.35`.

## Notebook/model sources

- `upload/aegiseye-model-a noteboook.ipynb`: Model A training/validation evidence and environment details.
- `upload/aegiseye-model-b-session#1 notebook.ipynb`: earlier Model B session evidence.
- `upload/aegiseye-model-b-session#2 complete notebook.ipynb`: final Model B session evidence and reported metrics.
- `upload/AegisEye_Model_Comparison.md`: consolidated model comparison and metric interpretation.

## Screenshot evidence register

### Backend and desktop screenshots

The files `20260915060222.jpg`, `20260915060239.jpg`, `20260915060254.jpg`, `20260915060306.jpg`, `20260915060400.jpg`, `20260915060506.jpg`, `20260915060552.jpg`, `20260915060606.jpg`, `20260915060633.jpg`, `20260915060734.jpg`, `20260915060814.jpg`, `20260915060837.jpg`, `20260915060857.jpg`, `20260915060937.jpg`, `20260915060950.jpg`, `20260915061038.jpg`, and `20260915061102.jpg` document video selection, ONNX/CPU execution, detection overlays, severity, multi-camera selection/playback, preprocessing, annotated export, event JSON, alert processing, and measured run output.

### Alert and report screenshots

- `IMG-20260901-WA0001.jpg`: high-severity Gmail alert with evidence attachments.
- `IMG-20260901-WA0004.jpg`: medium-severity Gmail alert with evidence attachments.
- `IMG-20260915-WA0017.jpg` through `IMG-20260915-WA0021.jpg`: generated AegisEye incident reports showing event time, camera ID, GPS field, severity, vehicles, confidence, blackbox reference, weighted breakdown, and total score.

### Frontend screenshots

- `Screenshot 2026-09-15 062735.png`: dashboard overview and recent incident.
- `Screenshot 2026-09-15 062859.png` and `063126.png`: incident history and controls.
- `Screenshot 2026-09-15 063003.png`: severity distribution and camera status.
- `Screenshot 2026-09-15 063048.png`: live-camera grid and stream guidance.
- `Screenshot 2026-09-15 063202.png` and `063228.png`: analytics trend, distributions, vehicle types, and insights.
- `Screenshot 2026-09-15 063305.png` and `063325.png`: Demo Mode, API URL, system status, and documented backend endpoints.

Every frontend screenshot visibly identifies Demo Mode or simulated data. These images support claims about implemented screens and presentation logic, not claims of completed live backend integration.

## Diagram-to-source mapping

| Draw.io file | Chapter figure | Source evidence |
|---|---|---|
| `chapter3_1_system_level_use_case.drawio` | Figure 3.1 | Chapter 3 system-level use-case paragraph and embedded `word/media/image1.jpeg`. |
| `chapter3_2_fr01_use_case.drawio` | Figure 3.2 | Chapter 3 FR-01 use-case paragraph/table and embedded `word/media/image2.jpeg`. |
| `chapter4_1_system_architecture.drawio` | Figure 4.1 | Chapter 4 architecture description and embedded `word/media/image1.jpeg`. |
| `chapter4_2_entity_relationship.drawio` | Figure 4.2 | Chapter 4 conceptual entities and embedded `word/media/image2.jpeg`. |
| `chapter4_3_class_module.drawio` | Figure 4.3 | Chapter 4 code-class/module description and embedded `word/media/image3.jpeg`. |
| `chapter4_4_sequence_fr01.drawio` | Figure 4.4 | Chapter 4 FR-01 sequence description and embedded `word/media/image4.jpeg`. |
| `chapter4_5_activity_pipeline.drawio` | Figure 4.5 | Chapter 4 activity-pipeline description and embedded `word/media/image5.jpeg`. |
| `chapter4_6_dfd_level0.drawio` | Figure 4.6 | Chapter 4 DFD Level-0 description and embedded `word/media/image6.jpeg`. |
| `chapter4_7_dfd_level1.drawio` | Figure 4.7 | Chapter 4 DFD Level-1 description and embedded `word/media/image7.jpeg`. |
| `chapter4_8_dfd_level2_severity.drawio` | Figure 4.8 | Chapter 4 DFD Level-2 severity description and embedded `word/media/image8.jpeg`. |

The Draw.io files are editable reconstructions using appropriate Draw.io shapes: UML actors/use cases, rectangles/entities, process nodes, data stores, sequence lifelines, activity decisions, and DFD external entities/processes. They preserve the documented relationships and labels; they are not claims that the original embedded images were native Draw.io files.

## Accuracy and limitation notes

- A screenshot date, timestamp, GPS value, confidence value, or score is evidence of that captured event only; it is not a population statistic.
- Current camera location handling and the University of Lahore alert/report location are explicitly separated so future deployment work is not represented as completed.
- The frontend’s displayed incident totals, charts, and camera states are simulated because Demo Mode is visibly enabled.
- No additional database, SMS, police/ambulance dispatch, live CCTV network, or production deployment claim should be added unless separately verified in the repository and test evidence.
