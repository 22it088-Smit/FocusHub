import React from 'react';

export default function KpiCard({ title, value, hint }) {
  return (
    <div className="kpi-card card">
      <div className="kpi-value">{value}</div>
      <div className="kpi-title">{title}</div>
      {hint && <div className="kpi-hint">{hint}</div>}
    </div>
  );
}