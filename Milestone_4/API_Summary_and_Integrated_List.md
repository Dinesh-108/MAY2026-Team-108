# Milestone 4 - Integrated & Created API Endpoint Summary
**Vector Stack Platform - IIT Madras Student Portal**

This document provides a comprehensive inventory of all external APIs integrated and custom REST APIs developed by the dev-team for Sprint 1 & Sprint 2 user stories.

---

## 1. List of APIs Integrated (Third-Party & External Services)

| API Name | Provider / Source | Purpose in Vector Stack | Integrated Endpoint / Service |
|---|---|---|---|
| **Google Gemini 1.5/2.0 API** | `@google/genai` SDK | AI Meeting Summarization & Automatic Task Checkpoint Decomposition | `ai.models.generateContent` |
| **QR Code Generator Engine** | Standard SVG / Buffer Engine | Generating dynamic high-resolution QR tokens for offline event check-in | Data URI SVG Endpoint |
| **Unsplash Avatar Service** | Unsplash CDN | Providing high-definition student profile & club cover photography | `images.unsplash.com` |
| **Node.js SQLite Database Engine** | `node:sqlite` Native Driver | Local relational persistence store for users, tasks, attendance, and logs | In-Memory & File SQLite Storage |

---

## 2. List of APIs Created by Dev-Team (Backend REST Architecture)

| Endpoint Path | HTTP Method | Module | Description | User Story Mapping |
|---|---|---|---|---|
| `/api/health` | `GET` | System | Checks API service operational status and server ISO time | `US-SYS-01: System Health` |
| `/api/auth/login` | `POST` | Auth | Authenticates student with `@smail.iitm.ac.in` domain validation | `US-AUTH-01: Domain Restricted Login` |
| `/api/auth/register` | `POST` | Auth | Registers new student member with smail validation | `US-AUTH-02: Member Self-Registration` |
| `/api/auth/logout` | `POST` | Auth | Terminates user session token | `US-AUTH-03: Session Management` |
| `/api/announcements` | `GET` | Broadcast | Fetches list of active announcements with read counts | `US-ANN-01: View Announcements` |
| `/api/announcements` | `POST` | Broadcast | Publishes targeted announcement & fires in-app notifications | `US-ANN-02: Create Announcement` |
| `/api/events` | `GET` | Events | Fetches CFI workshops, hackathons, and team syncs | `US-EVT-01: Event Calendar` |
| `/api/events` | `POST` | Events | Schedules new event with category, capacity, and location | `US-EVT-02: Schedule Event` |
| `/api/tasks` | `GET` | Tasks | Fetches assigned tasks with completion percentages | `US-TSK-01: Task Kanban` |
| `/api/tasks` | `POST` | Tasks | Creates new task and auto-generates sequential checkpoints | `US-TSK-02: Create Task` |
| `/api/attendance/sessions` | `GET` | Attendance | Fetches past and active attendance QR sessions | `US-ATT-01: Attendance List` |
| `/api/attendance/sessions` | `POST` | Attendance | Generates SVG QR token for instant event check-in | `US-ATT-02: Generate QR Session` |
| `/api/notifications` | `GET` | Alerts | Retrieves user notifications feed and unread counters | `US-NTF-01: User Notifications` |
| `/api/audit-logs` | `GET` | Audit | Administrative audit trail for role switches and policies | `US-AUD-01: System Audit Log` |

---

## 3. Detailed Description of API Endpoints

### 1. `POST /api/auth/login`
- **Description**: Verifies student credentials. Requires email suffix `@smail.iitm.ac.in`. Generates dynamic session bearer token.
- **Request Body**:
  ```json
  {
    "email": "admin@smail.iitm.ac.in",
    "password": "Admin@test"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "token": "token-100-a1b2c3d4",
    "user": {
      "id": 100,
      "fullName": "IITM Admin",
      "email": "admin@smail.iitm.ac.in",
      "role": "Club Head"
    }
  }
  ```

---

### 2. `POST /api/announcements`
- **Description**: Publishes broadcast messages targeting specific club channels (e.g., Core Team, Software & AI). Auto-seeds notification feed for all target members.
- **Request Body**:
  ```json
  {
    "title": "All-Hands CFI Mid-Sem Sync",
    "content": "Mandatory meeting in CRC Hall 101 at 5 PM.",
    "priority": "Urgent",
    "targetChannels": ["Everyone"]
  }
  ```

---

### 3. `POST /api/attendance/sessions`
- **Description**: Creates attendance tracking session and generates dynamic SVG QR token data URL for display on workshop screens.
- **Response (201 Created)**:
  ```json
  {
    "id": 701,
    "eventTitle": "AMR Hardware Workshop",
    "attendanceMethod": "QR Code",
    "qrCodeUrl": "data:image/svg+xml;base64,..."
  }
  ```
