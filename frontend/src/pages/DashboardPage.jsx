import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { employeeAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';

const StatCard = ({ icon, label, value, color, sub }) => (
  <div className="card card-gradient animate-slide">
    <div className="stat-card">
      <div className="stat-icon" style={{ background: color }}>{icon}</div>
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
        {sub && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{sub}</div>}
      </div>
    </div>
  </div>
);

export default function DashboardPage() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    employeeAPI.getAnalytics()
      .then(r => setAnalytics(r.data.analytics))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner text="Loading dashboard..." />;

  const { totalEmployees = 0, averageScore = 0, departmentStats = [], topPerformers = [] } = analytics || {};

  return (
    <div>
      {/* Greeting */}
      <div className="page-header">
        <h1>Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
        <p>Here's your employee performance overview for today.</p>
      </div>

      {/* Stats */}
      <div className="grid-4" style={{ marginBottom: 28 }}>
        <StatCard icon="👥" label="Total Employees" value={totalEmployees} color="rgba(99,102,241,0.2)" />
        <StatCard icon="⭐" label="Avg Performance" value={`${averageScore}%`} color="rgba(245,158,11,0.2)" />
        <StatCard icon="🏆" label="Departments" value={departmentStats.length} color="rgba(16,185,129,0.2)" />
        <StatCard icon="🤖" label="AI Powered" value="Active" sub="OpenRouter AI" color="rgba(6,182,212,0.2)" />
      </div>

      {/* Top Performers + Quick Actions */}
      <div className="grid-2" style={{ marginBottom: 28 }}>
        {/* Top Performers */}
        <div className="card">
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
            <h3 style={{ fontSize:16 }}>🏆 Top Performers</h3>
            <Link to="/employees" className="btn btn-secondary btn-sm">View All</Link>
          </div>
          {topPerformers.length === 0
            ? <div className="empty-state"><div className="empty-icon">👥</div><p>No employees yet</p></div>
            : topPerformers.map((emp, i) => (
              <div key={emp._id} style={{ display:'flex', alignItems:'center', gap:12, padding:'10px 0', borderBottom: i < topPerformers.length-1 ? '1px solid var(--border)' : 'none' }}>
                <div className={`rank-badge rank-${i < 3 ? i+1 : 'other'}`}>{i+1}</div>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:600, fontSize:14 }}>{emp.name}</div>
                  <div style={{ fontSize:12, color:'var(--text-muted)' }}>{emp.department}</div>
                </div>
                <div style={{ textAlign:'right' }}>
                  <div style={{ fontWeight:700, color: emp.performanceScore>=80 ? 'var(--success)' : emp.performanceScore>=60 ? 'var(--warning)' : 'var(--danger)' }}>
                    {emp.performanceScore}%
                  </div>
                  <div style={{ fontSize:11, color:'var(--text-muted)' }}>{emp.experience}yrs exp</div>
                </div>
              </div>
            ))}
        </div>

        {/* Quick Actions */}
        <div className="card">
          <h3 style={{ fontSize:16, marginBottom:20 }}>⚡ Quick Actions</h3>
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            <Link to="/employees/add" className="btn btn-primary" style={{ justifyContent:'center' }}>➕ Add New Employee</Link>
            <Link to="/ai-recommendations" className="btn btn-secondary" style={{ justifyContent:'center' }}>🤖 Run AI Analysis</Link>
            <Link to="/analytics" className="btn btn-secondary" style={{ justifyContent:'center' }}>📈 View Full Analytics</Link>
            <Link to="/employees" className="btn btn-secondary" style={{ justifyContent:'center' }}>🔍 Search Employees</Link>
          </div>

          <div style={{ marginTop:24, padding:16, background:'var(--gradient-card)', borderRadius:10, border:'1px solid rgba(99,102,241,0.2)' }}>
            <div className="ai-badge">🤖 AI Status</div>
            <p style={{ fontSize:13, color:'var(--text-secondary)', marginTop:6 }}>
              OpenRouter AI is active. Generate performance recommendations for any employee instantly.
            </p>
          </div>
        </div>
      </div>

      {/* Department Stats */}
      {departmentStats.length > 0 && (
        <div className="card">
          <h3 style={{ fontSize:16, marginBottom:20 }}>🏢 Department Performance</h3>
          <div className="table-wrap">
            <table>
              <thead><tr>
                <th>Department</th><th>Employees</th><th>Avg Score</th><th>Avg Experience</th><th>Performance</th>
              </tr></thead>
              <tbody>
                {departmentStats.map(dept => (
                  <tr key={dept._id}>
                    <td><span className="badge badge-dept">{dept._id}</span></td>
                    <td>{dept.count}</td>
                    <td style={{ fontWeight:700, color: dept.avgScore>=80 ? 'var(--success)' : dept.avgScore>=60 ? 'var(--warning)' : 'var(--danger)' }}>
                      {dept.avgScore?.toFixed(1)}%
                    </td>
                    <td>{dept.avgExperience?.toFixed(1)} yrs</td>
                    <td style={{ width:150 }}>
                      <div className="score-bar-wrap">
                        <div className={`score-bar ${dept.avgScore>=80?'high':dept.avgScore>=60?'mid':'low'}`} style={{ width:`${dept.avgScore}%` }} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
