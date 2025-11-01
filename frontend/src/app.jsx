import React, { useState, useEffect } from 'react';
import './styles/globals.css';
import './styles/toast.css';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { AnimatePresence, motion } from 'framer-motion';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Navbar from './components/Navbar.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
import Home from './pages/Home.jsx';
import Features from './pages/Features.jsx';
import FocusTimer from './pages/FocusTimer.jsx';
import TaskManager from './pages/TaskManager.jsx';
import HabitTracker from './pages/HabitTracker.jsx';
import Analytics from './pages/Analytics.jsx';
import Dashboard from './pages/Dashboard.jsx';
import DistractionLogger from './pages/DistractionLogger.jsx';
import Gamification from './pages/Gamification.jsx';
import Profile from './pages/Profile.jsx';
import { get } from './services/api.js';

// Wrapper for page transitions
const PageTransition = ({ children }) => {
  const location = useLocation();
  
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.2 }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};

// Loading spinner component
const LoadingSpinner = () => (
  <div className="loading-container">
    <div className="spinner"></div>
    <p>Loading...</p>
  </div>
);

export default function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    // call and await to avoid unhandled rejections
    (async () => {
      try {
        await verifyAuthentication();
      } catch (err) {
        // verifyAuthentication handles cleanup and logs; keep UI stable
        console.warn('verifyAuthentication failed:', err?.message || err);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const verifyAuthentication = async () => {
    setAuthLoading(true);
    try {
      const token = localStorage.getItem('ff_token');
      const savedUser = localStorage.getItem('ff_user');

      if (!token || !savedUser) {
        localStorage.removeItem('ff_user');
        localStorage.removeItem('ff_token');
        setUser(null);
        return;
      }

      // backend call — get attaches Authorization header via api interceptor
      const res = await get('/api/auth/me');

      // Check if API call was successful (our API helpers now return { ok: false, error } on failure)
      if (res && res.ok === false) {
        // API returned an error (like 401 Unauthorized) - clear auth and continue
        console.warn('Auth verification failed:', res.error);
        localStorage.removeItem('ff_user');
        localStorage.removeItem('ff_token');
        setUser(null);
        return;
      }

      // backend may return { ok: true, user } or user directly
      const fetchedUser = res?.user ?? (res?.ok && res.user) ?? res ?? null;

      if (fetchedUser && typeof fetchedUser === 'object' && fetchedUser.id) {
        setUser(fetchedUser);
        localStorage.setItem('ff_user', JSON.stringify(fetchedUser));
      } else {
        // invalid response -> clear
        localStorage.removeItem('ff_user');
        localStorage.removeItem('ff_token');
        setUser(null);
      }
    } catch (err) {
      // This catch shouldn't happen much now since API helpers return error objects
      console.warn('Authentication verification failed: ', err?.response?.status || err.message || err);
      localStorage.removeItem('ff_user');
      localStorage.removeItem('ff_token');
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogin = (userData, token) => {
    // Accept either when Login provides both user+token or when login logic stored token already
    if (!userData && !token) {
      console.error("Login missing user data and token");
      return;
    }
    if (token) localStorage.setItem('ff_token', token);
    if (userData) {
      setUser(userData);
      localStorage.setItem('ff_user', JSON.stringify(userData));
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('ff_user');
    localStorage.removeItem('ff_token');
  };

  const ProtectedRoute = ({ children }) => {
    if (authLoading) return <LoadingSpinner />;
    return user ? children : <Navigate to="/login" replace />;
  };

  const PublicRoute = ({ children }) => {
    if (authLoading) return <LoadingSpinner />;
    return !user ? children : <Navigate to="/" replace />;
  };

  return (
    <ThemeProvider>
      <Router>
        <div className="app">
          <Navbar user={user} onLogout={handleLogout} />
          <div className="container">
            <Routes>
              <Route path="/" element={<ProtectedRoute><PageTransition><Home user={user} /></PageTransition></ProtectedRoute>} />
              <Route path="/features" element={<PageTransition><Features user={user} /></PageTransition>} />
              <Route path="/dashboard" element={<PageTransition><Dashboard user={user} /></PageTransition>} />
              <Route path="/profile" element={<ProtectedRoute><PageTransition><Profile user={user} /></PageTransition></ProtectedRoute>} />
              <Route path="/analytics" element={<ProtectedRoute><PageTransition><Analytics user={user} /></PageTransition></ProtectedRoute>} />
              <Route path="/habits" element={<ProtectedRoute><PageTransition><HabitTracker user={user} /></PageTransition></ProtectedRoute>} />
              <Route path="/tasks" element={<ProtectedRoute><PageTransition><TaskManager user={user} /></PageTransition></ProtectedRoute>} />
              <Route path="/focus" element={<ProtectedRoute><PageTransition><FocusTimer user={user} /></PageTransition></ProtectedRoute>} />
              <Route path="/distractions" element={<ProtectedRoute><PageTransition><DistractionLogger user={user} /></PageTransition></ProtectedRoute>} />
              <Route path="/gamification" element={<ProtectedRoute><PageTransition><Gamification user={user} /></PageTransition></ProtectedRoute>} />

              <Route path="/login" element={<PublicRoute><PageTransition><Login onLogin={handleLogin} /></PageTransition></PublicRoute>} />
              <Route path="/signup" element={<PublicRoute><PageTransition><Signup onLogin={handleLogin} /></PageTransition></PublicRoute>} />
              <Route path="/forgot" element={<PublicRoute><PageTransition><ForgotPassword /></PageTransition></PublicRoute>} />
              <Route path="/forgot-password" element={<PublicRoute><PageTransition><ForgotPassword /></PageTransition></PublicRoute>} />
              <Route path="/reset" element={<PublicRoute><PageTransition><ResetPassword /></PageTransition></PublicRoute>} />
              <Route path="/reset-password" element={<PublicRoute><PageTransition><ResetPassword /></PageTransition></PublicRoute>} />

              <Route path="*" element={<Navigate to={user ? '/' : '/features'} replace />} />
            </Routes>
          </div>
        </div>
      </Router>
      
      {/* Professional Developer-Friendly Toast Notifications */}
      <ToastContainer
        position="top-center"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={true}
        closeOnClick={true}
        rtl={false}
        pauseOnFocusLoss={true}
        draggable={false}
        pauseOnHover={true}
        theme="light"
        limit={3}
        stacked={false}
        transition={undefined}
      />
    </ThemeProvider>
  );
}