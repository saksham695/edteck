import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import * as storage from '../../services/storageService';
import type { Course } from '../../types';
import './AdminDashboard.css';

function getMonthLabel(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
}

function buildMonthlyMap(dates: string[]): Record<string, number> {
  const map: Record<string, number> = {};
  dates.forEach((d) => {
    const label = getMonthLabel(d);
    map[label] = (map[label] || 0) + 1;
  });
  return map;
}

export function AdminDashboard() {
  const { user } = useAuth();

  const courses = storage.getCourses();
  const pendingCourses = storage.getPendingCourses();
  const approvedCourses = storage.getApprovedCourses();
  const mentors = storage.getMentors();
  const mentees = storage.getMentees();
  const completedEnrollments = storage.getCompletedEnrollments();

  // Analytics: published per month (last 6 months)
  const publishedDates = approvedCourses.map((c) => c.updatedAt || c.createdAt);
  const publishedByMonth = buildMonthlyMap(publishedDates);

  // Analytics: completions per month (last 6 months)
  const completionDates = completedEnrollments.map((e) => e.lastAccessedAt);
  const completionsByMonth = buildMonthlyMap(completionDates);

  // Combine & sort last 6 unique months
  const allMonthKeys = Array.from(
    new Set([...Object.keys(publishedByMonth), ...Object.keys(completionsByMonth)])
  )
    .sort((a, b) => new Date(a).getTime() - new Date(b).getTime())
    .slice(-6);

  const maxBarValue = Math.max(
    ...allMonthKeys.map((m) => Math.max(publishedByMonth[m] || 0, completionsByMonth[m] || 0)),
    1
  );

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
        <div className="admin-stat-card admin-stat-published">
          <span className="admin-stat-icon" aria-hidden>✅</span>
          <div className="admin-stat-content">
            <span className="admin-stat-count">{approvedCourses.length}</span>
            <span className="admin-stat-label">Published Courses</span>
          </div>
        </div>
        <div className="admin-stat-card admin-stat-completions">
          <span className="admin-stat-icon" aria-hidden>🏆</span>
          <div className="admin-stat-content">
            <span className="admin-stat-count">{completedEnrollments.length}</span>
            <span className="admin-stat-label">Course Completions</span>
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

      {/* Analytics */}
      <section className="admin-analytics">
        <h2 className="admin-section-title">Analytics Overview</h2>
        <div className="admin-analytics-grid">

          {/* Courses Published chart */}
          <div className="admin-chart-card">
            <div className="admin-chart-header">
              <div className="admin-chart-dot admin-chart-dot-published" />
              <h3>Courses Published</h3>
              <span className="admin-chart-total">{approvedCourses.length} total</span>
            </div>
            {allMonthKeys.length > 0 ? (
              <div className="admin-bar-chart">
                {allMonthKeys.map((month) => {
                  const val = publishedByMonth[month] || 0;
                  const pct = Math.round((val / maxBarValue) * 100);
                  return (
                    <div key={month} className="admin-bar-group">
                      <div className="admin-bar-track">
                        <div
                          className="admin-bar admin-bar-published"
                          style={{ height: `${Math.max(pct, 4)}%` }}
                          title={`${val} course${val !== 1 ? 's' : ''}`}
                        />
                      </div>
                      <div className="admin-bar-count">{val}</div>
                      <div className="admin-bar-label">{month}</div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="admin-chart-empty">No published courses yet.</p>
            )}
          </div>

          {/* Course Completions chart */}
          <div className="admin-chart-card">
            <div className="admin-chart-header">
              <div className="admin-chart-dot admin-chart-dot-completions" />
              <h3>Course Completions</h3>
              <span className="admin-chart-total">{completedEnrollments.length} total</span>
            </div>
            {allMonthKeys.length > 0 ? (
              <div className="admin-bar-chart">
                {allMonthKeys.map((month) => {
                  const val = completionsByMonth[month] || 0;
                  const pct = Math.round((val / maxBarValue) * 100);
                  return (
                    <div key={month} className="admin-bar-group">
                      <div className="admin-bar-track">
                        <div
                          className="admin-bar admin-bar-completions"
                          style={{ height: `${Math.max(pct, 4)}%` }}
                          title={`${val} completion${val !== 1 ? 's' : ''}`}
                        />
                      </div>
                      <div className="admin-bar-count">{val}</div>
                      <div className="admin-bar-label">{month}</div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="admin-chart-empty">No completions yet.</p>
            )}
          </div>

          {/* Subject distribution */}
          <div className="admin-chart-card admin-chart-card-wide">
            <div className="admin-chart-header">
              <div className="admin-chart-dot admin-chart-dot-subject" />
              <h3>Courses by Subject</h3>
            </div>
            <div className="admin-subject-list">
              {(() => {
                const subjectMap: Record<string, number> = {};
                approvedCourses.forEach((c) => {
                  subjectMap[c.subject] = (subjectMap[c.subject] || 0) + 1;
                });
                const sorted = Object.entries(subjectMap).sort((a, b) => b[1] - a[1]);
                const total = approvedCourses.length || 1;
                return sorted.map(([subject, count]) => (
                  <div key={subject} className="admin-subject-row">
                    <span className="admin-subject-name">{subject}</span>
                    <div className="admin-subject-bar-track">
                      <div
                        className="admin-subject-bar"
                        style={{ width: `${Math.round((count / total) * 100)}%` }}
                      />
                    </div>
                    <span className="admin-subject-count">{count}</span>
                  </div>
                ));
              })()}
            </div>
          </div>
        </div>
      </section>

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
