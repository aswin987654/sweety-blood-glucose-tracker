
import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate, NavLink } from 'react-router-dom';
import { Toaster } from 'sonner';

import { useAuth } from './AuthContext.js';
import AuthPage from './pages/AuthPage.jsx';
import ReadingsPage from './pages/ReadingsPage.jsx';

const ReportsPage = lazy(() => import('./pages/ReportsPage.jsx'));

function Protected({ children }) {
  const { user } = useAuth();

  return user ? children : <Navigate to="/login" replace />;
}

function Navbar() {
  const { user, logout } = useAuth();

  if (!user) return null;

  return (
    <header className="navbar">
      <strong>Sweety</strong>

      <nav>
        <NavLink to="/" end>Readings</NavLink>
        <NavLink to="/reports">Reports</NavLink>
      </nav>

      <span>
        Hi, {user.name} <button onClick={logout}>Log out</button>
      </span>
    </header>
  );
}

export default function App() {
  return (
    <>
      <Toaster
        position="top-right"
        richColors
        closeButton
        duration={3000}
      />

      <Navbar />

      <main className="container">
        <Routes>
          <Route
            path="/login"
            element={<AuthPage mode="login" />}
          />

          <Route
            path="/register"
            element={<AuthPage mode="register" />}
          />

          <Route
            path="/"
            element={
              <Protected>
                <ReadingsPage />
              </Protected>
            }
          />

          <Route
            path="/reports"
            element={
              <Protected>
                <Suspense fallback={
                  <section className="card">
                    <p className="muted">Loading reports...</p>
                  </section>
                }>
                  <ReportsPage />
                </Suspense>
              </Protected>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
