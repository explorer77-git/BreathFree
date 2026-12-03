import React from 'react';
import { useNavigate } from 'react-router';
import { UserRound, Mail, CalendarDays, ShieldCheck, LogOut, ChevronRight } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';

export function Profile() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  if (!user) { navigate('/login'); return null; }
  const joined = new Date(user.dateJoined).toLocaleDateString(undefined, { day:'2-digit', month:'short', year:'numeric' });
  return (
    <AppShell active="profile" title="Profile" subtitle="Account settings">
      <div className="bf-page">
        <div className="bf-page-title"><div className="bf-page-eyebrow">Account</div><h1>Your Profile</h1><p>Manage the information associated with your BreathFree workspace.</p></div>
        <div className="bf-profile-layout">
          <section className="bf-panel bf-profile-card">
            <div className="bf-profile-hero"><div className="bf-profile-avatar">{user.name.charAt(0).toUpperCase()}</div><div><h2>{user.name}</h2><p>Personal health workspace</p></div></div>
            <div className="bf-profile-row"><Mail size={18}/><div><span>Email</span><b>{user.email}</b></div></div>
            <div className="bf-profile-row"><CalendarDays size={18}/><div><span>Member since</span><b>{joined}</b></div></div>
            <div className="bf-profile-row"><ShieldCheck size={18}/><div><span>Data storage</span><b>Personal assessment history</b></div></div>
            <Button variant="outline" className="mt-5" onClick={logout}><LogOut size={16} className="mr-2"/> Sign out</Button>
          </section>
          <section className="bf-panel bf-settings-card">
            <div className="bf-section-label">Workspace</div><h2>How your data is used</h2>
            <div className="bf-setting"><div><b>Assessment history</b><p>Each completed assessment remains a separate record so you can compare changes over time.</p></div><ChevronRight size={17}/></div>
            <div className="bf-setting"><div><b>Health Impact Score</b><p>The current project model estimates the project-defined score from the assessment inputs.</p></div><ChevronRight size={17}/></div>
            <div className="bf-setting"><div><b>Live monitoring</b><p>Sensor readings can be reviewed before they are included in an assessment.</p></div><ChevronRight size={17}/></div>
            <div className="bf-profile-disclaimer"><UserRound size={16}/><span>BreathFree is a health-awareness project and does not provide a medical diagnosis.</span></div>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
