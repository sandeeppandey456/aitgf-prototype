import React, { useState } from 'react';
import Header from './components/Header';
import WelcomeScreen from './components/WelcomeScreen';
import PostMessageScreen from './components/PostMessageScreen';
import EmployeeFeedScreen from './components/EmployeeFeedScreen';
import PulseDashboardScreen from './components/PulseDashboardScreen';
import GovernanceAuditScreen from './components/GovernanceAuditScreen';

export default function App() {
  const [role, setRole] = useState(null); // 'manager', 'employee', 'observer', or null
  const [activeScreen, setActiveScreen] = useState('welcome'); // 'welcome', 'post', 'feed', 'dashboard', 'audit'

  const handleSelectRole = (selectedRole) => {
    setRole(selectedRole);
    if (selectedRole === 'manager') {
      setActiveScreen('post');
    } else if (selectedRole === 'employee') {
      setActiveScreen('feed');
    } else if (selectedRole === 'observer') {
      setActiveScreen('dashboard');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#F4F6F9' }}>
      <Header 
        role={role} 
        setRole={setRole} 
        activeScreen={activeScreen} 
        setActiveScreen={setActiveScreen} 
      />

      <main className="app-container" style={{ flex: 1 }}>
        {activeScreen === 'welcome' && (
          <WelcomeScreen selectRole={handleSelectRole} />
        )}

        {activeScreen === 'post' && (
          <PostMessageScreen 
            onNavigateDashboard={() => setActiveScreen('dashboard')} 
          />
        )}

        {activeScreen === 'feed' && (
          <EmployeeFeedScreen 
            isObserver={role === 'observer'} 
          />
        )}

        {activeScreen === 'dashboard' && (
          <PulseDashboardScreen 
            onNavigateAudit={() => setActiveScreen('audit')} 
          />
        )}

        {activeScreen === 'audit' && (
          <GovernanceAuditScreen />
        )}
      </main>

      <footer className="footer-disclaimer">
        <p><strong>AITGF — AI-IC Trust and Governance Framework Prototype</strong></p>
        <p>Post-Doctoral Research Tool | Dept. of Journalism & Mass Communication, Banaras Hindu University (BHU)</p>
      </footer>
    </div>
  );
}
