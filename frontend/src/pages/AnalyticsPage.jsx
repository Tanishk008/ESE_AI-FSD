import React, { useState, useEffect } from 'react';
import { employeeAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, Radar, PieChart, Pie, Cell, Legend
} from 'recharts';

const COLORS = ['#6366f1','#8b5cf6','#06b6d4','#10b981','#f59e0b','#ef4444','#ec4899','#14b8a6'];

const tooltipStyle = {
  contentStyle: { background:'#1e293b', border:'1px solid rgba(255,255,255,0.1)', borderRadius:8, color:'#f1f5f9' },
  labelStyle: { color:'#94a3b8' }
};

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([employeeAPI.getAnalytics(), employeeAPI.getAll({ sort:'-performanceScore', limit:20 })])
      .then(([ar, er]) => { setAnalytics(ar.data.analytics); setEmployees(er.data.employees); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner text="Loading analytics..." />;
  if (!analytics) return <div className="empty-state card"><p>No analytics data available.</p></div>;

  const { totalEmployees, averageScore, departmentStats, topPerformers } = analytics;

  const deptChartData = departmentStats.map(d => ({ name: d._id, score: +d.avgScore.toFixed(1), count: d.count }));
  const pieData = departmentStats.map(d => ({ name: d._id, value: d.count }));
  const scoreDistData = [
    { name:'90-100', value: employees.filter(e=>e.performanceScore>=90).length, color:'var(--success)' },
    { name:'70-89', value: employees.filter(e=>e.performanceScore>=70&&e.performanceScore<90).length, color:'var(--info)' },
    { name:'50-69', value: employees.filter(e=>e.performanceScore>=50&&e.performanceScore<70).length, color:'var(--warning)' },
    { name:'0-49', value: employees.filter(e=>e.performanceScore<50).length, color:'var(--danger)' },
  ];

  return (
    <div>
      <div className="page-header">
        <h1>Analytics & Insights</h1>
        <p>Visual breakdown of your workforce performance and department metrics.</p>
      </div>

      {/* Summary Cards */}
      <div className="grid-4" style={{ marginBottom:28 }}>
        {[
          { icon:'👥', label:'Total Employees', value:totalEmployees, color:'rgba(99,102,241,0.2)' },
          { icon:'⭐', label:'Avg Performance', value:`${averageScore}%`, color:'rgba(245,158,11,0.2)' },
          { icon:'🏢', label:'Departments', value:departmentStats.length, color:'rgba(16,185,129,0.2)' },
          { icon:'🏆', label:'Top Score', value:`${employees[0]?.performanceScore||0}%`, color:'rgba(6,182,212,0.2)' },
        ].map(s => (
          <div key={s.label} className="card card-gradient">
            <div className="stat-card">
              <div className="stat-icon" style={{ background:s.color }}>{s.icon}</div>
              <div><div className="stat-label">{s.label}</div><div className="stat-value">{s.value}</div></div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid-2" style={{ marginBottom:28 }}>
        {/* Bar Chart */}
        <div className="card">
          <h3 style={{ fontSize:16, marginBottom:20 }}>📊 Avg Score by Department</h3>
          {deptChartData.length > 0
            ? <ResponsiveContainer width="100%" height={220}>
                <BarChart data={deptChartData} margin={{ top:0, right:0, bottom:20, left:0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="name" tick={{ fill:'#94a3b8', fontSize:11 }} angle={-25} textAnchor="end" />
                  <YAxis domain={[0,100]} tick={{ fill:'#94a3b8', fontSize:11 }} />
                  <Tooltip {...tooltipStyle} formatter={v=>[`${v}%`,'Score']} />
                  <Bar dataKey="score" radius={[6,6,0,0]}>
                    {deptChartData.map((_, i) => <Cell key={i} fill={COLORS[i%COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            : <div className="empty-state"><p>Add employees to see chart</p></div>}
        </div>

        {/* Pie Chart */}
        <div className="card">
          <h3 style={{ fontSize:16, marginBottom:20 }}>🥧 Headcount by Department</h3>
          {pieData.length > 0
            ? <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`}
                    labelLine={{ stroke:'rgba(255,255,255,0.2)' }}>
                    {pieData.map((_, i) => <Cell key={i} fill={COLORS[i%COLORS.length]} />)}
                  </Pie>
                  <Tooltip {...tooltipStyle} formatter={v=>[v,'Employees']} />
                </PieChart>
              </ResponsiveContainer>
            : <div className="empty-state"><p>Add employees to see chart</p></div>}
        </div>
      </div>

      {/* Score Distribution */}
      <div className="grid-2" style={{ marginBottom:28 }}>
        <div className="card">
          <h3 style={{ fontSize:16, marginBottom:20 }}>📈 Performance Distribution</h3>
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            {scoreDistData.map(d => (
              <div key={d.name}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4 }}>
                  <span style={{ fontSize:13, color:'var(--text-secondary)' }}>{d.name}</span>
                  <span style={{ fontSize:13, fontWeight:700, color:d.color }}>{d.value} emp</span>
                </div>
                <div className="score-bar-wrap">
                  <div style={{ height:'100%', background:d.color, borderRadius:4, width:`${totalEmployees>0?(d.value/totalEmployees*100):0}%`, transition:'width 1s ease' }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Performers List */}
        <div className="card">
          <h3 style={{ fontSize:16, marginBottom:20 }}>🏆 Top 5 Performers</h3>
          {topPerformers.length === 0
            ? <div className="empty-state"><p>No employees yet</p></div>
            : topPerformers.map((emp, i) => (
              <div key={emp._id} style={{ display:'flex', alignItems:'center', gap:12, padding:'10px 0', borderBottom:i<4?'1px solid var(--border)':'none' }}>
                <div className={`rank-badge rank-${i<3?i+1:'other'}`}>{i+1}</div>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:600, fontSize:14 }}>{emp.name}</div>
                  <div style={{ fontSize:12, color:'var(--text-muted)' }}>{emp.department} • {emp.experience}yrs</div>
                </div>
                <div style={{ fontWeight:800, fontSize:18, color: emp.performanceScore>=80?'var(--success)':emp.performanceScore>=60?'var(--warning)':'var(--danger)' }}>
                  {emp.performanceScore}%
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
