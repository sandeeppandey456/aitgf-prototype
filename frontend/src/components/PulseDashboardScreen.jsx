import React, { useState, useEffect } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend 
} from 'recharts';
import { AlertTriangle, TrendingUp, CheckCircle, Shield, Cpu, Tag, ArrowRight } from 'lucide-react';

export default function PulseDashboardScreen({ onNavigateAudit }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const res = await fetch('/api/dashboard/stats');
      const data = await res.json();
      setStats(data);
      setLoading(false);
    } catch (err) {
      console.error('Error loading dashboard stats:', err);
      setLoading(false);
    }
  };

  if (loading || !stats) {
    return <div style={{ textAlign: 'center', padding: '3rem', color: '#555555' }}>Loading Voice-IC Pulse Dashboard...</div>;
  }

  return (
    <div>
      {/* Title Header */}
      <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#1F3864' }}>
            Voice-IC Pulse Dashboard
          </h2>
          <p style={{ fontSize: '0.88rem', color: '#555555' }}>
            Real-time Organizational AI Trust & Governance Metrics
          </p>
        </div>

        <button onClick={fetchDashboardStats} className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.82rem' }}>
          Refresh Data
        </button>
      </div>

      {/* PANEL 1 — AITS Overview (KPI Cards + 7-Day Trend) */}
      <div className="card">
        <h3 className="card-title">
          <TrendingUp size={18} /> Panel 1 — AITS Overview & 7-Day Trend
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.25rem', marginBottom: '1.5rem' }}>
          <div className="kpi-card">
            <span className="kpi-label">Overall AITS Score</span>
            <div className="kpi-value" style={{ color: stats.kpis.overall_aits >= 7.0 ? '#1D9E75' : (stats.kpis.overall_aits >= 5.0 ? '#BA7517' : '#A32D2D') }}>
              {stats.kpis.overall_aits} <span style={{ fontSize: '1rem', color: '#888888', fontWeight: '400' }}>/ 10</span>
            </div>
            <span style={{ fontSize: '0.78rem', color: '#555555' }}>Average across all evaluations</span>
          </div>

          <div className="kpi-card">
            <span className="kpi-label">Total Messages Rated</span>
            <div className="kpi-value" style={{ color: '#1F3864' }}>
              {stats.kpis.total_ratings}
            </div>
            <span style={{ fontSize: '0.78rem', color: '#555555' }}>Employee rating submissions</span>
          </div>

          <div className="kpi-card" style={{ backgroundColor: stats.kpis.flagged_count > 0 ? '#FDF2F2' : '#FFFFFF' }}>
            <span className="kpi-label" style={{ color: stats.kpis.flagged_count > 0 ? '#A32D2D' : '#555555' }}>
              Messages Flagged (At Risk)
            </span>
            <div className="kpi-value" style={{ color: '#A32D2D' }}>
              {stats.kpis.flagged_count}
            </div>
            <span style={{ fontSize: '0.78rem', color: '#A32D2D', fontWeight: '500' }}>
              Requires mandatory human review
            </span>
          </div>
        </div>

        {/* 7-Day Trend Line Chart */}
        <div style={{ height: 220, width: '100%', marginTop: '1rem' }}>
          <ResponsiveContainer>
            <LineChart data={stats.aits_trend}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E0E4EC" />
              <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#555' }} />
              <YAxis domain={[1, 10]} tick={{ fontSize: 12, fill: '#555' }} />
              <Tooltip formatter={(val) => [`${val} AITS`, 'Average Score']} />
              <Line type="monotone" dataKey="score" stroke="#1F3864" strokeWidth={3} dot={{ r: 5, fill: '#1F3864' }} activeDot={{ r: 7 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* PANEL 2 — Category Analytics */}
        <div className="card col-6">
          <h3 className="card-title">Panel 2 — Category AITS Analytics</h3>
          <p style={{ fontSize: '0.8rem', color: '#555555', marginBottom: '1rem' }}>Average AITS per internal communication category</p>
          
          <div style={{ height: 240, width: '100%' }}>
            <ResponsiveContainer>
              <BarChart data={stats.category_analytics} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E0E4EC" />
                <XAxis type="number" domain={[0, 10]} tick={{ fontSize: 12 }} />
                <YAxis type="category" dataKey="category" tick={{ fontSize: 11, fill: '#1F3864' }} width={110} />
                <Tooltip formatter={(val) => [`${val} / 10`, 'Average AITS']} />
                <Bar dataKey="score" radius={[0, 6, 6, 0]}>
                  {stats.category_analytics.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* PANEL 3 — Risk Alerts */}
        <div className="card col-6" style={{ borderLeft: '4px solid #A32D2D' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <h3 className="card-title" style={{ margin: 0, color: '#A32D2D' }}>
              <AlertTriangle size={18} color="#A32D2D" /> Panel 3 — Risk Alerts (AITS &lt; 5.0)
            </h3>
            <button 
              onClick={onNavigateAudit} 
              style={{ background: 'none', border: 'none', color: '#A32D2D', fontSize: '0.8rem', cursor: 'pointer', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.2rem' }}
            >
              Audit Archive <ArrowRight size={14} />
            </button>
          </div>

          <p style={{ fontSize: '0.8rem', color: '#555555', marginBottom: '1rem' }}>
            Messages automatically flagged for mandatory human oversight
          </p>

          {stats.risk_alerts.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: '#1D9E75' }}>
              <CheckCircle size={28} style={{ marginBottom: '0.4rem' }} />
              <p>No high-risk communications currently flagged.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {stats.risk_alerts.map((msg) => (
                <div 
                  key={msg.message_id}
                  onClick={onNavigateAudit}
                  style={{
                    background: '#FDF2F2', border: '1px solid #F8C4C4', borderRadius: '8px',
                    padding: '0.75rem 1rem', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                  }}
                >
                  <div>
                    <h4 style={{ fontSize: '0.9rem', color: '#A32D2D', fontWeight: '600', marginBottom: '0.2rem' }}>
                      {msg.title}
                    </h4>
                    <span style={{ fontSize: '0.75rem', color: '#555555' }}>
                      {msg.category} • {msg.hop_tier}
                    </span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span className="score-indicator score-risk" style={{ fontSize: '0.85rem' }}>
                      AITS {msg.aits_score}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* PANEL 4 — HOP Governance Distribution */}
        <div className="card col-4">
          <h3 className="card-title">
            <Shield size={18} /> Panel 4 — HOP Distribution
          </h3>
          <p style={{ fontSize: '0.78rem', color: '#555555', marginBottom: '0.5rem' }}>Breakdown by Human Oversight Policy Tiers</p>

          <div style={{ height: 180, width: '100%' }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie 
                  data={stats.hop_distribution} 
                  dataKey="count" 
                  nameKey="tier" 
                  cx="50%" 
                  cy="50%" 
                  innerRadius={45} 
                  outerRadius={70} 
                  paddingAngle={3}
                >
                  {stats.hop_distribution.map((entry, index) => (
                    <Cell key={`hop-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(val, name, item) => [`${val} messages (${item.payload.percentage}%)`, item.payload.tier]} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', justifyContent: 'center', marginTop: '0.5rem' }}>
            {stats.hop_distribution.map((item) => (
              <span key={item.tier} style={{ fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: item.color, display: 'inline-block' }} />
                {item.tier}: {item.count} ({item.percentage}%)
              </span>
            ))}
          </div>
        </div>

        {/* PANEL 5 — AI vs Human Split */}
        <div className="card col-4">
          <h3 className="card-title">
            <Cpu size={18} /> Panel 5 — AI vs Human Role
          </h3>
          <p style={{ fontSize: '0.78rem', color: '#555555', marginBottom: '0.5rem' }}>Proportion of AI-Assisted vs Human-Led</p>

          <div style={{ height: 180, width: '100%' }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie 
                  data={stats.ai_vs_human} 
                  dataKey="count" 
                  nameKey="role" 
                  cx="50%" 
                  cy="50%" 
                  outerRadius={70} 
                >
                  {stats.ai_vs_human.map((entry, index) => (
                    <Cell key={`ai-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(val, name, item) => [`${val} messages (${item.payload.percentage}%)`, item.payload.role]} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '0.5rem' }}>
            {stats.ai_vs_human.map((item) => (
              <span key={item.role} style={{ fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: item.color, display: 'inline-block' }} />
                {item.role}: {item.count} ({item.percentage}%)
              </span>
            ))}
          </div>
        </div>

        {/* PANEL 6 — Reaction Snapshot */}
        <div className="card col-4">
          <h3 className="card-title">
            <Tag size={18} /> Panel 6 — Reaction Snapshot
          </h3>
          <p style={{ fontSize: '0.78rem', color: '#555555', marginBottom: '0.75rem' }}>Qualitative tag frequency count</p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', maxHeight: '200px', overflowY: 'auto' }}>
            {stats.reaction_snapshot.length === 0 ? (
              <span style={{ fontSize: '0.8rem', color: '#888' }}>No reactions recorded yet.</span>
            ) : (
              stats.reaction_snapshot.map((r) => (
                <div 
                  key={r.tag} 
                  style={{
                    background: '#F0F4FA', border: '1px solid #DCE2ED', borderRadius: '16px',
                    padding: '0.3rem 0.65rem', fontSize: '0.78rem', color: '#1F3864', fontWeight: '500'
                  }}
                >
                  {r.tag} <strong style={{ color: '#2E6DA4', marginLeft: '0.2rem' }}>({r.count})</strong>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
