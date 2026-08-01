import React from 'react';
import { Shield, Home, Send, MessageSquare, BarChart3, FileCheck, RefreshCw } from 'lucide-react';

export default function Header({ role, setRole, activeScreen, setActiveScreen }) {
  const getRoleLabel = () => {
    if (role === 'manager') return 'Communication Manager';
    if (role === 'employee') return 'Employee';
    if (role === 'observer') return 'Observer (Read-Only)';
    return 'Select Role';
  };

  return (
    <header className="top-header">
      <div className="brand-container" onClick={() => setActiveScreen('welcome')}>
        <Shield size={26} color="#FFFFFF" />
        <div>
          <h1 className="brand-title">AITGF Prototype</h1>
          <span className="brand-subtitle">AI-IC Trust & Governance Framework</span>
        </div>
      </div>

      <div className="nav-links">
        {role && (
          <>
            {role === 'manager' && (
              <button 
                className={`nav-btn ${activeScreen === 'post' ? 'active' : ''}`}
                onClick={() => setActiveScreen('post')}
              >
                <Send size={16} /> Post Message
              </button>
            )}

            {(role === 'employee' || role === 'observer') && (
              <button 
                className={`nav-btn ${activeScreen === 'feed' ? 'active' : ''}`}
                onClick={() => setActiveScreen('feed')}
              >
                <MessageSquare size={16} /> Message Feed
              </button>
            )}

            <button 
              className={`nav-btn ${activeScreen === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveScreen('dashboard')}
            >
              <BarChart3 size={16} /> Pulse Dashboard
            </button>

            <button 
              className={`nav-btn ${activeScreen === 'audit' ? 'active' : ''}`}
              onClick={() => setActiveScreen('audit')}
            >
              <FileCheck size={16} /> Governance Audit
            </button>

            <div className="nav-role-badge">
              <span>{getRoleLabel()}</span>
              <button 
                onClick={() => { setRole(null); setActiveScreen('welcome'); }}
                title="Switch Role"
                style={{ background: 'none', border: 'none', color: '#FFF', cursor: 'pointer', display: 'flex' }}
              >
                <RefreshCw size={14} />
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
