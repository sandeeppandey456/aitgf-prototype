import React, { useState } from 'react';
import { Send, Save, Eye, CheckCircle2 } from 'lucide-react';

export default function PostMessageScreen({ onMessagePublished, onNavigateDashboard }) {
  const [formData, setFormData] = useState({
    title: '',
    body: '',
    department: 'HR',
    category: 'HR Update',
    hop_tier: 'Tier B',
    ai_role: 'AI-Assisted',
    priority: 'Medium'
  });

  const [isPreview, setIsPreview] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [draftSaved, setDraftSaved] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setDraftSaved(false);
    setErrorMsg('');
  };

  const handlePublish = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.body.trim()) {
      setErrorMsg('Please enter both Message Title and Body text.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, status: 'Published' })
      });
      if (!res.ok) throw new Error('Failed to publish message');
      
      const data = await res.json();
      setSubmitting(false);
      if (onMessagePublished) onMessagePublished();
      onNavigateDashboard();
    } catch (err) {
      setSubmitting(false);
      setErrorMsg(err.message || 'Error publishing message');
    }
  };

  const handleSaveDraft = () => {
    setDraftSaved(true);
    setTimeout(() => setDraftSaved(false), 3000);
  };

  return (
    <div style={{ maxWidth: '850px', margin: '0 auto' }}>
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid #DCE2ED', paddingBottom: '0.75rem' }}>
          <div>
            <h2 className="card-title" style={{ margin: 0 }}>Screen 2 — Post Message Interface</h2>
            <span style={{ fontSize: '0.8rem', color: '#555555' }}>Communication Manager Portal</span>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button 
              type="button" 
              className="btn btn-secondary" 
              onClick={() => setIsPreview(!isPreview)}
            >
              <Eye size={16} /> {isPreview ? 'Edit Form' : 'Preview'}
            </button>
          </div>
        </div>

        {errorMsg && (
          <div style={{ background: '#FDF2F2', border: '1px solid #F8C4C4', color: '#A32D2D', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.85rem' }}>
            {errorMsg}
          </div>
        )}

        {draftSaved && (
          <div style={{ background: '#E8F8F3', border: '1px solid #B8E4D5', color: '#1D9E75', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CheckCircle2 size={16} /> Draft saved locally in session.
          </div>
        )}

        {isPreview ? (
          /* Preview View */
          <div style={{ background: '#F4F6F9', padding: '1.5rem', borderRadius: '10px', border: '1px solid #DCE2ED' }}>
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <span className={`badge badge-tier-${formData.hop_tier.toLowerCase().replace(' ', '-')}`}>
                {formData.hop_tier}
              </span>
              <span className={`badge badge-${formData.ai_role.toLowerCase().replace(' ', '-')}`}>
                {formData.ai_role}
              </span>
              <span className="badge" style={{ background: '#E0E4EC', color: '#1F3864' }}>
                {formData.category}
              </span>
              <span style={{ fontSize: '0.8rem', color: '#555555' }}>
                Dept: <strong>{formData.department}</strong>
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.8rem', marginLeft: 'auto' }}>
                <span className={`priority-dot priority-${formData.priority.toLowerCase()}`} />
                {formData.priority} Priority
              </span>
            </div>

            <h3 style={{ fontSize: '1.3rem', color: '#1F3864', marginBottom: '0.75rem' }}>
              {formData.title || 'Untitled Message'}
            </h3>

            <p style={{ whiteSpace: 'pre-wrap', lineHeight: '1.7', color: '#1A1A2E', fontSize: '0.95rem' }}>
              {formData.body || 'Message body text will appear here...'}
            </p>
          </div>
        ) : (
          /* Form View */
          <form onSubmit={handlePublish}>
            <div className="form-group">
              <label className="form-label">Field 1 — Message Title (Max 100 characters)</label>
              <input 
                type="text" 
                name="title" 
                maxLength={100}
                value={formData.title} 
                onChange={handleChange}
                placeholder="e.g. Q3 Crop Advisory — Kharif Season"
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Field 2 — Message Body (Min 5 lines visible)</label>
              <textarea 
                name="body" 
                rows={6}
                value={formData.body} 
                onChange={handleChange}
                placeholder="Type your message content here..."
                className="form-textarea"
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Field 3 — Department</label>
                <select name="department" value={formData.department} onChange={handleChange} className="form-select">
                  <option value="HR">HR</option>
                  <option value="Operations">Operations</option>
                  <option value="Editorial">Editorial</option>
                  <option value="Academic">Academic</option>
                  <option value="Clinical">Clinical</option>
                  <option value="Field">Field</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Field 4 — Message Category</label>
                <select name="category" value={formData.category} onChange={handleChange} className="form-select">
                  <option value="HR Update">HR Update</option>
                  <option value="Policy">Policy</option>
                  <option value="Operational">Operational</option>
                  <option value="Crisis">Crisis</option>
                  <option value="Team Announcement">Team Announcement</option>
                  <option value="Editorial">Editorial</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Field 5 — HOP Tier</label>
                <select name="hop_tier" value={formData.hop_tier} onChange={handleChange} className="form-select">
                  <option value="Tier A">Tier A — AI Autonomous</option>
                  <option value="Tier B">Tier B — AI Assisted, Human Approved</option>
                  <option value="Tier C">Tier C — Human Led Only</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Field 6 — AI Role Toggle</label>
                <select name="ai_role" value={formData.ai_role} onChange={handleChange} className="form-select">
                  <option value="AI-Assisted">AI-Assisted (Blue)</option>
                  <option value="Human-Led">Human-Led (Green)</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Field 7 — Priority</label>
                <select name="priority" value={formData.priority} onChange={handleChange} className="form-select">
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid #DCE2ED' }}>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                <Send size={16} /> {submitting ? 'Publishing...' : 'Publish Message'}
              </button>

              <button type="button" className="btn btn-secondary" onClick={handleSaveDraft}>
                <Save size={16} /> Save Draft
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
