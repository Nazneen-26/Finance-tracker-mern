import React from "react";

export default function StatCard({ icon: Icon, label, value, color, sub }) {
  return (
    <div className="stat-card fade-in">
      <div className={`stat-icon ${color}`}>
        <Icon size={22} color="white" />
      </div>
      <div>
        <p className="stat-label">{label}</p>
        <p className="stat-value">{value}</p>
        {sub && <p className="stat-sub">{sub}</p>}
      </div>
    </div>
  );
}
