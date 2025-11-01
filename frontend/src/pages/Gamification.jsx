import React, { useState, useEffect, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ThemeContext } from '../context/ThemeContext.jsx';
import {
  getGamificationStats,
  getAllBadges,
  getLeaderboard,
  getProgressPercentage,
  getXpForNextLevel
} from '../services/gamification.js';
import { toast } from 'react-toastify';
import '../styles/gamification.css';

const Gamification = ({ user }) => {
  const { darkMode } = useContext(ThemeContext);
  const [stats, setStats] = useState({
    points: 0,
    level: 1,
    xp: 0,
    streak: 0,
    badges: [],
    achievements: []
  });
  const [allBadges, setAllBadges] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    loadGamificationData();
  }, []);

  const loadGamificationData = async () => {
    setLoading(true);
    try {
      const [statsRes, badgesRes, leaderboardRes] = await Promise.all([
        getGamificationStats(),
        getAllBadges(),
        getLeaderboard()
      ]);

      if (statsRes && !statsRes.error) {
        setStats(statsRes);
      }

      if (badgesRes && !badgesRes.error) {
        setAllBadges(badgesRes);
      }

      if (leaderboardRes && !leaderboardRes.error) {
        setLeaderboard(leaderboardRes);
      }
    } catch (error) {
      toast.error('Failed to load gamification data');
    } finally {
      setLoading(false);
    }
  };

  const getBadgeIcon = (badgeId) => {
    const icons = {
      'first_focus': '🎯',
      'streak_7': '🔥',
      'tasks_10': '✅',
      'habit_30': '📅',
      'level_5': '⭐',
      'default': '🏆'
    };
    return icons[badgeId] || icons.default;
  };

  const getMotivationalQuote = () => {
    const quotes = [
      "Focus is not about doing more, but doing what matters most.",
      "Small consistent actions lead to big results.",
      "Your streak is your superpower!",
      "Every session brings you closer to your goals.",
      "Progress, not perfection."
    ];
    return quotes[Math.floor(Math.random() * quotes.length)];
  };

  if (loading) {
    return (
      <div className="gamification-page">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading your achievements...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`gamification-page ${darkMode ? 'dark' : 'light'}`}>
      {/* Header */}
      <motion.div 
        className="page-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="header-content">
          <div className="header-text">
            <h1>🎮 Gamification Hub</h1>
            <p>Track your progress, earn badges, and level up your productivity!</p>
          </div>
          <div className="motivational-quote">
            <span className="quote-icon">💡</span>
            <span className="quote-text">{getMotivationalQuote()}</span>
          </div>
        </div>
      </motion.div>

      {/* Stats Overview */}
      <motion.div 
        className="stats-overview"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
      >
        <div className="stat-card level-card">
          <div className="stat-icon">🚀</div>
          <div className="stat-content">
            <h3>Level {stats.level}</h3>
            <div className="xp-progress">
              <div className="xp-bar">
                <div 
                  className="xp-fill" 
                  style={{ width: `${getProgressPercentage(stats.xp)}%` }}
                ></div>
              </div>
              <span className="xp-text">
                {stats.xp % 100} / 100 XP ({getXpForNextLevel(stats.xp)} to next level)
              </span>
            </div>
          </div>
        </div>

        <div className="stat-card points-card">
          <div className="stat-icon">💎</div>
          <div className="stat-content">
            <h3>{stats.points.toLocaleString()}</h3>
            <p>Total Points</p>
          </div>
        </div>

        <div className="stat-card streak-card">
          <div className="stat-icon">🔥</div>
          <div className="stat-content">
            <h3>{stats.streak}</h3>
            <p>Day Streak</p>
          </div>
        </div>

        <div className="stat-card badges-card">
          <div className="stat-icon">🏆</div>
          <div className="stat-content">
            <h3>{stats.badges.length}</h3>
            <p>Badges Earned</p>
          </div>
        </div>
      </motion.div>

      {/* Tabs Navigation */}
      <motion.div 
        className="tabs-navigation"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        <button 
          className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          📊 Overview
        </button>
        <button 
          className={`tab-btn ${activeTab === 'badges' ? 'active' : ''}`}
          onClick={() => setActiveTab('badges')}
        >
          🏆 Badges
        </button>
        <button 
          className={`tab-btn ${activeTab === 'leaderboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('leaderboard')}
        >
          🏅 Leaderboard
        </button>
      </motion.div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        <motion.div 
          key={activeTab}
          className="tab-content"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'overview' && (
            <div className="overview-content">
              {/* Recent Achievements */}
              <div className="section">
                <h3>🎯 Recent Achievements</h3>
                <div className="achievements-list">
                  {stats.achievements.length > 0 ? (
                    stats.achievements.slice(-5).map((achievement, index) => (
                      <motion.div
                        key={index}
                        className="achievement-item"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <span className="achievement-icon">🎉</span>
                        <span className="achievement-text">{achievement}</span>
                      </motion.div>
                    ))
                  ) : (
                    <div className="empty-state">
                      <p>Complete your first task or focus session to earn achievements!</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Progress Insights */}
              <div className="section">
                <h3>📈 Progress Insights</h3>
                <div className="insights-grid">
                  <div className="insight-card">
                    <h4>Current Level Progress</h4>
                    <div className="circular-progress">
                      <svg viewBox="0 0 36 36" className="circular-chart">
                        <path
                          className="circle-bg"
                          d="M18 2.0845
                            a 15.9155 15.9155 0 0 1 0 31.831
                            a 15.9155 15.9155 0 0 1 0 -31.831"
                        />
                        <path
                          className="circle"
                          strokeDasharray={`${getProgressPercentage(stats.xp)}, 100`}
                          d="M18 2.0845
                            a 15.9155 15.9155 0 0 1 0 31.831
                            a 15.9155 15.9155 0 0 1 0 -31.831"
                        />
                        <text x="18" y="20.35" className="percentage">
                          {Math.round(getProgressPercentage(stats.xp))}%
                        </text>
                      </svg>
                    </div>
                  </div>
                  
                  <div className="insight-card">
                    <h4>Badge Collection</h4>
                    <div className="badge-preview">
                      {stats.badges.slice(-3).map((badge, index) => (
                        <span key={index} className="mini-badge">
                          {getBadgeIcon(badge)}
                        </span>
                      ))}
                      {stats.badges.length > 3 && (
                        <span className="more-badges">+{stats.badges.length - 3}</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'badges' && (
            <div className="badges-content">
              <div className="badges-grid">
                {allBadges.map((badge, index) => {
                  const isEarned = stats.badges.includes(badge.id);
                  return (
                    <motion.div
                      key={badge.id}
                      className={`badge-card ${isEarned ? 'earned' : 'locked'}`}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.1 }}
                      whileHover={{ scale: 1.05 }}
                    >
                      <div className="badge-icon">
                        {isEarned ? getBadgeIcon(badge.id) : '🔒'}
                      </div>
                      <h4 className="badge-name">{badge.name}</h4>
                      <p className="badge-description">{badge.desc}</p>
                      {isEarned && <div className="earned-stamp">✓ Earned</div>}
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'leaderboard' && (
            <div className="leaderboard-content">
              <div className="leaderboard-list">
                {leaderboard.map((entry, index) => (
                  <motion.div
                    key={entry._id}
                    className={`leaderboard-item ${entry.user._id === user?.id ? 'current-user' : ''}`}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <div className="rank">
                      {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
                    </div>
                    <div className="user-info">
                      <h4>{entry.user.name || 'Anonymous'}</h4>
                      <p>Level {entry.level}</p>
                    </div>
                    <div className="user-stats">
                      <span className="points">{entry.points.toLocaleString()} pts</span>
                      <span className="badges">{entry.badges.length} badges</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default Gamification;