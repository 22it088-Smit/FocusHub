import React, { useState, useEffect, useContext, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaTasks, FaPlus, FaSearch, FaFilter, FaTag, FaCalendarDay, 
  FaListUl, FaColumns, FaPlay, FaPause, FaEllipsisH, FaCheck,
  FaClock, FaExclamation, FaArrowUp, FaChevronDown, FaTrash
} from 'react-icons/fa';
import { ThemeContext } from '../context/ThemeContext';
import { getTasks, createTask, updateTask, deleteTask, startTaskSession, getTaskTime } from '../services/api';
import { notify } from '../services/notifications.js';
import { debounce } from 'lodash';

// Task priority colors
const PRIORITY_COLORS = {
  low: 'var(--info-color, #3b82f6)',
  medium: 'var(--success-color, #10b981)',
  high: 'var(--warning-color, #f59e0b)',
  urgent: 'var(--danger-color, #ef4444)'
};

// Status options for tasks
const STATUS_OPTIONS = [
  { value: 'todo', label: 'To Do' },
  { value: 'inprogress', label: 'In Progress' },
  { value: 'done', label: 'Done' }
];

// Component for task card
const TaskCard = ({ task, onSelect, onStatusChange, onDelete, onStartSession, demoMode }) => {
  const [timeData, setTimeData] = useState({ totalMinutes: 0, sessions: 0 });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchTime = async () => {
      if (demoMode) {
        // Demo mode: use fake time data
        const fakeMinutes = Math.floor(Math.random() * 120) + 15; // 15-135 minutes
        const fakeSessions = Math.floor(Math.random() * 5) + 1; // 1-5 sessions
        setTimeData({ totalMinutes: fakeMinutes, sessions: fakeSessions });
        return;
      }

      try {
        setLoading(true);
        const resp = await getTaskTime(task._id);
        if (resp && resp.ok) {
          setTimeData({
            totalMinutes: resp.totalMinutes || 0,
            sessions: resp.sessions || 0
          });
        }
      } catch (err) {
        console.error('Error fetching task time:', err);
        // Fallback to demo data on error
        setTimeData({ totalMinutes: 25, sessions: 1 });
      } finally {
        setLoading(false);
      }
    };

    if (task._id) {
      fetchTime();
    }
  }, [task._id, demoMode]);

  const getDueStatus = () => {
    if (!task.dueDate) return '';
    
    const now = new Date();
    const due = new Date(task.dueDate);
    if (due < now) return 'overdue';
    
    // Due within 24 hours
    const hours = (due - now) / (1000 * 60 * 60);
    if (hours <= 24) return 'due-soon';
    
    return '';
  };

  return (
    <motion.div 
      className={`task-card ${getDueStatus()}`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div className="task-card-header">
        <div className={`task-priority priority-${task.priority}`}>
          <span className="priority-dot" style={{ backgroundColor: PRIORITY_COLORS[task.priority] }}></span>
          {task.priority}
        </div>
        <div className="task-actions">
          <button onClick={(e) => { e.stopPropagation(); onStartSession(task); }}>
            <FaPlay />
          </button>
          <button onClick={(e) => { e.stopPropagation(); onDelete(task); }}>
            <FaTrash />
          </button>
        </div>
      </div>
      
      <div className="task-card-body" onClick={() => onSelect(task)}>
        <h3>{task.title}</h3>
        {task.description && (
          <p className="task-description">{task.description.substring(0, 80)}{task.description.length > 80 ? '...' : ''}</p>
        )}
      </div>
      
      <div className="task-card-footer">
        <div className="task-metadata">
          {task.dueDate && (
            <span className="task-due-date">
              <FaCalendarDay /> {new Date(task.dueDate).toLocaleDateString()}
            </span>
          )}
          {task.estimateMin > 0 && (
            <span className="task-estimate">
              <FaClock /> {task.estimateMin} min
            </span>
          )}
          {timeData.totalMinutes > 0 && (
            <span className="task-time-spent" title={`${timeData.sessions} sessions`}>
              <FaClock /> {timeData.totalMinutes} min spent
            </span>
          )}
        </div>
        
        <div className="task-tags">
          {task.tags && task.tags.map(tag => (
            <span key={tag} className="task-tag">
              {tag}
            </span>
          ))}
        </div>
        
        <select 
          className="task-status-select"
          value={task.status}
          onChange={(e) => onStatusChange(task._id, e.target.value)}
          onClick={(e) => e.stopPropagation()}
        >
          {STATUS_OPTIONS.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </motion.div>
  );
};

// Task detail modal
const TaskDetailModal = ({ task, isOpen, onClose, onSave, onStartSession }) => {
  const [form, setForm] = useState({
    title: '',
    description: '',
    priority: 'medium',
    estimateMin: 0,
    tags: [],
    dueDate: '',
    status: 'todo'
  });
  const [tagInput, setTagInput] = useState('');

  useEffect(() => {
    if (task) {
      setForm({
        title: task.title || '',
        description: task.description || '',
        priority: task.priority || 'medium',
        estimateMin: task.estimateMin || 0,
        tags: task.tags || [],
        dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
        status: task.status || 'todo'
      });
    }
  }, [task]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...form,
      estimateMin: Number(form.estimateMin) || 0
    });
  };

  const addTag = () => {
    if (tagInput.trim() && !form.tags.includes(tagInput.trim())) {
      setForm(prev => ({ ...prev, tags: [...prev.tags, tagInput.trim()] }));
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove) => {
    setForm(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <motion.div 
        className="modal task-detail-modal"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        onClick={e => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2>{task ? 'Edit Task' : 'New Task'}</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        
        <form onSubmit={handleSubmit} className="task-form">
          <div className="form-group">
            <label htmlFor="title">Title</label>
            <input 
              type="text" 
              id="title" 
              name="title" 
              value={form.title} 
              onChange={handleChange}
              required 
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea 
              id="description" 
              name="description" 
              value={form.description} 
              onChange={handleChange} 
              rows="4"
            ></textarea>
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="priority">Priority</label>
              <select 
                id="priority" 
                name="priority" 
                value={form.priority} 
                onChange={handleChange}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
            
            <div className="form-group">
              <label htmlFor="estimateMin">Estimate (minutes)</label>
              <input 
                type="number" 
                id="estimateMin" 
                name="estimateMin" 
                value={form.estimateMin} 
                onChange={handleChange}
                min="0"
              />
            </div>
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="status">Status</label>
              <select 
                id="status" 
                name="status" 
                value={form.status} 
                onChange={handleChange}
              >
                {STATUS_OPTIONS.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="form-group">
              <label htmlFor="dueDate">Due Date</label>
              <input 
                type="date" 
                id="dueDate" 
                name="dueDate" 
                value={form.dueDate} 
                onChange={handleChange}
              />
            </div>
          </div>
          
          <div className="form-group">
            <label>Tags</label>
            <div className="tag-input-container">
              <input 
                type="text" 
                value={tagInput} 
                onChange={e => setTagInput(e.target.value)}
                onKeyPress={e => e.key === 'Enter' && (e.preventDefault(), addTag())}
                placeholder="Add tag and press Enter"
              />
              <button type="button" onClick={addTag} className="tag-add-btn">
                Add
              </button>
            </div>
            
            <div className="tags-list">
              {form.tags.map(tag => (
                <span key={tag} className="form-tag">
                  {tag}
                  <button type="button" onClick={() => removeTag(tag)}>×</button>
                </span>
              ))}
            </div>
          </div>
          
          <div className="modal-actions">
            {task && (
              <button 
                type="button" 
                className="btn btn-primary start-session-btn"
                onClick={() => onStartSession(task)}
              >
                <FaPlay /> Start Focus Session
              </button>
            )}
            <button type="submit" className="btn btn-primary">
              {task ? 'Update Task' : 'Create Task'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

// Kanban board view
const KanbanView = ({ tasks, onStatusChange, onTaskSelect, onTaskDelete, onTaskSession, demoMode }) => {
  const columns = STATUS_OPTIONS.map(status => ({
    id: status.value,
    title: status.label,
    tasks: tasks.filter(task => task.status === status.value)
  }));

  return (
    <div className="kanban-view">
      {columns.map(column => (
        <div key={column.id} className="kanban-column">
          <div className="kanban-column-header">
            <h3>{column.title}</h3>
            <span className="task-count">{column.tasks.length}</span>
          </div>
          <div className="kanban-column-body">
            {column.tasks.map(task => (
              <TaskCard 
                key={task._id} 
                task={task}
                onSelect={onTaskSelect}
                onStatusChange={onStatusChange}
                onDelete={onTaskDelete}
                onStartSession={onTaskSession}
                demoMode={demoMode}
              />
            ))}
            {column.tasks.length === 0 && (
              <div className="empty-column">
                <p>No tasks</p>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

// List view
const ListView = ({ tasks, onStatusChange, onTaskSelect, onTaskDelete, onTaskSession, demoMode }) => {
  return (
    <div className="list-view">
      {tasks.map(task => (
        <TaskCard 
          key={task._id} 
          task={task}
          onSelect={onTaskSelect}
          onStatusChange={onStatusChange}
          onDelete={onTaskDelete}
          onStartSession={onTaskSession}
          demoMode={demoMode}
        />
      ))}
      {tasks.length === 0 && (
        <div className="empty-list">
          <FaTasks size={40} opacity={0.3} />
          <p>No tasks found</p>
        </div>
      )}
    </div>
  );
};

// Quick add task component
const QuickAddTask = ({ onAdd }) => {
  const [input, setInput] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    
    // Parse the input for smart input detection
    const parsedInput = parseQuickAdd(input);
    onAdd(parsedInput);
    setInput('');
  };

  // Parse quick add input with smart detection for tags, priority, and due date
  const parseQuickAdd = (input) => {
    const result = {
      title: input,
      tags: [],
      priority: 'medium',
      dueDate: null,
      estimateMin: 0
    };

    // Extract tags (#tag)
    const tagRegex = /#(\w+)/g;
    let match;
    while ((match = tagRegex.exec(input)) !== null) {
      result.tags.push(match[1]);
      result.title = result.title.replace(match[0], '').trim();
    }

    // Extract priority (!high, !!urgent)
    if (input.includes('!urgent') || input.includes('!!')) {
      result.priority = 'urgent';
      result.title = result.title.replace(/!urgent|!!/g, '').trim();
    } else if (input.includes('!high') || input.includes('!')) {
      result.priority = 'high';
      result.title = result.title.replace(/!high|!/g, '').trim();
    } else if (input.includes('!medium')) {
      result.priority = 'medium';
      result.title = result.title.replace(/!medium/g, '').trim();
    } else if (input.includes('!low')) {
      result.priority = 'low';
      result.title = result.title.replace(/!low/g, '').trim();
    }

    // Extract due date (due:tomorrow, due:2d)
    const dueRegex = /due:(\w+)/;
    const dueMatch = input.match(dueRegex);
    if (dueMatch) {
      const dueStr = dueMatch[1].toLowerCase();
      const today = new Date();
      
      if (dueStr === 'today') {
        result.dueDate = today.toISOString().split('T')[0];
      } else if (dueStr === 'tomorrow') {
        const tomorrow = new Date();
        tomorrow.setDate(today.getDate() + 1);
        result.dueDate = tomorrow.toISOString().split('T')[0];
      } else if (dueStr.match(/^(\d+)d$/)) {
        // Match pattern like "3d" for days
        const days = parseInt(dueStr.match(/^(\d+)d$/)[1]);
        const future = new Date();
        future.setDate(today.getDate() + days);
        result.dueDate = future.toISOString().split('T')[0];
      }
      
      result.title = result.title.replace(dueMatch[0], '').trim();
    }

    // Extract time estimate (+30m, +1h)
    const timeRegex = /\+(\d+)([mh])/;
    const timeMatch = input.match(timeRegex);
    if (timeMatch) {
      const amount = parseInt(timeMatch[1]);
      const unit = timeMatch[2];
      
      if (unit === 'm') {
        result.estimateMin = amount;
      } else if (unit === 'h') {
        result.estimateMin = amount * 60;
      }
      
      result.title = result.title.replace(timeMatch[0], '').trim();
    }

    return result;
  };

  return (
    <div className="quick-add-container">
      <form onSubmit={handleSubmit} className="quick-add-form">
        <FaPlus className="quick-add-icon" />
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Add task... (e.g. Debug API #backend !high due:tomorrow +30m)"
          className="quick-add-input"
        />
        <button type="submit" className="quick-add-btn">Add</button>
      </form>
      <div className="quick-add-help">
        <span># for tags</span>
        <span>! for priority</span>
        <span>due: for date</span>
        <span>+ for time</span>
      </div>
    </div>
  );
};

// Dummy data for demo mode
const DEMO_TASKS = [
  {
    _id: 'demo1',
    title: 'Complete Project Proposal',
    description: 'Draft and finalize the project proposal for client presentation',
    status: 'inprogress',
    priority: 'high',
    tags: ['work', 'urgent'],
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
    dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    _id: 'demo2', 
    title: 'Code Review - Authentication Module',
    description: 'Review pull request for new authentication features',
    status: 'todo',
    priority: 'medium',
    tags: ['code-review', 'development'],
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    _id: 'demo3',
    title: 'Update Documentation',
    description: 'Update API documentation with new endpoints and examples',
    status: 'done',
    priority: 'low',
    tags: ['documentation'],
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    _id: 'demo4',
    title: 'Team Standup Meeting',
    description: 'Daily standup with the development team',
    status: 'inprogress',
    priority: 'medium',
    tags: ['meeting', 'daily'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    dueDate: new Date(Date.now() + 1 * 60 * 60 * 1000).toISOString()
  },
  {
    _id: 'demo5',
    title: 'Database Performance Optimization',
    description: 'Analyze and optimize slow database queries for better performance',
    status: 'todo',
    priority: 'urgent',
    tags: ['database', 'performance'],
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString()
  }
];

// Main Task Manager component
export default function TaskManager({ user }) {
  const { darkMode } = useContext(ThemeContext);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [demoMode, setDemoMode] = useState(false);
  const [filters, setFilters] = useState({
    status: '',
    tag: '',
    search: '',
    sort: '-updatedAt'
  });
  const [selectedTask, setSelectedTask] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'kanban'
  
  // Debounced search function
  const debouncedSearch = useCallback(
    debounce((value) => {
      setFilters(prev => ({ ...prev, search: value }));
    }, 300),
    []
  );

  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await getTasks(filters);
      if (response && response.ok) {
        // Exclude archived tasks from the main list
        const tasksList = Array.isArray(response.tasks) ? response.tasks.filter(t => t.status !== 'archived') : [];
        setTasks(tasksList);
        setDemoMode(false);
      } else if (response && response.error) {
        console.log('Backend unavailable, switching to demo mode');
        setTasks(DEMO_TASKS);
        setDemoMode(true);
        setError('');
      } else {
        console.log('API error, switching to demo mode');
        setTasks(DEMO_TASKS);
        setDemoMode(true);
        setError('');
      }
    } catch (err) {
      console.error('Error fetching tasks:', err);
      console.log('Network error, switching to demo mode');
      setTasks(DEMO_TASKS);
      setDemoMode(true);
      setError('');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [filters]);

  const handleAddTask = async (taskData) => {
    if (demoMode) {
      // Demo mode: add task to local state
      const newTask = {
        _id: 'demo' + Date.now(),
        ...taskData,
        status: taskData.status || 'todo',
        priority: taskData.priority || 'medium',
        tags: taskData.tags || [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      setTasks(prev => [newTask, ...prev]);
      return;
    }

    try {
      setLoading(true);
      const response = await createTask(taskData);
      if (response && response.ok) {
        fetchTasks();
      } else {
        setError('Failed to add task');
      }
    } catch (err) {
      console.error('Error adding task:', err);
      setError('An error occurred while adding the task');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateTask = async (taskData) => {
    if (demoMode) {
      // Demo mode: update task in local state
      setTasks(prev => prev.map(task => 
        task._id === selectedTask._id 
          ? { ...task, ...taskData, updatedAt: new Date().toISOString() }
          : task
      ));
      setIsDetailModalOpen(false);
      notify.success('Task updated successfully! 📝');
      return;
    }

    try {
      setLoading(true);
      const response = await updateTask(selectedTask._id, taskData);
      if (response && response.ok) {
        setIsDetailModalOpen(false);
        fetchTasks();
        notify.success('Task updated successfully! 📝');
      } else {
        setError('Failed to update task');
        notify.error('Failed to update task. Please try again.');
      }
    } catch (err) {
      console.error('Error updating task:', err);
      setError('An error occurred while updating the task');
      notify.error('An error occurred while updating the task');
    } finally {
      setLoading(false);
    }
  };

  // Create handler used by the modal when creating a NEW task
  const handleCreateFromModal = async (taskData) => {
    if (demoMode) {
      // Demo mode: add task to local state
      const newTask = {
        _id: 'demo' + Date.now(),
        ...taskData,
        status: taskData.status || 'todo',
        priority: taskData.priority || 'medium',
        tags: taskData.tags || [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      setTasks(prev => [newTask, ...prev]);
      setIsDetailModalOpen(false);
      return;
    }

    try {
      setLoading(true);
      const response = await createTask(taskData);
      if (response && response.ok) {
        setIsDetailModalOpen(false);
        fetchTasks();
      } else {
        setError('Failed to create task');
      }
    } catch (err) {
      console.error('Error creating task from modal:', err);
      setError('An error occurred while creating the task');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    console.log(`Updating task ${taskId} status to ${newStatus}`);
    
    if (demoMode) {
      // Demo mode: update status in local state
      setTasks(prev => prev.map(task => 
        task._id === taskId 
          ? { ...task, status: newStatus, updatedAt: new Date().toISOString() }
          : task
      ));
      return;
    }

    try {
      setLoading(true);
      const response = await updateTask(taskId, { status: newStatus });
      if (response && response.ok) {
        fetchTasks();
      } else {
        setError('Failed to update task status');
      }
    } catch (err) {
      console.error('Error updating task status:', err);
      setError('An error occurred while updating the task status');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTask = async (task) => {
    if (!window.confirm(`Are you sure you want to delete "${task.title}"?`)) return;
    
    if (demoMode) {
      // Demo mode: remove task from local state
      setTasks(prev => prev.filter(t => t._id !== task._id));
      notify.success(`Task "${task.title}" deleted successfully! 🗑️`);
      return;
    }
    
    try {
      setLoading(true);
      const response = await deleteTask(task._id);
      if (response && response.ok) {
        // After soft-delete, remove from local list for instant feedback
        setTasks(prev => prev.filter(t => t._id !== task._id));
        // Also refresh from server to be safe
        fetchTasks();
        notify.success(`Task "${task.title}" deleted successfully! 🗑️`);
      } else {
        setError('Failed to delete task');
        notify.error('Failed to delete task. Please try again.');
      }
    } catch (err) {
      console.error('Error deleting task:', err);
      setError('An error occurred while deleting the task');
      notify.error('An error occurred while deleting the task');
    } finally {
      setLoading(false);
    }
  };

  const handleStartSession = async (task) => {
    if (demoMode) {
      // Demo mode: just redirect to focus timer without session
      notify.info('Starting focus session in demo mode! 🎯');
      window.location.href = '/focus';
      return;
    }

    try {
      const minutes = Number(task.estimateMin) || 25; // Default to 25 minutes if no estimate
      const response = await startTaskSession(task._id, minutes);

      if (response && response.ok) {
        // Support multiple possible payload shapes: { session }, { session: {_id} }, { session_id }
        const sess = response.session || response.session || null;
        const sessionId = (sess && (sess._id || sess.id)) || response.session_id || response.sessionId || (response.session && response.session._id) || null;

        if (sessionId) {
          // Save a small hint so FocusTimer can start immediately if the sessions list hasn't propagated yet
          try { localStorage.setItem('ff_new_session', JSON.stringify({ sessionId, presetMinutes: minutes })); } catch (e) { /* ignore */ }
          // Show success notification
          notify.success(`Focus session started for "${task.title}"! 🎯 Good luck!`);
          // Redirect to focus with session id so timer page can pick it up
          window.location.href = `/focus?sessionId=${sessionId}`;
        } else if (response.session && response.session._id) {
          try { localStorage.setItem('ff_new_session', JSON.stringify({ sessionId: response.session._id, presetMinutes: minutes })); } catch (e) { /* ignore */ }
          notify.success(`Focus session started for "${task.title}"! 🎯 Good luck!`);
          window.location.href = `/focus?sessionId=${response.session._id}`;
        } else {
          // Fallback: if API returns the session object, stringify id if available
          console.warn('startTaskSession returned unexpected shape', response);
          notify.warning('Focus session started, but session tracking may be limited.');
          window.location.href = '/focus';
        }
      } else {
        setError('Failed to start focus session');
        notify.error('Failed to start focus session. Please try again.');
      }
    } catch (err) {
      console.error('Error starting session:', err);
      setError('An error occurred while starting the focus session');
      notify.error('An error occurred while starting the focus session');
    }
  };

  const openNewTaskModal = () => {
    setSelectedTask(null);
    setIsDetailModalOpen(true);
  };

  const openEditTaskModal = (task) => {
    setSelectedTask(task);
    setIsDetailModalOpen(true);
  };

  // Add this before the return statement in the TaskManager component
  console.log('Current tasks:', tasks);

  return (
    <div className="task-manager-page">
      <div className="task-bg-elements">
        <div className="task-bg-grid"></div>
        <div className="task-bg-circle-1"></div>
        <div className="task-bg-circle-2"></div>
      </div>
      
      <div className="container task-container">
        {error && (
          <motion.div 
            className="error-banner"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {typeof error === 'string' ? error : JSON.stringify(error)}
            <button onClick={() => setError('')}>×</button>
          </motion.div>
        )}
        
        <motion.h1 
          className="task-title"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          Task Manager
        </motion.h1>
        
        {demoMode && (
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
            🔧 Backend unavailable - using demo mode with sample tasks
          </motion.div>
        )}
        
        <div className="task-toolbar">
          <QuickAddTask onAdd={handleAddTask} />
          
          <div className="task-actions">
            <div className="search-container">
              <FaSearch className="search-icon" />
              <input 
                type="text" 
                placeholder="Search tasks..." 
                className="search-input"
                onChange={(e) => debouncedSearch(e.target.value)} 
              />
            </div>
            
            <div className="filter-container">
              <select 
                value={filters.status} 
                onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                className="filter-select"
              >
                <option value="">All Statuses</option>
                <option value="todo">To Do</option>
                <option value="inprogress">In Progress</option>
                <option value="done">Completed</option>
              </select>
              
              <select 
                value={filters.sort} 
                onChange={(e) => setFilters(prev => ({ ...prev, sort: e.target.value }))}
                className="filter-select"
              >
                <option value="-updatedAt">Recently Updated</option>
                <option value="-createdAt">Recently Created</option>
                <option value="title">Title A-Z</option>
                <option value="-priority">Priority (High-Low)</option>
                <option value="dueDate">Due Date</option>
              </select>
              
              <div className="view-toggle">
                <button 
                  className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                  onClick={() => setViewMode('list')}
                >
                  <FaListUl /> List
                </button>
                <button 
                  className={`view-btn ${viewMode === 'kanban' ? 'active' : ''}`}
                  onClick={() => setViewMode('kanban')}
                >
                  <FaColumns /> Kanban
                </button>
              </div>
              
              <button className="add-btn" onClick={openNewTaskModal}>
                <FaPlus /> New Task
              </button>
            </div>
          </div>
        </div>
        
        {loading ? (
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading tasks...</p>
          </div>
        ) : (
          <div className="task-content">
            {viewMode === 'list' ? (
              <ListView 
                tasks={tasks} 
                onStatusChange={handleStatusChange}
                onTaskSelect={openEditTaskModal}
                onTaskDelete={handleDeleteTask}
                onTaskSession={handleStartSession}
                demoMode={demoMode}
              />
            ) : (
              <KanbanView 
                tasks={tasks} 
                onStatusChange={handleStatusChange}
                onTaskSelect={openEditTaskModal}
                onTaskDelete={handleDeleteTask}
                onTaskSession={handleStartSession}
                demoMode={demoMode}
              />
            )}
          </div>
        )}
      </div>
      
      <AnimatePresence>
        {isDetailModalOpen && (
          <TaskDetailModal 
            task={selectedTask}
            isOpen={isDetailModalOpen}
            onClose={() => setIsDetailModalOpen(false)}
            onSave={selectedTask ? handleUpdateTask : handleCreateFromModal}
            onStartSession={handleStartSession}
          />
        )}
      </AnimatePresence>
    </div>
  );
}