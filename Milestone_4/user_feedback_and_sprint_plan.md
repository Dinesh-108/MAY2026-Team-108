# User Feedback & Next Sprint Plan (Sprint 3 / Milestone 5)
**Vector Stack IIT Madras Platform - CFI Operations & Student Club Management**

---

## 1. Executive Summary & User Testing Methodology

During Milestone 4 (Sprint 2), prototype builds of the **Vector Stack** platform were presented to key end-user stakeholders across IIT Madras Center for Innovation (CFI) clubs, including:
- **Club Heads & Faculty Advisors** (Raftar Formula Racing, Avishkar Hyperloop, Team Anveshak Robotics)
- **Super Coordinators & Team Leads** (Software & AI, Media & Design, Web Operations)
- **General Club Members** (Undergraduate students across 1st to 4th years)

Testing was conducted via hands-on interactive sessions and simulated operational scenarios covering:
1. Student Account Registration & Login with `@smail.iitm.ac.in` domain verification.
2. Publishing Channel Announcements & Reviewing Unread Badge Alerts.
3. Task Delegation with Multi-Checkpoint Submissions and Proof Approvals.
4. Dynamic QR Code Check-In for CFI Workshops & Meeting Attendance tracking.
5. Resource Repository Uploads and Competition Milestone Management.

---

## 2. End-User Feedback Summary

### A. Positive Feedback ("What Users Loved")
* **Domain Restrictions**: Club leads appreciated that only `@smail.iitm.ac.in` emails are permitted, preventing unauthorized external access to proprietary competition CAD designs and financial logs.
* **Checkpoint Proof Approvals**: Coordinators liked that task progress isn't just a self-reported slider, but requires uploading PDF/image proof for final approval by Super Coordinators.
* **Instant Dynamic QR Codes**: Event managers highlighted how fast QR code generation is for offline workshops in CRC and CFI halls.

### B. Identified Pain Points & User Suggestions ("Gaps to Address")
1. **Push Notifications & Reminders**: Users currently have to log into the web portal to check notifications. They requested web push notifications or automated email/SMS reminders when a task checkpoint is near its deadline.
2. **Bulk Member Onboarding**: Club heads currently register members one by one. They requested a CSV upload feature to bulk import 50+ new team members at the start of each academic year.
3. **QR Scanner Camera Integration**: While QR codes are generated dynamically on desktop screen, students want a direct mobile browser camera scanner to scan QR codes on physical workshop posters.
4. **Exportable Attendance Analytics**: Event managers requested CSV/Excel export for attendance reports to submit directly to the CFI Office of Student Affairs.

---

## 3. Backlog & Sprint 3 Planning (Milestone 5 Scope)

Based on end-user feedback gathered during Sprint 2 testing, the team has prioritized the following User Stories for **Sprint 3 (Milestone 5)**:

| Story ID | User Story Title | Priority | Story Points | Target Role |
|---|---|---|---|---|
| **US-SPR3-01** | **WebPush & Email Alerts for Task Checkpoints** | High | 5 pts | Members & Leads |
| **US-SPR3-02** | **Bulk Member Import via CSV File** | High | 8 pts | Club Heads & Admins |
| **US-SPR3-03** | **Native Camera QR Scanner Integration** | High | 5 pts | Event Coordinators |
| **US-SPR3-04** | **Attendance & Expense CSV/PDF Export** | Medium | 3 pts | Faculty Advisors & Leads |
| **US-SPR3-05** | **Offline Service Worker Caching** | Low | 5 pts | All Students |

---

## 4. User Story Acceptance Criteria for Sprint 3

### US-SPR3-01: WebPush & Email Alerts for Task Checkpoints
* **Description**: As a club member assigned a multi-checkpoint task, I want to receive automated browser notifications 24 hours before a checkpoint deadline so I don't miss submissions.
* **Acceptance Criteria**:
  1. Notification triggers automatically when current time is within 24h of `checkpoint.deadline`.
  2. Clicking the browser notification opens the exact Task Detail view in Vector Stack.
  3. User can customize or snooze reminder frequency in Profile Settings.

---

### US-SPR3-02: Bulk Member Import via CSV File
* **Description**: As a Club Head, I want to upload a CSV file containing student names, smail emails, departments, and roles to register 50+ members simultaneously.
* **Acceptance Criteria**:
  1. API endpoint `POST /api/members/bulk-import` accepts CSV file payloads.
  2. System validates each row for `@smail.iitm.ac.in` domain compliance and reports row-by-row error logs for invalid entries.
  3. Successfully imported members automatically receive welcome email credentials.

---

### US-SPR3-03: Native Camera QR Scanner Integration
* **Description**: As an event attendee, I want to open my phone's camera inside the web app to scan the session QR code displayed on the hall projector screen.
* **Acceptance Criteria**:
  1. Mobile interface requests standard browser camera permissions (`navigator.mediaDevices.getUserMedia`).
  2. Real-time video canvas decodes QR SVG token instantly and calls `POST /api/attendance/checkin`.
  3. Display success screen with check-in timestamp.

---

### US-SPR3-04: Attendance & Expense CSV/PDF Export
* **Description**: As a Faculty Advisor, I want to download attendance and competition budget reports as PDF/CSV files for official auditing.
* **Acceptance Criteria**:
  1. Add "Export to CSV" button on Attendance Session and Budget views.
  2. CSV file formats include Student Roll Number, Full Name, Department, Check-in Time, and Verification Status.
