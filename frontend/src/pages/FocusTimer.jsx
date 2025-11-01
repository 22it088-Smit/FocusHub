import React, { useState, useEffect, useRef, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaPlay, FaPause, FaStop, FaRedo, FaClock, FaChevronDown, FaCheck, FaCoffee, FaMugHot } from 'react-icons/fa';
import { post, get } from '../services/api.js';
import { notify } from '../services/notifications.js';
import { ThemeContext } from '../context/ThemeContext';

export default function FocusTimer({ user }) {
  const { darkMode } = useContext(ThemeContext);
  const [timePresets] = useState([25, 30, 45, 60, 90]);
  const [breakPresets] = useState([5, 10, 15, 30]);
  const [selectedMinutes, setSelectedMinutes] = useState(25);
  const [selectedBreakMinutes, setSelectedBreakMinutes] = useState(5);
  const [customMinutes, setCustomMinutes] = useState("");
  const [customBreakMinutes, setCustomBreakMinutes] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isBreakRunning, setIsBreakRunning] = useState(false);
  const [isBreakPaused, setIsBreakPaused] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(selectedMinutes * 60);
  const [breakSecondsLeft, setBreakSecondsLeft] = useState(selectedBreakMinutes * 60);
  const [runningSession, setRunningSession] = useState(null);
  const [runningBreak, setRunningBreak] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [summary, setSummary] = useState([]);
  const [showSummary, setShowSummary] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [showBreakDropdown, setShowBreakDropdown] = useState(false);
  const [showBreakModal, setShowBreakModal] = useState(false);
  const intervalRef = useRef(null);
  const breakIntervalRef = useRef(null);
  const startTimeRef = useRef(null);
  const breakStartTimeRef = useRef(null);

  // Calculate progress percentage for the timer circle
  const progress = isRunning || isPaused ? 1 - (secondsLeft / (selectedMinutes * 60)) : 0;
  const circumference = 2 * Math.PI * 120; // Circle radius is 120
  const dashOffset = circumference * (1 - progress);

  // Calculate progress for break timer
  const breakProgress = isBreakRunning || isBreakPaused ? 1 - (breakSecondsLeft / (selectedBreakMinutes * 60)) : 0;
  const breakDashOffset = circumference * (1 - breakProgress);

  useEffect(() => {
    // Initial data fetch
    fetchSessions();
    fetchSummary();
    
    // Add a check for the query param to show break modal for testing
    const params = new URLSearchParams(window.location.search);
    if (params.get('showBreak') === 'true') {
      setShowBreakModal(true);
    }
    
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (breakIntervalRef.current) clearInterval(breakIntervalRef.current);
    };
  }, []);

  // If the user was just redirected from starting a task session, a small hint may be stored
  useEffect(() => {
    try {
      const raw = localStorage.getItem('ff_new_session');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.sessionId) {
          // Initialize runningSession and start timer based on presetMinutes
          setRunningSession({ _id: parsed.sessionId, presetMinutes: parsed.presetMinutes || selectedMinutes, startTime: new Date().toISOString(), status: 'running' });
          setSelectedMinutes(parsed.presetMinutes || selectedMinutes);
          setSecondsLeft((parsed.presetMinutes || selectedMinutes) * 60);
          setIsRunning(true);
          startTimeRef.current = Date.now();
          startClientTimer();
          // Remove hint
          localStorage.removeItem('ff_new_session');
        }
      }
    } catch (e) {
      // ignore parse errors
      console.warn('No new session hint found', e);
    }
  }, []);

  // Reset seconds when selected minutes changes
  useEffect(() => {
    if (!isRunning && !isPaused) {
      setSecondsLeft(selectedMinutes * 60);
    }
  }, [selectedMinutes, isRunning, isPaused]);

  // Reset break seconds when selected break minutes changes
  useEffect(() => {
    if (!isBreakRunning && !isBreakPaused) {
      setBreakSecondsLeft(selectedBreakMinutes * 60);
    }
  }, [selectedBreakMinutes, isBreakRunning, isBreakPaused]);

  const fetchSessions = async () => {
    try {
      setLoading(true);
      const data = await get('/api/focus/sessions');
      
      // Handle API failure (backend down or auth issues)
      if (data && data.ok === false) {
        setError("Backend unavailable - using demo mode");
        setSessions([]); // Clear sessions for demo
        return;
      }
      
      if (data && data.ok) {
        setSessions(data.sessions || []);
        
        // Check for any running session
        const runningSession = (data.sessions || []).find(s => s.status === 'running');
        if (runningSession) {
          setRunningSession(runningSession);
          setIsRunning(true);
          
          // Calculate remaining time if there's a preset
          if (runningSession.presetMinutes) {
            const startTime = new Date(runningSession.startTime).getTime();
            const now = Date.now();
            const elapsedSeconds = Math.floor((now - startTime) / 1000);
            const totalSeconds = runningSession.presetMinutes * 60;
            const remainingSeconds = Math.max(0, totalSeconds - elapsedSeconds);
            
            setSelectedMinutes(runningSession.presetMinutes);
            setSecondsLeft(remainingSeconds);
            startTimeRef.current = startTime;
            
            // Start the timer
            startClientTimer();
          }

          // Check for any running break
          if (runningSession.breaks && runningSession.breaks.length > 0) {
            const activeBreak = runningSession.breaks.find(b => b.status === 'running');
            if (activeBreak) {
              setRunningBreak(activeBreak);
              setIsBreakRunning(true);
              
              // Calculate remaining break time
              if (activeBreak.presetMinutes) {
                const breakStartTime = new Date(activeBreak.startTime).getTime();
                const now = Date.now();
                const elapsedSeconds = Math.floor((now - breakStartTime) / 1000);
                const totalSeconds = activeBreak.presetMinutes * 60;
                const remainingSeconds = Math.max(0, totalSeconds - elapsedSeconds);
                
                setSelectedBreakMinutes(activeBreak.presetMinutes);
                setBreakSecondsLeft(remainingSeconds);
                breakStartTimeRef.current = breakStartTime;
                
                // Start the break timer
                startClientBreakTimer();
              }
            }
          }
        }
      }
    } catch (err) {
      setError("Backend unavailable - using demo mode");
      console.error("FocusTimer fetchSessions error:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSummary = async () => {
    try {
      const data = await get('/api/focus/summary');
      
      // Handle API failure gracefully
      if (data && data.ok === false) {
        console.warn("Focus summary API failed:", data.error);
        // Use fallback empty summary for demo mode
        setSummary([]);
        return;
      }
      
      if (data && data.ok) {
        setSummary(data.week || []);
      }
    } catch (err) {
      console.error("Failed to load summary", err);
      // Fallback to empty summary
      setSummary([]);
    }
  };

  const startClientTimer = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    
    intervalRef.current = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          // Timer complete
          if (runningSession) {
            stopTimer(true);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const startClientBreakTimer = () => {
    if (breakIntervalRef.current) clearInterval(breakIntervalRef.current);
    
    breakIntervalRef.current = setInterval(() => {
      setBreakSecondsLeft(prev => {
        if (prev <= 1) {
          // Break timer complete
          if (runningBreak) {
            stopBreak();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const startTimer = async () => {
    try {
      setLoading(true);
      setError("");
      
      const res = await post('/api/focus/start', { minutes: selectedMinutes });
      
      // Handle API failures gracefully - start local timer even if backend fails
      if (res && res.ok === false) {
        // Backend unavailable - start demo mode timer
        setError("Backend unavailable - running in demo mode");
        setRunningSession({ _id: 'demo-session', presetMinutes: selectedMinutes, startTime: new Date() });
        setIsRunning(true);
        setIsPaused(false);
        startTimeRef.current = Date.now();
        startClientTimer();
        return;
      }
      
      if (res && res.ok && res.session) {
        setRunningSession(res.session);
        setIsRunning(true);
        setIsPaused(false);
        startTimeRef.current = Date.now();
        startClientTimer();
        
        notify.success(`🎯 Focus timer started! ${selectedMinutes} minutes of deep work ahead!`);
        
        // Refresh sessions list
        fetchSessions();
      } else {
        notify.error('Failed to start timer. Please try again.');
      }
    } catch (err) {
      // Fallback to demo mode on any error
      setError("Backend unavailable - running in demo mode");
      setRunningSession({ _id: 'demo-session', presetMinutes: selectedMinutes, startTime: new Date() });
      setIsRunning(true);
      setIsPaused(false);
      startTimeRef.current = Date.now();
      startClientTimer();
      notify.info('🎯 Timer started in demo mode!');
      console.error("startTimer error:", err);
    } finally {
      setLoading(false);
    }
  };

  const stopTimer = async (showBreakPrompt = true) => {
    try {
      if (!runningSession) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        setIsRunning(false);
        setIsPaused(false);
        return;
      }

      setLoading(true);
      setError("");
      
      // Calculate actual duration
      const actualMinutes = Math.max(0, Math.round((selectedMinutes * 60 - secondsLeft) / 60));
      
      const res = await post('/api/focus/stop', { 
        sessionId: runningSession._id, 
        forceDurationMin: actualMinutes 
      });
      
      if (res.ok) {
        // Update session reference with the returned session
        setRunningSession(res.session);
        setIsRunning(false);
        setIsPaused(false);
        setSecondsLeft(selectedMinutes * 60);
        
        if (intervalRef.current) clearInterval(intervalRef.current);
        
        // Make sure to show break modal only after state updates
        setTimeout(() => {
          if (showBreakPrompt && actualMinutes > 0) {
            console.log("Showing break modal");
            setShowBreakModal(true);
            notify.success(`🎉 Focus session completed! You focused for ${actualMinutes} minutes. Time for a break?`);
          } else if (actualMinutes > 0) {
            notify.success(`🎉 Focus session completed! You focused for ${actualMinutes} minutes. Great work!`);
          }
        }, 100);
        
        // Refresh data
        fetchSessions();
        fetchSummary();
      } else {
        notify.error('Failed to stop timer. Please try again.');
      }
    } catch (err) {
      setError("Failed to stop timer: " + (err.message || "Unknown error"));
      notify.error("Failed to stop timer: " + (err.message || "Unknown error"));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const resetTimer = async () => {
    try {
      if (!runningSession) return;
      
      setLoading(true);
      setError("");
      
      const res = await post('/api/focus/reset', { sessionId: runningSession._id });
      if (res.ok) {
        setRunningSession(null);
        setIsRunning(false);
        setIsPaused(false);
        setSecondsLeft(selectedMinutes * 60);
        
        if (intervalRef.current) clearInterval(intervalRef.current);
        
        notify.info('Timer reset successfully! 🔄');
        
        // Refresh data
        fetchSessions();
        fetchSummary();
      } else {
        notify.error('Failed to reset timer. Please try again.');
      }
    } catch (err) {
      setError("Failed to reset timer: " + (err.message || "Unknown error"));
      notify.error("Failed to reset timer: " + (err.message || "Unknown error"));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePause = (showBreakOption = false) => {
    setIsPaused(!isPaused);
    
    if (!isPaused) {
      // Pause the timer
      if (intervalRef.current) clearInterval(intervalRef.current);
      
      // Show break option if requested
      if (showBreakOption) {
        setShowBreakModal(true);
      }
    } else {
      // Resume the timer
      startClientTimer();
    }
  };

  // New functions for break timer
  const startBreak = async () => {
    try {
      console.log("Starting break");
      
      if (!runningSession) {
        setShowBreakModal(false);
        return;
      }
      
      setLoading(true);
      setError("");
      setShowBreakModal(false);
      
      const res = await post('/api/focus/break/start', { 
        sessionId: runningSession._id, 
        minutes: selectedBreakMinutes 
      });
      
      if (res.ok && res.break) {
        console.log("Break started successfully", res.break);
        setRunningBreak(res.break);
        setRunningSession(res.session);
        setIsBreakRunning(true);
        setIsBreakPaused(false);
        breakStartTimeRef.current = Date.now();
        setBreakSecondsLeft(selectedBreakMinutes * 60);
        startClientBreakTimer();
      } else {
        setError("Failed to start break: Invalid response");
        console.error("Invalid response when starting break", res);
      }
    } catch (err) {
      setError("Failed to start break: " + (err.message || "Unknown error"));
      console.error("Break start error", err);
    } finally {
      setLoading(false);
    }
  };

  const stopBreak = async () => {
    try {
      if (!runningSession || !runningBreak) {
        if (breakIntervalRef.current) clearInterval(breakIntervalRef.current);
        setIsBreakRunning(false);
        setIsBreakPaused(false);
        return;
      }

      setLoading(true);
      setError("");
      
      // Calculate actual duration
      const actualMinutes = Math.max(0, Math.round((selectedBreakMinutes * 60 - breakSecondsLeft) / 60));
      
      const res = await post('/api/focus/break/stop', { 
        sessionId: runningSession._id, 
        breakId: runningBreak._id,
        forceDurationMin: actualMinutes 
      });
      
      if (res.ok) {
        setRunningBreak(null);
        setRunningSession(res.session);
        setIsBreakRunning(false);
        setIsBreakPaused(false);
        setBreakSecondsLeft(selectedBreakMinutes * 60);
        
        if (breakIntervalRef.current) clearInterval(breakIntervalRef.current);
        
        // Refresh data
        fetchSessions();
      }
    } catch (err) {
      setError("Failed to stop break: " + (err.message || "Unknown error"));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleBreakPause = () => {
    setIsBreakPaused(!isBreakPaused);
    
    if (!isBreakPaused) {
      // Pause the break timer
      if (breakIntervalRef.current) clearInterval(breakIntervalRef.current);
    } else {
      // Resume the break timer
      startClientBreakTimer();
    }
  };

  const handleCustomBreakMinutes = () => {
    if (customBreakMinutes && !isNaN(customBreakMinutes)) {
      const mins = parseInt(customBreakMinutes);
      if (mins > 0 && mins <= 60) {
        setSelectedBreakMinutes(mins);
        setCustomBreakMinutes("");
        setShowBreakDropdown(false);
      }
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return new Intl.DateTimeFormat('en-US', { 
      month: 'short', 
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric'
    }).format(date);
  };

  const handleCustomMinutes = () => {
    if (customMinutes && !isNaN(customMinutes)) {
      const mins = parseInt(customMinutes);
      if (mins > 0 && mins <= 180) {
        setSelectedMinutes(mins);
        setCustomMinutes("");
        setShowDropdown(false);
      }
    }
  };

  const selectPreset = (minutes) => {
    setSelectedMinutes(minutes);
    setShowDropdown(false);
  };

  const selectBreakPreset = (minutes) => {
    setSelectedBreakMinutes(minutes);
    setShowBreakDropdown(false);
  };

  const skipBreak = () => {
    setShowBreakModal(false);
  };

  const getTotalWeekMinutes = () => {
    return summary.reduce((total, day) => total + (day.totalMinutes || 0), 0);
  };

  const getWeeklySessionCount = () => {
    return summary.reduce((total, day) => total + (day.sessions || 0), 0);
  };

  // Improve the getBreakTime function to handle potential undefined values
  const getBreakTime = (session) => {
    if (!session || !session.breaks) return 0;
    
    // Make more resilient to missing data
    const breaks = Array.isArray(session.breaks) ? session.breaks : [];
    return breaks.reduce((total, brk) => {
      return total + (typeof brk.durationMin === 'number' ? brk.durationMin : 0);
    }, 0);
  };

  return (
    <div className="focus-timer-page">
      <div className="focus-bg-elements">
        <div className="focus-bg-circle-1"></div>
        <div className="focus-bg-circle-2"></div>
        <div className="focus-bg-dots"></div>
      </div>
      
      <div className="container focus-container">
        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="error-banner"
          >
            {typeof error === 'string' ? error : JSON.stringify(error)}
            <button onClick={() => setError("")}>×</button>
          </motion.div>
        )}
        
        <motion.h1 
          className="focus-title"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          Focus Timer
        </motion.h1>
        
        {/* Break confirmation modal */}
        <AnimatePresence>
          {showBreakModal && (
            <motion.div 
              className="modal-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div 
                className="modal-content break-modal"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
              >
                <h3>{isPaused ? 'Take a Break?' : 'Session Complete!'}</h3>
                <p>
                  {isPaused 
                    ? 'Would you like to take a short break while your session is paused?' 
                    : 'Great work! Would you like to take a short break before your next focus session?'}
                </p>
                
                <div className="break-presets">
                  {breakPresets.map(min => (
                    <button 
                      key={min} 
                      className={selectedBreakMinutes === min ? 'active' : ''}
                      onClick={() => selectBreakPreset(min)}
                    >
                      {min} min
                    </button>
                  ))}
                  
                  <div className="break-custom">
                    <input 
                      type="number"
                      placeholder="Custom"
                      value={customBreakMinutes}
                      onChange={(e) => setCustomBreakMinutes(e.target.value)}
                      min="1"
                      max="60"
                    />
                    <button onClick={handleCustomBreakMinutes}>Set</button>
                  </div>
                </div>
                
                <div className="modal-actions">
                  <button className="btn-secondary" onClick={skipBreak}>Skip Break</button>
                  <button className="btn-primary" onClick={startBreak}>
                    <FaCoffee style={{ marginRight: '8px' }} /> Start {selectedBreakMinutes}min Break
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
        
        <div className="focus-layout">
          {/* Timer section */}
          <motion.div 
            className="focus-timer-section"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
          >
            {/* Show either focus timer or break timer */}
            {!isBreakRunning ? (
              <div className="timer-container">
                <svg className="timer-circle" width="280" height="280" viewBox="0 0 280 280">
                  {/* Background circle */}
                  <circle 
                    cx="140" 
                    cy="140" 
                    r="120" 
                    fill="none" 
                    stroke="rgba(255, 255, 255, 0.1)" 
                    strokeWidth="12"
                  />
                  
                  {/* Progress circle */}
                  <circle 
                    cx="140" 
                    cy="140" 
                    r="120" 
                    fill="none" 
                    stroke="var(--primary-color)" 
                    strokeWidth="12"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    strokeLinecap="round"
                    transform="rotate(-90 140 140)"
                    className="timer-progress"
                  />
                </svg>
                
                <div className="timer-content">
                  <div className="timer-display">{formatTime(secondsLeft)}</div>
                  
                  <div className="timer-dropdown-container">
                    <button 
                      className="timer-dropdown-trigger"
                      onClick={() => setShowDropdown(!showDropdown)}
                      disabled={isRunning || isPaused}
                    >
                      {selectedMinutes} min <FaChevronDown />
                    </button>
                    
                    {showDropdown && (
                      <div className="timer-dropdown">
                        {timePresets.map(preset => (
                          <button 
                            key={preset}
                            className={selectedMinutes === preset ? 'active' : ''}
                            onClick={() => selectPreset(preset)}
                          >
                            {preset} min {selectedMinutes === preset && <FaCheck />}
                          </button>
                        ))}
                        <div className="custom-time">
                          <input 
                            type="number" 
                            value={customMinutes}
                            onChange={(e) => setCustomMinutes(e.target.value)}
                            placeholder="Custom"
                            min="1"
                            max="180"
                          />
                          <button onClick={handleCustomMinutes}>Set</button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="timer-container break-timer">
                <svg className="timer-circle" width="280" height="280" viewBox="0 0 280 280">
                  {/* Background circle */}
                  <circle 
                    cx="140" 
                    cy="140" 
                    r="120" 
                    fill="none" 
                    stroke="rgba(255, 255, 255, 0.1)" 
                    strokeWidth="12"
                  />
                  
                  {/* Progress circle - teal for break */}
                  <circle 
                    cx="140" 
                    cy="140" 
                    r="120" 
                    fill="none" 
                    stroke="#10b981" // Teal color for break
                    strokeWidth="12"
                    strokeDasharray={circumference}
                    strokeDashoffset={breakDashOffset}
                    strokeLinecap="round"
                    transform="rotate(-90 140 140)"
                    className="break-timer-progress"
                  />
                </svg>
                
                <div className="timer-content">
                  <div className="timer-mode">BREAK TIME</div>
                  <div className="timer-display break-display">{formatTime(breakSecondsLeft)}</div>
                  <div className="timer-label">Take a moment to rest</div>
                </div>
              </div>
            )}
            
            <div className="timer-controls">
              {!isRunning && !isPaused && !isBreakRunning ? (
                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="btn-start"
                  onClick={startTimer}
                  disabled={loading}
                >
                  <FaPlay /> Start Focus Session
                </motion.button>
              ) : isBreakRunning ? (
                <div className="running-controls">
                  {!isBreakPaused ? (
                    <motion.button 
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="btn-pause break-control"
                      onClick={handleBreakPause}
                    >
                      <FaPause /> Pause Break
                    </motion.button>
                  ) : (
                    <motion.button 
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="btn-resume break-control"
                      onClick={handleBreakPause}
                    >
                      <FaPlay /> Resume Break
                    </motion.button>
                  )}
                  
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="btn-stop break-control"
                    onClick={stopBreak}
                  >
                    <FaStop /> End Break
                  </motion.button>
                </div>
              ) : (
                <div className="running-controls">
                  {!isPaused ? (
                    <motion.button 
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="btn-pause"
                      onClick={() => handlePause(true)} // Pass true to show break option when pausing
                    >
                      <FaPause /> Pause
                    </motion.button>
                  ) : (
                    <>
                      <motion.button 
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="btn-resume"
                        onClick={() => handlePause()}
                      >
                        <FaPlay /> Resume
                      </motion.button>
                      <motion.button 
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="btn-break"
                        onClick={() => setShowBreakModal(true)}
                      >
                        <FaCoffee /> Take Break
                      </motion.button>
                    </>
                  )}
                  
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="btn-stop"
                    onClick={() => stopTimer(true)}
                  >
                    <FaStop /> Complete
                  </motion.button>
                  
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="btn-reset"
                    onClick={resetTimer}
                  >
                    <FaRedo /> Reset
                  </motion.button>
                </div>
              )}
            </div>
          </motion.div>
          
          {/* Stats section */}
          <motion.div 
            className="focus-stats-section"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="stats-tabs">
              <button 
                className={showSummary ? 'active' : ''}
                onClick={() => setShowSummary(true)}
              >
                Weekly Summary
              </button>
              <button 
                className={!showSummary ? 'active' : ''}
                onClick={() => setShowSummary(false)}
              >
                Session History
              </button>
            </div>
            
            <AnimatePresence mode="wait">
              {showSummary ? (
                <motion.div 
                  key="summary"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="stats-content"
                >
                  <div className="summary-stats">
                    <div className="stat-card">
                      <div className="stat-value">{getTotalWeekMinutes()}</div>
                      <div className="stat-label">Total minutes this week</div>
                    </div>
                    <div className="stat-card">
                      <div className="stat-value">{getWeeklySessionCount()}</div>
                      <div className="stat-label">Sessions completed</div>
                    </div>
                  </div>
                  
                  <div className="summary-chart">
                    <h4>Daily Focus Time</h4>
                    <div className="chart-container">
                      {summary.map((day, index) => (
                        <div key={day.date} className="chart-bar-container">
                          <div className="chart-day-label">{day.date.slice(5)}</div>
                          <div className="chart-bar-wrapper">
                            <motion.div 
                              className="chart-bar"
                              initial={{ height: 0 }}
                              animate={{ height: `${Math.min(100, (day.totalMinutes / 120) * 100)}%` }}
                              transition={{ delay: 0.1 * index, duration: 0.5 }}
                            ></motion.div>
                          </div>
                          <div className="chart-value">{day.totalMinutes}m</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div 
                  key="history"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="stats-content history-content"
                >
                  {sessions.length === 0 ? (
                    <div className="empty-state">
                      <FaClock size={32} />
                      <p>No sessions recorded yet</p>
                      <small>Complete your first focus session to see it here</small>
                    </div>
                  ) : (
                    <div className="session-list">
                      {sessions.slice(0, 15).map(session => (
                        <div key={session._id} className={`session-item ${session.status}`}>
                          <div className="session-header">
                            <div className="session-time">{formatDate(session.startTime)}</div>
                            <div className="session-duration">{session.durationMin} min</div>
                          </div>
                          <div className="session-status">
                            {session.status === 'running' && 'In Progress'}
                            {session.status === 'completed' && 'Completed'}
                            {session.status === 'canceled' && 'Canceled'}
                          </div>
                          {session.breaks && session.breaks.length > 0 && (
                            <div className="session-breaks">
                              <span>Breaks: {getBreakTime(session)} min</span>
                              <span className="break-count">({session.breaks.length})</span>
                            </div>
                          )}
                          {session.notes && <div className="session-notes">{session.notes}</div>}
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
        
        {process.env.NODE_ENV !== 'production' && (
          <div style={{ position: 'fixed', bottom: '10px', right: '10px', zIndex: 9999 }}>
            <button 
              onClick={() => setShowBreakModal(true)}
              style={{ 
                padding: '5px 10px', 
                background: 'rgba(255,255,255,0.2)', 
                border: '1px solid rgba(255,255,255,0.3)',
                color: 'white',
                borderRadius: '4px',
                fontSize: '12px'
              }}
            >
              Test Break Modal
            </button>
          </div>
        )}
      </div>
    </div>
  );
}