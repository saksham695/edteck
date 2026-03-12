import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Navbar } from './components/common';
import { AdminDashboard, OnboardMentor, ApproveCourses, AdminAuditLog } from './components/admin';
import { MentorDashboard, CreateCourse, MentorCourses, MentorDoubts } from './components/mentor';
import { MenteeDashboard, BrowseCourses, CourseDetail, EnrolledCourses, MenteeProfile } from './components/mentee';
import './App.css';

function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const result = login(email, password);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.error || 'Login failed');
    }
  };

  const handleDemoLogin = (demoEmail: string, demoPassword: string) => {
    setError('');
    const result = login(demoEmail, demoPassword);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.error || 'Login failed');
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-brand">
          <h1>LearnHub</h1>
          <p>Your coaching centres, now online</p>
        </div>
        <div className="login-card">
          <h2>Sign In</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                className="input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                className="input"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {error && <div className="login-error">{error}</div>}
            <button type="submit" className="btn btn-primary btn-lg login-submit">
              Sign In
            </button>
          </form>
          <div className="login-divider">Quick Demo Access</div>
          <div className="demo-logins">
            <button className="demo-btn" onClick={() => handleDemoLogin('admin@learnhub.com', 'admin123')}>
              <span className="demo-role">Admin</span>
              <span className="demo-email">admin@learnhub.com</span>
            </button>
            <button className="demo-btn" onClick={() => handleDemoLogin('priya@learnhub.com', 'mentor123')}>
              <span className="demo-role">Mentor</span>
              <span className="demo-email">priya@learnhub.com</span>
            </button>
            <button className="demo-btn" onClick={() => handleDemoLogin('arjun@learnhub.com', 'mentee123')}>
              <span className="demo-role">Mentee</span>
              <span className="demo-email">arjun@learnhub.com</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function DashboardPage() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'admin') return <AdminDashboard />;
  if (user.role === 'mentor') return <MentorDashboard />;
  return <MenteeDashboard />;
}

function Layout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  return (
    <>
      {isAuthenticated && <Navbar />}
      <main className="app-main">{children}</main>
    </>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Navigate to="/dashboard" replace />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Layout><DashboardPage /></Layout>
          </ProtectedRoute>
        }
      />
      {/* Admin routes */}
      <Route
        path="/admin/onboard-mentor"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <Layout><OnboardMentor /></Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/approve-courses"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <Layout><ApproveCourses /></Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/audit-log"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <Layout><AdminAuditLog /></Layout>
          </ProtectedRoute>
        }
      />
      {/* Mentor routes */}
      <Route
        path="/mentor/create-course"
        element={
          <ProtectedRoute allowedRoles={['mentor']}>
            <Layout><CreateCourse /></Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/mentor/my-courses"
        element={
          <ProtectedRoute allowedRoles={['mentor']}>
            <Layout><MentorCourses /></Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/mentor/doubts"
        element={
          <ProtectedRoute allowedRoles={['mentor']}>
            <Layout><MentorDoubts /></Layout>
          </ProtectedRoute>
        }
      />
      {/* Mentee routes */}
      <Route
        path="/courses"
        element={
          <ProtectedRoute allowedRoles={['mentee']}>
            <Layout><BrowseCourses /></Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/courses/:courseId"
        element={
          <ProtectedRoute allowedRoles={['mentee']}>
            <Layout><CourseDetail /></Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/my-learning"
        element={
          <ProtectedRoute allowedRoles={['mentee']}>
            <Layout><EnrolledCourses /></Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute allowedRoles={['mentee']}>
            <Layout><MenteeProfile /></Layout>
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
