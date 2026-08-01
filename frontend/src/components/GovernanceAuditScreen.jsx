import React, { useState, useEffect } from 'react';
import { Shield, FileSpreadsheet, CheckCircle2, AlertOctagon, BookOpen, Download } from 'lucide-react';

export default function GovernanceAuditScreen() {
  const [flags, setFlags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewingId, setReviewingId] = useState(null);

  useEffect(() => {
    fetchFlags();
  }, []);

  const fetchFlags = async () => {
    try {
      const res = await fetch('/api/flags');
      const data = await res.json();
      setFlags(data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const handleMarkReviewed = async (flagId) => {
    setReviewingId(flagId);
    try {
      const res = await fetch(`/api/flags/${flagId}/review`, {
        method: 'PATCH'
      });
      if (!res.ok) throw new Error('Failed to update flag');
      fetchFlags();
      setReviewingId(null);
    } catch (err) {
      alert('Error updating flag: ' + err.message);
      setReviewingId(null);
    }
  };

  const handleExportCSV = () => {
    window.location.href = '/api/export/csv';
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
      {/* Title Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#1F3864' }}>
            Screen 5 — Governance & Audit View
          </h2>
          <p style={{ fontSize: '0.88rem', color: '#555555' }}>
            Human Oversight Policy (HOP) Compliance Framework & Field Research Export
          </p>
        </div>

        <button onClick={handleExportCSV} className="btn btn-primary">
          <Download size={16} /> Export Research Data (CSV)
        </button>
      </div>

      {/* HOP Policy Reference Panel */}
      <div className="card">
        <h3 className="card-title">
          <Shield size={18} /> Human Oversight Policy (HOP) Tier Reference
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginTop: '1rem' }}>
          <div style={{ background: '#EBF3FA', border: '1px solid #B8D4EE', borderRadius: '10px', padding: '1.1rem' }}>
            <span className="badge badge-tier-a" style={{ marginBottom: '0.5rem' }}>Tier A</span>
            <h4 style={{ fontSize: '0.95rem', fontWeight: '600', color: '#2E6DA4', margin: '0.4rem 0' }}>
              AI Autonomous
            </h4>
            <p style={{ fontSize: '0.82rem', color: '#1F3864', lineHeight: '1.5' }}>
              Routine, operational, high-frequency updates generated automatically within validated standard operating templates.
            </p>
          </div>

          <div style={{ background: '#FEF7EC', border: '1px solid #F5DCA8', borderRadius: '10px', padding: '1.1rem' }}>
            <span className="badge badge-tier-b" style={{ marginBottom: '0.5rem' }}>Tier B</span>
            <h4 style={{ fontSize: '0.95rem', fontWeight: '600', color: '#BA7517', margin: '0.4rem 0' }}>
              AI Assisted, Human Approved
            </h4>
            <p style={{ fontSize: '0.82rem', color: '#555555', lineHeight: '1.5' }}>
              Drafts generated or refined with AI tools; mandatory review and authorization by communication leads prior to publishing.
            </p>
          </div>

          <div style={{ background: '#FDF2F2', border: '1px solid #F8C4C4', borderRadius: '10px', padding: '1.1rem' }}>
            <span className="badge badge-tier-c" style={{ marginBottom: '0.5rem' }}>Tier C</span>
            <h4 style={{ fontSize: '0.95rem', fontWeight: '600', color: '#A32D2D', margin: '0.4rem 0' }}>
              Human Led Only
            </h4>
            <p style={{ fontSize: '0.82rem', color: '#A32D2D', lineHeight: '1.5' }}>
              High-impact, sensitive, crisis, or organizational policy communications authored entirely by humans with executive sign-off.
            </p>
          </div>
        </div>
      </div>

      {/* AI Communication Guidelines */}
      <div className="card">
        <h3 className="card-title">
          <BookOpen size={18} /> AI Communication Guidelines
        </h3>

        <ul style={{ paddingLeft: '1.2rem', fontSize: '0.88rem', color: '#1A1A2E', lineHeight: '1.8' }}>
          <li><strong>Mandatory Disclosure:</strong> All AI-assisted internal communications must explicitly display the [AI-Assisted Communication] tag.</li>
          <li><strong>Crisis Exception:</strong> Crisis communications, downtime alerts, and restructuring news are strictly Tier C (Human Led Only).</li>
          <li><strong>Threshold Action:</strong> Any internal message receiving an average AITS score below 5.0 is immediately flagged for mandatory communication audit.</li>
          <li><strong>Authenticity Verification:</strong> Automated messages must preserve empathetic, clear human tone and avoid purely synthetic boilerplate phrasing.</li>
        </ul>
      </div>

      {/* Flagged Message Archive */}
      <div className="card" style={{ borderLeft: '4px solid #A32D2D' }}>
        <h3 className="card-title" style={{ color: '#A32D2D' }}>
          <AlertOctagon size={18} color="#A32D2D" /> Flagged Messages Archive (AITS &lt; 5.0 Audit Log)
        </h3>

        {loading ? (
          <p style={{ padding: '1rem', textAlign: 'center', color: '#555' }}>Loading audit log...</p>
        ) : flags.length === 0 ? (
          <p style={{ padding: '1rem', textAlign: 'center', color: '#1D9E75' }}>No messages currently flagged for audit.</p>
        ) : (
          <div style={{ overflowX: 'auto', marginTop: '1rem' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ background: '#F4F6F9', borderBottom: '2px solid #DCE2ED', color: '#1F3864' }}>
                  <th style={{ padding: '0.75rem' }}>Title</th>
                  <th style={{ padding: '0.75rem' }}>Category</th>
                  <th style={{ padding: '0.75rem' }}>HOP Tier</th>
                  <th style={{ padding: '0.75rem' }}>AITS at Flag</th>
                  <th style={{ padding: '0.75rem' }}>Flagged At</th>
                  <th style={{ padding: '0.75rem' }}>Audit Status</th>
                  <th style={{ padding: '0.75rem' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {flags.map((f) => (
                  <tr key={f.flag_id} style={{ borderBottom: '1px solid #E0E4EC', backgroundColor: f.reviewed ? '#FFFFFF' : '#FDF2F2' }}>
                    <td style={{ padding: '0.75rem', fontWeight: '600', color: '#1A1A2E' }}>{f.title}</td>
                    <td style={{ padding: '0.75rem' }}>{f.category}</td>
                    <td style={{ padding: '0.75rem' }}>
                      <span className={`badge badge-tier-${f.hop_tier.toLowerCase().replace(' ', '-')}`}>
                        {f.hop_tier}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      <span className="score-indicator score-risk">{f.aits_at_flag}</span>
                    </td>
                    <td style={{ padding: '0.75rem', color: '#555555' }}>{f.flagged_at}</td>
                    <td style={{ padding: '0.75rem' }}>
                      {f.reviewed ? (
                        <span style={{ color: '#1D9E75', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                          <CheckCircle2 size={14} /> Reviewed ({f.reviewed_at})
                        </span>
                      ) : (
                        <span style={{ color: '#A32D2D', fontWeight: '600' }}>Pending Audit</span>
                      )}
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      {!f.reviewed && (
                        <button 
                          onClick={() => handleMarkReviewed(f.flag_id)}
                          className="btn btn-secondary"
                          style={{ padding: '0.3rem 0.6rem', fontSize: '0.78rem' }}
                          disabled={reviewingId === f.flag_id}
                        >
                          Mark Reviewed
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
