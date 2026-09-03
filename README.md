# 🚀 Vector Stack — IIT Madras Club & CFI Operations System

> An enterprise-grade campus operations and management portal tailored for IIT Madras student organizations, Centre for Innovation (CFI) clubs, tech teams, and flagship festivals (Shaastra, Saarang, CFI Competition Teams, and Department Societies).

---

## 📑 Table of Contents
- [✨ Key Features](#-key-features)
- [🛠️ Tech Stack](#️-tech-stack)
- [🚀 Getting Started: Clone & Run Locally](#-getting-started-clone--run-locally)
  - [Prerequisites](#prerequisites)
  - [Step 1: Clone the Repository](#step-1-clone-the-repository)
  - [Step 2: Install Dependencies](#step-2-install-dependencies)
  - [Step 3: Configure Environment Variables (.env)](#step-3-configure-environment-variables-env)
  - [Step 4: Run Development Server](#step-4-run-development-server)
  - [Step 5: Production Build & Deployment](#step-5-production-build--deployment)
- [🔑 Default Demo Credentials](#-default-demo-credentials)
- [👥 Viewing & Managing Registered Users](#-viewing--managing-registered-users)
  - [Where to View Registered People](#where-to-view-registered-people)
  - [How to Delete a User Registration](#how-to-delete-a-user-registration)
- [📧 Email Service & SMTP Setup](#-email-service--smtp-setup)
- [📁 Project Directory Structure](#-project-directory-structure)
- [📄 License & Credits](#-license--credits)

---

## ✨ Key Features

### 📧 1. Private OTP Email Verification & Strict Registration
* **Domain Security**: Restricted strictly to authorized IIT Madras email domains (`@smail.iitm.ac.in` and `@iitm.ac.in`).
* **Real Email Dispatch**: 6-digit cryptographic verification codes delivered directly to the student's personal smail inbox via SMTP/Gmail Relay.
* **One-Time Registration Enforcement**: Prevents duplicate account creation. Once registered, credentials are saved to the persistent database.
* **Self-Service Password Reset**: Students can reset forgotten passwords using authenticated OTP verification codes.

### 👥 2. Members Directory & Live Roster Management
* **Real-time Member Synchronization**: View all registered students, coordinators, and leads across departments.
* **Live Database Sync**: Instant `Sync` button to pull fresh registrations from the persistent relational database.
* **Admin Deletion Controls**: Admins and Club Heads can remove registrations and prune test accounts with an irreversible safety confirmation modal.

### 🛡️ 3. Campus Role-Based Governance & Permissions
* **Tiered Role Hierarchy**: Super Admin, Club Head, Core Team Lead, Coordinator, and Member.
* **Permission Matrix**: Live functional delegation toggles without mutating user profile hierarchy.
* **Audit Ledger**: Comprehensive tracking of all administrative actions, permission shifts, and asset uploads.

### 📋 4. Task Checkpoints & Proof-of-Work Approvals
* Multi-stage milestones with sequential checkpoint dependencies.
* **Proof Submissions**: Upload image proof or URLs for physical hardware, CAD, and software deliverables.
* **Dual Sign-Off**: Coordinators and Heads review, approve, or request revisions.

### 📍 5. Dynamic QR Attendance & CSV Audits
* **Anti-Fraud QR Engine**: Dynamic rotating cryptographic QR codes refreshing every 30 seconds for specific clubs, events, or competitions.
* **Offline Attendance Sheet**: Manual roll-number check-in log for campus venues without cellular coverage.
* **CSV Export**: Instant download of official attendance audit logs with 80% certificate eligibility calculation.

### 🎖️ 6. Member Skill Verification
* Peer and lead review of technical evidence (GitHub repositories, certificates, Figma designs, and portfolio links).
* Distinct verification statuses (`Pending`, `Verified`, `Rejected`) with admin review remarks.

### 🤖 7. Vector AI Operations Copilot
* Powered by **Google Gemini AI** (`@google/genai`).
* Auto-generates task breakdowns, converts messy meeting transcripts into structured action items, and schedules timelines.

### 💬 8. Forums, Resource Archives & Competition Registries
* Domain-filtered discussions with syntax-highlighted code viewer and upvoting.
* Centralized repository for sponsorship decks, CAD models, budgets, and guidelines.
* Multi-stage competition tracking with prize pools, Google Meet room links, and team rosters.

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend UI** | React 18, TypeScript, Tailwind CSS, Lucide React, React Router v6 |
| **Backend & API** | Node.js, Express.js (`server.ts`), ESBuild |
| **Database & Persistence** | Relational In-Memory Store synced with SQLite (`node:sqlite`) |
| **Mailing Service** | Nodemailer (Gmail SMTP STARTTLS / Custom SMTP) & Resend API |
| **Artificial Intelligence** | Google Gemini API (`@google/genai`) |

---

## 🚀 Getting Started: Clone & Run Locally

If you downloaded the code from GitHub and want to run the entire project on your local computer, follow these step-by-step instructions.

### Prerequisites
Make sure you have installed:
* **Node.js** (v18.0.0 or higher recommended, Node.js 20+ supported)
* **npm** (comes with Node.js) or **yarn** / **pnpm**
* **Git** installed on your terminal

---

### Step 1: Clone the Repository
Open your terminal and clone the repository:

```bash
git clone https://github.com/<your-username>/<your-repo-name>.git
cd <your-repo-name>
```

---

### Step 2: Install Dependencies
Install all required frontend and backend npm packages:

```bash
npm install
```

---

### Step 3: Configure Environment Variables (.env)
Create a `.env` file in the root folder of the project by copying `.env.example`:

```bash
cp .env.example .env
```

Open `.env` in your text editor (e.g., VS Code) and provide your configuration:

```env
# 1. Google Gemini AI API Key (Optional: needed for AI Copilot features)
# Obtain a free key at: https://aistudio.google.com/
GEMINI_API_KEY=your_gemini_api_key_here

# 2. SMTP Email Configuration (Required for sending OTP verification emails)
# Using Gmail SMTP:
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com

# IMPORTANT: For Gmail, you MUST generate a 16-character Google App Password:
# Go to: https://myaccount.google.com/apppasswords
# (Requires 2-Step Verification enabled on your Google Account)
SMTP_PASS=xxxx xxxx xxxx xxxx

# 3. Google Sign-In (optional): create a Web application OAuth client in Google Cloud.
# Add the same Client ID to both variables, then restart the app.
GOOGLE_CLIENT_ID=your_web_client_id.apps.googleusercontent.com
VITE_GOOGLE_CLIENT_ID=your_web_client_id.apps.googleusercontent.com

# 4. Optional: Resend API Key (alternative email provider)
# RESEND_API_KEY=re_xxxxxxxxx
```

<details>
<summary>💡 <b>Click here for Gmail App Password Setup Instructions</b></summary>

1. Visit [Google Account Security](https://myaccount.google.com/security).
2. Enable **2-Step Verification** if it isn't already enabled.
3. Open [Google App Passwords](https://myaccount.google.com/apppasswords).
4. Enter an app name (e.g. `Vector Stack`) and click **Create**.
5. Copy the generated **16-character code** (e.g. `abcd efgh ijkl mnop`).
6. Paste it as `SMTP_PASS` in your `.env` file. Vector Stack automatically strips any spaces.
</details>

---

### Step 4: Run Development Server
Start the local full-stack development server:

```bash
npm run dev
```

* The app will start running on **`http://localhost:3000`**.
* Open **`http://localhost:3000`** in your web browser.
* Both the Express API (`/api/*`) and the React frontend are served concurrently through port 3000!

---

### Step 5: Production Build & Deployment
To create a production-optimized build and start the standalone server:

```bash
# 1. Build the frontend and bundle the backend
npm run build

# 2. Launch the production server
npm start
```

---

## 🔑 Default Demo Credentials

You can sign in immediately using pre-seeded accounts:

| Role | Email Address | Password |
| :--- | :--- | :--- |
| **Super Admin** | `admin@smail.iitm.ac.in` | `admin` |
| **Club Head (Tech)** | `sample.cfi@smail.iitm.ac.in` | `password123` |
| **Coordinator** | `cs23b087@smail.iitm.ac.in` | `password123` |
| **New Registration** | *Any valid `@smail.iitm.ac.in`* | *Set during sign-up* |

---

## 👥 Viewing & Managing Registered Users

### Where to View Registered People

You have **3 convenient ways** to see all registered members:

#### 1. In the Web Application UI (Recommended)
* **Club Members Roster (`/members`)**: Navigate to **"Club Members"** from the sidebar menu. Here you will see:
  - Total registered member count badge.
  - Profile cards showing Full Name, Role badge, Department, Year, and `@smail.iitm.ac.in` roll email.
  - Search bar to search by name or roll number.
  - Department filter dropdown.
  - **"Sync"** button to refresh and fetch any new registrations live from the database.
* **Role Management (`/roles`)**: Allows Club Heads to view registered coordinators and delegate fine-grained capabilities.

#### 2. Via the REST API
You can fetch all members programmatically by querying the endpoint:
```bash
curl http://localhost:3000/api/members
```

#### 3. In the SQLite Database
All registrations and hashed passwords persist in the SQLite database file: `data/vector-stack.sqlite`. You can inspect the rows via terminal:
```bash
node -e "
const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('data/vector-stack.sqlite');
console.table(db.prepare('SELECT id, full_name, email, department, role FROM users').all());
"
```

---

### How to Delete a User Registration

If you need to delete a user's registration (e.g. removing a test account or removing an inactive member):

#### Method 1: Directly from the Web UI
1. Sign in with an Admin account (e.g. `admin@smail.iitm.ac.in` / `admin`).
2. Go to **"Club Members"** (`/members`) in the sidebar.
3. Find the user card you want to delete.
4. Click the **Trash Can icon** (🗑️) located on the top-right of their card.
5. Review the details in the confirmation modal and click **"Confirm Delete"**.
6. The user, their credentials, and their sessions are permanently deleted. Their smail address can now be registered again.

#### Method 2: Via REST API
Send an HTTP `DELETE` request with the user's numeric ID:
```bash
# Delete user with ID 105
curl -X DELETE http://localhost:3000/api/members/105
```

#### Method 3: Via CLI / SQLite Command
You can run a quick one-line script to delete any user by their email address:
```bash
node -e "
const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('data/vector-stack.sqlite');
const email = 'your_student_email@smail.iitm.ac.in';
db.prepare('DELETE FROM users WHERE email = ?').run(email);
console.log('Registration deleted for:', email);
"
```

---

## 📧 Email Service & SMTP Setup

Vector Stack uses a resilient multi-provider email architecture:
1. **Gmail SMTP (Port 587 STARTTLS)**: Uses `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`, your Gmail address, and your Google App Password.
2. **Custom SMTP Relay**: Supports custom university or enterprise SMTP servers (e.g., SendGrid, Mailgun, Amazon SES).
3. **Resend HTTP API**: Fallback option when `RESEND_API_KEY` is provided.

Verification emails are dispatched using high-contrast, responsive HTML templates containing the 6-digit OTP code, 10-minute expiry timer, and security advisories.

---

## 📁 Project Directory Structure

```text
├── server.ts                       # Express backend server & API routing
├── package.json                    # Dependencies and runtime scripts
├── .env.example                    # Template for required environment variables
├── data/
│   └── vector-stack.sqlite         # Persistent relational SQLite database
├── src/
│   ├── main.tsx                    # React client entry point
│   ├── App.tsx                     # React Router routes configuration
│   ├── index.css                   # Tailwind CSS style imports
│   ├── types.ts                    # Domain interfaces and TypeScript types
│   ├── context/
│   │   └── AppContext.tsx          # Global application state & auth provider
│   ├── data/
│   │   └── mockData.ts             # Default campus seed data & club roster
│   ├── server/
│   │   ├── backendRoutes.ts        # Express REST API endpoints & email dispatch
│   │   └── relationalStore.ts      # SQLite storage engine & state synchronizer
│   ├── components/
│   │   └── layout/                 # MainLayout, Sidebar, Navbar, and Footer
│   └── pages/
│       ├── Dashboard.tsx           # Operational command dashboard
│       ├── auth/                   # Login, Registration, OTP, Password Reset, Roles
│       ├── members/                # Members Roster, Availability & Skill Proofs
│       ├── tasks/                  # Task execution, checkpoints & approvals
│       ├── attendance/             # Anti-fraud dynamic QR code & CSV reports
│       ├── announcements/          # Broadcast channels & read receipts
│       ├── events/                 # Event scheduling & venue navigation
│       ├── competitions/           # Flagship competitions & team registry
│       ├── discussions/            # Forum knowledge base & code snippets
│       ├── resources/              # Institutional document & CAD library
│       └── ai/                     # Gemini AI Operations Assistant
```

---

## 📄 License & Credits

Developed for student organization management, CFI teams, and campus festival operations at **Indian Institute of Technology Madras (IIT Madras)**.


