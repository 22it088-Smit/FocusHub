import React, { useState, useEffect, useContext } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ThemeContext } from '../context/ThemeContext';
import { getHabits, createHabit, updateHabit, deleteHabit, toggleHabitDate } from '../services/habits';
import { notify } from '../services/notifications.js';
import HabitCard from '../components/habits/HabitCard';
import HabitModal from '../components/habits/HabitModal';
import HabitCalendar from '../components/habits/HabitCalendar';
import ParticlesBackground from '../components/ParticlesBackground';

// Demo data for when backend is unavailable
const DEMO_HABITS = [
  {
    _id: 'demo1',
    name: 'Morning Exercise',
    description: 'Do 30 minutes of exercise every morning',
    category: 'Health',
    frequency: 'daily',
    targetCount: 1,
    tags: ['health', 'fitness'],
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    streak: 2,
    history: [
      { date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], done: true },
      { date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], done: true },
      { date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], done: true },
    ]
  },
  {
    _id: 'demo2',
    name: 'Read Books',
    description: 'Read for at least 20 minutes daily',
    category: 'Personal Development',
    frequency: 'daily',
    targetCount: 1,
    tags: ['learning', 'books'],
    createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    streak: 1,
    history: [
      { date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], done: true },
      { date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], done: true },
    ]
  },
  {
    _id: 'demo3',
    name: 'Drink Water',
    description: 'Drink 8 glasses of water daily',
    category: 'Health',
    frequency: 'daily',
    targetCount: 8,
    tags: ['health', 'hydration'],
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    streak: 0,
    history: [
      { date: new Date().toISOString().split('T')[0], done: false },
      { date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], done: true },
      { date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], done: true },
    ]
  }
];

export default function HabitTracker() {
  const { theme } = useContext(ThemeContext);
  const [habits, setHabits] = useState([]);
  const [selectedHabit, setSelectedHabit] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [demoMode, setDemoMode] = useState(false);
  const [filterTag, setFilterTag] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  // Get all unique tags from habits
  const uniqueTags = [...new Set(habits.flatMap(habit => habit.tags || []))];

  // Fetch habits on component mount
  useEffect(() => {
    fetchHabits();
  }, []);

  // Fetch habits from API
  const fetchHabits = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getHabits();
      if (response && response.ok) {
        const data = await response.json();
        setHabits(data);
        setDemoMode(false);
      } else if (response && response.error) {
        console.log('Backend unavailable, switching to demo mode');
        setHabits(DEMO_HABITS);
        setDemoMode(true);
        setError(null);
      } else {
        console.log('API error, switching to demo mode');
        setHabits(DEMO_HABITS);
        setDemoMode(true);
        setError(null);
      }
    } catch (err) {
      console.error('Error fetching habits:', err);
      console.log('Network error, switching to demo mode');
      setHabits(DEMO_HABITS);
      setDemoMode(true);
      setError(null);
    } finally {
      setLoading(false);
    }
  };

  // Handle creating a new habit
  const handleCreateHabit = async (habitData) => {
    if (demoMode) {
      // Demo mode: add habit to local state
      const newHabit = {
        _id: 'demo' + Date.now(),
        ...habitData,
        createdAt: new Date().toISOString(),
        history: [],
        streak: 0
      };
      setHabits(prev => [newHabit, ...prev]);
      setIsModalOpen(false);
      return;
    }

    try {
      const response = await createHabit(habitData);
      if (response && response.ok) {
        fetchHabits();
        setIsModalOpen(false);
      } else {
        setError('Failed to create habit');
      }
    } catch (err) {
      setError('An error occurred while creating habit');
      console.error(err);
    }
  };

  // Handle updating an existing habit
  const handleUpdateHabit = async (habitData) => {
    if (demoMode) {
      // Demo mode: update habit in local state
      setHabits(prev => prev.map(habit => 
        habit._id === selectedHabit._id 
          ? { ...habit, ...habitData }
          : habit
      ));
      setIsModalOpen(false);
      return;
    }

    try {
      const response = await updateHabit(selectedHabit._id, habitData);
      if (response && response.ok) {
        fetchHabits();
        setIsModalOpen(false);
      } else {
        setError('Failed to update habit');
      }
    } catch (err) {
      setError('An error occurred while updating habit');
      console.error(err);
    }
  };

  // Handle habit deletion
  const handleDeleteHabit = async (habitId) => {
    const habit = habits.find(h => h._id === habitId);
    const habitName = habit?.name || 'this habit';
    
    if (window.confirm(`Are you sure you want to delete "${habitName}"?`)) {
      if (demoMode) {
        // Demo mode: remove habit from local state
        setHabits(prev => prev.filter(habit => habit._id !== habitId));
        notify.success(`Habit "${habitName}" deleted successfully! 🗑️`);
        return;
      }

      try {
        const response = await deleteHabit(habitId);
        if (response && response.ok) {
          fetchHabits();
          notify.success(`Habit "${habitName}" deleted successfully! 🗑️`);
        } else {
          setError('Failed to delete habit');
          notify.error('Failed to delete habit. Please try again.');
        }
      } catch (err) {
        setError('An error occurred while deleting habit');
        notify.error('An error occurred while deleting habit');
        console.error(err);
      }
    }
  };

  // Handle toggling a habit for a specific date
  const handleToggleHabit = async (habitId, date) => {
    const targetDate = date || new Date().toISOString().slice(0, 10);
    
    if (demoMode) {
      // Demo mode: update habit in local state
      setHabits(prev => prev.map(habit => {
        if (habit._id === habitId) {
          const historyIndex = (habit.history || []).findIndex(h => h.date === targetDate);
          let updatedHistory = [...(habit.history || [])];
          
          if (historyIndex >= 0) {
            updatedHistory[historyIndex] = {
              ...updatedHistory[historyIndex],
              done: !updatedHistory[historyIndex].done
            };
          } else {
            updatedHistory.push({ date: targetDate, done: true });
          }
          
          // Simple streak calculation for demo
          const isDoneToday = historyIndex >= 0 ? !habit.history[historyIndex].done : true;
          let newStreak = habit.streak || 0;
          if (isDoneToday) {
            newStreak += 1;
          } else {
            newStreak = Math.max(0, newStreak - 1);
          }
          
          // Show notification for demo mode
          if (isDoneToday) {
            if (newStreak === 1) {
              notify.success(`🎉 Great job! You've started your "${habit.name}" habit!`);
            } else if (newStreak > 1) {
              notify.success(`🔥 Awesome! ${newStreak}-day streak for "${habit.name}"!`);
            }
          } else {
            notify.info(`📝 Marked "${habit.name}" as undone for ${targetDate}`);
          }
          
          return {
            ...habit,
            history: updatedHistory,
            streak: newStreak
          };
        }
        return habit;
      }));
      return;
    }

    try {
      // Optimistic update for real API
      const currentHabit = habits.find(h => h._id === habitId);
      const isDoneCurrently = (currentHabit?.history || []).find(h => h.date === targetDate)?.done;
      const willBeDone = !isDoneCurrently;
      
      setHabits(habits.map(habit => {
        if (habit._id === habitId) {
          const historyIndex = (habit.history || []).findIndex(h => h.date === targetDate);
          
          let updatedHistory = [...(habit.history || [])];
          if (historyIndex >= 0) {
            updatedHistory[historyIndex] = {
              ...updatedHistory[historyIndex],
              done: !updatedHistory[historyIndex].done
            };
          } else {
            updatedHistory.push({ date: targetDate, done: true });
          }
          
          return {
            ...habit,
            history: updatedHistory
          };
        }
        return habit;
      }));
      
      // Call API
      const response = await toggleHabitDate(habitId, targetDate);
      if (response && response.ok) {
        const updatedHabit = await response.json();
        // Update habit with server response
        setHabits(habits.map(h => h._id === habitId ? updatedHabit : h));
        
        // Show success notification
        if (willBeDone) {
          const streak = updatedHabit.streak || 1;
          if (streak === 1) {
            notify.success(`🎉 Great job! You've started your "${currentHabit?.name}" habit!`);
          } else if (streak > 1) {
            notify.success(`🔥 Awesome! ${streak}-day streak for "${currentHabit?.name}"!`);
          }
        } else {
          notify.info(`📝 Marked "${currentHabit?.name}" as undone for ${targetDate}`);
        }
      } else {
        // Revert optimistic update on error
        fetchHabits();
        setError('Failed to update habit');
        notify.error('Failed to update habit. Please try again.');
      }
    } catch (err) {
      fetchHabits(); // Revert on error
      setError('An error occurred while updating habit');
      notify.error('An error occurred while updating habit');
      console.error(err);
    }
  };

  // Open modal to edit a habit
  const handleEditHabit = (habit) => {
    setSelectedHabit(habit);
    setIsModalOpen(true);
  };

  // Open modal to create a new habit
  const handleOpenCreateModal = () => {
    setSelectedHabit(null);
    setIsModalOpen(true);
  };

  // Open calendar for a specific habit
  const handleOpenCalendar = (habit) => {
    setSelectedHabit(habit);
    setIsCalendarOpen(true);
  };

  // Filter and sort habits
  const filteredHabits = habits
    .filter(habit => !filterTag || (habit.tags || []).includes(filterTag))
    .sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.createdAt) - new Date(a.createdAt);
      } else if (sortBy === 'streak') {
        return (b.streak || 0) - (a.streak || 0);
      } else if (sortBy === 'completion') {
        return (b.completion30d || 0) - (a.completion30d || 0);
      }
      return 0;
    });

  // Stats calculation
  const stats = {
    total: habits.length,
    completed: habits.filter(habit => 
      habit.history?.some(h => h.date === new Date().toISOString().slice(0, 10) && h.done)
    ).length,
    streak: Math.max(0, ...habits.map(h => h.streak || 0)),
    average: habits.length ? 
      Math.round(habits.reduce((acc, h) => acc + (h.completion30d || 0), 0) / habits.length) :
      0
  };

  return (
    <div className={`habit-tracker-page ${theme}`}>
      <ParticlesBackground />

      <div className="container">
        <motion.div
          className="page-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <h1>Habit Tracker</h1>
          <p>Track and build consistent developer habits</p>
        </motion.div>

        {/* {demoMode && (
          <motion.div 
            className="demo-mode-indicator"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{
              background: 'linear-gradient(135deg, var(--warning-color, #f59e0b), var(--info-color, #3b82f6))',
              color: 'white',
              padding: '8px 16px',
              borderRadius: '20px',
              marginBottom: '20px',
              textAlign: 'center',
              fontSize: '14px',
              fontWeight: '500',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
            }}
          >
            🔧 Backend unavailable - using demo mode with sample habits
          </motion.div>
        )} */}

        {/* Centered stats panel */}
        <div className="stats-panel-wrapper">
          <div className="stats-panel">
            <div className="stat-item">
              <div className="stat-value">{stats.total}</div>
              <div className="stat-label">Total Habits</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">{stats.completed}</div>
              <div className="stat-label">Completed Today</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">{stats.streak}</div>
              <div className="stat-label">Best Streak</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">{stats.average}%</div>
              <div className="stat-label">30-Day Average</div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="habits-controls">
          <button className="btn-primary" onClick={handleOpenCreateModal}>
            <span className="icon">+</span> New Habit
          </button>
          
          <div className="habits-filters">
            <select 
              value={sortBy} 
              onChange={(e) => setSortBy(e.target.value)}
              className="sort-select"
            >
              <option value="newest">Newest</option>
              <option value="streak">Highest Streak</option>
              <option value="completion">Highest Completion</option>
            </select>
            
            <select 
              value={filterTag} 
              onChange={(e) => setFilterTag(e.target.value)}
              className="filter-select"
            >
              <option value="">All Tags</option>
              {uniqueTags.map(tag => (
                <option key={tag} value={tag}>{tag}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Error message */}
        {error && (
          <div className="error-banner">
            <p>{typeof error === 'string' ? error : JSON.stringify(error)}</p>
            <button onClick={() => setError(null)}>×</button>
          </div>
        )}

        {/* Loading state */}
        {loading && <div className="loading-spinner-container"><div className="loading-spinner"></div></div>}

        {/* Empty state */}
        {!loading && habits.length === 0 && (
          <div className="empty-state">
            <h3>No habits yet</h3>
            <p>Create your first developer habit to start building consistency</p>
            <button className="btn-primary" onClick={handleOpenCreateModal}>
              Create First Habit
            </button>
          </div>
        )}

        {/* Habits grid */}
        {!loading && habits.length > 0 && (
          <motion.div 
            className="habit-grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            {filteredHabits.map(habit => (
              <HabitCard
                key={habit._id}
                habit={habit}
                onToggle={handleToggleHabit}
                onEdit={handleEditHabit}
                onDelete={handleDeleteHabit}
                onOpenCalendar={() => handleOpenCalendar(habit)}
              />
            ))}
          </motion.div>
        )}

        {/* Create/Edit Modal */}
        <HabitModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={selectedHabit ? handleUpdateHabit : handleCreateHabit}
          habit={selectedHabit}
        />

        {/* Calendar Modal */}
        {isCalendarOpen && selectedHabit && (
          <div className="modal-overlay">
            <motion.div
              className="modal calendar-modal"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ type: 'spring', damping: 20 }}
            >
              <div className="modal-header">
                <h2>{selectedHabit.title} - Calendar</h2>
                <button className="modal-close" onClick={() => setIsCalendarOpen(false)}>×</button>
              </div>
              <div className="modal-body">
                <HabitCalendar
                  habitId={selectedHabit._id}
                  history={selectedHabit.history || []}
                  onToggleDate={handleToggleHabit}
                />
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
}