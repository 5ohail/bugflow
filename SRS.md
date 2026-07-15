# Software Requirements Specification (SRS) - BugFlow

## 1. Introduction

### 1.1 Purpose
This document specifies the software requirements for version 1.0.0 of the **BugFlow** quality management system. BugFlow provides a dashboard interface for logging software bugs, tracking resolution progress across distinct projects, and auditing lifecycle events.

### 1.2 Scope
BugFlow consists of a React/TypeScript web application and an Express/TypeScript backend API connected to a PostgreSQL database. It handles user registration, secure session authentication, project definition, bug status tracking, audit timelines, notification management, and chart-based analytics.

---

## 2. Overall Description

### 2.1 Product Perspective
BugFlow operates as a decoupled client-server architecture. The frontend is built on Vite + React + TypeScript, utilizing Axios for REST requests. The backend is built using Node.js + Express + TypeScript, using Prisma as an ORM to interact with a PostgreSQL database.

```
+--------------------+        HTTP / JSON REST        +----------------------+
|                    | <----------------------------> |                      |
| Vite + React Client|                                | Express API Server   |
| (TypeScript)       |                                | (TypeScript)         |
|                    |                                +----------+-----------+
+--------------------+                                           |
                                                       Prisma ORM|
                                                                 v
                                                      +----------------------+
                                                      |                      |
                                                      | PostgreSQL Database  |
                                                      |                      |
                                                      +----------------------+
```

### 2.2 Product Functions
* **Identity Management:** User signup, verified verification flow, sign-in, session storage.
* **Portfolio Governance:** Project creation, tech lead allocation, member additions.
* **Bug Lifecycle Management:** Issue creation, code-prefixed ID generation, status rotation, details modification, activity logs.
* **Team Communication:** Notifications feed, status changes, alerts.
* **Analytics Reports:** Stability indices, backlog counts, resolution velocities.

---

## 3. Specific Requirements & System Features

### 3.1 Feature: User Authentication & Security
* **Req-1 (Registration):** The system shall allow users to register with full name, email address, and a password (minimum 6 characters).
* **Req-2 (Verification):** Upon signup, the account status must be set to `isVerified: false`, and a verification token must be dispatched. The account cannot authenticate until the token is verified via `GET /api/users/verify/:token`.
* **Req-3 (Login):** Valid credentials must return a JSON Web Token (JWT) containing the user object and signature.
* **Req-4 (Route Protection):** Secure dashboards shall require a valid Bearer token in the `Authorization` request header.

### 3.2 Feature: Project Management
* **Req-5 (Initialization):** A project requires a unique name, a unique 3-to-4 character project code, a lead email, a team member roster, and a status (`Active`, `On Track`, `Delayed`, `Archived`).
* **Req-6 (Member Management):** Project leads shall be able to append verified user emails to project rosters.

### 3.3 Feature: Bug Tracking
* **Req-7 (Issue Creation):** Issues require a title, description, parent project association, priority level (`Low`, `Medium`, `High`, `Critical`), and status (`Open`, `In Progress`, `Resolved`, `Closed`).
* **Req-8 (Automated ID generation):** When an issue is logged, the system must query the project code and append a sequential index to build the `bugId` (e.g. `ALPH-1025`).
* **Req-9 (Timeline Audit Trail):** The system must record a history log of actions containing:
  * `action` (e.g., "Status Change", "Bug Created")
  * `from` (old value)
  * `to` (new value)
  * `userName` (actor name)
  * `timestamp` (ISO date-time string)

### 3.4 Feature: Notifications
* **Req-10 (Dispatch):** Changes to issues (e.g. assignment) must create notifications for recipient users.
* **Req-11 (Status):** The notifications view shall permit users to update read states or remove notification records.

### 3.5 Feature: Analytics Reports
* **Req-12 (Stability Calculation):** The dashboard must calculate a stability percentage based on the ratio of active/on-track projects to total projects.
* **Req-13 (MTTR Metric):** The system shall estimate Mean Time to Resolution (MTTR) by tracking the average duration between issue creation and resolution timestamps.

---

## 4. Database Schema Requirements (Prisma Schema Reference)

### 4.1 User Model
* `id`: String (UUID, Primary Key)
* `fullName`: String
* `email`: String (Unique)
* `password`: String (Hashed)
* `isVerified`: Boolean (Default: false)
* `verificationToken`: String (Nullable)
* `verificationTokenExpire`: DateTime (Nullable)
* `createdAt`: DateTime (Default: now)
* `updatedAt`: DateTime (Auto-update)

### 4.2 Project Model
* `id`: String (UUID, Primary Key)
* `name`: String (Unique)
* `projectCode`: String (Unique)
* `lead`: String (User email)
* `team`: String[] (Array of user emails)
* `status`: String (Default: "Active")
* `description`: String (Nullable)
* `createdAt`: DateTime (Default: now)
* `updatedAt`: DateTime (Auto-update)

### 4.3 Bug Model
* `id`: String (UUID, Primary Key)
* `bugId`: String (Unique, e.g. `ALPH-1001`)
* `projectId`: String (Foreign Key linking to Project)
* `title`: String
* `description`: String (Nullable)
* `priority`: String (Default: "Medium")
* `status`: String (Default: "Open")
* `activity`: Json (Audit trail logs array)
* `createdAt`: DateTime (Default: now)
* `updatedAt`: DateTime (Auto-update)

### 4.4 Notification Model
* `id`: String (UUID, Primary Key)
* `recipientId`: String (Foreign Key linking to User)
* `senderId`: String (Foreign Key linking to User)
* `type`: String (e.g. `BUG_ASSIGNED`)
* `title`: String
* `content`: String
* `relatedEntityId`: String (Foreign Key linking to Bug/Project)
* `onModel`: String (Default: "Bug")
* `isRead`: Boolean (Default: false)
* `createdAt`: DateTime (Default: now)
