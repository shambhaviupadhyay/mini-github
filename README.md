# minihub: a mini GitHub clone

A full-stack web app where developers sign up, create public or private repositories, add and edit files, and see a commit history for every change.

**Stack:** Java 17, Spring Boot 3, Spring Security + JWT, Spring Data JPA (H2 / MySQL), React 18, Vite, React Router, Axios.

## Features
- Register and sign in with BCrypt-hashed passwords and stateless JWT authentication
- Create public or private repositories (private ones are hidden from everyone but the owner)
- Add, edit and delete files; every change creates a commit with a message
- Commit history shown as a timeline
- Explore page listing public repositories
- Input validation, consistent JSON errors, protected routes on the frontend

## Run it

**1. Backend** (needs JDK 17+ and Maven, or just press Run on `Main.java` in IntelliJ)
```bash
mvn spring-boot:run
```
Runs on http://localhost:8080. Data is stored in `./data/minigithub` (H2 file database).
H2 console: http://localhost:8080/h2-console, JDBC URL `jdbc:h2:file:./data/minigithub`, user `sa`, empty password.

**2. Frontend** (needs Node 18+)
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173. Vite proxies `/api` to the backend.

## REST API
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | no | Create account, returns JWT |
| POST | `/api/auth/login` | no | Sign in, returns JWT |
| GET | `/api/repos` | yes | My repositories |
| GET | `/api/repos/explore` | yes | All public repositories |
| POST | `/api/repos` | yes | Create repository |
| GET | `/api/repos/{id}` | yes | Repository details |
| DELETE | `/api/repos/{id}` | owner | Delete repository |
| GET | `/api/repos/{id}/files` | yes | List files |
| PUT | `/api/repos/{id}/files` | owner | Create or update a file (adds a commit) |
| DELETE | `/api/repos/{id}/files/{fileId}` | owner | Delete a file (adds a commit) |
| GET | `/api/repos/{id}/commits` | yes | Commit history |

Send the token as `Authorization: Bearer <token>`.

## Project structure
```
src/main/java/com/minigithub
  Main.java
  config/       SecurityConfig (filter chain, CORS, BCrypt)
  security/     JwtService, JwtAuthFilter
  model/        User, Repo, RepoFile, Commit, Visibility
  repository/   Spring Data JPA repositories
  service/      AuthService, RepoService (business + access rules)
  controller/   AuthController, RepoController
  dto/          request/response records with validation
  exception/    GlobalExceptionHandler
frontend/src
  api.js  AuthContext.jsx  App.jsx
  components/   Navbar, ProtectedRoute, RepoList
  pages/        Login, Register, Dashboard, Explore, RepoView
```

## Switch to MySQL
1. In `pom.xml` add `com.mysql:mysql-connector-j` (runtime) .
2. In `application.properties` replace the datasource lines:
```
spring.datasource.url=jdbc:mysql://localhost:3306/minihub?createDatabaseIfNotExist=true
spring.datasource.username=root
spring.datasource.password=yourpassword
```

## Security notes
Set a real secret before deploying: `JWT_SECRET=<32+ random characters>`.

## Ideas to extend
Stars and forks, branches, pull requests, markdown rendering for README files, file upload, unit and integration tests, Docker Compose.

## Resume bullets
- Built a full-stack GitHub-style platform (Spring Boot, React, MySQL/H2) where users create public/private repositories, manage files and view per-change commit history.
- Implemented stateless JWT authentication with Spring Security, BCrypt password hashing and owner-based authorization on a REST API of 11 endpoints.
- Designed a layered architecture (controller, service, repository, DTOs) with bean validation and centralized error handling.
- Developed a React SPA with protected routing, an Axios interceptor for token handling, a code viewer and an in-browser file editor.
