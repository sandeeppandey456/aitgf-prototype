import React from 'react';
import { UserCheck, Users, Eye, ShieldCheck } from 'lucide-react';

export default function WelcomeScreen({ selectRole }) {
  return (
    <div style={{ maxWidth: '800px', margin: '3rem auto', textAlign: 'center' }}>
      <div style={{ marginBottom: '2.5rem' }}>
        <div style={{ 
          width: '64px', height: '64px', borderRadius: '16px', background: '#1F3864', 
          display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem auto' 
        }}>
          <ShieldCheck size={36} color="#FFFFFF" />
        </div>
        <h1 style={{ fontSize: '2rem', fontWeight: '700', color: '#1F3864', marginBottom: '0.5rem' }}>
          AITGF — AI-IC Trust and Governance Framework
        </h1>
        <p style={{ fontSize: '1.1rem', color: '#555555' }}>
          A responsible communication governance prototype for measuring AI-mediated trust in organizations
        </p>
      </div>

      <div style={{ 
        background: '#FFFFFF', border: '1px solid #DCE2ED', borderRadius: '16px', 
        padding: '2.5rem 2rem', boxShadow: '0 4px 20px rgba(0,0,0,0.04)' 
      }}>
        <h2 style={{ fontSize: '1.2rem', fontWeight: '600', color: '#1F3864', marginBottom: '1.5rem' }}>
          Select Your Role to Begin
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.25rem' }}>
          <button 
            onClick={() => selectRole('manager')}
            style={{
              background: '#FFFFFF', border: '2px solid #1F3864', borderRadius: '12px',
              padding: '1.75rem 1rem', cursor: 'pointer', transition: 'all 0.2s ease',
              textAlign: 'center'
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#F0F4FA'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#FFFFFF'}
          >
            <UserCheck size={36} color="#1F3864" style={{ marginBottom: '0.75rem' }} />
            <h3 style={{ fontSize: '1.05rem', fontWeight: '600', color: '#1F3864', marginBottom: '0.4rem' }}>
              Communication Manager
            </h3>
            <p style={{ fontSize: '0.82rem', color: '#555555', lineHeight: '1.4' }}>
              Publish internal messages, assign HOP Tiers & AI Roles, and monitor governance alerts.
            </p>
          </button>

          <button 
            onClick={() => selectRole('employee')}
            style={{
              background: '#FFFFFF', border: '2px solid #2E6DA4', borderRadius: '12px',
              padding: '1.75rem 1rem', cursor: 'pointer', transition: 'all 0.2s ease',
              textAlign: 'center'
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#F4F8FC'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#FFFFFF'}
          >
            <Users size={36} color="#2E6DA4" style={{ marginBottom: '0.75rem' }} />
            <h3 style={{ fontSize: '1.05rem', fontWeight: '600', color: '#2E6DA4', marginBottom: '0.4rem' }}>
              Employee
            </h3>
            <p style={{ fontSize: '0.82rem', color: '#555555', lineHeight: '1.4' }}>
              Read department messages, rate Clarity/Authenticity/Actionability, and submit feedback.
            </p>
          </button>

          <button 
            onClick={() => selectRole('observer')}
            style={{
              background: '#FFFFFF', border: '2px solid #1D9E75', borderRadius: '12px',
              padding: '1.75rem 1rem', cursor: 'pointer', transition: 'all 0.2s ease',
              textAlign: 'center'
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#F0FAF6'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#FFFFFF'}
          >
            <Eye size={36} color="#1D9E75" style={{ marginBottom: '0.75rem' }} />
            <h3 style={{ fontSize: '1.05rem', fontWeight: '600', color: '#1D9E75', marginBottom: '0.4rem' }}>
              Academic Observer
            </h3>
            <p style={{ fontSize: '0.82rem', color: '#555555', lineHeight: '1.4' }}>
              Access full Voice-IC Pulse Dashboard and Governance Audit in read-only research mode.
            </p>
          </button>
        </div>
      </div>

      <p style={{ fontSize: '0.82rem', color: '#888888', marginTop: '2rem' }}>
        This is an academic prototype built for research purposes (ICSSR PDF 2023, BHU). No authentication or password required.
      </p>
    </div>
  );
}
