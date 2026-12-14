# AegisEye

Live CCTV Road-Accident Detection and Emergency Alert System

Project ID: FYP-035  
Session: BSCS Fall 2023 to 2027  
Project Advisor: Sir Majid Hussain

Department of Computer Science & IT, The University of Lahore, Lahore, Pakistan

| Student | SAP No. |
| --- | --- |
| Muhammad Abu Bakar | 70149605 |
| Mian Daniyal Hassan | 70150006 |
| Hammad-Ur-Rehman | 70138719 |

## Abstract

AegisEye is a product-based final year project for detecting road accidents from live fixed-camera feeds and notifying a designated dispatcher. It addresses the time spent manually spotting an incident and assembling the information needed to report it. The design uses an accident detector, a separate vehicle detector and a video-based severity estimate. Confidence routing sends high-confidence events directly to the alert service and lets an operator review uncertain events. The system design associates each incident with two localized SMS messages, a short video clip, a PDF report and a dispatch history. Existing prototype components demonstrate detection, video export, alert construction and PDF generation, alongside a browser interface with simulated incident records. The documented acceptance criteria evaluate event-level detection, false incidents, severity agreement and operation on two live phone-camera feeds.

## Area of the Project

Computer vision, machine learning, video analytics and web application development for traffic incident monitoring.

## Technologies used

Python, Ultralytics YOLO, OpenCV, ONNX Runtime, FFmpeg, FastAPI, fpdf2, React, TypeScript and Vite. The system design uses SQLite for persistent records and a separate adapter for SMS delivery.

## Acronyms and Abbreviations

| Term | Meaning |
| --- | --- |
| API | Application Programming Interface |
| CCTV | Closed-Circuit Television |
| DFD | Data Flow Diagram |
| ERD | Entity-Relationship Diagram |
| FR | Functional Requirement |
| HTTP | Hypertext Transfer Protocol |
| LAN | Local Area Network |
| mAP50 | Mean Average Precision at an intersection-over-union threshold of 0.50 |
| MP4 | MPEG-4 video container |
| NFR | Non-Functional Requirement |
| ONNX | Open Neural Network Exchange |
| PDF | Portable Document Format |
| RTSP | Real Time Streaming Protocol |
| SMS | Short Message Service |
| UML | Unified Modeling Language |
| YOLO | You Only Look Once |

## Chapter 1 — Introduction

Fixed traffic cameras provide a continuous view of the road. During manual monitoring, a control-room operator must notice an accident, identify its location and communicate the event to a dispatcher. Each handoff needs enough information to identify the feed and understand what happened.

AegisEye is a browser-based system that analyzes live video from fixed cameras. When it identifies a likely accident, it records the event with the camera location, identifies visible vehicles and estimates severity. The design gives an operator an opportunity to review uncertain detections before sending a bilingual SMS.

The demonstration uses two Android phones as camera sources and an 8th-generation Intel Core i5 laptop for CPU inference. The project team receives the alerts on a designated phone and uses the dashboard to open the incident video and PDF report.

### 1.1. Problem Statement

Manual monitoring of live traffic cameras can delay recognition and reporting of road accidents and makes it difficult to assemble a consistent incident record while an event is unfolding.

### 1.2. Objectives

- Display and analyze two independent live phone-camera feeds on the CPU-only demonstration laptop.
- Detect at least 80% of crash events across at least 20 distinct test videos presented through the phone-camera setup.
- Limit false incidents to one per camera-hour during normal-traffic testing, counting incidents rejected by the Operator.
- Send an English SMS and an Urdu SMS to the designated team phone for a confirmed incident.
- Save a clip spanning 10 seconds before detection and 5 seconds afterward, and make the clip and PDF accessible from the dashboard.
- Record the incident status through Dispatched and Resolved and reflect the changes in the PDF.

### 1.4. Scope and Delimitations

The system covers fixed camera registration, simultaneous live monitoring, accident detection, vehicle identification, severity estimation, operator review, camera health, SMS notification and incident reporting. The Administrator registers cameras. The Operator monitors live feeds and reviews uncertain detections. The Dispatcher receives the SMS and updates the incident status.

The camera position is stored during registration. The dashboard provides access to saved clips and reports. Video recording is event-triggered. Demonstration notifications are addressed to a team phone on behalf of a dispatcher. The product boundary is the notification and status workflow within AegisEye. External dispatch systems remain independent.

### 1.5. Significance

AegisEye brings the location, vehicle information, video segment and dispatch history together under one incident identifier. Its bilingual alert supports the same incident workflow in English and Urdu. The two-phone demonstration provides a controlled way to evaluate this workflow on equipment available to the team.

## Chapter 2 — Literature Review

This chapter compares one commercial monitoring tool with research datasets relevant to fixed-camera accident detection and vehicle identification.

### 2.2. Review of Existing Work

AXIS Object Analytics detects and classifies moving objects and can trigger configured actions, including recording or operator notification. Its area and line-crossing scenarios show how a camera event can drive an operator workflow. Scene placement, visibility and occlusion affect the conditions in which those rules work. [1]

Xu et al. introduced the Traffic Accident Detection (TAD) benchmark using surveillance footage. Their evaluation included image classification, object detection and video classification. TAD provides a comparison point for visual accident detection from fixed viewpoints and motivates evaluation across separate source videos. [2]

The TFP-BD dataset contains traffic and pedestrian images from Dhaka, including mixed vehicle classes such as motorcycles, rickshaws, cars, buses and trucks. It illustrates the value of regional street scenes when studying vehicle identification. AegisEye uses separately labelled road footage to evaluate its own vehicle classes because performance depends on the footage and labels used for evaluation. [3]

### 2.3. Comparative Analysis

**Table 2.1. Comparative analysis of existing work**

| Work | Main contribution | Relevance to AegisEye |
| --- | --- | --- |
| AXIS Object Analytics [1] | Camera-based object and region events with rule-triggered actions. | Commercial example of linking a camera event to recording and operator notification. |
| TAD [2] | Benchmark for accident recognition from surveillance footage. | Informs accident detector development and evaluation on fixed-camera video. |
| TFP-BD [3] | Vehicle and pedestrian imagery from mixed urban traffic in Dhaka. | Illustrates regional vehicle diversity and the need to assess target-camera footage. |

### 2.4. Identified Gap

The reviewed sources cover camera-event automation, accident detection, and regional vehicle imagery. The project addresses the integration of these pieces into a CPU-based workflow that operates two live feeds and supports confidence review, bilingual dispatch notifications, short incident clips and a persistent incident timeline.

### 2.5. Proposed Solution

AegisEye separates accident detection from vehicle identification so vehicle inference can be applied around an incident. A short history of positive checks informs the incident decision. The review policy uses validation-tuned thresholds, and the dispatcher receives the confirmed event as two localized SMS messages. The web interface provides the clip, PDF and status controls to authorized users.

#### Sources cited in Chapter 2

[1] Axis Communications, “AXIS Object Analytics,” user manual. [Online]. Available: https://help.axis.com/en-us/axis-object-analytics

[2] Y. Xu, C. Huang, Y. Nan, and S. Lian, “TAD: A Large-Scale Benchmark for Traffic Accidents Detection from Video Surveillance,” arXiv:2209.12386, 2022. [Online]. Available: https://arxiv.org/abs/2209.12386

[3] M. M. Islam et al., “TFP-BD: An image dataset for Traffic Flow and Pedestrian movement analysis on Bangladeshi urban roads,” Data in Brief, vol. 59, Art. no. 111398, 2025. doi: 10.1016/j.dib.2025.111398. [Online]. Available: https://pmc.ncbi.nlm.nih.gov/articles/PMC11919376/

## Chapter 3 — Requirements & Analysis

### 3.1. System Environment and Interfaces

**Table 3.1. System interfaces**

| Interface | Environment and exchanged information |
| --- | --- |
| Camera sources | Two Android phones on the local network provide independent live streams. The server receives frames via a supported HTTP or RTSP endpoint. |
| Server | 8th-generation Intel Core i5 laptop running CPU inference. Camera ingest, detection, local storage and API run on the server. |
| Web browser | Role-based access to monitoring, incident review, status history, clip playback and PDF retrieval. |
| SMS service | A provider adapter submits English and Urdu messages to a designated team phone and returns the outcome available from the provider. The gateway choice is open. |
| Maps | The recipient opens a map link derived from the registered camera coordinates. |
| Persistence | A relational database stores records. Disk storage holds clips, reports and snapshots. |

### 3.2. Constraints and Assumptions

- A CPU processes both live feeds. The camera check rate and SMS handoff target are fixed after measurement on the demonstration setup.
- Phone cameras are fixed and pointed at screens playing selected footage. Camera IP addresses and the local network must remain reachable during monitoring.
- The SMS gateway and team destination number must be configured before the alert workflow can run.
- Access is limited to Administrator, Operator and Dispatcher accounts. Cameras generate only dashboard health alarms.
- For Model A, source videos are separated across training, validation and acceptance testing. Both routing thresholds and the temporal rule are selected on validation data before acceptance runs.
- The project compares two positives in three checks with three positives in five checks on validation footage using false incidents, missed crashes and detection delay.
- Model B treats rickshaw and CNG as one auto-rickshaw class. Demo vehicle labels also cover motorcycle, car, bus, truck and van. The severity score treats motorcycles and auto-rickshaws as vulnerable road users.

### 3.3. Functional Requirements

**Table 3.2. Functional requirements**

| ID | Requirement |
| --- | --- |
| FR-AUTH-01 | The system shall require a valid signed-in session for dashboard pages and incident, camera and status actions. |
| FR-AUTH-02 | The system shall enforce Administrator, Operator and Dispatcher permissions on the server. |
| FR-CAM-01 | The system shall allow an Administrator to register a camera with its stream address, site name and fixed coordinates. |
| FR-CAM-02 | The system shall allow an Administrator to test a registered stream using a preview frame. |
| FR-CAM-03 | The system shall allow an Administrator to edit, enable or disable a camera. |
| FR-MON-01 | The system shall display both enabled streams simultaneously in the monitoring dashboard. |
| FR-MON-02 | The system shall read enabled streams independently so a failing stream does not block the other feed. |
| FR-HLT-01 | The system shall show an on-screen warning when a camera goes offline or freezes. |
| FR-HLT-02 | The system shall attempt to reconnect an offline camera automatically. |
| FR-HLT-03 | The system shall show the recovered state when frames resume. |
| FR-DET-01 | The system shall check frames from each enabled stream with Model A. |
| FR-DET-02 | The system shall apply the validation-selected temporal rule before creating an incident. |
| FR-DET-03 | The system shall assign a unique incident ID linked to the originating camera and detection time. |
| FR-VEH-01 | The system shall use Model B to identify vehicle types near the detection area. |
| FR-VEH-02 | The system shall show Unknown when the system cannot identify a vehicle type. |
| FR-SEV-01 | The system shall store one severity label per incident using the calibrated Low, Medium and High levels. |
| FR-REV-01 | The system shall confirm a detection automatically when it meets the validated automatic-alert threshold. |
| FR-REV-02 | The system shall queue detections between the validated review and automatic-alert thresholds. |
| FR-REV-03 | The system shall ignore detections below the validated review threshold. |
| FR-REV-04 | The system shall allow the Operator to confirm or reject an incident awaiting review. |
| FR-REV-05 | The system shall automatically confirm an unreviewed incident 60 seconds after it enters review. |
| FR-REV-06 | The system shall record a rejected detection as a false incident. |
| FR-ALR-01 | The system shall submit one English SMS and one Urdu SMS to the configured team phone for each confirmed incident. |
| FR-ALR-02 | The system shall include the incident ID, time, location, severity, vehicle types and Google Maps link in each SMS. |
| FR-ALR-03 | The system shall record the gateway outcome separately for each language. |
| FR-BBX-01 | The system shall maintain a time-based rolling frame buffer per camera. |
| FR-BBX-02 | The system shall save the interval from 10 seconds before detection through 5 seconds afterward when the feed supplies the full interval. |
| FR-BBX-03 | The system shall allow authorized users to open the saved clip from the dashboard. |
| FR-INC-01 | The system shall display stored incidents and their status history to authorized users. |
| FR-INC-02 | The system shall allow the Dispatcher to change a Confirmed incident to Dispatched. |
| FR-INC-03 | The system shall allow the Dispatcher to change a Dispatched incident to Resolved. |
| FR-INC-04 | The system shall record the actor and timestamp of each status change. |
| FR-RPT-01 | The system shall generate a PDF for each confirmed incident after the evidence clip is finalized. |
| FR-RPT-02 | The system shall allow authorized users to open the current PDF from the dashboard. |
| FR-RPT-03 | The system shall regenerate the PDF after the incident becomes Dispatched or Resolved. |
| FR-RPT-04 | The system shall include the incident ID, timestamp, camera location, severity, vehicle types, clip reference and status timeline in the PDF. |

### 3.4. Non-Functional Requirements

**Table 3.3. Non-functional requirements**

| ID | Verification criterion |
| --- | --- |
| NFR-ACC-01 | Detect at least 80% of crash events across at least 20 distinct videos presented through the phone-camera setup. Report Model A mAP50 as a diagnostic metric. |
| NFR-ACC-02 | Produce at most one false incident per camera-hour during normal-traffic testing. Count every incident created on normal-traffic footage, including rejected items. |
| NFR-ACC-03 | Publish Model B results on labelled road footage, including per-class results. Establish its pass condition using the road-footage evaluation. |
| NFR-ACC-04 | Reach at least 70% severity agreement with reviewer labels on a separate set of clips after calibration. |
| NFR-PERF-01 | Meet the measured two-camera check-rate target established on the 8th-generation i5 demonstration laptop. |
| NFR-PERF-02 | Meet the SMS handoff target established on the demonstration setup with the selected gateway. Measure from first visible impact to gateway acceptance for automatically alerted events. |
| NFR-REL-01 | Retain saved incidents, finalized evidence clips and PDF reports across a server restart. |
| NFR-REL-02 | Mark a stream offline after 5 seconds without frames or frozen after 30 seconds without changing frames. Reattempt offline connection every 10 seconds. |
| NFR-SEC-01 | Store account passwords as salted hashes and restrict stored media to authorized dashboard sessions. |
| NFR-SEC-02 | Store SMS credentials outside the source repository. |
| NFR-USE-01 | Display incident timestamps in Pakistan Standard Time (UTC+05:00). |

Severity calibration uses additional clips from crash datasets. Reviewers apply an observable rubric to independently labelled clips. Low means one involved vehicle without a visible rollover. Medium means two involved vehicles without a visible rollover. High means at least three involved vehicles or a visible rollover. Reviewers set aside clips in which vehicle count or rollover cannot be judged. The resulting score describes visible crash severity.

### 3.5. Use Case Analysis

#### 3.5.1. System Level Use Case

**Figure 3.1. System-Level Use Case Diagram**

```text
┌──────────────────────────────────────────────────────────┐
│                                                          │
│                                                          │
│                                                          │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

Actors are Administrator, Operator, Dispatcher, Camera Source and SMS Gateway. The system boundary contains UC-01 through UC-06. The Administrator registers cameras, the Operator monitors and reviews detections, and the Dispatcher records dispatch and resolution. Authorized users can open saved evidence.

#### 3.5.2. Functional Use Case

#### UC-01 — Sign In

**Table 3.4. Use case description for Sign In**

| Field | Use case details |
| --- | --- |
| ID / FR references | UC-01. FR-AUTH-01 to 02 |
| Actors | Administrator, Operator or Dispatcher |
| Description | Establish a session for the assigned role. |
| Preconditions | The account exists. The browser can reach the application. |
| Postconditions | The session grants the permissions of the assigned role. |
| Normal flow | 1. Enter credentials.<br>2. Validate the account.<br>3. Create the session.<br>4. Open the role-appropriate dashboard. |
| Alternative flows | Open a protected URL and return to it after successful sign-in. |
| Exceptions | Reject invalid credentials and leave the user signed out. |
| Includes / dependencies | None. |
| Assumptions | An Administrator provisions the accounts. |

**Figure 3.2. Functional Use Case Diagram — Sign In**

```text
┌──────────────────────────────────────────────────────────┐
│                                                          │
│                                                          │
│                                                          │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

Administrator, Operator and Dispatcher share the Sign In use case. The system validates credentials and creates a role-based session on success. Invalid credentials produce an error.

#### UC-02 — Register and Recover a Camera

**Table 3.5. Use case description for Register and Recover a Camera**

| Field | Use case details |
| --- | --- |
| ID / FR references | UC-02. FR-CAM-01 to 03, FR-HLT-01 to 03 |
| Actors | Administrator and camera source |
| Description | Register a fixed stream and recover it after interruption. |
| Preconditions | Administrator has access. Camera address and location are known. |
| Postconditions | Camera is available to monitoring or its fault state is visible. |
| Normal flow | 1. Enter camera details.<br>2. Test the connection.<br>3. Save and enable the camera.<br>4. Observe health and retry disconnected streams. |
| Alternative flows | Keep a camera disabled while its connection test fails. |
| Exceptions | Record offline or frozen state and show it in the dashboard. Resume monitoring after recovery. |
| Includes / dependencies | UC-01 for Administrator actions. |
| Assumptions | Phone and server share a reachable local network. |

**Figure 3.3. Functional Use Case Diagram — Register and Recover a Camera**

```text
┌──────────────────────────────────────────────────────────┐
│                                                          │
│                                                          │
│                                                          │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

The Administrator registers and enables a fixed camera. Connection testing returns a preview frame or an error. The camera source supplies frames, and the health service reports faults and retries offline connections.

#### UC-03 — Monitor Feeds and Detect an Accident

**Table 3.6. Use case description for Monitor Feeds and Detect an Accident**

| Field | Use case details |
| --- | --- |
| ID / FR references | UC-03. FR-MON-01 to 02, FR-DET-01 to 03, FR-VEH-01 to 02, FR-SEV-01, FR-BBX-01 to 02 |
| Actors | Operator and camera source |
| Description | Analyze both streams and create a candidate incident when evidence meets the detection rule. |
| Preconditions | Enabled cameras supply live frames. Models are loaded. |
| Postconditions | Incident information is stored and passed for confidence-based routing. |
| Normal flow | 1. Display both feeds.<br>2. Update rolling buffers.<br>3. Run Model A at sampled checks.<br>4. Apply the temporal rule.<br>5. Extract vehicle and severity information.<br>6. Start recording the event clip. |
| Alternative flows | Continue monitoring when a candidate does not meet the validated check rule. |
| Exceptions | Mark interrupted feeds offline. Continue processing the other feed. |
| Includes / dependencies | UC-01 for Operator access. UC-02 supplies configured cameras. |
| Assumptions | The models and validation-selected rule are configured. |

**Figure 3.4. Functional Use Case Diagram — Monitor Feeds and Detect an Accident**

```text
┌──────────────────────────────────────────────────────────┐
│                                                          │
│                                                          │
│                                                          │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

The Operator monitors the enabled camera feeds. Each Camera Source supplies frames for buffering and sampled accident detection. A qualifying incident starts vehicle identification, severity estimation and clip capture.

#### UC-04 — Review Detection and Send Bilingual SMS

**Table 3.7. Use case description for Review Detection and Send Bilingual SMS**

| Field | Use case details |
| --- | --- |
| ID / FR references | UC-04. FR-REV-01 to 06, FR-ALR-01 to 03 |
| Actors | Operator and SMS gateway |
| Description | Route detections by confidence and send the bilingual alert for each confirmed event. |
| Preconditions | Candidate event and confidence are available. SMS destination is configured. |
| Postconditions | The incident is confirmed or marked false. Gateway outcomes are recorded for confirmed events. |
| Normal flow | 1. Apply the confidence thresholds.<br>2. Confirm high-confidence incidents.<br>3. Build one English and one Urdu message.<br>4. Submit to the gateway.<br>5. Record the outcome of each message. |
| Alternative flows | For an uncertain detection, allow Operator confirmation or rejection. Confirm automatically after 60 seconds without review. Ignore candidates below the review threshold. |
| Exceptions | Record a gateway failure separately for the affected message. |
| Includes / dependencies | UC-03 supplies a candidate. UC-01 applies for Operator review. |
| Assumptions | The recipient is the designated team phone. |

**Figure 3.5. Functional Use Case Diagram — Review Detection and Send Bilingual SMS**

```text
┌──────────────────────────────────────────────────────────┐
│                                                          │
│                                                          │
│                                                          │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

The Operator reviews pending detections, and the SMS Gateway receives the English and Urdu notifications for confirmed incidents. Outcomes include automatic confirmation, Operator confirmation, rejection and automatic confirmation after the 60-second review window.

#### UC-05 — Dispatch and Resolve an Incident

**Table 3.8. Use case description for Dispatch and Resolve an Incident**

| Field | Use case details |
| --- | --- |
| ID / FR references | UC-05. FR-INC-01 to 04, FR-RPT-03 |
| Actors | Dispatcher |
| Description | Record when help is dispatched and when the incident is resolved. |
| Preconditions | Dispatcher has a valid session. Incident status is Confirmed. |
| Postconditions | Status and actor/time history are persisted. The current PDF reflects the state. |
| Normal flow | 1. Open the confirmed incident.<br>2. Mark it Dispatched.<br>3. Mark it Resolved.<br>4. Update the timeline and report after each transition. |
| Alternative flows | Leave the incident Dispatched while awaiting resolution. |
| Exceptions | Reject an invalid transition without changing the history. |
| Includes / dependencies | UC-01. UC-06 provides the regenerated report. |
| Assumptions | The Dispatcher records status from the dashboard. |

**Figure 3.6. Functional Use Case Diagram — Dispatch and Resolve an Incident**

```text
┌──────────────────────────────────────────────────────────┐
│                                                          │
│                                                          │
│                                                          │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

The Dispatcher opens a confirmed incident and records Dispatched and Resolved. Each valid transition updates the timeline and regenerates the report.

#### UC-06 — Open the Saved Clip and PDF

**Table 3.9. Use case description for Open the Saved Clip and PDF**

| Field | Use case details |
| --- | --- |
| ID / FR references | UC-06. FR-BBX-03, FR-RPT-01 to 04 |
| Actors | Authorized dashboard user |
| Description | Open the clip and latest PDF for a confirmed incident. |
| Preconditions | User has a valid session. Incident exists. |
| Postconditions | The user can review available evidence and the current report. |
| Normal flow | 1. Open incident details.<br>2. Request the clip.<br>3. Play the clip in the dashboard.<br>4. Open the current PDF. |
| Alternative flows | Show a processing state while the clip or PDF is being generated. |
| Exceptions | Report missing evidence or deny access when authorization fails. |
| Includes / dependencies | UC-01. UC-03 supplies clip frames and UC-05 supplies timeline revisions. |
| Assumptions | The local file store and incident metadata are reachable. |

**Figure 3.7. Functional Use Case Diagram — Open the Saved Clip and PDF**

```text
┌──────────────────────────────────────────────────────────┐
│                                                          │
│                                                          │
│                                                          │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

An authorized dashboard user opens incident evidence, plays a completed clip and opens the current PDF. Artifact availability and user permissions determine the result.

## Chapter 4 — System Design

### 4.1. System Architecture Diagram

One server runs independent camera workers, a shared CPU inference service and a web API. Each worker feeds a time-stamped memory buffer and publishes frames for display. The incident service manages review, alert submission and status transitions. A database stores records, and a local file store holds media and PDF files. The browser requests data and media through the server. The provider-specific SMS adapter receives outbound requests from the alert service.

**Figure 4.1. System Architecture Diagram**

```text
┌──────────────────────────────────────────────────────────┐
│                                                          │
│                                                          │
│                                                          │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

Two live camera sources feed independent camera workers and rolling buffers. The CPU inference and severity services create incident data. The web API serves the browser, the database stores records, the file store holds clip and report files, and the SMS adapter submits notifications through the gateway to a team phone.

### 4.2. Entity-Relationship Diagram

Camera has many Incidents. Incident has many Detection, VehicleObservation, ReviewDecision, AlertAttempt and StatusChange records. Each confirmed incident has at most one current Clip and can have multiple ReportVersions. User is associated with ReviewDecision and StatusChange through the actor field. System decisions carry a system actor. Camera details used for the alert are copied into the Incident record so the incident retains its original location.

**Figure 4.2. Entity-Relationship Diagram**

```text
┌──────────────────────────────────────────────────────────┐
│                                                          │
│                                                          │
│                                                          │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

Camera has many Incidents. An Incident has many Detections, VehicleObservations, ReviewDecisions, AlertAttempts, StatusChanges and ReportVersions, and at most one current Clip. User keys identify reviewers and status actors. Incident has a unique public identifier and stores a snapshot of the camera location.

### 4.3. Class Diagram

CameraConfig defines the source and fixed location. CameraWorker owns a FrameBuffer. AccidentDetector and VehicleDetector expose predict operations. SeverityEstimator evaluates event features. IncidentService manages creation and valid transitions. ReviewService evaluates confidence and the 60-second deadline. AlertService uses an SmsGateway adapter. EvidenceService and ReportService create and retrieve files through a persistent repository.

**Figure 4.3. Class Diagram**

```text
┌──────────────────────────────────────────────────────────┐
│                                                          │
│                                                          │
│                                                          │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

CameraConfig identifies the stream and location. CameraWorker owns a FrameBuffer. AccidentDetector and VehicleDetector provide inference operations. SeverityEstimator scores evidence. IncidentService and ReviewService manage state and confidence decisions. AlertService depends on the SmsGateway interface. EvidenceService and ReportService use persistent storage.

### 4.4. Sequence Diagrams

**Figure 4.4. Sequence Diagram — Sign In**

```text
┌──────────────────────────────────────────────────────────┐
│                                                          │
│                                                          │
│                                                          │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

Browser → Session API → User Store. The API validates credentials, retrieves the assigned role and returns either a valid session or a sign-in error.

**Figure 4.5. Sequence Diagram — Register and Recover a Camera**

```text
┌──────────────────────────────────────────────────────────┐
│                                                          │
│                                                          │
│                                                          │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

Administrator → Camera API → Camera Store and Capture Worker. The Worker returns the connection test result and starts monitoring once enabled. The Health Service detects interruptions and requests a retry.

**Figure 4.6. Sequence Diagram — Monitor Feeds and Detect an Accident**

```text
┌──────────────────────────────────────────────────────────┐
│                                                          │
│                                                          │
│                                                          │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

Independent Camera Workers → Frame Buffers → Model A → Temporal Rule → Incident Service. A qualifying result triggers Model B, severity estimation and clip capture. Both feeds continue independently.

**Figure 4.7. Sequence Diagram — Review Detection and Send Bilingual SMS**

```text
┌──────────────────────────────────────────────────────────┐
│                                                          │
│                                                          │
│                                                          │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

Incident Service → Routing Service → Operator or Review Timer → SMS Adapter → SMS Gateway → Alert Store. Branches cover automatic confirmation, review approval, rejection and timeout. Each confirmed incident produces one bilingual alert set.

**Figure 4.8. Sequence Diagram — Dispatch and Resolve an Incident**

```text
┌──────────────────────────────────────────────────────────┐
│                                                          │
│                                                          │
│                                                          │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

Dispatcher → Status API → Incident Store → Report Service. A valid dispatch action records Dispatched. A valid resolution action records Resolved. Each action persists its own timeline event and report version.

**Figure 4.9. Sequence Diagram — Open the Saved Clip and PDF**

```text
┌──────────────────────────────────────────────────────────┐
│                                                          │
│                                                          │
│                                                          │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

Dashboard → Media API → Incident Store and File Store. The API checks permissions and artifact readiness and returns the current clip or report, a processing state, or an error.

### 4.5. Activity Diagrams

**Figure 4.10. Activity Diagram — Sign In**

```text
┌──────────────────────────────────────────────────────────┐
│                                                          │
│                                                          │
│                                                          │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

Credentials entered → account checked → valid or invalid branch → session and dashboard, or sign-in error.

**Figure 4.11. Activity Diagram — Register and Recover a Camera**

```text
┌──────────────────────────────────────────────────────────┐
│                                                          │
│                                                          │
│                                                          │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

Camera details → connection test → valid preview or error → enable and monitor → fault alert → retry → recovery or disabled state.

**Figure 4.12. Activity Diagram — Monitor Feeds and Detect an Accident**

```text
┌──────────────────────────────────────────────────────────┐
│                                                          │
│                                                          │
│                                                          │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

Frames arrive independently → rolling buffers updated → frames sampled → Model A check → temporal rule → qualifying incident triggers vehicle detection, severity estimation and clip capture.

**Figure 4.13. Activity Diagram — Review Detection and Send Bilingual SMS**

```text
┌──────────────────────────────────────────────────────────┐
│                                                          │
│                                                          │
│                                                          │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

Confidence classification → discard, review or confirm → Operator decision or 60-second timeout where applicable → bilingual SMS for a confirmed incident → log each result.

**Figure 4.14. Activity Diagram — Dispatch and Resolve an Incident**

```text
┌──────────────────────────────────────────────────────────┐
│                                                          │
│                                                          │
│                                                          │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

Open confirmed incident → validate dispatch action → Dispatched → await resolution → validate resolution action → Resolved. Each successful transition refreshes the timeline and PDF.

**Figure 4.15. Activity Diagram — Open the Saved Clip and PDF**

```text
┌──────────────────────────────────────────────────────────┐
│                                                          │
│                                                          │
│                                                          │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

Open incident → check permissions → check clip and PDF readiness → present available artifacts or report processing or access failure.

### 4.6. Data Flow Diagrams

**Figure 4.16. DFD Level 0 — AegisEye System Context**

```text
┌──────────────────────────────────────────────────────────┐
│                                                          │
│                                                          │
│                                                          │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

AegisEye is a single process. External flows are camera streams, role-specific user actions, incident and evidence views, gateway submissions, gateway outcomes and SMS delivery to the team phone.

**Figure 4.17. DFD Level 1 — AegisEye Process Overview**

```text
┌──────────────────────────────────────────────────────────┐
│                                                          │
│                                                          │
│                                                          │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

Processes are 1.0 Sign In, 2.0 Register and Recover a Camera, 3.0 Monitor Feeds and Detect an Accident, 4.0 Review Detection and Send Bilingual SMS, 5.0 Dispatch and Resolve an Incident, and 6.0 Manage Clip and PDF Access. Data stores hold users, cameras, incident records and artifacts.

**Figure 4.18. DFD Level 2 — Sign In**

```text
┌──────────────────────────────────────────────────────────┐
│                                                          │
│                                                          │
│                                                          │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

Process 1.0. Credentials pass from the browser to validation. Account status and role come from the user store. The browser receives a session or a sign-in error.

**Figure 4.19. DFD Level 2 — Register and Recover a Camera**

```text
┌──────────────────────────────────────────────────────────┐
│                                                          │
│                                                          │
│                                                          │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

Process 2.0. Camera details pass to configuration storage. The camera returns test frames. Health observations and reconnect results flow to the dashboard.

**Figure 4.20. DFD Level 2 — Monitor Feeds and Detect an Accident**

```text
┌──────────────────────────────────────────────────────────┐
│                                                          │
│                                                          │
│                                                          │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

Process 3.0. Live frames supply the browser view, rolling buffers and sampled inference. Candidate metadata flows to 4.0 and evidence frames flow to 6.0.

**Figure 4.21. DFD Level 2 — Review Detection and Send Bilingual SMS**

```text
┌──────────────────────────────────────────────────────────┐
│                                                          │
│                                                          │
│                                                          │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

Process 4.0. Candidate confidence, Operator decisions and timer expiry determine the review outcome. Confirmed event details supply the two gateway messages. Gateway results are stored with the incident.

**Figure 4.22. DFD Level 2 — Dispatch and Resolve an Incident**

```text
┌──────────────────────────────────────────────────────────┐
│                                                          │
│                                                          │
│                                                          │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

Process 5.0. Status requests are checked against the user role and current incident state. Accepted changes update the incident store. Timeline updates flow to report generation in 6.0.

**Figure 4.23. DFD Level 2 — Open the Saved Clip and PDF**

```text
┌──────────────────────────────────────────────────────────┐
│                                                          │
│                                                          │
│                                                          │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

Process 6.0. Evidence frames become a clip file. Incident metadata and timeline entries generate PDF versions. Authorized retrieval returns ready artifacts from the file store.

## Chapter 5 — Implementation

### 5.1. Development Environment

The repository contains a Python backend and a React and TypeScript browser prototype. The backend provides computer-vision modules, a video pipeline, local file exports and incident API endpoints. Its inference code supports CPU execution through ONNX Runtime when the corresponding exported model is available.

The 8th-generation Intel Core i5 is the reference hardware for measuring the live setup. The checked-in prototype and available model weights provide the implementation evidence in this chapter.

### 5.2. Technology Stack

**Table 5.1. Technology stack**

| Technology | Role |
| --- | --- |
| Python, OpenCV and NumPy | Frame acquisition and processing, time-ordered buffering and optical-flow features. |
| Ultralytics YOLO and ONNX Runtime | Object detection and CPU inference. |
| FastAPI and Uvicorn | HTTP service, incident listing and artifact endpoints in the prototype. |
| FFmpeg and fpdf2 | Video encoding support and PDF report generation. |
| Twilio Python SDK | SMS adapter in the existing prototype. The selected demo gateway remains an open configuration decision. |
| React 19, React Router, TypeScript and Vite | Browser interface components, type checking and the frontend build. |
| SQLite | Persistent incident design described in Chapter 4. |

### 5.3. Module Description

**Table 5.2. Prototype modules**

| Repository component | Implemented behavior |
| --- | --- |
| core/Vehicle_Detector.py and core/Vehicle_Classifier.py | Run accident and vehicle inference in the prototype pipeline. |
| core/Severity_Estimator.py and core/buffer.py | Compute motion-based severity features and retain recent frame samples for evidence. |
| services/Blackbox.py and services/report.py | Export buffered video and create a PDF using incident metadata. |
| services/SMS_Alert.py | Builds SMS content, submits through the existing adapter and returns an outcome to the caller. |
| api/server.py | Lists prototype incident records held in memory and exposes clip and report endpoints. |
| frontend/src/pages | Provides the Overview, Monitor, Review, Cameras, Incidents and incident-detail screens, using browser-stored sample records. The illustrated camera previews use a shared Camera Feed placeholder. |

Prototype code and captured screens illustrate the individual components shown here. The system requirements describe the expected integrated workflow and its acceptance criteria.

### 5.4. User Interface Screenshots

The current React frontend uses sample records stored in the browser. The Overview shows incident and camera status. The Monitor shows the two-camera layout with Camera Feed placeholders. The Incidents page shows the status, camera and date filters.

**Figure 5.1. Overview Screen**

![Figure 5.1. Overview Screen](screenshots/aegiseye-overview.png)

The sample-data Overview shows the accident count, camera health, recent incidents and status totals.

**Figure 5.2. Two-Camera Monitor with Camera Feed Placeholders**

![Figure 5.2. Two-Camera Monitor with Camera Feed Placeholders](screenshots/aegiseye-monitor.png)

The Monitor displays two 16:9 camera tiles labelled Camera Feed, camera status and the recent-detections list.

**Figure 5.3. Incident List and Filters**

![Figure 5.3. Incident List and Filters](screenshots/aegiseye-incidents.png)

The Incidents screen lists sample events and provides search plus date, camera, severity and status filters.
