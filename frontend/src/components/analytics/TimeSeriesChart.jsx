import React, { useMemo, useState } from 'react';

export default function TimeSeriesChart({ data = [], height = 220 }) {
  const [hoverIdx, setHoverIdx] = useState(null);

  // Debug logging
  React.useEffect(() => {
    console.log('📊 TimeSeriesChart received data:', data);
  }, [data]);

  const chartData = useMemo(() => {
    if (!Array.isArray(data) || data.length === 0) {
      console.log('📊 No chart data available');
      return [];
    }
    const sorted = [...data].sort((a, b) => (a.date > b.date ? 1 : -1));
    console.log('📊 Processed chart data:', sorted);
    return sorted;
  }, [data]);

  const pad = { top: 12, right: 12, bottom: 28, left: 28 };
  const width = 900;
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;

  if (chartData.length === 0) {
    return (
      <div className="ts-chart empty" style={{ height }}>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          height: '100%', 
          color: 'var(--text-secondary)',
          fontSize: '0.9rem'
        }}>
          No focus sessions yet. Start a timer to see your progress!
        </div>
      </div>
    );
  }

  const values = chartData.map(d => Number(d.focusMinutes || d.minutes || 0));
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);

  const points = chartData.map((d, i) => {
    const x = pad.left + (i / Math.max(chartData.length - 1, 1)) * innerW;
    const y = pad.top + innerH - ((values[i] - min) / (max - min || 1)) * innerH;
    return { 
      x, 
      y, 
      value: values[i], 
      label: formatDateLabel(d.date) 
    };
  });

  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(' ');
  const areaD = `${pathD} L ${pad.left + innerW} ${pad.top + innerH} L ${pad.left} ${pad.top + innerH} Z`;

  return (
    <div className="ts-chart" style={{ height }}>
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid meet" style={{ width: '100%', height: '100%' }}>
        <defs>
          <linearGradient id="areaGrad" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--primary-color)" stopOpacity="0.14" />
            <stop offset="100%" stopColor="var(--primary-color)" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <path d={areaD} fill="url(#areaGrad)" stroke="none" />
        <path d={pathD} fill="none" stroke="var(--primary-color)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {points.map((p, i) => (
          <g key={i} onMouseEnter={() => setHoverIdx(i)} onMouseLeave={() => setHoverIdx(null)} style={{ cursor: 'pointer' }}>
            <circle 
              cx={p.x} 
              cy={p.y} 
              r={hoverIdx === i ? 4.5 : 2.5} 
              fill={hoverIdx === i ? 'var(--primary-color)' : 'white'} 
              stroke="var(--primary-color)" 
              strokeWidth={hoverIdx === i ? 2 : 0.8} 
            />
          </g>
        ))}

        {hoverIdx != null && points[hoverIdx] && (
          <g>
            <rect 
              x={points[hoverIdx].x - 48} 
              y={points[hoverIdx].y - 44} 
              width="96" 
              height="36" 
              rx="6" 
              fill="var(--card-bg)" 
              stroke="var(--border-color)" 
              strokeWidth="1"
            />
            <text 
              x={points[hoverIdx].x} 
              y={points[hoverIdx].y - 24} 
              fill="var(--text-primary)" 
              fontSize="12" 
              textAnchor="middle" 
              fontWeight="600"
            >
              {points[hoverIdx].value} min
            </text>
            <text 
              x={points[hoverIdx].x} 
              y={points[hoverIdx].y - 12} 
              fill="var(--text-secondary)" 
              fontSize="10" 
              textAnchor="middle"
            >
              {points[hoverIdx].label}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}

// Helper function to format date labels
function formatDateLabel(dateStr) {
  try {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
    
    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  } catch {
    return dateStr;
  }
}
// Duplicate demo implementation removed; file now contains single TimeSeriesChart export above