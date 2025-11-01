import React, { useState } from 'react';
import { motion } from 'framer-motion';

const HabitCard = ({ habit, onToggle, onEdit, onDelete }) => {
  const [isLoading, setIsLoading] = useState(false);
  const today = new Date().toISOString().slice(0, 10);
  const todayEntry = habit.history?.find(h => h.date === today);
  const isDoneToday = todayEntry?.done || false;
  
  // Calculate current streak
  const streak = habit.streak || 0;
  
  // Completion rate comes from the backend
  const completionRate = habit.completion30d || 0;
  
  // Handle toggle with loading state
  const handleToggle = async () => {
    setIsLoading(true);
    await onToggle(habit._id, today);
    setIsLoading(false);
  };

  return (
    <motion.div 
      className="habit-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      style={{ borderLeftColor: habit.color || '#4f46e5' }}
    >
      <div className="habit-header">
        <h3 className="habit-title">{habit.title}</h3>
        <div className="habit-actions">
          <button 
            className={`habit-toggle ${isDoneToday ? 'done' : ''} ${isLoading ? 'loading' : ''}`} 
            onClick={handleToggle}
            disabled={isLoading}
          >
            {isLoading ? (
              <span className="loading-spinner"></span>
            ) : isDoneToday ? (
              <span>✓</span>
            ) : (
              <span>Mark</span>
            )}
          </button>
        </div>
      </div>
      
      {habit.description && (
        <p className="habit-description">{habit.description}</p>
      )}
      
      <div className="habit-meta">
        <div className="habit-stat">
          <span className="habit-stat-icon">🔥</span>
          <span className="habit-stat-value">{streak}</span>
          <span className="habit-stat-label">day streak</span>
        </div>
        
        <div className="habit-stat">
          <span className="habit-stat-icon">📊</span>
          <span className="habit-stat-value">{completionRate}%</span>
          <span className="habit-stat-label">last 30 days</span>
        </div>
      </div>
      
      <div className="habit-calendar">
        {/* Show last 7 days mini-calendar */}
        {Array(7).fill(0).map((_, i) => {
          const date = new Date();
          date.setDate(date.getDate() - i);
          const dateStr = date.toISOString().slice(0, 10);
          const entry = habit.history?.find(h => h.date === dateStr);
          const isDone = entry?.done || false;
          
          return (
            <div 
              key={dateStr} 
              className={`habit-day ${isDone ? 'done' : ''}`}
              title={`${date.toLocaleDateString()}: ${isDone ? 'Completed' : 'Not done'}`}
            >
              <span className="day-label">{date.toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 1)}</span>
            </div>
          );
        })}
      </div>
      
      <div className="habit-footer">
        <button className="habit-btn edit" onClick={() => onEdit(habit)}>
          Edit
        </button>
        <button className="habit-btn delete" onClick={() => onDelete(habit._id)}>
          Delete
        </button>
      </div>
    </motion.div>
  );
};

export default HabitCard;