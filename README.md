# FocusFlick - Productivity App

A full-stack productivity application for developers to track focus sessions, manage tasks, and build coding habits.

## Quick Start

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create .env file (optional):**
   ```bash
   # Create .env file with these variables (or use defaults):
   # PORT=4000
   # JWT_SECRET=your-secret-key-here
   # MONGODB_URI=your-mongodb-connection-string
   ```

4. **Start backend server:**
   ```bash
   npm start
   ```
   
   The backend will run on `http://localhost:4000`

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start frontend dev server:**
   ```bash
   npm run dev
   ```
   
   The frontend will run on `http://localhost:3000`

## Demo Credentials

For testing, use these credentials:
- **Email:** `demo@focusflick.test`
- **Password:** `demopassword`

Or click the "Use demo credentials" button on the login page.

## Features

- 🎯 **Focus Timer** - Pomodoro-style focus sessions
- ✅ **Task Manager** - Create and track coding tasks  
- 📈 **Analytics** - Productivity insights and charts
- 🏆 **Habit Tracker** - Build daily coding habits
- 📊 **Dashboard** - Overview of your productivity

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/signup` - User registration
- `GET /api/auth/me` - Get current user (protected)

### Focus Sessions
- `POST /api/focus/start` - Start focus session
- `POST /api/focus/stop` - Stop focus session
- `GET /api/focus/sessions` - Get user sessions
- `GET /api/focus/summary` - Get weekly summary

### Features
- `GET /api/features` - Get available features (public)

## Troubleshooting

### Backend Not Starting?
1. Check if MongoDB connection is working
2. Ensure port 4000 is available
3. Check console for error messages

### Frontend API Errors?
1. Ensure backend is running on port 4000
2. The frontend will work in "demo mode" if backend is unavailable
3. Check browser console for detailed error messages

### Demo Mode
If the backend is unavailable, the frontend will automatically switch to demo mode:
- Focus timer works locally (no persistence)
- Static data is shown for features and dashboard
- Login will show demo credentials

## Development

- Backend uses Express.js + MongoDB + JWT auth
- Frontend uses React + Parcel bundler + Framer Motion
- Responsive design with dark/light theme support

## Project Structure

```
├── backend/
│   ├── controllers/     # API controllers
│   ├── models/         # MongoDB models
│   ├── routes/         # API routes
│   ├── middleware/     # Auth & error middleware
│   └── config/         # Database config
├── frontend/
│   ├── src/
│   │   ├── components/ # Reusable React components
│   │   ├── pages/      # Page components
│   │   ├── services/   # API service functions
│   │   └── styles/     # CSS styles
└── README.md
```