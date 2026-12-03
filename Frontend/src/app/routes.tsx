import React from 'react';
import { createBrowserRouter, Navigate } from 'react-router';
import { useAuth } from './contexts/AuthContext';

import { Landing } from './pages/Landing';
import { SignUp } from './pages/SignUp';
import { Login } from './pages/Login';
import { Assessment } from './pages/Assessment';
import { Report } from './pages/Report';
import { Suggestions } from './pages/Suggestions';
import { Dashboard } from './pages/Dashboard';
import { History } from './pages/History';
import { Monitoring } from './pages/Monitoring';
import { Profile } from './pages/Profile';

function Protected({ children }: { children: React.ReactNode }) {
  const { user, authReady } = useAuth();

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500">
        Restoring your BreathFree session...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

export const router = createBrowserRouter([
  { path: '/', Component: Landing },
  { path: '/signup', Component: SignUp },
  { path: '/login', Component: Login },
  { path: '/dashboard', element: <Protected><Dashboard /></Protected> },
  { path: '/history', element: <Protected><History /></Protected> },
  { path: '/assessment', element: <Protected><Assessment /></Protected> },
  { path: '/report', element: <Protected><Report /></Protected> },
  { path: '/suggestions', element: <Protected><Suggestions /></Protected> },
  { path: '/monitoring', element: <Protected><Monitoring /></Protected> },
  { path: '/profile', element: <Protected><Profile /></Protected> },
]);
