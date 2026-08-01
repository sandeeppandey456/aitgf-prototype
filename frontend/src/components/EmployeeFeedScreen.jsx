import React, { useState, useEffect } from 'react';
import { MessageSquare, CheckCircle, AlertTriangle, AlertCircle, ArrowLeft, Send, Sparkles, Filter } from 'lucide-react';

export default function EmployeeFeedScreen({ isObserver = false }) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMsg, setSelectedMsg] = useState(null);

  const [departmentFilter, setDepartmentFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  // Rating State for active message
  const [clarity, setClarity] = useState(null);
  const [authenticity, setAuthenticity] = useState(null);
  const [actionability, setActionability] = useState(null);
  const [selectedReactions, setSelectedReactions] = useState([]);

  const [submittingRating, setSubmittingRating] = useState(false);
  const [acknowledgement, setAcknowledgement] = useState(null);

  const reactionOptions = [
    'Helpful', 'Confusing', 'Too Robotic', 'Human-Like', 
    'Clear', 'Impersonal', 'Motivating', 'Informative'
  ];

  useEffect(() => {
    fetchMessages();
  }, [departmentFilter, categoryFilter]);

  const fetchMessages = async () => {
    setLoading(true);
    try {
      let url = '/api/messages?';
      if (departmentFilter) url += `department=${encodeURIComponent(departmentFilter)}&`;
      if (categoryFilter) url += `category=${encodeURIComponent(categoryFilter)}&`;

      const res = await fetch(url);
      const data = await res.json();
      setMessages(data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const handleOpenMessage = (msg) => {
    setSelectedMsg(msg);
    setClarity(null);
    setAuthenticity(null);
    setActionability(null);
    setSelectedReactions([]);
    setAcknowledgement(null);
  };

  const toggleReaction = (tag) => {
    if (selectedReactions.includes(tag)) {
      setSelectedReactions(selectedReactions.filter(t => t !== tag));
    } else {
      setSelectedReactions([...selectedReactions, tag]);
    }
  };

  const handleSubmitRating = async (e) => {
    e.preventDefault();
    if (!clarity || !authenticity || !actionability) return;

    setSubmittingRating(true);
    try {
      const res = await fetch('/api/ratings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message_id: selectedMsg.message_id,
          clarity,
          authenticity,
          actionability,
          reactions: selectedReactions.join(',')
        })
      });
      if (!res.ok) throw new Error('Rating submission failed');

      const result = await res.json();
      setSubmittingRating(false);
      setAcknowledgement({
        aits_score: result.aits_score,
        msg_avg: result.message_avg_aits
      });

      // Refresh background messages
      fetchMessages();
    } catch (err) {
      setSubmittingRating(false);
      alert('Failed to submit rating: ' + err.message);
    }
  };

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      {selectedMsg ? (
        /* Single Message View & Rating */
        <div className="card">
          <button 
            onClick={() => setSelectedMsg(null)}
            className="btn btn-secondary"
            style={{ marginBottom: '1rem', padding: '0.4rem 0.8rem', fontSize: '0.82rem' }}
          >
            <ArrowLeft size={16} /> Back to Message Feed
          </button>

          {/* Top Bar */}
          <div style={{ borderBottom: '1px solid #DCE2ED', paddingBottom: '1rem', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.6rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <span className={`badge badge-tier-${selectedMsg.hop_tier.toLowerCase().replace(' ', '-')}`}>
                {selectedMsg.hop_tier}
              </span>
              <span className={`badge badge-${selectedMsg.ai_role.toLowerCase().replace(' ', '-')}`}>
                {selectedMsg.ai_role}
              </span>
              <span className="badge" style={{ background: '#E0E4EC', color: '#1F3864' }}>
                {selectedMsg.category}
              </span>
              <span style={{ fontSize: '0.8rem', color: '#555555' }}>
                Dept: <strong>{selectedMsg.department}</strong>
              </span>
              <span style={{ fontSize: '0.8rem', color: '#888888', marginLeft: 'auto' }}>
                {selectedMsg.published_at}
              </span>
            </div>

            <h2 style={{ fontSize: '1.35rem', fontWeight: '700', color: '#1F3864' }}>
              {selectedMsg.title}
            </h2>
          </div>

          {/* Message Body */}
          <div style={{ background: '#F8FAFC', padding: '1.25rem 1.5rem', borderRadius: '10px', border: '1px solid #E0E4EC', marginBottom: '1.75rem', lineHeight: '1.7', fontSize: '0.95rem' }}>
            {selectedMsg.body}
          </div>

          {/* Acknowledgement Alert */}
          {acknowledgement ? (
            <div style={{ 
              background: acknowledgement.aits_score < 5.0 ? '#FDF2F2' : (acknowledgement.aits_score < 7.0 ? '#FEF7EC' : '#E8F8F3'), 
              border: `1px solid ${acknowledgement.aits_score < 5.0 ? '#F8C4C4' : (acknowledgement.aits_score < 7.0 ? '#F5DCA8' : '#B8E4D5')}`, 
              borderRadius: '12px', padding: '1.5rem', textAlign: 'center', margin: '1rem 0' 
            }}>
              {acknowledgement.aits_score < 5.0 ? (
                <AlertTriangle size={44} color="#A32D2D" style={{ marginBottom: '0.5rem' }} />
              ) : acknowledgement.aits_score < 7.0 ? (
                <AlertCircle size={44} color="#BA7517" style={{ marginBottom: '0.5rem' }} />
              ) : (
                <CheckCircle size={44} color="#1D9E75" style={{ marginBottom: '0.5rem' }} />
              )}

              <h3 style={{ 
                fontSize: '1.2rem', 
                color: acknowledgement.aits_score < 5.0 ? '#A32D2D' : (acknowledgement.aits_score < 7.0 ? '#BA7517' : '#1D9E75'), 
                marginBottom: '0.5rem' 
              }}>
                {acknowledgement.aits_score < 5.0 ? '⚠️ Risk Alert Triggered (At Risk)' : (acknowledgement.aits_score < 7.0 ? 'Moderate Trust Rating' : 'Feedback Recorded (Trusted)')}
              </h3>

              <p style={{ fontSize: '1.05rem', color: '#1A1A2E', fontWeight: '600', marginBottom: '0.4rem' }}>
                Calculated Individual AITS Score: <span className={`score-indicator score-${acknowledgement.aits_score < 5.0 ? 'red' : (acknowledgement.aits_score < 7.0 ? 'amber' : 'green')}`} style={{ fontSize: '1.1rem', marginLeft: '0.3rem' }}>{acknowledgement.aits_score} / 10</span>
              </p>

              {acknowledgement.aits_score < 5.0 && (
                <div style={{ background: '#FFFFFF', border: '1px solid #F8C4C4', borderRadius: '8px', padding: '0.75rem', margin: '0.75rem auto', maxWidth: '600px', fontSize: '0.85rem', color: '#A32D2D', fontWeight: '500' }}>
                  Critical Notice: Score is below 5.0. System has automatically generated a Risk Alert and logged this message in the Governance Audit Archive for mandatory human oversight.
                </div>
              )}

              <p style={{ fontSize: '0.85rem', color: '#555555', marginTop: '0.5rem' }}>
                Updated Message Average AITS: <strong>{acknowledgement.msg_avg} / 10</strong>
              </p>

              <button 
                onClick={() => setSelectedMsg(null)} 
                className="btn btn-primary" 
                style={{ marginTop: '1.25rem' }}
              >
                Return to Message Feed
              </button>
            </div>
          ) : (
            /* Rating Section */
            <div style={{ borderTop: '2px solid #1F3864', paddingTop: '1.25rem' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: '600', color: '#1F3864', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Sparkles size={18} color="#1F3864" /> How would you rate this communication?
              </h3>

              {isObserver && (
                <div style={{ background: '#FEF7EC', border: '1px solid #F5DCA8', color: '#BA7517', padding: '0.6rem 0.8rem', borderRadius: '8px', fontSize: '0.82rem', marginBottom: '1rem' }}>
                  Observer Mode: Rating submission is disabled in read-only research mode.
                </div>
              )}

              {/* Dimension 1: Clarity */}
              <div className="rating-group">
                <label className="form-label">Dimension 1 — Clarity (Is the message easy to understand?)</label>
                <div className="rating-options">
                  <button 
                    type="button" 
                    className={`rating-btn ${clarity === 1 ? 'active' : ''}`}
                    onClick={() => !isObserver && setClarity(1)}
                  >
                    1 — Poor
                  </button>
                  <button 
                    type="button" 
                    className={`rating-btn ${clarity === 2 ? 'active' : ''}`}
                    onClick={() => !isObserver && setClarity(2)}
                  >
                    2 — Moderate
                  </button>
                  <button 
                    type="button" 
                    className={`rating-btn ${clarity === 3 ? 'active' : ''}`}
                    onClick={() => !isObserver && setClarity(3)}
                  >
                    3 — Clear
                  </button>
                </div>
              </div>

              {/* Dimension 2: Authenticity */}
              <div className="rating-group">
                <label className="form-label">Dimension 2 — Authenticity (Does the message feel human and genuine?)</label>
                <div className="rating-options">
                  <button 
                    type="button" 
                    className={`rating-btn ${authenticity === 1 ? 'active' : ''}`}
                    onClick={() => !isObserver && setAuthenticity(1)}
                  >
                    1 — Robotic
                  </button>
                  <button 
                    type="button" 
                    className={`rating-btn ${authenticity === 2 ? 'active' : ''}`}
                    onClick={() => !isObserver && setAuthenticity(2)}
                  >
                    2 — Neutral
                  </button>
                  <button 
                    type="button" 
                    className={`rating-btn ${authenticity === 3 ? 'active' : ''}`}
                    onClick={() => !isObserver && setAuthenticity(3)}
                  >
                    3 — Genuine
                  </button>
                </div>
              </div>

              {/* Dimension 3: Actionability */}
              <div className="rating-group">
                <label className="form-label">Dimension 3 — Actionability (Does the message tell me what to do next?)</label>
                <div className="rating-options">
                  <button 
                    type="button" 
                    className={`rating-btn ${actionability === 1 ? 'active' : ''}`}
                    onClick={() => !isObserver && setActionability(1)}
                  >
                    1 — Unclear
                  </button>
                  <button 
                    type="button" 
                    className={`rating-btn ${actionability === 2 ? 'active' : ''}`}
                    onClick={() => !isObserver && setActionability(2)}
                  >
                    2 — Partial
                  </button>
                  <button 
                    type="button" 
                    className={`rating-btn ${actionability === 3 ? 'active' : ''}`}
                    onClick={() => !isObserver && setActionability(3)}
                  >
                    3 — Clear
                  </button>
                </div>
              </div>

              {/* Optional Reaction Tags */}
              <div className="rating-group" style={{ marginTop: '1.25rem' }}>
                <label className="form-label">Micro-Reaction Tags (Optional qualitative feedback)</label>
                <div className="reaction-chips">
                  {reactionOptions.map(tag => (
                    <span 
                      key={tag} 
                      className={`chip ${selectedReactions.includes(tag) ? 'selected' : ''}`}
                      onClick={() => !isObserver && toggleReaction(tag)}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid #DCE2ED' }}>
                <button 
                  onClick={handleSubmitRating}
                  className="btn btn-primary"
                  disabled={isObserver || !clarity || !authenticity || !actionability || submittingRating}
                >
                  <Send size={16} /> {submittingRating ? 'Submitting...' : 'Submit Feedback'}
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Messages List View */
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <h2 className="card-title" style={{ margin: 0 }}>Screen 3 — Internal Message Feed</h2>
              <span style={{ fontSize: '0.8rem', color: '#555555' }}>Select a message to read and submit trust feedback</span>
            </div>

            {/* Filters */}
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <Filter size={16} color="#555555" />
              <select 
                value={departmentFilter} 
                onChange={(e) => setDepartmentFilter(e.target.value)}
                className="form-select"
                style={{ padding: '0.4rem 0.6rem', fontSize: '0.82rem', width: 'auto' }}
              >
                <option value="">All Departments</option>
                <option value="HR">HR</option>
                <option value="Operations">Operations</option>
                <option value="Editorial">Editorial</option>
                <option value="Academic">Academic</option>
                <option value="Clinical">Clinical</option>
                <option value="Field">Field</option>
              </select>

              <select 
                value={categoryFilter} 
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="form-select"
                style={{ padding: '0.4rem 0.6rem', fontSize: '0.82rem', width: 'auto' }}
              >
                <option value="">All Categories</option>
                <option value="HR Update">HR Update</option>
                <option value="Policy">Policy</option>
                <option value="Operational">Operational</option>
                <option value="Crisis">Crisis</option>
                <option value="Team Announcement">Team Announcement</option>
              </select>
            </div>
          </div>

          {loading ? (
            <p style={{ textAlign: 'center', padding: '2rem', color: '#555555' }}>Loading message feed...</p>
          ) : messages.length === 0 ? (
            <p style={{ textAlign: 'center', padding: '2rem', color: '#555555' }}>No messages found for selected filters.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {messages.map((msg) => (
                <div 
                  key={msg.message_id}
                  onClick={() => handleOpenMessage(msg)}
                  style={{
                    background: '#FFFFFF', border: '1px solid #DCE2ED', borderRadius: '10px',
                    padding: '1.1rem 1.25rem', cursor: 'pointer', transition: 'all 0.15s ease'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.borderColor = '#2E6DA4'}
                  onMouseOut={(e) => e.currentTarget.style.borderColor = '#DCE2ED'}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                      <span className={`badge badge-tier-${msg.hop_tier.toLowerCase().replace(' ', '-')}`}>
                        {msg.hop_tier}
                      </span>
                      <span className={`badge badge-${msg.ai_role.toLowerCase().replace(' ', '-')}`}>
                        {msg.ai_role}
                      </span>
                      <span className="badge" style={{ background: '#E0E4EC', color: '#1F3864' }}>
                        {msg.category}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: '#555555' }}>
                        Dept: {msg.department}
                      </span>
                    </div>

                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.75rem', color: '#555555' }}>
                      <span className={`priority-dot priority-${msg.priority.toLowerCase()}`} />
                      {msg.priority}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.05rem', fontWeight: '600', color: '#1F3864', marginBottom: '0.4rem' }}>
                    {msg.title}
                  </h3>

                  <p style={{ fontSize: '0.88rem', color: '#555555', lineHeight: '1.5', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {msg.body}
                  </p>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.75rem', paddingTop: '0.5rem', borderTop: '1px dashed #E0E4EC', fontSize: '0.8rem' }}>
                    <span style={{ color: '#888888' }}>Published: {msg.published_at}</span>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span className={`score-indicator score-${msg.status_color}`}>
                        AITS {msg.avg_aits > 0 ? msg.avg_aits : 'Unrated'}
                      </span>
                      <span style={{ color: '#2E6DA4', fontWeight: '500' }}>Rate Message →</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
