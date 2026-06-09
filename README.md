# Electricity Consumption Analysis System (ECAS)

Full-stack demo for tracking electricity consumption, billing with progressive slabs, JWT-secured APIs, and a React dashboard with charts.

## Prerequisites

- **Java 17+** and **Maven**
- **Node.js 18+** and **npm**
- **MongoDB** running locally on `mongodb://localhost:27017`

## MongoDB

Start MongoDB so the application can create/use database `electricity_db`.

## Backend (Spring Boot)

Maven is included via the **Maven Wrapper** (no global `mvn` install required).

```bash
cd electricity-analysis-system/backend
.\mvnw.cmd spring-boot:run
```

On Windows PowerShell, use `.\mvnw.cmd` (not `mvn`). You need **JDK 17+** and **`JAVA_HOME`** set to your JDK folder.

If you prefer a system-wide Maven install, add Maven to your `PATH`, then you can use `mvn spring-boot:run` instead.

API base URL: `http://localhost:8080/api`

On first startup with an **empty** database, `AdminDataSeeder` creates:

- **Admin:** `admin@electricity.com` / `Admin@123`
- **5 consumer accounts:** `consumer1@demo.com` … `consumer5@demo.com` / `Consumer@123`
- Six months of consumption per consumer and one sample pending bill

Configuration is in `src/main/resources/application.properties` (Mongo URI, JWT secret, CORS for `http://localhost:5173`).

## Frontend (React + Vite)

```bash
cd electricity-analysis-system/frontend
npm install
npm run dev
```

App URL: `http://localhost:5173`

The SPA entry file for Vite is `frontend/index.html` (standard Vite layout). A copy also exists under `public/index.html` for reference.

### API & auth

- Axios uses base URL `http://localhost:8080/api` and sends `Authorization: Bearer <token>` from `localStorage`.
- `401` responses clear storage and redirect to `/login`.

## Features

- **Roles:** `ADMIN` (full access) and `CONSUMER` (own consumption, bills, alerts).
- **Billing:** Progressive slabs (0–100 @ ₹3.50, 101–200 @ ₹5, 201–500 @ ₹7, remainder @ ₹9), **18% GST** on energy charges, high-usage alert when units **> 400**.
- **Exports:** CSV and client-side PDF on the Reports page.

## Project layout

```
electricity-analysis-system/
├── backend/     # Spring Boot + MongoDB + JWT
└── frontend/    # React + Tailwind + Recharts + Vite
```

## Troubleshooting

- **CORS:** Ensure backend `spring.web.cors.allowed-origins` includes your dev origin (`http://localhost:5173`).
- **Mongo connection errors:** Verify MongoDB is listening on port `27017`.
- **JWT errors:** Use a sufficiently long secret in production; the sample secret is for development only.
