import React, { useState, useEffect } from 'react';

const HabitCalendar = ({ habitId, history = [], onToggleDate }) => {
  const [calendarData, setCalendarData] = useState([]);
  const [monthOffset, setMonthOffset] = useState(0); // 0 = current month

  // Generate calendar when month changes
  useEffect(() => {
    const generateCalendar = () => {
      const today = new Date();
      const currentMonth = new Date(today.getFullYear(), today.getMonth() + monthOffset);
      const firstDay = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
      const lastDay = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0);
      
      // Get the day of the week for the first day (0 = Sunday, 6 = Saturday)
      const firstDayOfWeek = firstDay.getDay();
      
      // Create array for calendar days
      const days = [];
      
      // Add empty cells for days before the first day of the month
      for (let i = 0; i < firstDayOfWeek; i++) {
        days.push({ empty: true });
      }
      
      // Add days of the month
      for (let i = 1; i <= lastDay.getDate(); i++) {
        const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), i);
        const dateStr = date.toISOString().slice(0, 10);
        const entry = history.find(h => h.date === dateStr);
        
        days.push({
          day: i,
          date: dateStr,
          isToday: date.toDateString() === today.toDateString(),
          done: entry?.done || false,
          future: date > today
        });
      }
      
      setCalendarData(days);
    };
    
    generateCalendar();
  }, [monthOffset, history]);

  const handleDayClick = (day) => {
    if (day.future) return; // Don't toggle future dates
    if (onToggleDate && day.date) {
      onToggleDate(habitId, day.date);
    }
  };

  const getMonthName = (offset = 0) => {
    const today = new Date();
    const date = new Date(today.getFullYear(), today.getMonth() + offset);
    return date.toLocaleString('default', { month: 'long', year: 'numeric' });
  };

  return (
    <div className="habit-calendar-container">
      <div className="calendar-header">
        <button 
          className="calendar-nav prev" 
          onClick={() => setMonthOffset(prev => prev - 1)}
        >
          ←
        </button>
        <h3 className="calendar-title">{getMonthName(monthOffset)}</h3>
        <button 
          className="calendar-nav next" 
          onClick={() => setMonthOffset(prev => prev + 1)}
          disabled={monthOffset >= 0}
        >
          →
        </button>
      </div>
      
      <div className="calendar-weekdays">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="weekday-cell">{day}</div>
        ))}
      </div>
      
      <div className="calendar-days">
        {calendarData.map((day, index) => (
          <div
            key={day.date || index}
            className={`calendar-cell ${day.empty ? 'empty' : ''} ${day.isToday ? 'today' : ''} ${
              day.future ? 'future' : day.done ? 'done' : ''
            }`}
            onClick={() => !day.empty && handleDayClick(day)}
          >
            {!day.empty && day.day}
          </div>
        ))}
      </div>
    </div>
  );
};

export default HabitCalendar;