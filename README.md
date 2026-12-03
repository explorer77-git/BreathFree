<div align="center">

# BreathFree
### Personal Health Monitoring & Smoking-Awareness Platform

A full-stack project that brings together personal health assessments, live device readings, machine-learning-based health-impact estimation, and progress history.

</div>

---

## Overview

**BreathFree** is an educational health-awareness application designed to help users record health and smoking-related information, review a project-generated health-impact estimate, and follow changes across assessments.

The application brings several parts of the experience into one workspace:

- Account creation and login
- A guided, multi-step health assessment
- Live monitoring interface for connected device readings
- A personal report with a project-defined Health Impact Index
- Assessment history for reviewing previous submissions
- Smoking-related information, financial impact estimates, and a quit-smoking recovery timeline

> **Important:** BreathFree is an educational prototype, not a medical device or a clinically validated risk calculator. Its Health Impact Index is a project-defined model output, not a diagnosis. Do not use it to make medical decisions; consult a qualified healthcare professional for medical advice.

## User journey

The screenshots below show the main user journey, using a small selection of screens rather than every intermediate step.

### 1. Sign in

Users enter the application through the login screen.

![BreathFree login screen](docs/screenshots/01-login.jpeg)

### 2. Complete a health assessment

The guided assessment collects personal information and relevant smoking, cardiovascular, respiratory, device, and laboratory inputs. Before saving, users can review the information they entered.

![Assessment review screen](docs/screenshots/02-assessment-review.jpeg)

### 3. View the personal health report

After an assessment is submitted, the report displays the project's estimated Health Impact Index and a summary of the assessment.

![Personal health report](docs/screenshots/03-personal-health-report.jpeg)

The report also presents supporting sections such as cardiovascular measurements, smoking statistics, and estimated financial impact.

![Report metrics](docs/screenshots/04-report-metrics.jpeg)

### 4. Track assessment history

Saved assessments appear in the history area so users can revisit previous records and compare progress over time.

![Assessment history](docs/screenshots/05-assessment-history.jpeg)

### 5. Explore the recovery timeline

The report includes an educational timeline describing commonly discussed recovery milestones after quitting smoking.

![Recovery timeline](docs/screenshots/06-recovery-timeline.jpeg)

## Main features

| Area | What it does |
|---|---|
| Authentication | Sign-up and login screens for user access |
| Health assessment | Seven-step workflow covering personal, smoking, live-monitoring, cardiovascular, respiratory, laboratory, and review sections |
| Live monitoring | Workspace entry point for connected-device readings |
| Personal report | Displays a model-generated, project-defined Health Impact Index and health-input summaries |
| Assessment history | Stores assessment records and provides timeline, charts, and comparison views |
| Smoking awareness | Shows smoking statistics, estimated costs, and a recovery timeline |
| Suggestions | Dedicated area for personalized educational suggestions |
| PDF report | Report screen includes a PDF download action |

## Technology stack

The repository is organized into three main parts:

- **Frontend:** React, Vite, JavaScript/TypeScript JSX components, and Axios
- **Backend:** Node.js, Express, MongoDB, and Mongoose
- **Machine learning:** Python-based model workflow using the NHANES 2011–2012 dataset and a Gradient Boosting model artifact

The ML component includes a prepared dataset, training and test scripts, model-comparison outputs, feature-importance/prediction files, and a saved model. Refer to the `Ml_BreathFree/` directory for the implementation details.

## Repository structure

```text
BreathFree/
├── BreathFree_Backend_Phase1/
│   └── Backend/
│       ├── src/
│       ├── package.json
│       ├── package-lock.json
│       └── .env.example
├── Frontend/
│   ├── src/
│   ├── package.json
│   └── ...
├── Ml_BreathFree/
│   ├── app.py
│   ├── train_model.py
│   ├── test.py
│   ├── data/
│   └── models/
├── docs/
│   └── screenshots/
└── README.md
```

## Getting started

### Prerequisites

Install the following before running the project:

- Node.js (version 20 or later for the backend)
- npm
- MongoDB (local installation or a MongoDB connection string)
- Python 3 and pip for the machine-learning component

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd BreathFree
```

### 2. Configure the backend

```bash
cd BreathFree_Backend_Phase1/Backend
npm install
```

Create a local `.env` file by copying `.env.example`, then set your own MongoDB connection string and a strong JWT secret. Keep `.env` private; it must not be committed to GitHub.

Example variables (use your own secret values):

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/breathfree
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
FRONTEND_ORIGIN=http://localhost:5173
```

Start the backend in development mode:

```bash
npm run dev
```

### 3. Start the frontend

Open a second terminal from the repository root:

```bash
cd Frontend
npm install
npm run dev
```

Vite normally prints the local development URL in the terminal. Open the URL it displays (commonly `http://localhost:5173`).

### 4. Machine-learning component

The `Ml_BreathFree/` directory contains the Python ML application, training/testing scripts, dataset, and saved model. Review the imports in `app.py`, `train_model.py`, and `test.py` to identify the required Python packages, then install those dependencies in a virtual environment before running the relevant script. The ML service's exact run command and integration URL should be taken from the current source configuration.

## Dataset and model note

The machine-learning component uses data associated with **NHANES 2011–2012**. Dataset use and redistribution must follow the original source's terms. The project's Health Impact Index and its model output are experimental and should not be interpreted as a clinically validated score.

## Security and privacy

- Never commit `.env` files, database credentials, JWT secrets, access tokens, or personal health records.
- Use `.env.example` only for placeholder configuration values.
- Use synthetic or properly de-identified data in public demonstrations.
- Review dataset licensing and privacy requirements before redistributing data.

## Current project status

This repository represents an academic/software prototype. Features that depend on physical sensors, live readings, model serving, or external services may require the corresponding hardware and services to be configured locally.

## Contributing

Contributions and suggestions are welcome. For a change, create a branch, make the update, test the affected component, and open a pull request describing the change.

## License

No license is specified yet. Add a `LICENSE` file before presenting the repository as open source or granting reuse permissions.
