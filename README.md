# CareerPilot Cameroon 🇨🇲
### AI-Powered Job Recruitment Platform

A full-stack enterprise web application connecting job seekers, employers, recruiters, and administrators in Cameroon. Built with React, Node.js, MongoDB, and GPT-4o-mini AI.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + Tailwind CSS + Redux Toolkit |
| Backend | Node.js + Express + MongoDB (Mongoose) |
| Authentication | JWT (access + refresh tokens) |
| Real-time | Socket.io |
| AI | OpenAI GPT-4o-mini |
| File Storage | Cloudinary |
| Email | Nodemailer (Gmail/SMTP) |
| SMS | Twilio |

---

## Project Structure

```
careerpilot-cameroon/
├── backend/
│   ├── config/            # DB connection
│   ├── controllers/       # Route handlers
│   ├── middleware/        # Auth, error, validation
│   ├── models/            # Mongoose schemas
│   ├── routes/            # Express routes
│   ├── services/          # Email, notifications, matching
│   ├── utils/             # Socket.io, seed data
│   ├── server.js          # Entry point
│   └── .env.example       # Environment variables
└── frontend/
    ├── public/            # Static assets + PWA manifest
    ├── src/
    │   ├── components/    # Reusable UI components
    │   ├── hooks/         # Custom React hooks
    │   ├── pages/         # Route pages
    │   ├── services/      # Axios API client
    │   ├── store/         # Redux slices
    │   └── utils/         # Constants + helpers
    └── .env.example
```

---

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- OpenAI API key
- Cloudinary account
- Gmail account (for emails)

### 1. Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your credentials
npm install
node utils/seedData.js   # Creates admin user
npm run dev              # Starts on :5000
```

### 2. Frontend Setup

```bash
cd frontend
cp .env.example .env
# Edit if using different API URL
npm install
npm run dev              # Starts on :5173
```

---

## Environment Variables

### Backend `.env`

```env
# Server
NODE_ENV=development
PORT=5000

# Database
MONGODB_URI=mongodb://localhost:27017/careerpilot-cameroon

# Auth (generate with: openssl rand -hex 64)
JWT_SECRET=your-super-secret-jwt-key
JWT_REFRESH_SECRET=your-super-secret-refresh-key
JWT_EXPIRE=15m
JWT_REFRESH_EXPIRE=7d

# Frontend URL
CLIENT_URL=http://localhost:5173

# OpenAI
OPENAI_API_KEY=sk-...

# Cloudinary
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Email (Gmail)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your@gmail.com
EMAIL_PASS=your-app-password
EMAIL_FROM=CareerPilot <your@gmail.com>

# Twilio (optional)
TWILIO_ACCOUNT_SID=ACxxx
TWILIO_AUTH_TOKEN=xxx
TWILIO_PHONE_NUMBER=+1234567890

# Redis (optional, for rate limiting)
REDIS_URL=redis://localhost:6379
```

### Frontend `.env`

```env
VITE_API_URL=/api
VITE_SOCKET_URL=http://localhost:5000
```

---

## Default Admin Credentials

After running `node utils/seedData.js`:

```
Email:    admin@careerpilot.cm
Password: Admin@1234
```

**Change this immediately after first login!**

---

## Key Features

### Job Seekers
- AI Resume Analyzer with ATS score
- AI Cover Letter Generator (Cameroon-specific)
- AI Interview Coach with STAR answers
- AI Career Assistant chatbot (French/English)
- Smart job matching with match scores
- Real-time application tracking
- Resume/CV upload and management
- Interview scheduling

### Employers
- Job posting (admin approval required)
- Full ATS (Applicant Tracking System)
- Candidate status management
- Interview scheduling
- Company profile management
- Analytics dashboard

### Admin
- Job moderation (approve/reject with reasons)
- User management (suspend/activate/delete)
- Platform analytics
- Email notifications to users

### Platform
- Real-time notifications (Socket.io)
- Dark/Light mode
- PWA-ready
- All 10 Cameroon regions supported
- 50+ Cameroon cities
- XAF (FCFA) salary formatting
- Bilingual support (English/French)

---

## API Endpoints

### Auth
```
POST /api/auth/register
POST /api/auth/login
POST /api/auth/refresh
POST /api/auth/logout
POST /api/auth/forgot-password
POST /api/auth/reset-password/:token
GET  /api/auth/me
```

### Jobs
```
GET    /api/jobs              # List with filters
GET    /api/jobs/:id          # Single job
POST   /api/jobs              # Create (employer)
PUT    /api/jobs/:id          # Update (employer)
DELETE /api/jobs/:id          # Delete
PATCH  /api/jobs/:id/approve  # Admin only
PATCH  /api/jobs/:id/reject   # Admin only
PATCH  /api/jobs/:id/save     # Toggle save
GET    /api/jobs/saved        # My saved jobs
GET    /api/jobs/recommended  # AI recommendations
GET    /api/jobs/employer/my  # My job listings
```

### Applications
```
POST  /api/applications              # Apply
GET   /api/applications/my           # My applications
GET   /api/applications/job/:jobId   # Job applicants (employer)
PATCH /api/applications/:id/status   # Update status
PATCH /api/applications/:id/withdraw # Withdraw
```

### AI
```
POST /api/ai/analyze-resume
POST /api/ai/generate-cover-letter
POST /api/ai/interview-prep
POST /api/ai/career-advice
GET  /api/ai/job-recommendations
```

### Admin
```
GET   /api/admin/dashboard
GET   /api/admin/users
PATCH /api/admin/users/:id/suspend
PATCH /api/admin/users/:id/activate
GET   /api/admin/jobs
GET   /api/admin/analytics
```

---

## Deployment

### Backend (Render/Railway/VPS)

```bash
# Install dependencies
npm install

# Set environment variables in your platform dashboard
# Then start:
node server.js
```

### Frontend (Vercel/Netlify)

```bash
npm run build
# Deploy the dist/ folder
# Set environment variables:
# VITE_API_URL=https://your-api.com/api
# VITE_SOCKET_URL=https://your-api.com
```

### MongoDB Atlas
1. Create cluster at [cloud.mongodb.com](https://cloud.mongodb.com)
2. Add IP `0.0.0.0/0` to network access
3. Copy connection string to `MONGODB_URI`

### Cloudinary
1. Create account at [cloudinary.com](https://cloudinary.com)
2. Copy Cloud Name, API Key, API Secret

### OpenAI
1. Get API key at [platform.openai.com](https://platform.openai.com)
2. The app uses `gpt-4o-mini` (cost-effective)

---

## Architecture Notes

- **Job Approval Flow**: All jobs start as `status: 'pending'`. Only admins can approve/reject via `/api/jobs/:id/approve` or `/api/jobs/:id/reject`. Employers are notified by email of the decision.
- **Smart Matching**: Runs asynchronously after job approval. Uses weighted scoring: Skills (35%), Interests (25%), Experience (20%), Location (10%), Education (10%).
- **Token Refresh**: Access tokens expire in 15 minutes. The Axios interceptor automatically queues and retries failed requests while refreshing the token.
- **Real-time**: Socket.io rooms: `user_{userId}` for personal notifications, `company_{companyId}` for employer events.
- **Profile Completeness**: Calculated in a pre-save hook on the User model based on filled fields.
- **Emails**: All email sends are non-blocking (`.catch(() => {})`). Notification delivery never fails due to email errors.

---

## License

MIT License — Built for Cameroon 🇨🇲

---

*Built with ❤️ in Buea, Cameroon*
