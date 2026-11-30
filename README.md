
# Churn Predict Frontend

Modern customer churn prediction dashboard built with Next.js, TypeScript, and Tailwind CSS, integrated with a FastAPI Machine Learning backend.

## Overview

This application provides a web interface for predicting customer churn using a Machine Learning model.

Users can enter customer information, contracted services, and billing details to receive a churn probability and classification.

The frontend communicates with a FastAPI backend through a Next.js API Route Handler.

## Tech Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- Vitest
- React Testing Library
- Docker

Backend technologies:

- Python
- FastAPI
- Scikit-learn
- Docker

## Features

- Customer churn prediction form with 19 fields
- Client-side validation
- Automatic handling of dependent services
- Integration with FastAPI
- Prediction probability and risk classification
- Loading and error states
- Responsive interface
- Automated frontend tests
- Docker support

## Project Structure

```text
src/
├── app/
│   ├── api/
│   │   └── predict/
│   │       └── route.ts
│   ├── page.tsx
│   ├── layout.tsx
│   └── globals.css
├── components/
│   └── prediction/
│       ├── PredictionForm.tsx
│       ├── PredictionForm.test.tsx
│       ├── PredictionResult.tsx
│       └── PredictionResult.test.tsx
├── hooks/
│   ├── useChurnPrediction.ts
│   └── useChurnPrediction.test.ts
├── services/
│   ├── predictionService.ts
│   └── predictionService.test.ts
└── types/
    └── prediction.ts
```

## Running Locally

### Requirements

- Node.js compatible with Next.js 16
- npm
- FastAPI backend running locally

### Installation

```bash
npm ci
```

### Environment Variables

Create a `.env.local` file in the project root:

```dotenv
FASTAPI_BASE_URL=http://localhost:8000
```

This variable defines the backend URL used by the Next.js API Route Handler.

### Start Development Server

```bash
npm run dev
```

Open:

http://localhost:3000

The backend must be available at the configured address for predictions to work.

## Running Tests

Run automated tests:

```bash
npm test
```

Run tests in watch mode:

```bash
npm run test:watch
```

Generate a coverage report:

```bash
npm run test:coverage
```

The initial automated test suite includes 29 tests covering API communication, prediction state management, form validation, and result presentation.

## Production Build

Build the application:

```bash
npm run build
```

Start the production server:

```bash
npm run start
```

## Docker

The frontend includes a multi-stage Dockerfile using Next.js standalone output.

Build the image:

```bash
docker build -t churn-predict-frontend:local .
```

The application runs on port `3000` inside the container.

For the complete application, use Docker Compose to run the frontend and FastAPI backend together.

## Full Application with Docker Compose

The Docker Compose configuration is maintained locally and is not stored in a separate Git repository.

The following example demonstrates how to reproduce this infrastructure.

### 1. Directory Structure

Clone or place the frontend and backend repositories in the same parent directory:

```text
workspace/
├── churn-predict-frontend/
├── churn-predict-ml/
└── churn-predict-infra/
    └── compose.yaml
```

The frontend and backend repositories contain their respective Dockerfiles.

Create the infrastructure directory manually:

```bash
mkdir -p churn-predict-infra
```

### 2. Machine Learning Model

The backend requires the trained model artifact:

```text
churn-predict-ml/models/churn_logistic_regression.joblib
```

The model file is mounted into the backend container as a read-only volume.

If the model is not available locally, it must be generated through the backend training workflow or obtained from an authorized source before running predictions.

The Docker Compose example does not train or download the model automatically.

### 3. Create compose.yaml

Inside `churn-predict-infra/`, create a `compose.yaml` file:

```yaml
services:
  churn-api:
    build:
      context: ../churn-predict-ml
      dockerfile: Dockerfile
    container_name: churn-predict-api
    ports:
      - "8000:8000"
    environment:
      CHURN_MODEL_PATH: /app/models/churn_logistic_regression.joblib
    volumes:
      - ../churn-predict-ml/models:/app/models:ro
    restart: unless-stopped
    networks:
      - churn-network

  frontend:
    build:
      context: ../churn-predict-frontend
      dockerfile: Dockerfile
    container_name: churn-predict-frontend
    ports:
      - "3000:3000"
    environment:
      NODE_ENV: production
      FASTAPI_BASE_URL: http://churn-api:8000
    depends_on:
      - churn-api
    restart: unless-stopped
    networks:
      - churn-network

networks:
  churn-network:
    driver: bridge
```

### 4. Start the Application

From the infrastructure directory:

```bash
docker compose config
docker compose up -d --build
```

Check container status:

```bash
docker compose ps
```

Services:

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| FastAPI | http://localhost:8000 |
| API documentation | http://localhost:8000/docs |

The frontend communicates with the backend through the Docker network using:

```text
http://churn-api:8000
```

The browser accesses the frontend through `localhost:3000`.

### 5. Validate the Integration

Check the backend:

```bash
curl -i http://localhost:8000/health
```

Expected HTTP status:

```text
200 OK
```

Check the Next.js API proxy:

```bash
curl -i -X POST http://localhost:3000/api/predict \
  -H "Content-Type: application/json" \
  -d '{}'
```

Expected HTTP status:

```text
422 Unprocessable Entity
```

This response is expected because the prediction endpoint requires 19 customer fields.

To validate model inference, open the frontend and submit a complete, valid customer profile.

### 6. View Logs

```bash
docker compose logs -f frontend
```

```bash
docker compose logs -f churn-api
```

### 7. Stop the Application

```bash
docker compose down
```

### Important Notes

- The backend requires the trained `.joblib` model.
- The infrastructure directory is local and is not a Git repository.
- The Compose configuration assumes both projects are in sibling directories.
- Ports `3000` and `8000` must be available.
- `depends_on` controls startup order but does not guarantee backend readiness.
- The example is intended for local development and demonstration, not hardened production deployment.

## Architecture

```text
Browser
   |
   v
Next.js Frontend
   |
   v
Next.js API Route Handler
   |
   v
FastAPI Backend
   |
   v
Machine Learning Model
   |
   v
Churn Probability and Classification
```

## License

Refer to the repository's license information, if provided.
