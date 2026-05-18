import React, { useState, useEffect } from 'react';
import { employeeAPI, aiAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

export default function AIRecommendationsPage() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState(null); // employeeId or 'all'
  const [toast, setToast] = useState({ msg: '', type: '' });

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg: '', type: '' }), 4000);
  };

  useEffect(() => {
    employeeAPI.getAll({ sort: '-performanceScore' })
      .then(r => setEmployees(r.data.employees))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const runSingle = async (emp) => {
    setAiLoading(emp._id);
    try {
      const r = await aiAPI.recommend(emp._id);
      setEmployees(prev => prev.map(e => e._id === emp._id ? { ...e, ...r.data.employee } : e));
      showToast(`✅ AI recommendation generated for ${emp.name}!`);
    } catch (err) {
      showToast('❌ ' + (err.response?.data?.message || 'AI request failed.'), 'error');
    } finally { setAiLoading(null); }
  };

  const runAll = async () => {
    setAiLoading('all');
    try {
      const r = await aiAPI.recommendAll();
      setEmployees(r.data.employees);
      showToast('✅ AI recommendations generated for all employees!');
    } catch (err) {
      showToast('❌ ' + (err.response?.data?.message || 'AI batch request failed.'), 'error');
    } finally { setAiLoading(null); }
  };

  const typeLabels = { promotion:'🏆 Promotion', training:'📚 Training', improvement:'⚠️ Improvement', excellent:'⭐ Excellent' };

  if (loading) return <LoadingSpinner text="Loading employees..." />;

  return (
    <div>
      <div className="page-header" style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
        <div>
          <h1>AI Recommendations</h1>
          <p>Powered by OpenRouter AI — get instant insights for promotions, training, and ranking.</p>
        </div>
        <button className="btn btn-primary" disabled={!!aiLoading || employees.length === 0} onClick={runAll}>
          {aiLoading === 'all' ? '🤖 Analyzing All...' : '🤖 Analyze All Employees'}
        </button>
      </div>

      {toast.msg && <div className={`alert alert-${toast.type === 'error' ? 'error' : 'success'}`}>{toast.msg}</div>}

      {employees.length === 0
        ? <div className="empty-state card">
            <div className="empty-icon">🤖</div>
            <h3>No employees to analyze</h3>
            <p>Add employees first to generate AI recommendations.</p>
          </div>
        : <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
            {employees.map((emp, i) => (
              <div key={emp._id} className="card animate-slide">
                {/* Header */}
                <div style={{ display:'flex', alignItems:'center', gap:16, marginBottom:16, flexWrap:'wrap' }}>
                  <div className={`rank-badge rank-${emp.rank <= 3 ? emp.rank : 'other'}`} style={{ width:36, height:36, fontSize:15 }}>
                    {emp.rank || i+1}
                  </div>
                  <div style={{ flex:1 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:10, flexWrap:'wrap' }}>
                      <span style={{ fontWeight:700, fontSize:16 }}>{emp.name}</span>
                      <span className="badge badge-dept">{emp.department}</span>
                      {emp.aiRecommendationType && <span className={`badge badge-${emp.aiRecommendationType}`}>{typeLabels[emp.aiRecommendationType]}</span>}
                    </div>
                    <div style={{ fontSize:13, color:'var(--text-muted)', marginTop:2 }}>
                      {emp.email} • {emp.experience} yrs exp • Score: <strong style={{ color: emp.performanceScore>=80?'var(--success)':emp.performanceScore>=60?'var(--warning)':'var(--danger)' }}>{emp.performanceScore}%</strong>
                    </div>
                  </div>
                  <div style={{ display:'flex', gap:8, flexWrap:'wrap', alignItems:'center' }}>
                    <div style={{ display:'flex', flexWrap:'wrap', gap:4 }}>
                      {emp.skills.slice(0,3).map(s => <span key={s} className="skill-tag">{s}</span>)}
                    </div>
                    <button className="btn btn-secondary btn-sm" disabled={!!aiLoading} onClick={() => runSingle(emp)}>
                      {aiLoading === emp._id ? '⏳ Analyzing...' : '🤖 Analyze'}
                    </button>
                  </div>
                </div>

                {/* AI Response */}
                {emp.aiRecommendation ? (
                  <div className="ai-response-card">
                    <div className="ai-badge">🤖 AI Recommendation</div>
                    {emp.lastRecommendationDate && (
                      <div style={{ fontSize:11, color:'var(--text-muted)', marginBottom:8 }}>
                        Generated: {new Date(emp.lastRecommendationDate).toLocaleString()}
                      </div>
                    )}
                    <p>{emp.aiRecommendation}</p>
                  </div>
                ) : (
                  <div style={{ background:'rgba(255,255,255,0.03)', border:'1px dashed var(--border)', borderRadius:10, padding:20, textAlign:'center', color:'var(--text-muted)', fontSize:14 }}>
                    🤖 Click "Analyze" to generate an AI recommendation for {emp.name}
                  </div>
                )}
              </div>
            ))}
          </div>
      }
    </div>
  );
}
