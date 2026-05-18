import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { employeeAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const DEPARTMENTS = ['All', 'Development', 'Design', 'Marketing', 'Sales', 'HR', 'Finance', 'Operations', 'Management'];

export default function EmployeesPage() {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dept, setDept] = useState('All');
  const [deleting, setDeleting] = useState(null);
  const [toast, setToast] = useState('');

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.name = search;
      if (dept !== 'All') params.department = dept;
      const r = search || dept !== 'All'
        ? await employeeAPI.search(params)
        : await employeeAPI.getAll();
      setEmployees(r.data.employees);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchEmployees(); }, [search, dept]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete ${name}? This cannot be undone.`)) return;
    setDeleting(id);
    try {
      await employeeAPI.delete(id);
      setToast(`✅ ${name} removed successfully.`);
      fetchEmployees();
    } catch (e) { setToast('❌ Failed to delete employee.'); }
    finally { setDeleting(null); setTimeout(() => setToast(''), 3000); }
  };

  const scoreColor = s => s >= 80 ? 'var(--success)' : s >= 60 ? 'var(--warning)' : 'var(--danger)';

  return (
    <div>
      <div className="page-header" style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
        <div>
          <h1>Employee Management</h1>
          <p>Manage, search, and track all employees in your organization.</p>
        </div>
        <Link to="/employees/add" className="btn btn-primary">➕ Add Employee</Link>
      </div>

      {toast && <div className={`alert ${toast.startsWith('✅') ? 'alert-success' : 'alert-error'}`}>{toast}</div>}

      {/* Filters */}
      <div className="card" style={{ marginBottom:24 }}>
        <div style={{ display:'flex', gap:16, flexWrap:'wrap' }}>
          <div className="search-bar-wrap" style={{ flex:1, minWidth:200 }}>
            <span className="search-icon">🔍</span>
            <input className="form-input" placeholder="Search by name..."
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="form-select" style={{ width:200 }} value={dept} onChange={e => setDept(e.target.value)}>
            {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
          </select>
          <button className="btn btn-secondary" onClick={() => { setSearch(''); setDept('All'); }}>🔄 Reset</button>
        </div>
        <p style={{ marginTop:12, fontSize:13, color:'var(--text-muted)' }}>{employees.length} employee{employees.length !== 1 ? 's' : ''} found</p>
      </div>

      {/* Table */}
      {loading ? <LoadingSpinner text="Fetching employees..." /> : employees.length === 0
        ? <div className="empty-state card">
            <div className="empty-icon">👤</div>
            <h3>No employees found</h3>
            <p>Add your first employee to get started</p>
            <Link to="/employees/add" className="btn btn-primary" style={{ marginTop:16 }}>➕ Add Employee</Link>
          </div>
        : <div className="table-wrap card" style={{ padding:0 }}>
            <table>
              <thead><tr>
                <th>Rank</th><th>Employee</th><th>Department</th><th>Skills</th>
                <th>Score</th><th>Exp.</th><th>AI Status</th><th>Actions</th>
              </tr></thead>
              <tbody>
                {employees.map((emp, i) => (
                  <tr key={emp._id}>
                    <td><div className={`rank-badge rank-${emp.rank <= 3 ? emp.rank : 'other'}`}>{emp.rank || i+1}</div></td>
                    <td>
                      <div style={{ fontWeight:600 }}>{emp.name}</div>
                      <div style={{ fontSize:12, color:'var(--text-muted)' }}>{emp.email}</div>
                    </td>
                    <td><span className="badge badge-dept">{emp.department}</span></td>
                    <td>
                      <div style={{ display:'flex', flexWrap:'wrap', gap:4 }}>
                        {emp.skills.slice(0,3).map(s => <span key={s} className="skill-tag">{s}</span>)}
                        {emp.skills.length > 3 && <span className="skill-tag">+{emp.skills.length-3}</span>}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight:700, color: scoreColor(emp.performanceScore) }}>{emp.performanceScore}%</div>
                      <div className="score-bar-wrap" style={{ marginTop:4 }}>
                        <div className={`score-bar ${emp.performanceScore>=80?'high':emp.performanceScore>=60?'mid':'low'}`}
                          style={{ width:`${emp.performanceScore}%` }} />
                      </div>
                    </td>
                    <td>{emp.experience} yrs</td>
                    <td>
                      {emp.aiRecommendationType
                        ? <span className={`badge badge-${emp.aiRecommendationType}`}>{emp.aiRecommendationType}</span>
                        : <span style={{ color:'var(--text-muted)', fontSize:12 }}>Pending</span>}
                    </td>
                    <td>
                      <div style={{ display:'flex', gap:8 }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/employees/edit/${emp._id}`)}>✏️</button>
                        <button className="btn btn-danger btn-sm" disabled={deleting===emp._id}
                          onClick={() => handleDelete(emp._id, emp.name)}>
                          {deleting===emp._id ? '⏳' : '🗑️'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
      }
    </div>
  );
}
