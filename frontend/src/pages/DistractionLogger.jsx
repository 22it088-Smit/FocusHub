import React, { useState, useEffect, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ThemeContext } from '../context/ThemeContext.jsx';
import { 
  getDistractions, 
  createDistraction, 
  updateDistraction, 
  deleteDistraction, 
  getDistractionStats,
  formatDistractionForAPI 
} from '../services/distractions.js';
import { toast } from 'react-toastify';
import '../styles/distractionLogger.css';

const DistractionLogger = ({ user }) => {
  const { darkMode } = useContext(ThemeContext);
  const [distractions, setDistractions] = useState([]);
  const [stats, setStats] = useState({ total: 0, byCategory: [], resolved: 0, unresolved: 0 });
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('timestamp');
  
  // Form state
  const [formData, setFormData] = useState({
    description: '',
    category: 'other',
    duration: '',
    notes: ''
  });

  const categories = [
    { value: 'internal', label: 'Internal', icon: '🧠', color: '#6366f1' },
    { value: 'external', label: 'External', icon: '🌐', color: '#10b981' },
    { value: 'other', label: 'Other', icon: '📝', color: '#8b5cf6' }
  ];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [distractionsRes, statsRes] = await Promise.all([
        getDistractions(),
        getDistractionStats()
      ]);

      if (distractionsRes && !distractionsRes.error) {
        setDistractions(distractionsRes);
      } else {
        toast.error('Failed to load distractions');
      }

      if (statsRes && !statsRes.error) {
        setStats(statsRes);
      }
    } catch (error) {
      toast.error('Failed to load distraction data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.description.trim()) {
      toast.error('Please enter a description');
      return;
    }

    try {
      const distractionData = formatDistractionForAPI(
        formData.description,
        formData.category,
        formData.duration,
        formData.notes
      );

      const result = await createDistraction(distractionData);
      if (result && !result.error) {
        toast.success('Distraction logged successfully');
        setFormData({ description: '', category: 'other', duration: '', notes: '' });
        setShowForm(false);
        loadData();
      } else {
        toast.error(result.error || 'Failed to create distraction');
      }
    } catch (error) {
      toast.error('Failed to log distraction');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this distraction?')) return;

    try {
      const result = await deleteDistraction(id);
      if (result && !result.error) {
        toast.success('Distraction deleted');
        loadData();
      } else {
        toast.error('Failed to delete distraction');
      }
    } catch (error) {
      toast.error('Failed to delete distraction');
    }
  };

  const handleToggleResolved = async (distraction) => {
    try {
      const result = await updateDistraction(distraction._id, { 
        resolved: !distraction.resolved 
      });
      if (result && !result.error) {
        toast.success(`Marked as ${!distraction.resolved ? 'resolved' : 'unresolved'}`);
        loadData();
      } else {
        toast.error('Failed to update distraction');
      }
    } catch (error) {
      toast.error('Failed to update distraction');
    }
  };

  const filteredDistractions = distractions.filter(distraction => {
    if (filter === 'all') return true;
    if (filter === 'resolved') return distraction.resolved;
    if (filter === 'unresolved') return !distraction.resolved;
    return distraction.category === filter;
  });

  const sortedDistractions = [...filteredDistractions].sort((a, b) => {
    if (sortBy === 'timestamp') return new Date(b.timestamp) - new Date(a.timestamp);
    if (sortBy === 'duration') return b.duration - a.duration;
    if (sortBy === 'category') return a.category.localeCompare(b.category);
    return 0;
  });

  const getCategoryIcon = (category) => {
    return categories.find(cat => cat.value === category)?.icon || '📝';
  };

  const getCategoryColor = (category) => {
    return categories.find(cat => cat.value === category)?.color || '#8b5cf6';
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="distraction-logger">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading distraction data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`distraction-logger ${darkMode ? 'dark' : 'light'}`}>
      {/* Header */}
      <motion.div 
        className="page-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="header-content">
          <div className="header-text">
            <h1>🎯 Distraction Logger</h1>
            <p>Track and analyze your distractions to boost focus and productivity</p>
          </div>
          <button 
            className="primary-btn"
            onClick={() => setShowForm(!showForm)}
          >
            <span>➕</span>
            Log Distraction
          </button>
        </div>
      </motion.div>

      {/* Statistics Cards */}
      <motion.div 
        className="stats-grid"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
      >
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <h3>{stats.total}</h3>
            <p>Total Distractions</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-content">
            <h3>{stats.resolved}</h3>
            <p>Resolved</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⏳</div>
          <div className="stat-content">
            <h3>{stats.unresolved}</h3>
            <p>Pending</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📈</div>
          <div className="stat-content">
            <h3>{stats.total > 0 ? Math.round((stats.resolved / stats.total) * 100) : 0}%</h3>
            <p>Resolution Rate</p>
          </div>
        </div>
      </motion.div>

      {/* Add Distraction Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div 
            className="form-container"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <form onSubmit={handleSubmit} className="distraction-form">
              <h3>Log New Distraction</h3>
              
              <div className="form-group">
                <label>Description *</label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="What distracted you?"
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                  >
                    {categories.map(cat => (
                      <option key={cat.value} value={cat.value}>
                        {cat.icon} {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Duration (minutes)</label>
                  <input
                    type="number"
                    value={formData.duration}
                    onChange={(e) => setFormData({...formData, duration: e.target.value})}
                    placeholder="0"
                    min="0"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Notes (optional)</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  placeholder="Additional details or context..."
                  rows="3"
                />
              </div>

              <div className="form-actions">
                <button type="button" onClick={() => setShowForm(false)} className="secondary-btn">
                  Cancel
                </button>
                <button type="submit" className="primary-btn">
                  Log Distraction
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filters and Controls */}
      <motion.div 
        className="controls-section"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        <div className="filters">
          <div className="filter-group">
            <label>Filter by:</label>
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="all">All Distractions</option>
              <option value="resolved">Resolved</option>
              <option value="unresolved">Unresolved</option>
              <option value="internal">🧠 Internal</option>
              <option value="external">🌐 External</option>
              <option value="other">📝 Other</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Sort by:</label>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="timestamp">Latest First</option>
              <option value="duration">Duration</option>
              <option value="category">Category</option>
            </select>
          </div>
        </div>

        <div className="results-info">
          <span>{sortedDistractions.length} of {distractions.length} distractions</span>
        </div>
      </motion.div>

      {/* Distractions List */}
      <motion.div 
        className="distractions-list"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
      >
        {sortedDistractions.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🎯</div>
            <h3>No distractions found</h3>
            <p>
              {filter === 'all' 
                ? "Start tracking your distractions to improve your focus!"
                : `No ${filter} distractions found. Try a different filter.`
              }
            </p>
          </div>
        ) : (
          <AnimatePresence>
            {sortedDistractions.map((distraction, index) => (
              <motion.div
                key={distraction._id}
                className={`distraction-card ${distraction.resolved ? 'resolved' : ''}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <div className="card-header">
                  <div className="category-badge" style={{ backgroundColor: getCategoryColor(distraction.category) + '20', color: getCategoryColor(distraction.category) }}>
                    <span className="category-icon">{getCategoryIcon(distraction.category)}</span>
                    <span className="category-label">{distraction.category}</span>
                  </div>
                  <div className="card-actions">
                    <button
                      onClick={() => handleToggleResolved(distraction)}
                      className={`action-btn ${distraction.resolved ? 'resolved' : 'pending'}`}
                      title={distraction.resolved ? 'Mark as unresolved' : 'Mark as resolved'}
                    >
                      {distraction.resolved ? '✅' : '⏳'}
                    </button>
                    <button
                      onClick={() => handleDelete(distraction._id)}
                      className="action-btn delete"
                      title="Delete distraction"
                    >
                      🗑️
                    </button>
                  </div>
                </div>

                <div className="card-content">
                  <h4 className="distraction-description">{distraction.description}</h4>
                  {distraction.notes && (
                    <p className="distraction-notes">{distraction.notes}</p>
                  )}
                </div>

                <div className="card-footer">
                  <div className="metadata">
                    <span className="timestamp">📅 {formatDate(distraction.timestamp)}</span>
                    {distraction.duration > 0 && (
                      <span className="duration">⏱️ {distraction.duration}m</span>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </motion.div>
    </div>
  );
};

export default DistractionLogger;