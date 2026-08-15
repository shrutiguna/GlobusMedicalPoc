# Globus Medical - Patient Transaction & Reporting System (POC)

A production-minded full-stack Proof-of-Concept developed for **Globus Medical** to demonstrate a secure Patient Transaction and Reporting workflow using **Angular 19**, **Spring Boot 3.4 / Java 21**, **Spring Security with JWT and RBAC**, and relational SQL persistence.

The application supports patient registration, searchable reference data, reporting, role-based access control, validation, request tracing, CSV export, and printable patient summaries.

---

## Tech Stack

### Frontend
- Angular 19
- TypeScript
- Angular Reactive Forms
- Standalone Components
- HTTP Interceptor
- Route Guards
- Responsive UI with Globus-aligned aesthetics

### Backend
- Java 21
- Spring Boot 3.4
- Spring Web
- Spring Data JPA
- Spring Security 6
- JWT Authentication
- Jakarta Bean Validation
- SLF4J + Logback
- MDC Correlation ID
- Spring Boot Actuator
- Swagger / OpenAPI

### Database
- H2 persistent database for local POC execution
- MySQL 8 profile supported
- Normalized relational schema using PKs, FKs, unique constraints, and many-to-many relationships

---

## Application Architecture

```text
Angular 19
   |
   | REST API + Bearer JWT
   v
Spring Security
   |
   v
REST Controllers
   |
   v
Service Layer
   |
   v
Spring Data JPA Repositories
   |
   v
H2 / MySQL
````

The backend follows a layered structure:

```text
Controller
    ↓
Service
    ↓
Repository
    ↓
Entity / Database
```

DTOs are used between the API and persistence layers instead of directly exposing JPA entities.

---

## Features

### Patient Transaction

The Patient Transaction screen supports:

* First Name
* Middle Name
* Last Name
* Date of Birth
* Auto-calculated Age
* Gender
* Multi-select Hobbies
* Street Address
* City
* ZIP Code
* Searchable Country selection
* Cascading searchable State selection

Each patient is assigned a unique sequence number such as:

```text
GM-2026-0001
```

The year portion is generated dynamically.

The backend also validates that the selected state actually belongs to the selected country.

---

## Patient Reporting

The Patient Report screen provides:

* Patient search
* Filtering by Country
* Filtering by State
* Filtering by Gender
* Server-side pagination
* Sorting
* Patient detail view
* Edit action
* Admin-only Delete action
* CSV export
* Demographic summary metrics
* Printable Patient Summary

---

## Authentication & Authorization

The application uses **stateless JWT authentication** with Spring Security.

### Evaluation Accounts

| Username | Password      | Role         | Access                                                      |
| -------- | ------------- | ------------ | ----------------------------------------------------------- |
| `admin`  | `Globus@2026` | `ROLE_ADMIN` | Create, Read, Update, Delete, Search, Reporting, CSV Export |
| `user`   | `Globus@2026` | `ROLE_USER`  | Create, Read, Update, Search, Reporting, CSV Export         |

`ROLE_USER` cannot delete patient records.

Example:

```http
DELETE /api/patients/1
Authorization: Bearer <user-token>
```

Response:

```text
403 Forbidden
```

The same operation with an Admin token returns:

```text
204 No Content
```

> These credentials are provided only for local POC evaluation.

---

## Security Behavior

Protected API endpoints require a valid Bearer token.

Example:

```http
GET /api/patients
```

Without authentication:

```text
401 Unauthorized
```

With a valid JWT:

```text
200 OK
```

The application demonstrates:

* JWT authentication
* Role-based authorization
* BCrypt password hashing
* Backend input validation
* Restricted administrative actions
* Externalized JWT secret configuration
* Structured authentication and authorization errors
* CORS configuration
* No raw stack traces exposed through API responses

---

## Validation & Error Handling

Validation is implemented on both the Angular frontend and Spring Boot backend.

Examples include:

* Required First Name
* Required Last Name
* Required Date of Birth
* Valid Age range
* Future DOB rejection
* Required Address information
* Country/State relationship validation

The backend uses a centralized:

```java
@RestControllerAdvice
```

to return consistent API error responses.

Example:

```json
{
  "status": 400,
  "error": "VALIDATION_ERROR",
  "message": "Validation failed",
  "requestId": "a8f3b21c-d940-4e1b",
  "path": "/api/patients",
  "validationErrors": [
    {
      "field": "firstName",
      "message": "First name is required"
    }
  ]
}
```

---

## Logging & Request Tracing

Every request receives an `X-Correlation-Id`.

The ID is stored in SLF4J MDC and included in backend logs, allowing a specific API request to be traced during debugging.

Example:

```text
2026-08-15 11:30:00
[a8f3b21c-d940-4e1b]
INFO PatientService - Creating patient transaction
```

The same correlation ID is returned in API error responses.

The application also includes:

```text
/actuator/health
```

for basic health verification.

---

## Database Design

The database is normalized and includes:

```text
USERS
COUNTRY
STATE
ADDRESS
PATIENT
HOBBY
PATIENT_HOBBY
```

### Important Relationships

```text
COUNTRY
   |
   └──< STATE

COUNTRY / STATE
   |
   └── ADDRESS
          |
          └── PATIENT

PATIENT
   |
   └──< PATIENT_HOBBY >── HOBBY
```

`PATIENT_HOBBY` uses a composite primary key:

```text
PRIMARY KEY (patient_id, hobby_id)
```

State codes are unique within a country:

```text
UNIQUE (country_id, state_code)
```

Patient sequence numbers are also unique.

---

## Auditing

Spring Data JPA auditing captures:

```text
created_by
updated_by
created_at
updated_at
```

The authenticated application user is resolved from the Spring Security context.

---

## Running the Application

### Prerequisites

* Java 21
* Maven 3.9+
* Node.js
* npm

MySQL is optional because the default configuration uses H2.

---

## 1. Start the Backend

From the project root:

```bash
cd backend
mvn spring-boot:run
```

Backend:

```text
http://localhost:8080
```

### Swagger

```text
http://localhost:8080/swagger-ui.html
```

### Health Check

```text
http://localhost:8080/actuator/health
```

### H2 Console

```text
http://localhost:8080/h2-console
```

Default JDBC URL:

```text
jdbc:h2:file:./data/globus_patient_db
```

Username:

```text
sa
```

Password:

```text
leave blank
```

H2 is intended only for local POC/development use.

---

## 2. Start the Angular Frontend

```bash
cd frontend
npm install
npm start
```

Open:

```text
http://localhost:4200
```

---

## MySQL Profile

The application can also run against MySQL 8.

Example:

```bash
mvn spring-boot:run -Dspring-boot.run.profiles=mysql
```

Configuration can be provided through environment variables:

```text
DB_URL
DB_USERNAME
DB_PASSWORD
JWT_SECRET
```

---

## Core API Endpoints

| Method | Endpoint                             | Description                     |
| ------ | ------------------------------------ | ------------------------------- |
| POST   | `/api/auth/login`                    | Authenticate and obtain JWT     |
| GET    | `/api/auth/me`                       | Get current authenticated user  |
| GET    | `/api/lookups/countries`             | Retrieve countries              |
| GET    | `/api/lookups/states?countryId={id}` | Retrieve states for country     |
| GET    | `/api/lookups/hobbies`               | Retrieve hobbies                |
| GET    | `/api/patients`                      | Search/filter/paginate patients |
| GET    | `/api/patients/{id}`                 | Retrieve patient                |
| POST   | `/api/patients`                      | Create patient                  |
| PUT    | `/api/patients/{id}`                 | Update patient                  |
| DELETE | `/api/patients/{id}`                 | Delete patient - Admin only     |
| GET    | `/api/reports/statistics`            | Retrieve report metrics         |
| GET    | `/api/reports/export/csv`            | Export patient report to CSV    |

---

## Testing

Run backend tests:

```bash
cd backend
mvn clean test
```

The current automated suite covers:

* Successful patient creation
* Patient retrieval
* Resource-not-found behavior
* Paginated patient search
* Country/State referential validation
* Unauthenticated `401` behavior
* Authenticated Admin access
* Authenticated User access
* `/api/auth/me` authentication
* User Delete restriction (`403`)
* Invalid request validation (`400`)
* Country/State mismatch rejection

---

## Postman Verification

A ready-to-import Postman collection is included:

```text
Globus_Medical_API.postman_collection.json
```

Recommended verification flow:

```text
1. GET /api/patients without token
   → 401 Unauthorized

2. POST /api/auth/login
   → Obtain JWT

3. GET /api/patients with JWT
   → 200 OK

4. POST /api/patients
   → 201 Created

5. Submit invalid patient data
   → 400 Bad Request

6. GET unknown patient ID
   → 404 Not Found

7. DELETE using ROLE_USER
   → 403 Forbidden

8. DELETE using ROLE_ADMIN
   → 204 No Content
```

---

## Frontend Build Verification

```bash
cd frontend
npm run build
```

The Angular application should compile successfully and generate the production bundle under `dist/`.

---

## Project Structure

```text
GlobusPoc/
│
├── backend/
│   ├── pom.xml
│   └── src/
│       ├── main/
│       │   ├── java/
│       │   └── resources/
│       └── test/
│
├── frontend/
│   ├── src/
│   ├── package.json
│   ├── package-lock.json
│   ├── angular.json
│   └── tsconfig.json
│
├── README.md
└── .gitignore
```

---

## Notes

* H2 is used as the default local POC database to simplify setup.
* MySQL 8 is supported through the `mysql` Spring profile.
* Evaluation credentials are demo-only.
* Secrets and database credentials can be supplied using environment variables.
* Local database files, `node_modules`, `target`, `dist`, logs, and environment files should not be committed to source control.

---

## Purpose

This POC demonstrates an end-to-end implementation of a patient transaction and reporting workflow while applying core software engineering practices including:

* Full-stack Angular + Spring Boot development
* Relational database modeling
* REST API design
* Authentication and authorization
* Validation
* Exception handling
* Logging and observability
* Auditing
* Automated testing
* API documentation
* Debugging and operational readiness

