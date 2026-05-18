import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { employeeAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const DEPARTMENTS = ['Development','Design','Marketing','Sales','HR','Finance','Operations','Management'];

const INITIAL = { name:'', email:'', department:'Development', skills:[], performanceScore:'', experience:'' };

export default function AddEmployeePage() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const [form, setForm] = useState(INITIAL);
  const [skillInput, setSkillInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (isEdit) {
      employeeAPI.getById(id)
        .then(r => { const e = r.data.employee; setForm({ name:e.name, email:e.email, department:e.department, skills:e.skills, performanceScore:e.performanceScore, experience:e.experience }); })
        .catch(() => setError('Failed to load employee.'))
        .finally(() => setFetching(false));
    }
  }, [id]);

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const addSkill = () => {
    const s = skillInput.trim();
    if (s && !form.skills.includes(s)) { setForm(f => ({ ...f, skills: [...f.skills, s] })); }
    setSkillInput('');
  };
  const removeSkill = skill => setForm(f => ({ ...f, skills: f.skills.filter(s => s !== skill) }));

  const handleSkillKey = e => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } };

  const submit = async e => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (form.skills.length === 0) { setError('Add at least one skill.'); return; }
    setLoading(true);
    try {
      const payload = { ...form, performanceScore: Number(form.performanceScore), experience: Number(form.experience) };
      if (isEdit) { await employeeAPI.update(id, payload); setSuccess('Employee updated!'); }
      else { await employeeAPI.create(payload); setSuccess('Employee added!'); setForm(INITIAL); }
      setTimeout(() => navigate('/employees'), 1200);
    } catch (err) { setError(err.response?.data?.message || 'Operation failed.'); }
    finally { setLoading(false); }
  };

  if (fetching) return <LoadingSpinner text="Loading employee..." />;

  return (
    <div style={{ maxWidth: 720, margin: '0 auto' }}>
      <div className="page-header">
        <h1>{isEdit ? '✏️ Edit Employee' : '➕ Add New Employee'}</h1>
        <p>{isEdit ? 'Update employee details below.' : 'Fill in the details to register a new employee.'}</p>
      </div>

      {error && <div className="alert alert-error">⚠️ {error}</div>}
      {success && <div className="alert alert-success">✅ {success}</div>}

      <div className="card">
        <form onSubmit={submit}>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input className="form-input" name="name" placeholder="e.g. Aman Verma" value={form.name} onChange={handle} required />
            </div>
            <div className="form-group">
              <label className="form-label">Email *</label>
              <input className="form-input" name="email" type="email" placeholder="aman@company.com" value={form.email} onChange={handle} required />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Department *</label>
              <select className="form-select" name="department" value={form.department} onChange={handle}>
                {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Years of Experience *</label>
              <input className="form-input" name="experience" type="number" min={0} max={50} step={0.5}
                placeholder="e.g. 3" value={form.experience} onChange={handle} required />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Performance Score (0–100) *</label>
            <input className="form-input" name="performanceScore" type="number" min={0} max={100}
              placeholder="e.g. 85" value={form.performanceScore} onChange={handle} required />
            {form.performanceScore && (
              <div style={{ marginTop: 8 }}>
                <div className="score-bar-wrap">
                  <div className={`score-bar ${form.performanceScore>=80?'high':form.performanceScore>=60?'mid':'low'}`}
                    style={{ width:`${Math.min(form.performanceScore,100)}%`, transition:'width 0.5s ease' }} />
                </div>
                <span style={{ fontSize:12, color:'var(--text-muted)' }}>{form.performanceScore}/100</span>
              </div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Skills *</label>
            <div style={{ display:'flex', gap:10 }}>
              <input className="form-input" placeholder="Type a skill and press Enter or Add"
                value={skillInput} onChange={e => setSkillInput(e.target.value)} onKeyDown={handleSkillKey} />
              <button type="button" className="btn btn-secondary" onClick={addSkill}>Add</button>
            </div>
            <p className="form-hint">Press Enter or click Add after each skill</p>
            {form.skills.length > 0 && (
              <div style={{ display:'flex', flexWrap:'wrap', gap:8, marginTop:12 }}>
                {form.skills.map(s => (
                  <span key={s} className="skill-tag" style={{ cursor:'pointer' }} onClick={() => removeSkill(s)}>
                    {s} ✕
                  </span>
                ))}
              </div>
            )}
          </div>

          <div style={{ display:'flex', gap:12, justifyContent:'flex-end', marginTop:8 }}>
            <Link to="/employees" className="btn btn-secondary">Cancel</Link>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? '⏳ Saving...' : isEdit ? '💾 Update Employee' : '➕ Add Employee'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
