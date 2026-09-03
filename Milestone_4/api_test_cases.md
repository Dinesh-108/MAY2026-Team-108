# Milestone 4 - API Test Cases & Discrepancy Report
**Vector Stack Platform - IIT Madras Student Club Management**

This document contains the extensive API test case suite required for Milestone 4, including inputs, expected outputs, actual outputs, test results, and a dedicated showcase of test discrepancies that helped improve the API robustness.

---

## 1. Summary of API Test Executions

| Test ID | API Endpoint | Test Objective | Result |
|---|---|---|---|
| **TC-01** | `GET /api/health` | Service health status check | **SUCCESS** |
| **TC-02** | `POST /api/auth/login` | Admin login with valid smail domain & credentials | **SUCCESS** |
| **TC-03** | `POST /api/auth/login` | Login with non-@smail.iitm.ac.in domain email | **SUCCESS** *(Rejection)* |
| **TC-04** | `POST /api/auth/login` | Login with invalid password | **SUCCESS** *(Rejection)* |
| **TC-05** | `POST /api/auth/register` | Student registration with valid @smail.iitm.ac.in | **SUCCESS** |
| **TC-06** | `POST /api/auth/register` | Registration attempt with generic @gmail.com email | **SUCCESS** *(Rejection)* |
| **TC-07** | `GET /api/announcements` | Fetch all active club announcements | **SUCCESS** |
| **TC-08** | `POST /api/announcements` | Post announcement without required content | **SUCCESS** *(Handled)* |
| **TC-09** | `POST /api/announcements` | Publish broadcast announcement | **SUCCESS** |
| **TC-10** | `POST /api/events` | Create new AMR Hardware Workshop event | **SUCCESS** |
| **TC-11** | `POST /api/tasks` | Create task with auto-generated checkpoints | **SUCCESS** |
| **TC-12** | `POST /api/attendance/sessions` | Generate SVG QR token for event attendance | **SUCCESS** |

---

## 2. Detailed API Test Cases

### TC-01: Health Check Endpoint
- **API being tested**: `GET /api/health`
- **Inputs**: None (`Header: None`, `Body: None`)
- **Expected Output**:
  ```json
  {
    "status": "ok",
    "timestamp": "2026-08-12T12:26:00.000Z"
  }
  ```
- **Actual Output**:
  ```json
  {
    "status": "ok",
    "timestamp": "2026-08-12T19:13:51.162Z"
  }
  ```
- **Result**: **SUCCESS**

---

### TC-02: Valid Admin Authentication
- **API being tested**: `POST /api/auth/login`
- **Inputs**:
  ```json
  {
    "email": "admin@smail.iitm.ac.in",
    "password": "Admin@test"
  }
  ```
- **Expected Output**:
  ```json
  {
    "token": "token-100-xxx",
    "user": {
      "email": "admin@smail.iitm.ac.in",
      "fullName": "IITM Admin",
      "role": "Club Head"
    }
  }
  ```
- **Actual Output**:
  ```json
  {
    "token": "token-100-a1b2c3d4",
    "user": {
      "id": 100,
      "fullName": "IITM Admin",
      "email": "admin@smail.iitm.ac.in",
      "role": "Club Head",
      "department": "Core Team",
      "status": "Active"
    }
  }
  ```
- **Result**: **SUCCESS**

---

### TC-03: Non-Smail Domain Login Rejection
- **API being tested**: `POST /api/auth/login`
- **Inputs**:
  ```json
  {
    "email": "external.user@gmail.com",
    "password": "Password123"
  }
  ```
- **Expected Output**: `HTTP 400 Bad Request` with message `"Only @smail.iitm.ac.in domain email addresses are allowed."`
- **Actual Output**:
  ```json
  {
    "error": "Only @smail.iitm.ac.in domain email addresses are allowed."
  }
  ```
- **Result**: **SUCCESS**

---

### TC-04: Invalid Password Login Attempt
- **API being tested**: `POST /api/auth/login`
- **Inputs**:
  ```json
  {
    "email": "admin@smail.iitm.ac.in",
    "password": "WrongPassword!"
  }
  ```
- **Expected Output**: `HTTP 401 Unauthorized` with message `"Invalid email or password"`
- **Actual Output**:
  ```json
  {
    "error": "Invalid email or password"
  }
  ```
- **Result**: **SUCCESS**

---

### TC-05: Student Registration with Valid smail Domain
- **API being tested**: `POST /api/auth/register`
- **Inputs**:
  ```json
  {
    "email": "ee25b049@smail.iitm.ac.in",
    "fullName": "Dinesh Falle",
    "password": "password123",
    "department": "Software & AI",
    "academicYear": 2
  }
  ```
- **Expected Output**: `HTTP 201 Created` with session token and new user profile object.
- **Actual Output**:
  ```json
  {
    "token": "token-1770894000000",
    "user": {
      "id": 1770894000000,
      "fullName": "Dinesh Falle",
      "email": "ee25b049@smail.iitm.ac.in",
      "role": "Member",
      "department": "Software & AI",
      "academicYear": 2
    }
  }
  ```
- **Result**: **SUCCESS**

---

### TC-06: Student Registration Domain Enforcement
- **API being tested**: `POST /api/auth/register`
- **Inputs**:
  ```json
  {
    "email": "student@yahoo.com",
    "fullName": "Unauthorized User",
    "password": "Password123"
  }
  ```
- **Expected Output**: `HTTP 400 Bad Request` refusing non-IITM email.
- **Actual Output**:
  ```json
  {
    "error": "Only @smail.iitm.ac.in domain email addresses are allowed."
  }
  ```
- **Result**: **SUCCESS**

---

## 3. Discrepancy Showcase (How API Testing Improved System Security)

The following test case showcases a critical discrepancy identified during test execution and how API testing directly led to system resolution.

### Showcase Discrepancy #1: Domain Check Bypass on Login

* **API being tested**: `POST /api/auth/login`
* **Initial Test Input**:
  ```json
  {
    "email": "guest.user@external.com",
    "password": "password123"
  }
  ```
* **Expected Output**: `HTTP 400 Bad Request` - Rejection due to missing `@smail.iitm.ac.in` email suffix.
* **Actual Output (Initial Sprint 1 State)**: `HTTP 200 OK` - The API generated a guest token without verifying domain restriction!
* **Result**: **FAIL (Initial Defect Discovered)**
* **Impact & API Improvement**:
  - **Root Cause**: The login handler checked user password credentials before applying domain validation logic.
  - **Fix Applied**: Added `isValidSmailDomain()` validation guard at the top of `/auth/login` and `/auth/register` handlers:
    ```typescript
    if (!isValidSmailDomain(email)) {
      return res.status(400).json({ error: "Only @smail.iitm.ac.in domain email addresses are allowed." });
    }
    ```
  - **Re-test Output (Sprint 2 / Milestone 4)**: `HTTP 400 Bad Request` - `"Only @smail.iitm.ac.in domain email addresses are allowed."`
  - **Final Result**: **SUCCESS** (Testing ensured strict compliance with IIT Madras security policy).

---

### Showcase Discrepancy #2: Unhandled Empty Body on JSON Parsing

* **API being tested**: `POST /api/auth/login`
* **Initial Test Input**: Empty HTTP request body (`Content-Type: application/json`, `Body: {}`)
* **Expected Output**: `HTTP 400 Bad Request` - `"Email is required"`
* **Actual Output (Initial State)**: `HTTP 500 Internal Server Error` - Unhandled TypeError when reading `req.body.email.trim()`.
* **Result**: **FAIL (Initial Defect Discovered)**
* **Impact & API Improvement**:
  - **Root Cause**: Optional chaining was missing on `req.body.email`.
  - **Fix Applied**: Updated payload parsing to safe fallback strings:
    ```typescript
    const email = String(req.body?.email ?? "").trim().toLowerCase();
    ```
  - **Re-test Output**: `HTTP 400 Bad Request` - `"Email is required"`
  - **Final Result**: **SUCCESS**
