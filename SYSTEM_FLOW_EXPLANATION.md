# Grievance Management System — System Flow Explanation

This document explains how the entire system works from end to end.

---

## 1. High Level Architecture

```
User/Admin Browser
      │
      ▼
React Frontend (Port 3000)
      │  REST API calls
      ▼
Flask Backend (Port 5000)
      │
      ▼
SQLite Database (grievance.db)
      │
      ▼
Uploads Folder (file attachments)
```

---

## 2. How App Starts

### Backend
1. `python app.py` starts the Flask server on port 5000
2. SQLite database is created automatically if not present
3. Admin user is seeded: `admin@grievance.com / admin123`
4. 10 sample tickets are pre-loaded for demo
5. Uploads folder is created automatically

### Frontend
1. `npm start` starts React development server on port 3000
2. All API calls go to `http://localhost:5000`
3. JWT token stored in `localStorage` for session management

---

## 3. Configuration / Environment Variables

Copy `.env.example` to `.env` and set values:

```
SECRET_KEY=GRS_SECRET_2024
FLASK_ENV=development
PORT=5000
```

---

## 4. Database Logic

**Tables created automatically:**

| Table | Purpose |
|-------|---------|
| users | Stores all user accounts |
| tickets | Stores all grievance tickets |

**User roles:**
- `user` — Can submit and track tickets
- `admin` — Can manage all tickets, view analytics

---

## 5. Authentication Flow

```
User enters email/mobile + password
          │
          ▼
Backend verifies credentials
          │
          ▼
JWT Token generated (expires in 7 days)
          │
          ▼
Token stored in localStorage
          │
          ▼
All subsequent API calls use Bearer token
```

**Mobile-only login:** Users registered with only mobile number can login without any password — mobile number itself acts as the identifier.

---

## 6. Ticket Submission Flow

```
User fills grievance form
          │
          ▼
Optional: attach file (image/PDF/doc)
          │
          ▼
POST /api/tickets
          │
          ▼
Unique ticket ID generated (TKT-YYYYXXXX)
          │
          ▼
Ticket saved to database
          │
          ▼
User can track via ticket ID
```

---

## 7. Admin Dashboard Flow

```
Admin logs in → redirected to /admin
          │
          ▼
Dashboard loads all tickets + stats
          │
          ▼
Admin can:
  ├── View ticket details
  ├── Update status (Open/In Progress/Resolved/Closed)
  ├── Add resolution remark
  ├── View analytics charts
  └── Filter by status/search
          │
          ▼
Changes saved → user sees updated status
```

---

## 8. Analytics Charts

The admin dashboard includes:

| Chart | Data Shown |
|-------|-----------|
| Donut Chart | Tickets by Status |
| Donut Chart | Tickets by Priority |
| Bar Chart | Tickets by Category |
| Trend Line | Last 7 days ticket count |
| Resolution Card | % resolved vs pending |

---

## 9. File Upload Flow

```
User selects file during ticket submission
          │
          ▼
File sent as multipart/form-data
          │
          ▼
Backend saves to /backend/uploads/
          │
          ▼
File path stored in ticket record
          │
          ▼
Admin can view/download from dashboard
```

---

## 10. Anonymous Submission

Users can submit tickets anonymously:
- Name and contact details are hidden from admin view
- Ticket is still tracked and resolved
- User can still track via ticket ID

---

## 11. Frontend Pages

| Route | Page | Access |
|-------|------|--------|
| `/` | Home | Public |
| `/login` | Login | Public |
| `/register` | Register | Public |
| `/submit` | Submit Ticket | Logged in |
| `/my-tickets` | My Tickets | Logged in |
| `/track` | Track Ticket | Public |
| `/admin` | Admin Dashboard | Admin only |

---

## 12. Security

- Passwords hashed using `werkzeug.security`
- JWT tokens expire after 7 days
- Admin routes protected by role check
- File uploads restricted to safe extensions only
- Max file size: 10MB

---

## 13. Tech Stack Summary

| Layer | Technology | Version |
|-------|-----------|---------|
| Frontend | React.js | 18+ |
| Backend | Flask | 3.0 |
| Database | SQLite | Built-in |
| Auth | JWT (PyJWT) | 2.8 |
| CORS | Flask-CORS | 4.0 |
| File Upload | Werkzeug | 3.1 |
