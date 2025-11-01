import React, { useState } from 'react';
import ParticlesBackground from '../components/ParticlesBackground';
import { motion } from 'framer-motion';
import { 
  FaClock, 
  FaTasks, 
  FaCalendarCheck, 
  FaChartBar, 
  FaFire, 
  FaTrophy,
  FaPlay,
  FaPlus,
  FaEye,
  FaArrowUp,
  FaArrowDown,
  FaCheckCircle,
  FaCode,
  FaCoffee
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

export default function Dashboard({ user }) {
  const navigate = useNavigate();
  
  // Dummy data for demonstration
  const dummyStats = {
    todayMinutes: 127,
    weekMinutes: 892,
    totalSessions: 23,
    currentStreak: 7,
    completedTasks: 15,
    totalTasks: 23,
    focusScore: 8.4
  };

  const dummyRecentSessions = [
    { id: 1, task: 'React Component Development', duration: 45, date: '2024-12-19', type: 'focus' },
    { id: 2, task: 'API Integration', duration: 30, date: '2024-12-19', type: 'focus' },
    { id: 3, task: 'Code Review', duration: 25, date: '2024-12-18', type: 'focus' },
    { id: 4, task: 'Break Time', duration: 10, date: '2024-12-18', type: 'break' }
  ];

  const dummyTasks = [
    { id: 1, title: 'Fix login authentication bug', priority: 'high', completed: false },
    { id: 2, title: 'Implement dashboard charts', priority: 'medium', completed: false },
    { id: 3, title: 'Update documentation', priority: 'low', completed: true },
    { id: 4, title: 'Code review for PR #123', priority: 'high', completed: false }
  ];

  const dummyHabits = [
    { id: 1, name: 'Daily Coding', streak: 7, completed: true },
    { id: 2, name: 'Morning Focus Session', streak: 4, completed: true },
    { id: 3, name: 'Code Review', streak: 3, completed: false },
    { id: 4, name: 'Learning New Tech', streak: 2, completed: false }
  ];

  // Demo credentials info
  const demoCredentials = {
    email: 'demo@focusflick.test',
    password: 'demopassword',
    userName: 'Demo Developer'
  };

  const startQuickSession = (minutes) => {
    // In real app, this would start a focus session
    alert(`Starting ${minutes}-minute focus session! (Demo)`);
  };

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      case 'low': return '#10b981';
      default: return 'var(--text-secondary)';
    }
  };

  return (
    <div style={{ position: 'relative', minHeight: '100vh', overflow: 'hidden' }}>
      <ParticlesBackground variant="home" />
      <div className="container" style={{ position: 'relative', zIndex: 2, padding: '2rem 1rem', maxWidth: '1400px', margin: '0 auto' }}>
        
        {/* Header */}
        <motion.header 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }}
          style={{ marginBottom: '2.5rem' }}
        >
          <h1 style={{ margin: 0, fontSize: 'clamp(1.8rem, 4vw, 2.5rem)' }} className="gradient-text">
            {user ? `Welcome back, ${user.name}` : `Welcome back, ${demoCredentials.userName}`}
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem', fontSize: '1.1rem' }}>
            Ready to boost your productivity? Let's make today count! 🚀
          </p>
        </motion.header>

        {/* Demo Credentials Banner */}
        {!user && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }} 
            animate={{ opacity: 1, y: 0 }}
            className="card"
            style={{ 
              background: 'linear-gradient(135deg, rgba(90, 116, 237, 0.1), rgba(116, 143, 252, 0.1))',
              border: '1px solid rgba(90, 116, 237, 0.2)',
              marginBottom: '2rem',
              padding: '1rem 1.5rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--primary-color)' }}>🎯 Demo Account Active</h4>
                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  <strong>Email:</strong> {demoCredentials.email} | <strong>Password:</strong> {demoCredentials.password}
                </p>
              </div>
              <button 
                className="btn btn-secondary" 
                onClick={() => navigate('/login')}
                style={{ padding: '0.5rem 1rem' }}
              >
                Login Now
              </button>
            </div>
          </motion.div>
        )}

        {/* Stats Grid */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', 
            gap: '1.5rem', 
            marginBottom: '2.5rem' 
          }}
        >
          
          {/* Today's Focus */}
          <div className="card" style={{ background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.1), rgba(248, 113, 113, 0.1))', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <div style={{ padding: '0.75rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '12px' }}>
                <FaClock size={24} color="#ef4444" />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', color: '#10b981', fontSize: '0.85rem' }}>
                <FaArrowUp size={12} style={{ marginRight: '4px' }} />
                +23%
              </div>
            </div>
            <h3 style={{ margin: '0 0 0.25rem 0', fontSize: '2rem', fontWeight: '700' }}>{dummyStats.todayMinutes}</h3>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontWeight: '500' }}>Minutes focused today</p>
          </div>

          {/* Weekly Progress */}
          <div className="card" style={{ background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(52, 211, 153, 0.1))', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <div style={{ padding: '0.75rem', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '12px' }}>
                <FaChartBar size={24} color="#10b981" />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', color: '#10b981', fontSize: '0.85rem' }}>
                <FaArrowUp size={12} style={{ marginRight: '4px' }} />
                +12%
              </div>
            </div>
            <h3 style={{ margin: '0 0 0.25rem 0', fontSize: '2rem', fontWeight: '700' }}>{dummyStats.weekMinutes}</h3>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontWeight: '500' }}>Minutes this week</p>
          </div>

          {/* Current Streak */}
          <div className="card" style={{ background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.1), rgba(251, 191, 36, 0.1))', border: '1px solid rgba(245, 158, 11, 0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <div style={{ padding: '0.75rem', background: 'rgba(245, 158, 11, 0.1)', borderRadius: '12px' }}>
                <FaFire size={24} color="#f59e0b" />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', color: '#10b981', fontSize: '0.85rem' }}>
                <FaFire size={12} style={{ marginRight: '4px' }} />
                Hot!
              </div>
            </div>
            <h3 style={{ margin: '0 0 0.25rem 0', fontSize: '2rem', fontWeight: '700' }}>{dummyStats.currentStreak}</h3>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontWeight: '500' }}>Day streak</p>
          </div>

          {/* Focus Score */}
          <div className="card" style={{ background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.1), rgba(167, 139, 250, 0.1))', border: '1px solid rgba(139, 92, 246, 0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <div style={{ padding: '0.75rem', background: 'rgba(139, 92, 246, 0.1)', borderRadius: '12px' }}>
                <FaTrophy size={24} color="#8b5cf6" />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', color: '#10b981', fontSize: '0.85rem' }}>
                Excellent
              </div>
            </div>
            <h3 style={{ margin: '0 0 0.25rem 0', fontSize: '2rem', fontWeight: '700' }}>{dummyStats.focusScore}/10</h3>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontWeight: '500' }}>Focus score</p>
          </div>

        </motion.div>

        {/* Quick Actions */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          style={{ marginBottom: '2.5rem' }}
        >
          <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>Quick Actions</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            
            <motion.button 
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="card"
              onClick={() => startQuickSession(25)}
              style={{ 
                border: 'none',
                cursor: 'pointer',
                background: 'linear-gradient(135deg, var(--primary-color), var(--primary-hover))',
                color: 'white',
                textAlign: 'left',
                transition: 'all 0.2s ease'
              }}
            >
              <FaPlay size={20} style={{ marginBottom: '0.5rem' }} />
              <h4 style={{ margin: '0 0 0.25rem 0' }}>Start 25min Focus</h4>
              <p style={{ margin: 0, opacity: 0.9, fontSize: '0.9rem' }}>Begin a Pomodoro session</p>
            </motion.button>

            <motion.button 
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="card"
              onClick={() => navigate('/tasks')}
              style={{ 
                border: 'none',
                cursor: 'pointer',
                background: 'linear-gradient(135deg, #10b981, #059669)',
                color: 'white',
                textAlign: 'left'
              }}
            >
              <FaPlus size={20} style={{ marginBottom: '0.5rem' }} />
              <h4 style={{ margin: '0 0 0.25rem 0' }}>Add Task</h4>
              <p style={{ margin: 0, opacity: 0.9, fontSize: '0.9rem' }}>Create a new task</p>
            </motion.button>

            <motion.button 
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="card"
              onClick={() => navigate('/analytics')}
              style={{ 
                border: 'none',
                cursor: 'pointer',
                background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                color: 'white',
                textAlign: 'left'
              }}
            >
              <FaEye size={20} style={{ marginBottom: '0.5rem' }} />
              <h4 style={{ margin: '0 0 0.25rem 0' }}>View Analytics</h4>
              <p style={{ margin: 0, opacity: 0.9, fontSize: '0.9rem' }}>Check your progress</p>
            </motion.button>

            <motion.button 
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="card"
              onClick={() => navigate('/habits')}
              style={{ 
                border: 'none',
                cursor: 'pointer',
                background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
                color: 'white',
                textAlign: 'left'
              }}
            >
              <FaCalendarCheck size={20} style={{ marginBottom: '0.5rem' }} />
              <h4 style={{ margin: '0 0 0.25rem 0' }}>Track Habits</h4>
              <p style={{ margin: 0, opacity: 0.9, fontSize: '0.9rem' }}>Manage daily habits</p>
            </motion.button>

          </div>
        </motion.div>

        {/* Main Content Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem' }}>
          
          {/* Recent Sessions */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }} 
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="card"
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h3 style={{ margin: 0, display: 'flex', alignItems: 'center' }}>
                <FaClock style={{ marginRight: '0.5rem', color: 'var(--primary-color)' }} />
                Recent Sessions
              </h3>
              <button 
                className="btn btn-secondary" 
                onClick={() => navigate('/focus')}
                style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
              >
                View All
              </button>
            </div>
            
            <div style={{ space: '1rem' }}>
              {dummyRecentSessions.map((session, index) => (
                <motion.div 
                  key={session.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + index * 0.1 }}
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between',
                    padding: '1rem 0',
                    borderBottom: index < dummyRecentSessions.length - 1 ? '1px solid var(--border-color)' : 'none'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <div style={{ 
                      padding: '0.5rem', 
                      background: session.type === 'focus' ? 'rgba(90, 116, 237, 0.1)' : 'rgba(16, 185, 129, 0.1)', 
                      borderRadius: '8px',
                      marginRight: '1rem'
                    }}>
                      {session.type === 'focus' ? <FaCode size={16} color="var(--primary-color)" /> : <FaCoffee size={16} color="#10b981" />}
                    </div>
                    <div>
                      <h5 style={{ margin: '0 0 0.25rem 0', fontWeight: '600' }}>{session.task}</h5>
                      <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{session.date}</p>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: '600', color: 'var(--primary-color)' }}>{session.duration}m</div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Active Tasks */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }} 
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="card"
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h3 style={{ margin: 0, display: 'flex', alignItems: 'center' }}>
                <FaTasks style={{ marginRight: '0.5rem', color: 'var(--primary-color)' }} />
                Active Tasks ({dummyStats.completedTasks}/{dummyStats.totalTasks})
              </h3>
              <button 
                className="btn btn-secondary" 
                onClick={() => navigate('/tasks')}
                style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
              >
                Manage
              </button>
            </div>

            <div>
              {dummyTasks.slice(0, 4).map((task, index) => (
                <motion.div 
                  key={task.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + index * 0.1 }}
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    padding: '0.75rem 0',
                    borderBottom: index < 3 ? '1px solid var(--border-color)' : 'none'
                  }}
                >
                  <div style={{ 
                    padding: '0.25rem', 
                    marginRight: '1rem',
                    color: task.completed ? '#10b981' : 'var(--text-secondary)'
                  }}>
                    <FaCheckCircle size={16} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <h5 style={{ 
                      margin: '0 0 0.25rem 0', 
                      fontWeight: '500',
                      textDecoration: task.completed ? 'line-through' : 'none',
                      opacity: task.completed ? 0.6 : 1
                    }}>
                      {task.title}
                    </h5>
                    <div style={{ 
                      display: 'inline-block',
                      padding: '0.2rem 0.5rem',
                      borderRadius: '12px',
                      fontSize: '0.75rem',
                      fontWeight: '500',
                      background: `${getPriorityColor(task.priority)}20`,
                      color: getPriorityColor(task.priority)
                    }}>
                      {task.priority.toUpperCase()}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Today's Habits */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="card"
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h3 style={{ margin: 0, display: 'flex', alignItems: 'center' }}>
                <FaCalendarCheck style={{ marginRight: '0.5rem', color: 'var(--primary-color)' }} />
                Today's Habits
              </h3>
              <button 
                className="btn btn-secondary" 
                onClick={() => navigate('/habits')}
                style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
              >
                View All
              </button>
            </div>

            <div>
              {dummyHabits.map((habit, index) => (
                <motion.div 
                  key={habit.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between',
                    padding: '0.75rem 0',
                    borderBottom: index < dummyHabits.length - 1 ? '1px solid var(--border-color)' : 'none'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <div style={{ 
                      padding: '0.25rem', 
                      marginRight: '1rem',
                      color: habit.completed ? '#10b981' : 'var(--text-secondary)'
                    }}>
                      <FaCheckCircle size={16} />
                    </div>
                    <div>
                      <h5 style={{ margin: '0 0 0.25rem 0', fontWeight: '500' }}>{habit.name}</h5>
                      <div style={{ display: 'flex', alignItems: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        <FaFire size={12} style={{ marginRight: '0.25rem', color: '#f59e0b' }} />
                        {habit.streak} day streak
                      </div>
                    </div>
                  </div>
                  <div style={{ 
                    padding: '0.25rem 0.75rem',
                    borderRadius: '12px',
                    fontSize: '0.75rem',
                    fontWeight: '600',
                    background: habit.completed ? '#10b98120' : '#ef444420',
                    color: habit.completed ? '#10b981' : '#ef4444'
                  }}>
                    {habit.completed ? 'DONE' : 'TODO'}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Productivity Tips */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="card"
            style={{ background: 'linear-gradient(135deg, rgba(90, 116, 237, 0.05), rgba(116, 143, 252, 0.05))' }}
          >
            <h3 style={{ margin: '0 0 1.5rem 0', display: 'flex', alignItems: 'center' }}>
              <FaTrophy style={{ marginRight: '0.5rem', color: 'var(--primary-color)' }} />
              💡 Productivity Tips
            </h3>

            <div>
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                style={{ marginBottom: '1rem', padding: '1rem', background: 'var(--card-bg)', borderRadius: '8px' }}
              >
                <h5 style={{ margin: '0 0 0.5rem 0', color: 'var(--primary-color)' }}>🎯 Focus Tip of the Day</h5>
                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  Try the 2-minute rule: If a task takes less than 2 minutes, do it immediately instead of adding it to your todo list.
                </p>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7 }}
                style={{ padding: '1rem', background: 'var(--card-bg)', borderRadius: '8px' }}
              >
                <h5 style={{ margin: '0 0 0.5rem 0', color: '#10b981' }}>🌟 Achievement Unlocked!</h5>
                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  You've maintained a 7-day focus streak! Keep going to unlock the "Consistency Master" badge.
                </p>
              </motion.div>
            </div>
          </motion.div>

        </div>

        {/* Footer Stats */}
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          style={{ 
            marginTop: '3rem', 
            padding: '1.5rem', 
            textAlign: 'center',
            background: 'linear-gradient(135deg, rgba(90, 116, 237, 0.05), rgba(116, 143, 252, 0.05))',
            borderRadius: '12px'
          }}
        >
          <h4 style={{ margin: '0 0 1rem 0' }}>🚀 Ready to supercharge your productivity?</h4>
          <p style={{ margin: '0 0 1.5rem 0', color: 'var(--text-secondary)' }}>
            Join thousands of developers using FocusFlick to build better coding habits and ship more features.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <button 
              className="btn"
              onClick={() => startQuickSession(25)}
              style={{ padding: '0.75rem 1.5rem' }}
            >
              <FaPlay style={{ marginRight: '0.5rem' }} />
              Start Focusing Now
            </button>
            <button 
              className="btn btn-secondary"
              onClick={() => navigate('/features')}
              style={{ padding: '0.75rem 1.5rem' }}
            >
              Explore Features
            </button>
          </div>
        </motion.div>

      </div>
    </div>
  );
}
