# 🏛️ Digital Grievance Redressal System

## 🎥 Demo Video

[![Demo Video] link - https://drive.google.com/file/d/1727HqqUZPcnazLmqS5_hAjc9oIWeiMIT/view?usp=sharing

> 🔗 **Click above to watch the full demo video**


## ▶️ PROJECT CHALANE KE COMMANDS

### Terminal 1 — Backend:
```
cd grievance-project(2)\backend
pip install flask flask-cors PyJWT flasgger
python app.py
```

###  Again Backend
cd "C:\Users\HP\Downloads\Grievance_Project (2)\backend"
del grievance.db
python app.py


### Terminal 2 — Frontend (Naya Terminal):
```
cd grievance-project(2)\frontend
npm install
npm start
```

## 🌐 URLs
- Frontend:  http://localhost:3000
- Swagger:   http://localhost:5000/docs

## 🔐 Admin Login
- Email:    admin@grievance.com
- Password: admin123

## 👤 Demo Citizens
- ramesh@gmail.com / pass123
- sunita@gmail.com / pass123
- vijay@gmail.com  / pass123

# 📋 Grievance Management System

A full-stack web application for managing and resolving citizen grievances — built with **React.js** (frontend) and **Flask** (backend) with JWT authentication, file attachments, admin analytics dashboard, and real-time ticket tracking.

---

## 🎥 Demo Video

[![Demo Video] link - https://drive.google.com/file/d/1727HqqUZPcnazLmqS5_hAjc9oIWeiMIT/view?usp=sharing

> 🔗 **Click above to watch the full demo video**

---

## 🚀 Live Demo

> https://drive.google.com/file/d/1727HqqUZPcnazLmqS5_hAjc9oIWeiMIT/view?usp=sharing

---

## ✨ Current Features

- 🔐 **Dual Authentication** — Email/password login AND mobile-only login (no password needed)
- 📝 **Grievance Submission** — With optional file attachments (image, PDF, doc)
- 🕵️ **Anonymous Submission** — Privacy-protected complaints
- 🔍 **Ticket Tracking** — Track any ticket with ticket ID (no login needed)
- 📊 **Admin Analytics Dashboard** — Donut charts, bar charts, 7-day trend line
- ✅ **Ticket Resolution** — Admin can update status, add remarks with exact timestamps
- 📎 **File Management** — View/download uploaded files from admin panel
- 🎫 **Unique Ticket IDs** — Auto-generated (TKT-YYYYXXXX format)

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js 18 |
| Backend | Python, Flask 3.0 |
| Database | SQLite (auto-created) |
| Authentication | JWT (PyJWT 2.8) |
| Cross-Origin | Flask-CORS 4.0 |
| Charts | Custom SVG-based |
| File Upload | Werkzeug |

---

## 📁 Project Structure

```
grievance-project/
├── backend/
│   ├── app.py                  # Main Flask application
│   ├── requirements.txt        # Python dependencies
│   └── uploads/                # Auto-created for file storage
├── frontend/
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── pages/
│       │   ├── Login.js
│       │   ├── Register.js
│       │   ├── Home.js
│       │   ├── SubmitTicket.js
│       │   ├── MyTickets.js
│       │   ├── TrackTicket.js
│       │   └── AdminDashboard.js
│       ├── App.js
│       ├── App.css
│       └── api.js
├── .env.example
├── .gitignore
├── API_DOCUMENTATION.md
├── SYSTEM_FLOW_EXPLANATION.md
└── README.md
```

---

## ⚙️ Installation & Setup

### Prerequisites
- Python 3.8+
- Node.js 16+
- pip

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/grievance-project.git
cd grievance-project
```

### 2. Backend Setup

```bash
cd backend
pip install -r requirements.txt
python app.py
```

Backend runs at: `http://localhost:5000`

### 3. Frontend Setup

Open a **new terminal:**

```bash
cd frontend
npm install
npm start
```

Frontend runs at: `http://localhost:3000`

---

## 🔑 Default Login Credentials

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@grievance.com | admin123 |
| **User (email)** | ramesh@gmail.com | pass123 |
| **User (mobile)** | 9876543210 | *(no password needed)* |

> 💡 10 sample tickets are pre-loaded automatically on first run.

---

## 🌐 Deployment

### Backend (Render.com — Free)
1. Create account at [render.com](https://render.com)
2. New Web Service → Connect GitHub repo
3. Build Command: `pip install -r requirements.txt`
4. Start Command: `python app.py`

### Frontend (Vercel — Free)
1. Create account at [vercel.com](https://vercel.com)
2. Import GitHub repo → select `frontend` folder
3. Deploy automatically

---

## 👩‍💻 Developer

**Made with ❤️ as BTech CSE third year Project**

---

## 📄 License

This project is open source and available for educational purposes.

## 🎥 Demo Video

[![Demo Video] link - https://drive.google.com/file/d/1727HqqUZPcnazLmqS5_hAjc9oIWeiMIT/view?usp=sharing

> 🔗 **Click above to watch the full demo video**