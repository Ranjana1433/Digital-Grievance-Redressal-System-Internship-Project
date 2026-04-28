# API Documentation

Base URL: `http://localhost:5000/api`

---

## Authentication

### POST /api/register

Register a new user account.

**Full Registration:**
```json
{
  "register_type": "full",
  "name": "Ramesh Kumar",
  "email": "ramesh@gmail.com",
  "password": "pass123",
  "mobile": "9876543210"
}
```

**Mobile Only Registration:**
```json
{
  "register_type": "mobile_only",
  "mobile": "9876543210"
}
```

---

### POST /api/login

Login with email or mobile number.

**Email Login:**
```json
{
  "email": "ramesh@gmail.com",
  "password": "pass123"
}
```

**Mobile Login (no password needed):**
```json
{
  "mobile": "9876543210"
}
```

**Response:**
```json
{
  "token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "role": "user",
  "name": "Ramesh Kumar"
}
```

---

## Tickets

### POST /api/tickets

Submit a new grievance ticket. Requires authentication.

```json
{
  "title": "Water supply issue",
  "description": "No water supply since 3 days in our area",
  "category": "Complaint",
  "priority": "High",
  "is_anonymous": false
}
```

Supports file attachment via multipart form (`file` field).

---

### GET /api/tickets

Get all tickets for the logged-in user.

**Response:**
```json
[
  {
    "id": 1,
    "ticket_id": "TKT-20260001",
    "title": "Water supply issue",
    "status": "Open",
    "priority": "High",
    "category": "Complaint",
    "created_at": "2026-04-26T10:30:00",
    "updated_at": "2026-04-26T10:30:00"
  }
]
```

---

### GET /api/tickets/:ticket_id

Track a specific ticket by ticket ID. Public endpoint.

---

## Admin Endpoints

> All admin endpoints require admin role JWT token.

### GET /api/admin/tickets

Get all tickets. Supports status filter.

```
GET /api/admin/tickets?status=Open
GET /api/admin/tickets?status=Resolved
```

---

### PUT /api/admin/tickets/:id

Update ticket status, priority, category, and admin remark.

```json
{
  "status": "Resolved",
  "priority": "High",
  "category": "Complaint",
  "admin_remark": "Issue has been resolved by the water department."
}
```

---

### GET /api/admin/stats

Get dashboard statistics.

**Response:**
```json
{
  "total": 10,
  "open": 4,
  "in_progress": 2,
  "resolved": 3,
  "closed": 1,
  "high": 3
}
```

---

## File Upload

### GET /api/uploads/:filename

Access uploaded files (images, PDFs, documents).

---

## Categories

| Category | Description |
|----------|-------------|
| Complaint | General complaints |
| Query | Information requests |
| Support | Technical support |
| Request | Service requests |

## Priority Levels

| Priority | Description |
|----------|-------------|
| High | Urgent issues needing immediate attention |
| Medium | Standard priority issues |
| Low | Non-urgent requests |

## Status Flow

```
Open → In Progress → Resolved → Closed
```
