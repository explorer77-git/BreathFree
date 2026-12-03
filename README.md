# BreathFree – Health Monitoring and Machine Learning

BreathFree is a full-stack health monitoring project that uses machine learning to analyze smoking-related and other health indicators from NHANES 2011–2012 data.

The project combines a React frontend, Node.js backend, MongoDB database, and Python-based machine learning module to present health-related insights through an experimental Health Impact Index.

> **Disclaimer:** The Health Impact Index is an experimental, project-defined score for educational and research purposes. It is not a clinically validated measure and must not be used for medical diagnosis or treatment decisions.

## Features

- Analysis of smoking-related and health indicators.
- Experimental Health Impact Index (0–100).
- Machine learning model for health-related prediction.
- React-based user interface.
- Node.js and Express backend.
- MongoDB database integration.

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Machine Learning | Python, Scikit-learn |
| Model Storage | Joblib |
| Dataset | NHANES 2011–2012 |

## Project Structure

```text
BreathFree/
│
├── Frontend/
│   └── React + Vite application
│
├── BreathFree_Backend_Phase1/
│   └── Backend/
│       ├── src/
│       ├── package.json
│       └── .env.example
│
├── Ml_BreathFree/
│   ├── data/
│   ├── models/
│   ├── app.py
│   ├── train_model.py
│   └── test.py
│
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Node.js (version 20 or later)
- npm
- Python
- MongoDB
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/explorer77-git/BreathFree.git
cd BreathFree
```

### 2. Frontend Setup

```bash
cd Frontend
npm install
npm run dev
```

### 3. Backend Setup

```bash
cd BreathFree_Backend_Phase1/Backend
npm install
```

Create a `.env` file using `.env.example` and configure your local MongoDB connection and application secrets.

Start the backend:

```bash
npm run dev
```

### 4. Machine Learning Setup

Open the `Ml_BreathFree` directory and configure a Python environment.

Install the dependencies specified by the project's dependency file, if provided, before running the relevant Python scripts.

## Dataset

This project uses NHANES 2011–2012 data for analyzing selected health indicators.

Refer to the relevant NHANES documentation for dataset details, variable definitions, and usage information.

## Important Note

BreathFree is an educational and research project. Its predictions and experimental Health Impact Index are not substitutes for professional medical advice, clinical evaluation, or diagnosis.

## Repository

GitHub: https://github.com/explorer77-git/BreathFree

## Author

Developed as an academic full-stack and machine learning project.