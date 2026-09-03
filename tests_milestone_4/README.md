# Milestone 4 Functionality Testing Suite - Vector Stack Platform
IIT Madras Student Portal - Comprehensive Feature Testing Documentation

This directory contains automated Python test scripts covering all 9 major functional modules of the Vector Stack platform. Each module script executes **30 to 40 extensive test cases/examples**, verifying edge cases, domain restrictions, data validation, status transitions, and error handling.

---

## 📁 Directory Structure & Feature Test Map

| Test Script | Functional Module | Test Count | Key Features Covered |
|---|---|---|---|
| **`test_01_auth.py`** | **Authentication & Domain Validation** | **35 Examples** | @smail.iitm.ac.in domain checks, admin credentials, registration, password validation, whitespace stripping, case insensitivity |
| **`test_02_announcements.py`** | **Announcements & Broadcast Channels** | **32 Examples** | Channel targeting, priority sorting (Urgent/High/Normal), read badges, search, payload validation |
| **`test_03_events.py`** | **Events & Calendar Management** | **30 Examples** | Workshop/Hackathon creation, location filtering, registrations, date formatting, capacity limits |
| **`test_04_tasks.py`** | **Task Kanban & Checkpoints** | **35 Examples** | Task assignment, status transitions (Not Started -> Completed), checkpoint proofs, priority levels, deadline checks |
| **`test_05_attendance.py`** | **Attendance Tracking & QR Token** | **30 Examples** | QR session token creation, manual check-ins, Present/Late/Absent flags, summary statistics |
| **`test_06_resources.py`** | **Resource & Document Repository** | **32 Examples** | File uploads, department tags, year filtering, archiving, download counter tracking |
| **`test_07_discussions.py`** | **Discussions & Forum Interactions** | **30 Examples** | Topic creation, comments, upvoting, tag filtering, search queries |
| **`test_08_competitions.py`** | **Competitions & Expense Tracker** | **30 Examples** | Competition stages, team member registrations, expense logging, mentor assignments |
| **`test_09_system.py`** | **Notifications, Search & Audit Trail** | **32 Examples** | In-app notification alerts, global multi-entity search, administrative audit logs |
| **`run_all_tests.py`** | **Master Test Suite Runner** | **286 Total** | Runs all 9 test suites sequentially and generates an aggregated test report |

---

## 🚀 How to Run the Tests

### Option A: Run All Tests at Once (Master Suite)
```bash
python3 tests_milestone_4/run_all_tests.py
```

### Option B: Run via Pytest
```bash
python3 -m pytest tests_milestone_4/ -v
```

### Option C: Run an Individual Feature Suite
```bash
python3 tests_milestone_4/test_01_auth.py
python3 tests_milestone_4/test_04_tasks.py
```
