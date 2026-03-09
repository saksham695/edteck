import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import * as storage from '../../services/storageService';
import type { Course } from '../../types';
import './AdminDashboard.css';

export function AdminDashboard() {
  const { user } = useAuth();

  const courses = storage.getCourses();
  const pendingCourses = storage.getPendingCourses();
  const mentors = storage.getMentors();
  const mentees = storage.getMentees();

  const recentPending = [...pendingCourses]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const getDifficultyBadgeClass = (difficulty: Course['difficulty']) => {
    switch (difficulty) {
      case 'beginner':
        return 'badge-success';
      case 'intermediate':
        return 'badge-warning';
      case 'advanced':
        return 'badge-danger';
      default:
        return 'badge-info';
    }
  };

  return (
    <div className="admin-dashboard">
      <div className="admin-dashboard-header">
        <h1 className="admin-dashboard-title">
          Welcome back, <span className="admin-dashboard-name">{user?.name || 'Admin'}</span>
        </h1>
        <p className="admin-dashboard-subtitle">Here&apos;s what&apos;s happening with LearnHub today.</p>
      </div>

      <div className="admin-dashboard-stats">
        <div className="admin-stat-card admin-stat-courses">
          <span className="admin-stat-icon" aria-hidden>📚</span>
          <div className="admin-stat-content">
            <span className="admin-stat-count">{courses.length}</span>
            <span className="admin-stat-label">Total Courses</span>
          </div>
        </div>
        <div className="admin-stat-card admin-stat-pending">
          <span className="admin-stat-icon" aria-hidden>⏳</span>
          <div className="admin-stat-content">
            <span className="admin-stat-count">{pendingCourses.length}</span>
            <span className="admin-stat-label">Pending Approvals</span>
          </div>
        </div>
        <div className="admin-stat-card admin-stat-mentors">
          <span className="admin-stat-icon" aria-hidden>👨‍🏫</span>
          <div className="admin-stat-content">
            <span className="admin-stat-count">{mentors.length}</span>
            <span className="admin-stat-label">Total Mentors</span>
          </div>
        </div>
        <div className="admin-stat-card admin-stat-mentees">
          <span className="admin-stat-icon" aria-hidden>👨‍🎓</span>
          <div className="admin-stat-content">
            <span className="admin-stat-count">{mentees.length}</span>
            <span className="admin-stat-label">Total Mentees</span>
          </div>
        </div>
      </div>

      <div className="admin-dashboard-actions">
        <Link to="/admin/onboard-mentor" className="btn btn-primary btn-lg admin-action-btn">
          Onboard Mentor
        </Link>
        <Link to="/admin/approve-courses" className="btn btn-secondary btn-lg admin-action-btn">
          Review Courses
        </Link>
      </div>

      <section className="admin-dashboard-recent">
        <h2 className="admin-section-title">Recent Pending Courses</h2>
        {recentPending.length > 0 ? (
          <div className="admin-recent-grid">
            {recentPending.map((course) => (
              <div key={course.id} className="card admin-recent-card">
                <div className="admin-recent-card-thumb">
                  <img src={course.thumbnail} alt={course.title} />
                  <span className={`badge ${getDifficultyBadgeClass(course.difficulty)} admin-recent-badge`}>
                    {course.difficulty}
                  </span>
                </div>
                <div className="admin-recent-card-body">
                  <h3 className="admin-recent-card-title">{course.title}</h3>
                  <p className="admin-recent-card-mentor">{course.mentorName}</p>
                  <p className="admin-recent-card-subject">{course.subject}</p>
                  <p className="admin-recent-card-date">{formatDate(course.createdAt)}</p>
                  <Link to="/admin/approve-courses" className="btn btn-sm btn-primary admin-recent-link">
                    Review
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="admin-empty-state">
            <span className="admin-empty-icon" aria-hidden>✓</span>
            <p>No pending courses. All caught up!</p>
          </div>
        )}
      </section>
    </div>
  );
}
