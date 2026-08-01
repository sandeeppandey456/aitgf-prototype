# AITGF — AI-IC Trust and Governance Framework Prototype

[![Python 3.8+](https://img.shields.io/badge/Python-3.8+-3776AB?style=flat&logo=python&logoColor=white)](https://www.python.org/)
[![React 18](https://img.shields.io/badge/React-18-61DAFB?style=flat&logo=react&logoColor=black)](https://react.dev/)
[![Vite 5](https://img.shields.io/badge/Vite-5-646CFF?style=flat&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Flask 3](https://img.shields.io/badge/Flask-3.0+-000000?style=flat&logo=flask&logoColor=white)](https://flask.palletsprojects.com/)
[![SQLite](https://img.shields.io/badge/SQLite-3-003B57?style=flat&logo=sqlite&logoColor=white)](https://www.sqlite.org/)

An academic research prototype developed for post-doctoral research in Corporate Communication:  
**Researcher:** Dr. Mehrazun Neesa Haque (Post-Doctoral Fellow, ICSSR 2023)  
**Affiliation:** Department of Journalism & Mass Communication, Banaras Hindu University (BHU)

---

## Overview

The **AI-IC Trust and Governance Framework (AITGF)** measures employee trust and governance compliance in AI-mediated internal corporate communications. 

### Key Features
1. **Multi-Role User Journeys**:
   - **Communication Manager**: Publish internal messages, assign Human Oversight Policy (HOP) tiers (A/B/C), select AI roles (AI-Assisted vs Human-Led), and set priorities.
   - **Employee**: Read department messages, evaluate communication across 3 core dimensions (Clarity, Authenticity, Actionability), and attach qualitative reaction tags.
   - **Academic Observer**: Explore live analytics and audit logs in read-only research mode.

2. **AITS Score Calculation Engine**:
   Evaluates employee trust on a 1.0 – 10.0 scale using the formula:
   $$\text{AITS} = \text{Round}\left(\left(\frac{\text{Clarity} + \text{Authenticity} + \text{Actionability} - 3}{6}\right) \times 9 + 1, 1\right)$$

3. **Automated Risk Alerts & Governance Audit**:
   Any communication receiving an average AITS score below **5.0** automatically triggers a red **Risk Alert** banner and logs the message into the **Governance Audit Archive** for mandatory human oversight.

4. **Voice-IC Pulse Dashboard**:
   Real-time analytical modules powered by Recharts:
   - **Panel 1**: KPI Overview & 7-Day AITS Trend Line Chart
   - **Panel 2**: Category Analytics Bar Chart (HR Update, Policy, Operational, Crisis, Editorial, Team)
   - **Panel 3**: Communication Risk Alerts List
   - **Panel 4**: HOP Tier Distribution Donut Chart (Tier A, Tier B, Tier C)
   - **Panel 5**: AI-Assisted vs Human-Led Proportional Split
   - **Panel 6**: Qualitative Micro-Reaction Tag Snapshot

5. **Field Research CSV Data Export**:
   One-click download of raw evaluation logs for quantitative academic analysis (`aitgf_research_ratings_export.csv`).

---

## Human Oversight Policy (HOP) Tiers

| Tier | Name | Description |
| :--- | :--- | :--- |
| **Tier A** | **AI Autonomous** | Routine, operational updates generated automatically within pre-validated templates. |
| **Tier B** | **AI Assisted, Human Approved** | Content generated with AI tools; mandatory review and authorization by communication leads. |
| **Tier C** | **Human Led Only** | High-impact, crisis, policy, or sensitive communications authored entirely by humans. |

---

## System Requirements & Prerequisites

- **Python**: Version `3.8` or higher
- **Node.js**: Version `18.0` or higher
- **Package Managers**: `pip` (Python) and `npm` (Node.js)

---

## Installation & Setup

### 1. Clone or Extract Repository
```bash
git clone https://github.com/YOUR_USERNAME/aitgf-prototype.git
cd aitgf-prototype
```

### 2. Backend Setup
```bash
cd backend
python -m pip install -r requirements.txt
python seed.py
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
```

---

## Running the Application Locally

### Option 1: One-Click Launcher (Recommended for Windows)
Simply double-click [debug.bat](file:///c:/Users/Sandeep/Documents/BHU_project/debug.bat) or run from terminal:
```cmd
debug.bat
```
- Spawns backend (port 5000) and frontend (port 3000) in separate terminal windows.
- Pressing any key in the main prompt cleanly stops both servers and closes the windows.

### Option 2: Manual Execution

**Terminal 1 — Start Backend Server**:
```bash
cd backend
python app.py
```
*(Runs REST API server on `http://127.0.0.1:5000`)*

**Terminal 2 — Start Frontend Server**:
```bash
cd frontend
npx vite
```
*(Runs Web Application on `http://localhost:3000`)*

---

## Running Automated Tests

To execute the automated backend unit & API integration test suite:
```bash
cd backend
python test_backend.py
```

---

## Data Persistence Guide

### 1. Local Persistence (Default)
When running locally via `debug.bat` or `python app.py`, data is automatically stored in `backend/aitgf.db`. All messages, ratings, and flags **stay saved permanently** across sessions, browser restarts, and machine reboots.

### 2. Cloud Persistence on Vercel (Optional)
To enable persistent database storage across sessions on Vercel:
1. Create a free hosted SQLite database on [Turso](https://turso.tech/).
2. Seed your Turso DB using `python seed.py`.
3. Add two Environment Variables in your Vercel Project Settings:
   - `TURSO_DATABASE_URL` = `libsql://your-db-name.turso.io`
   - `TURSO_AUTH_TOKEN` = `your-turso-auth-token`
4. The backend automatically switches to your persistent cloud database!

---

## Project Structure

```text
BHU_project/
├── backend/
│   ├── app.py              # Flask REST API server & endpoints
│   ├── seed.py             # Pre-loaded academic sample data (10 messages)
│   ├── schema.sql          # SQLite database schema
│   ├── test_backend.py     # Automated backend unit tests
│   └── requirements.txt    # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── components/     # React screen components (Screens 1 - 5)
│   │   │   ├── WelcomeScreen.jsx
│   │   │   ├── PostMessageScreen.jsx
│   │   │   ├── EmployeeFeedScreen.jsx
│   │   │   ├── PulseDashboardScreen.jsx
│   │   │   └── GovernanceAuditScreen.jsx
│   │   ├── App.jsx         # Navigation & state manager
│   │   ├── index.css       # Academic color system & visual design
│   │   └── main.jsx        # React DOM entrypoint
│   ├── index.html
│   ├── vite.config.js
│   └── package.json        # Frontend dependencies
├── debug.bat               # Windows launcher & process manager
├── vercel.json             # Vercel deployment configuration
├── .gitignore
└── README.md
```

---

## Academic Citation & License

This software is an academic prototype created for field research under the **Indian Council of Social Science Research (ICSSR)** Post-Doctoral Fellowship (2023), Department of Journalism & Mass Communication, Banaras Hindu University (BHU).
