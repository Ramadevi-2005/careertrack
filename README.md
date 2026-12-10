# CareerTrack – Job Application Management System

CareerTrack is a MERN-stack web app that helps students and job seekers track every job application in one place: statuses, interview dates, notes and live statistics.

> **Testing status:** The code was written and the backend files were syntax-checked, but the application has **not** been run end to end against a real MongoDB Atlas database or in a browser. Follow the [Testing](#12-testing-instructions) checklist before submitting and update this note with your real results.

## 1. Problem Statement

Job seekers apply to many companies at once. Details end up scattered across spreadsheets, emails and bookmarks, so interview dates are missed and it is hard to see where each application stands. CareerTrack keeps everything in one searchable, filterable dashboard backed by a database.

## 2. Features

- Dashboard with summary cards (Total, Applied, Assessments, Interviews, Selected, Rejected) and a status bar chart
- Add, view, edit and delete applications
- Change status directly from the table or the details page
- Search by company name or job role
- Filter by status and job type; sort by application date
- Six color-coded statuses: Applied, Assessment, Interview, Selected, Rejected, On Hold
- Frontend validation (inline messages) and backend validation (Express middleware + Mongoose schema)
- Empty-state, loading and error messages; toast notifications
- Responsive layout: sidebar on desktop, slide-in menu on tablet and mobile

## 3. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React (Vite), JavaScript, HTML5, CSS3, Axios, React Router, Lucide React, Recharts, React Hot Toast |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas with Mongoose |

## 4. Project Architecture

```
careertrack/
  frontend/
    src/
      components/   Reusable UI (Sidebar, Topbar, StatusBadge, ApplicationForm, ...)
      pages/        Dashboard, Applications, ApplicationDetails, ApplicationFormPage
      services/     api.js - all Axios calls to the backend
      hooks/        useApplications.js - loads and filters applications
      assets/
      App.jsx       Routes
      main.jsx      Entry point
      constants.js  Statuses, job types, colors, date helpers
      index.css     All styles
  backend/
    config/         db.js - MongoDB connection
    controllers/    applicationController.js, dashboardController.js
    models/         Application.js - Mongoose schema
    routes/         applicationRoutes.js, dashboardRoutes.js
    middleware/     validate.js, errorHandler.js
    server.js
  README.md
  .gitignore
```

**Request flow:** React page → `services/api.js` (Axios) → Express route → validation middleware → controller → Mongoose model → MongoDB Atlas. Errors from any step reach `middleware/errorHandler.js`, which returns a consistent JSON message.

## 5. Installation

Requirements: Node.js 18+ and a free MongoDB Atlas account.

```bash
git clone <your-repo-url>
cd careertrack

# Backend
cd backend
npm install

# Frontend (new terminal)
cd frontend
npm install
```

## 6. MongoDB Atlas Configuration

1. Sign in at https://www.mongodb.com/atlas and create a free **M0** cluster.
2. **Database Access** → Add New Database User → choose a username and password (avoid special characters, or URL-encode them).
3. **Network Access** → Add IP Address. Use *Add Current IP Address* for local development. For a deployed backend, you must allow the host's IP (or `0.0.0.0/0` for an assessment demo, which is less secure).
4. **Database** → Connect → Drivers → copy the connection string.
5. Insert your username and password, and add the database name `careertrack` before the `?`:
   `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/careertrack?retryWrites=true&w=majority`

The `applications` collection is created automatically on the first save.

## 7. Environment Variables

Copy each example file to `.env` and fill it in. `.env` files are git-ignored.

**backend/.env**
```
PORT=5000
MONGODB_URI=<your Atlas connection string>
CLIENT_URL=http://localhost:5173
```

**frontend/.env**
```
VITE_API_URL=http://localhost:5000/api
```

## 8. Running the App

```bash
# Terminal 1 – backend (http://localhost:5000)
cd backend
npm run dev        # or: npm start

# Terminal 2 – frontend (http://localhost:5173)
cd frontend
npm run dev
```

Open http://localhost:5173. Check the API at http://localhost:5000/api/health.

## 9. API Documentation

Base URL: `http://localhost:5000/api`. Success responses look like `{ "success": true, "data": ... }`. Errors look like `{ "success": false, "message": "...", "errors": [...] }`.

| Method | Endpoint | Description | Success code |
|---|---|---|---|
| GET | `/applications` | List applications. Optional query: `search`, `status`, `jobType`, `sort` (`asc` or `desc`) | 200 |
| GET | `/applications/:id` | Get one application | 200 |
| POST | `/applications` | Create an application | 201 |
| PUT | `/applications/:id` | Update an application (partial bodies such as `{ "status": "Interview" }` are allowed) | 200 |
| DELETE | `/applications/:id` | Delete an application | 200 |
| GET | `/dashboard/stats` | Counts: `total, applied, assessment, interview, selected, rejected, onHold` | 200 |

Error codes: `400` validation or invalid ID, `404` not found, `500` server error.

**Application fields:** `companyName*`, `jobRole*`, `jobType*` (Full-time / Internship / Part-time), `location*`, `applicationDate*`, `status` (default Applied), `jobDescription`, `applicationUrl`, `salary`, `interviewDate`, `notes` (* required).

## 10. Screenshots

Add your own screenshots to `docs/screenshots/` and link them here after running the app.

| Screen | Screenshot |
|---|---|
| Dashboard | _add image_ |
| Applications table | _add image_ |
| Add / edit form | _add image_ |
| Application details | _add image_ |
| Mobile view | _add image_ |

## 11. API Testing Instructions (curl)

```bash
# Create
curl -X POST http://localhost:5000/api/applications \
  -H "Content-Type: application/json" \
  -d '{"companyName":"Acme","jobRole":"Frontend Intern","jobType":"Internship","location":"Remote","applicationDate":"2026-12-01"}'

# List, with search and filters
curl "http://localhost:5000/api/applications?search=acme&status=Applied&sort=asc"

# Update status (replace <id> with the _id from the create response)
curl -X PUT http://localhost:5000/api/applications/<id> \
  -H "Content-Type: application/json" -d '{"status":"Interview"}'

# Stats
curl http://localhost:5000/api/dashboard/stats

# Delete
curl -X DELETE http://localhost:5000/api/applications/<id>

# Expected errors
curl -X POST http://localhost:5000/api/applications -H "Content-Type: application/json" -d '{}'   # 400
curl http://localhost:5000/api/applications/abc                                                     # 400
curl http://localhost:5000/api/applications/000000000000000000000000                                # 404
```

You can also import these into Postman or Thunder Client.

## 12. Testing Instructions

Manual checklist (tick each one after you run it yourself):

- [ ] Add a new application (with and without optional fields)
- [ ] Submit the form empty and with a bad URL – inline errors appear and nothing is saved
- [ ] View all applications; refresh the page – the data is still there (stored in MongoDB)
- [ ] Edit an application and confirm the changes persist
- [ ] Change status from the table dropdown and from the details page
- [ ] Delete an application via the confirmation dialog
- [ ] Search by company and by role; filter by status and job type; toggle sort order
- [ ] Dashboard counts match the table; chart updates after changes
- [ ] Empty database: dashboard and table show the empty state
- [ ] Stop the backend: the UI shows a clear error message with a "Try again" button
- [ ] Resize the browser to tablet and phone widths

## 13. Deployment Instructions

**Database:** Atlas cluster as in section 6, with network access that allows your host.

**Backend (Render, Railway or similar)**
1. Push the repo to GitHub.
2. Create a new *Web Service* with root directory `backend`, build command `npm install`, start command `npm start`.
3. Set environment variables: `MONGODB_URI` and `CLIENT_URL` (your deployed frontend URL, no trailing slash). `PORT` is provided by the host.

**Frontend (Vercel or Netlify)**
1. Import the repo with root directory `frontend`, build command `npm run build`, output directory `dist`.
2. Set `VITE_API_URL` to `https://<your-backend-host>/api` and redeploy (Vite reads it at build time).
3. `frontend/vercel.json` rewrites all paths to `index.html` so React Router pages survive a refresh. On Netlify, add a `_redirects` file containing `/* /index.html 200` to `frontend/public/`.

## 14. Known Limitations

- No user accounts: all data is shared by anyone who can reach the API.
- No pagination: the list loads every matching record.
- Status changes are not logged as history.
- No automated tests yet.
- Dates are shown in the browser's locale and stored as plain dates without time zones.
- Not yet verified end to end (see the note at the top).

## 15. Future Enhancements

- User authentication (JWT) so each user sees only their own applications
- Pagination and a Kanban board view
- Interview reminders by email
- Status history timeline per application
- Resume or document attachments
- Automated tests (Jest and Supertest for the API, React Testing Library for the UI)

## AI Development Experience – Code0

> **Template – complete this section yourself.** Do not fill it in unless you actually used Code0.

- **Was Code0 used for this project?** Yes / No
- **Which parts?** (e.g., scaffolding, a specific component, debugging)
- **Example prompts you gave:**
- **What worked well:**
- **What you had to fix or rewrite manually:**
- **What you learned:**
- **Your honest assessment of how much of the final code you understand and can explain:**
