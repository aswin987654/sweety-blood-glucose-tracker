# Sweety – Blood Glucose Tracker

A full-stack blood glucose tracking application built with React, Node.js, Express, and PostgreSQL. Sweety allows users to record daily glucose readings, review trends, and monitor their glucose statistics through a simple dashboard.

## Features

### Authentication
- User registration and login
- Password hashing with bcrypt
- JWT-based authentication
- Protected API endpoints
- User-specific data access

### Blood Glucose Tracking
- Add, edit, view, and delete readings
- Four daily reading slots:
  - Morning
  - After breakfast
  - After lunch
  - After dinner
- Reading validation (40–600 mg/dl)
- Prevents duplicate readings for the same slot and date
- Maximum of four readings per day
- Prevents future-dated readings
- Paginated reading history

### Reports and Analytics
- Daily glucose report
- Month-to-date report
- Previous full-month report
- Highest, lowest, and average glucose values
- Total reading count
- Glucose trend chart

### Additional Features
- Responsive React interface
- Loading states and notifications
- Automated backend and frontend tests
- PostgreSQL Docker Compose setup
- Demo account and sample data

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, React Router |
| UI and charts | CSS, Recharts, Sonner |
| Backend | Node.js, Express |
| Database | PostgreSQL |
| Authentication | JWT, bcrypt |
| API client | Axios |
| Backend testing | Jest, Supertest |
| Frontend testing | Vitest, React Testing Library |
| Code quality | ESLint |
| Containerization | Docker, Docker Compose |

## Project Structure

```text
sweety/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
│
├── server/
│   ├── docker/
│   │   └── 01-create-test-db.sql
│   ├── src/
│   │   ├── db/
│   │   │   ├── migrate.js
│   │   │   ├── schema.sql
│   │   │   └── seed.js
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── validators/
│   │   ├── utils/
│   │   ├── app.js
│   │   ├── config.js
│   │   └── server.js
│   ├── tests/
│   ├── .env.example
│   └── package.json
│
├── docker-compose.yml
└── .gitignore
```

## Prerequisites

Install the following:

- Node.js and npm
- Docker Desktop
- Git

Docker Compose is used to run PostgreSQL locally.

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/aswin987654/sweety-blood-glucose-tracker.git
cd sweety-blood-glucose-tracker
```

### 2. Start PostgreSQL

From the project root:

```bash
docker compose up -d
```

PostgreSQL will be available on port `5433` on your machine.

The Docker configuration creates:
- `sweety` – application database
- `sweety_test` – test database

Check the database container:

```bash
docker compose ps
```

### 3. Configure the backend

```bash
cd server
cp .env.example .env
```

Configure `server/.env` for the Docker database:

```env
PORT=4000
DATABASE_URL=postgres://sweety:sweety@localhost:5433/sweety
TEST_DATABASE_URL=postgres://sweety:sweety@localhost:5433/sweety_test
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
APP_TIMEZONE=Asia/Kolkata
CLIENT_ORIGIN=http://localhost:5173
```

Use a unique secret for your local environment. These Docker database credentials are for local development only.

### 4. Install backend dependencies and initialize the database

From the `server` directory:

```bash
npm install
npm run db:migrate
npm run db:seed
```

The seed command creates a demo account and sample glucose readings.

**Note:** Running the seed command again resets the existing demo account and its readings.

### 5. Start the backend

```bash
npm run dev
```

The API runs at:

```text
http://localhost:4000
```

Health check:

```text
http://localhost:4000/api/health
```

### 6. Configure and start the frontend

Open a second terminal:

```bash
cd sweety-blood-glucose-tracker/client
cp .env.example .env
npm install
npm run dev
```

The frontend runs at:

```text
http://localhost:5173
```

Open the application in your browser.

## Demo Account

| Field | Value |
|---|---|
| Email | demo@sweety.app |
| Password | Demo@1234 |

The demo account is created by the database seed script.

## API Endpoints

All reading and reporting endpoints require JWT authentication.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Log in |
| GET | `/api/auth/me` | Get authenticated user |

### Readings

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/readings` | List readings |
| POST | `/api/readings` | Create a reading |
| PUT | `/api/readings/:id` | Update a reading |
| DELETE | `/api/readings/:id` | Delete a reading |

Reading history supports pagination using `page` and `limit` query parameters. A `date` parameter can be used to filter readings.

### Reports

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/reports/daily` | Daily report |
| GET | `/api/reports/month-to-date` | Current month report |
| GET | `/api/reports/monthly` | Previous full-month report |
| GET | `/api/reports/trend` | Glucose trend data |

Report endpoints accept a `date` query parameter.

## Running Tests

### Backend tests

```bash
cd server
npm test
```

### Frontend tests

```bash
cd client
npm run test:run
```

### Frontend lint

```bash
npm run lint
```

### Production build

```bash
npm run build
```

## Stopping the Application

Stop the frontend and backend processes using `Ctrl + C`.

Stop PostgreSQL:

```bash
docker compose down
```

The named Docker volume preserves database data. To remove the database volume and its stored data as well:

```bash
docker compose down -v
```

**Warning:** The second command permanently deletes the Docker database volume.

## Assumptions and Design Decisions

- Glucose readings are stored in mg/dl.
- Each user can record at most one reading for each slot on a given date.
- A maximum of four readings is allowed per user per day.
- Readings must be whole numbers between 40 and 600 mg/dl.
- Future-dated readings are not permitted.
- Users can access only their own readings and reports.
- PostgreSQL enforces important data constraints in addition to application-level validation.
- The application uses JWT authentication for protected operations.

## Future Improvements

The long-term vision for Sweety is to evolve from a personal blood glucose tracker into a scalable, multi-tenant healthcare management platform.

### 1. UI/UX Enhancements
- Modern dashboard with improved information hierarchy and navigation.
- More interactive charts and glucose trend visualizations.
- Responsive layouts and improved mobile experience.
- Light and dark themes with accessibility improvements.

### 2. Role-Based Access Control (RBAC)
- Introduce patient, doctor, clinic administrator and super administrator roles.
- Implement granular, permission-based access control.
- Restrict access to patient records based on assigned roles and relationships.
- Provide dedicated dashboards for different user roles.

### 3. Multi-Tenant Architecture
- Support multiple hospitals, clinics and healthcare organizations.
- Isolate users, patient records and reports at the tenant level.
- Introduce organization-level administration and configuration.
- Implement tenant-aware authentication, authorization and database queries.

### 4. Doctor–Patient Management
- Allow doctors to manage assigned patients.
- Provide access to patient glucose history and reports based on permissions.
- Add clinical notes and patient-specific observations.
- Enable doctor–patient associations and assignment management.

### 5. Security and Auditability
- Maintain audit logs for sensitive patient-record operations.
- Strengthen authentication and session management.
- Introduce granular authorization policies.
- Improve data protection and tenant isolation.

### 6. Advanced Analytics and Reporting
- Generate downloadable PDF and CSV reports.
- Provide longitudinal glucose trend analysis.
- Add configurable reporting periods and filters.
- Support organization-level analytics for authorized administrators.

### 7. Notifications and Reminders
- Configurable reminders for scheduled glucose readings.
- Notifications for missed readings.
- Configurable alerts for readings outside user-defined thresholds.

## Security Notes

- Environment files containing credentials and secrets are excluded from version control.
- Use `.env.example` as a configuration template.
- Change the development JWT secret before using the application outside a local environment.
- The Docker database credentials are intended only for local development.

## License

This project was developed as a Junior Full Stack Developer assignment.

## Demo Video

Watch the project walkthrough: [Sweety – Blood Glucose Tracker](https://www.loom.com/share/c8dd5c8efb88438f8d24f853e69ec7fd)
