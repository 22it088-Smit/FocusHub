import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ParticlesBackground from '../components/ParticlesBackground';
import { motion } from 'framer-motion';
import { get } from '../services/api.js';
import { 
  FaClock, 
  FaTasks, 
  FaCalendarCheck, 
  FaChartBar, 
  FaBell,
  FaGamepad
} from 'react-icons/fa';

// Map feature IDs to icons
const featureIcons = {
  'timer': <FaClock size={24} />,
  'tasks': <FaTasks size={24} />,
  'habits': <FaCalendarCheck size={24} />,
  'analytics': <FaChartBar size={24} />,
  'distractions': <FaBell size={24} />,
  'gamification': <FaGamepad size={24} />,
};

export default function Features({ user }) {
  const [features, setFeatures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);
  const navigate = useNavigate(); // React Router navigation hook
  
  useEffect(() => {
    setLoading(true);
    setErr(null);

    // Try to fetch features from API; if it fails (e.g., unauthenticated), fall back to static features
    get('/api/features')
      .then(data => {
        const apiFeatures = data?.features || [];
        setFeatures(apiFeatures);
      })
      .catch(() => {
        // Fallback static features when API is unavailable or returns error
        setFeatures([
          { id: 'timer', title: 'Focus Timer', short: 'Pomodoro-style sessions', detail: 'Timed focus sessions with breaks', status: 'active' },
          { id: 'tasks', title: 'Task Manager', short: 'Keep track of dev tasks', detail: 'Create and prioritize tasks', status: 'active' },
          { id: 'habits', title: 'Habit Tracker', short: 'Build consistent coding habits', detail: 'Track daily developer habits and streaks', status: 'active' },
          { id: 'analytics', title: 'Analytics', short: 'Measure your focus', detail: 'Visualize session trends and productivity metrics', status: 'active' },
          { id: 'distractions', title: 'Distraction Logger', short: 'Track focus interruptions', detail: 'Log and analyze distractions to improve focus', status: 'active' },
          { id: 'gamification', title: 'Gamification', short: 'Level up your productivity', detail: 'Earn points, badges, and track your progress', status: 'active' },
        ]);
      })
      .finally(() => setLoading(false));
  }, []);

  // Page is public — show UI even when user is not signed in

  // Arrange features in a 3x2 grid (3 in top row, 3 in bottom row)
  const topRowFeatures = features.slice(0, 3);
  const bottomRowFeatures = features.slice(3, 6);

  return (
    <div className="features-page" style={{ position: 'relative', minHeight: '85vh', overflow: 'hidden' }}>
      <ParticlesBackground variant="features" />
      <div className="container" style={{ position: 'relative', zIndex: 2, padding: '3rem 1rem' }}>
        <motion.header initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <h1 className="gradient-text" style={{ fontSize: 'clamp(1.6rem, 3.8vw, 2.6rem)', margin: 0 }}>
            Build focus. Ship more. Track everything.
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.75rem', maxWidth: '800px', margin: '0.75rem auto 0' }}>
            Use these developer-first tools to plan, track and measure your coding sessions.
          </p>
        </motion.header>

        {loading && <div className="card">Loading features...</div>}
        {err && <div className="card" style={{ color: 'var(--error)' }}>{err}</div>}

        <div className="features-container">
          {/* Top row */}
          <div className="features-row">
            {topRowFeatures.map((feature, index) => (
              <FeatureCard key={feature.id} feature={feature} index={index} navigate={navigate} />
            ))}
          </div>

          {/* Bottom row */}
          <div className="features-row">
            {bottomRowFeatures.map((feature, index) => (
              <FeatureCard key={feature.id} feature={feature} index={index + 3} navigate={navigate} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Extract FeatureCard as a component for cleaner code
const FeatureCard = ({ feature, index, navigate }) => {
  const handleNavigation = (path) => {
    navigate(path);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 * index }}
      whileHover={{ y: -8, boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)' }}
      className="feature-card"
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1.25rem' }}>
        <div className="feature-icon">
          {featureIcons[feature.id] || <div className="feature-initials">{feature.title.split(' ').map(s => s[0]).slice(0,2).join('')}</div>}
        </div>
        <div style={{ flex: 1 }}>
          <h3 style={{ margin: 0, fontSize: '1.25rem' }}>{feature.title}</h3>
          <p style={{ marginTop: '0.4rem', color: 'var(--text-secondary)', fontWeight: '500' }}>{feature.short}</p>
        </div>
      </div>

      <div style={{ marginTop: '1rem', color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
        {feature.detail}
      </div>
      
      <div style={{ marginTop: '1.5rem' }}>
        {feature.id === 'timer' ? (
          <button className="btn btn-secondary" onClick={() => handleNavigation('/focus')}>
            Open
          </button>
        ) : feature.id === 'tasks' ? (
          <button className="btn btn-secondary" onClick={() => handleNavigation('/tasks')}>
            Open
          </button>
        ) : feature.id === 'habits' ? (
          <button className="btn btn-secondary" onClick={() => handleNavigation('/habits')}>
            Open
          </button>
        ) : feature.id === 'analytics' ? (
          <button className="btn btn-secondary" onClick={() => handleNavigation('/analytics')}>
            Open
          </button>
        ) : feature.id === 'distractions' ? (
          <button className="btn btn-secondary" onClick={() => handleNavigation('/distractions')}>
            Open
          </button>
        ) : feature.id === 'gamification' ? (
          <button className="btn btn-secondary" onClick={() => handleNavigation('/gamification')}>
            Open
          </button>
        ) : (
          <button className="btn btn-secondary" onClick={() => alert(`${feature.title} — Coming soon!`)}>
            Open
          </button>
        )}
      </div>
    </motion.article>
  );
};