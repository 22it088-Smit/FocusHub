import React, { useContext, useEffect, useState } from 'react';
import { ThemeContext } from '../context/ThemeContext.jsx';
import KpiCard from '../components/analytics/KpiCard';
import TimeSeriesChart from '../components/analytics/TimeSeriesChart';
import { getSummary, getSessions } from '../services/analytics';
import '../styles/analytics.css';

export default function Analytics() {
  const { theme } = useContext(ThemeContext);
  const [stats, setStats] = useState({ focusMinutes: 0, sessionsCount: 0, avgSessionMin: 0, interruptions: 0, tasksCompleted: 0 });
  const [timeSeries, setTimeSeries] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [demoMode, setDemoMode] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const s = await getSummary();
        
        if (s && s.ok) {
          setStats(s.data || {});
          setDemoMode(false);
        } else {
          setDemoMode(true);
        }

        const sess = await getSessions({ limit: 30 });
        
        if (sess && sess.ok) {
          setSessions(sess.data.sessions || []);
          setTimeSeries(sess.data.timeSeries || []);
        }
      } catch (err) {
        console.error('Analytics fetch error', err);
        setDemoMode(true);
        // Generate demo time series data
        const demoTimeSeries = [];
        for (let i = 6; i >= 0; i--) {
          const date = new Date();
          date.setDate(date.getDate() - i);
          demoTimeSeries.push({
            date: date.toISOString().split('T')[0],
            focusMinutes: Math.floor(Math.random() * 120) + 30,
            sessionCount: Math.floor(Math.random() * 5) + 1
          });
        }
        setTimeSeries(demoTimeSeries);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className={`analytics-page ${theme}`}>
      <header className="analytics-header">
        <h1>Analytics</h1>
        <p>Overview of your focus sessions and productivity</p>
      </header>

      {demoMode && <div className="demo-mode">🔧 Backend unavailable — demo mode</div>}

      {loading ? <div className="loading">Loading...</div> : (
        <>
          <div className="kpi-grid">
            <KpiCard title="Total Focus (min)" value={stats.focusMinutes || 0} />
            <KpiCard title="Sessions" value={stats.sessionsCount || 0} />
            <KpiCard title="Avg Session (min)" value={stats.avgSessionMin || 0} />
            <KpiCard title="Tasks Completed" value={stats.tasksCompleted || 0} />
          </div>

          <div className="analytics-grid">
            <div className="chart-container card">
              <h3>Focus minutes (recent)</h3>
              <TimeSeriesChart data={timeSeries} />
            </div>

            <div className="sessions-container card">
              <h3>Recent Sessions</h3>
              {sessions.length > 0 ? (
                <ul className="sessions-list">
                  {sessions.map(s => (
                    <li key={s._id} className="session-item">
                      <div className="session-task">{s.task?.title || '—'}</div>
                      <div className="session-duration">{s.durationMin || 0} min</div>
                      <div className="session-time">{new Date(s.startTime).toLocaleString()}</div>
                    </li>
                  ))}
                </ul>
              ) : <div className="no-data">No sessions</div>}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
// (Removed duplicate/demo Analytics component — the file now contains the single exported Analytics component)