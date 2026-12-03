# BreathFree Backend — Phase 1

Node.js + Express + MongoDB backend for the finalized BreathFree frontend.

## What is included

- JWT authentication
- Password hashing with bcrypt
- User profile API
- Longitudinal assessment storage
- Baseline assessment detection
- Latest/history assessment APIs
- Assessment validation
- Health Impact Score fields reserved for Flask/ML integration
- Helmet, CORS and auth rate limiting
- Health-check endpoint

## Architecture

React frontend → Node/Express → MongoDB

The Flask ML service is intentionally **not connected yet**. Node will later send the approved ML feature vector to Flask, receive the Gradient Boosting prediction, then save the returned score to the assessment document.

## 1. Requirements

- Node.js 20+
- MongoDB local instance or MongoDB Atlas

## 2. Install

```bash
npm install
```

## 3. Environment

Copy `.env.example` to `.env` and set:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/breathfree
JWT_SECRET=use-a-long-random-secret-here
JWT_EXPIRES_IN=7d
FRONTEND_ORIGIN=http://localhost:5173
```

Never commit `.env`.

## 4. Start MongoDB

If MongoDB is installed locally, start the MongoDB service. Alternatively, use a MongoDB Atlas connection string in `MONGODB_URI`.

## 5. Run

Development:

```bash
npm run dev
```

Production-style:

```bash
npm start
```

Health check:

```text
GET http://localhost:5000/api/health
```

## API

### Authentication

```text
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me
```

Register body:

```json
{
  "name": "Demo User",
  "email": "demo@example.com",
  "password": "StrongPassword123"
}
```

### Profile

Requires `Authorization: Bearer <token>`.

```text
GET /api/profile
PUT /api/profile
```

### Assessments

Requires `Authorization: Bearer <token>`.

```text
POST   /api/assessments
GET    /api/assessments
GET    /api/assessments/latest
GET    /api/assessments/baseline
GET    /api/assessments/:id
DELETE /api/assessments/:id
```

An assessment is always stored as a separate historical record. The first assessment is marked `isBaseline: true`.

## Assessment data contract

The backend matches the finalized frontend terminology:

- Personal: age, sex, height, weight, BMI
- Smoking: status, cigarettes/day, smoking start age, duration, quit attempts, motivation
- Device/cardiovascular: heart rate, systolic BP, diastolic BP
- Respiratory: FEV1, FVC, FEV1/FVC, PEF
- Laboratory: total cholesterol
- Monitoring: SpO2

`SpO2` is stored for monitoring/history but is not treated as a current ML input.

## ML integration — next phase

The assessment currently stores:

```text
healthImpactScore: null
healthImpactCategory: null
healthScoreSource: "pending"
```

After Flask integration:

```text
React
  ↓
POST /api/assessments
  ↓
Node validates + stores assessment
  ↓
Node sends ML-ready features to Flask
  ↓
Gradient Boosting model
  ↓
score 0–100
  ↓
Node updates assessment
  ↓
React displays result
```

The frontend must not calculate the ML score locally.
