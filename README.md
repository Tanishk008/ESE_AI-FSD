# PerformAI — Employee Analytics & Recommendation System

## 🚀 Project Overview
A full-stack MERN application with AI-powered employee performance analytics.

Built for **B.Tech 4th Semester ESE AI (Blended) — AI308B**

---

## 📁 Project Structure
```
ESE_AI-FSD/
├── backend/          → Node.js + Express + MongoDB
└── frontend/         → React + Vite
```

---

## ⚙️ Tech Stack
| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Recharts |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas (Mongoose) |
| AI | OpenRouter API (GPT-3.5-turbo) |
| Auth | JWT + bcrypt |
| Deployment | Render.com |

---

## 🔧 Local Setup

### Backend
```bash
cd backend
npm install
# Set up .env (see .env.example)
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

---

## 🌐 API Endpoints

### Auth
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/signup` | Register HR/Admin user |
| POST | `/api/auth/login` | Login & get JWT |
| GET | `/api/auth/me` | Get current user |

### Employees
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/employees` | Add employee |
| GET | `/api/employees` | Get all employees |
| GET | `/api/employees/search` | Search by dept/name/skill |
| GET | `/api/employees/analytics/stats` | Get analytics |
| GET | `/api/employees/:id` | Get one employee |
| PUT | `/api/employees/:id` | Update employee |
| DELETE | `/api/employees/:id` | Delete employee |

### AI
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/ai/recommend` | AI recommendation for one |
| POST | `/api/ai/recommend-all` | AI rank + recommend all |

---

## 🚀 Render Deployment

### Backend (Web Service)
- **Root Directory:** `backend`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Environment Variables:** See `.env.example`

### Frontend (Static Site)
- **Root Directory:** `frontend`
- **Build Command:** `npm install && npm run build`
- **Publish Directory:** `dist`
- **Environment Variable:** `VITE_API_URL=https://your-backend.onrender.com/api`
