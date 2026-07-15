# Technical Requirements Document (TRD) - BugFlow

## 1. System Engineering & Tech Stack

### 1.1 Frontend Architecture
The frontend is a single-page application (SPA) created with **React** and bundled using **Vite**.
* **Language:** TypeScript 5.x (Strict compilation settings, `"strict": true`).
* **State Management:** React Context API for global session and database data synchronization.
* **Form Management:** `react-hook-form` coupled with `zod` for strict client-side validation schema constraints.
* **HTTP Client:** `axios` configured with request interceptors to automatically append JWT bearer authorization headers.
* **Layout & Style System:** Responsive vanilla CSS layouts integrated with Tailwind CSS styles. Custom variable declarations handle premium theme colors.
* **Charting:** `recharts` for rendering vector area, line, and pie chart layouts.

### 1.2 Backend API Services
The backend is a REST API powered by **Node.js** and **Express**.
* **Language:** TypeScript 5.x compiled to CommonJS via `tsconfig.json`.
* **Database Interface:** `prisma` ORM. Client code interacts with database models via Prisma's generated type-safe client.
* **Database System:** PostgreSQL.
* **Password Cryptography:** `bcryptjs` for encryption during registration and verify checks.
* **Access Control:** `jsonwebtoken` for issuing and validating auth tokens.

---

## 2. API Endpoints Schema Specification

### 2.1 User Domain (`/api/users`)
* `POST /register`: Registers a new user.
  * **Payload:** `{ fullName, email, password }`
  * **Response:** Verification confirmation.
* `POST /login`: Authenticates credentials.
  * **Payload:** `{ email, password }`
  * **Response:** `{ id, fullName, email, token }`
* `GET /verify/:token`: Validates accounts using the token.
  * **Response:** Redirection session info.
* `GET /`: Lists registered workspace members. (Bearer authentication required).

### 2.2 Project Domain (`/api/projects`)
* `GET /`: Lists all projects. (Bearer authentication required).
* `POST /`: Creates a project. (Bearer authentication required).
  * **Payload:** `{ name, projectCode, lead, team, status, description }`
* `POST /:id`: Updates a project. (Bearer authentication required).
  * **Payload:** `{ name, status, description, team }`

### 2.3 Bug Domain (`/api/bugs`)
* `GET /`: Lists all bugs.
* `GET /:id`: Returns a single bug.
* `POST /`: Creates a new bug. (Bearer authentication required).
  * **Payload:** `{ title, project, priority, description }`
* `PATCH /:id`: Updates a bug status. (Bearer authentication required).
  * **Payload:** `{ status }`
* `POST /:id`: Updates bug details. (Bearer authentication required).
  * **Payload:** `{ title, description, status, priority }`
* `DELETE /:id`: Deletes a bug. (Bearer authentication required).

### 2.4 Notification Domain (`/api/notifications`) (Bearer authentication required)
* `GET /`: Lists notifications for the active user.
* `PUT /read-all`: Marks all notifications as read.
* `PUT /:id/read`: Marks a single notification as read.
* `DELETE /:id`: Deletes a notification.

---

## 3. Directory Layout Blueprint

### 3.1 Frontend Directory Layout
```
Frontend/
├── .env                  # Externalized configurations (VITE_API_URL)
├── tsconfig.json         # Strict TypeScript compiler options
├── vite.config.js        # Vite compilation pipelines
├── src/
│   ├── main.tsx          # App mounting root
│   ├── App.tsx           # Route boundaries and layouts
│   ├── App.css           # Global layout declarations
│   ├── types.ts          # Core domain models type definitions
│   ├── components/       # Nav and Guard components
│   │   ├── ProtectedRoute.tsx
│   │   ├── SideBar.tsx
│   │   └── TopBar.tsx
│   ├── context/
│   │   └── BugContext.tsx # Context management
│   ├── services/
│   │   └── api.ts        # Axios base instances & interceptors
│   ├── utils/
│   │   ├── color.ts      # Priority badge color mapping logic
│   │   └── localStorage.ts # safe Storage wrapper
│   └── pages/            # Core views and controllers
```

### 3.2 Backend Directory Layout
```
Backend/
├── prisma/
│   ├── schema.prisma     # Prisma DB modeling schemas
│   ├── seed.ts           # Batch data seeder utilizing createMany
│   └── tsconfig.json     # Seeding compilation tsconfig
├── tsconfig.json         # Backend compilation tsconfig
├── src/
│   ├── server.ts         # Server entry point
│   ├── config/
│   │   └── db.ts         # Prisma Client base configuration
│   ├── controllers/      # Route logic handlers
│   ├── middleware/       # JWT Auth protectors and error middleware
│   └── routes/           # REST Route configurations
```

---

## 4. Production & Configuration Standards

### 4.1 Frontend Environment Setup (`.env`)
The frontend relies on the `import.meta.env` namespace provided by Vite.
```env
VITE_API_URL=http://localhost:5000/api
```

### 4.2 Backend Environment Setup (`.env`)
The backend expects standard environment variables parsed via `dotenv`.
```env
DATABASE_URL="postgresql://<user>:<password>@localhost:5432/<db>?schema=public"
PORT=5000
JWT_SECRET=<hash_string>
EMAIL_USER=sohailansarisa320@gmail.com
EMAIL_PASS=wifaubkoiiahlvxy
```
