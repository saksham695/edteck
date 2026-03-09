import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import * as storage from '../../services/storageService';
import type { Mentor, CourseStatus } from '../../types';
import './MentorDashboard.css';

const STATUS_LABEL: Record<CourseStatus, string> = {
  draft: 'Draft',
  pending_approval: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
};

export function MentorDashboard() {
  const { user } = useAuth();
  const mentor = user as Mentor;

  const courses = mentor ? storage.getCoursesByMentor(mentor.id) : [];
  const totalCourses = courses.length;
  const approvedCourses = courses.filter((c) => c.status === 'approved').length;
  const pendingCourses = courses.filter((c) => c.status === 'pending_approval').length;
  const totalStudents = courses.reduce(
    (sum, c) => sum + storage.getEnrollmentCountByCourse(c.id),
    0
  );

  const recentCourses = [...courses]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const getStatusBadgeClass = (status: CourseStatus) => {
    switch (status) {
      case 'approved':
        return 'badge-success';
      case 'pending_approval':
        return 'badge-warning';
      case 'draft':
        return 'mentor-dashboard-badge-draft';
      case 'rejected':
        return 'badge-danger';
      default:
        return 'badge-info';
    }
  };

  if (!mentor) {
    return null;
  }

  return (
    <div className="container mentor-dashboard">
      <div className="mentor-dashboard-header">
        <h1 className="mentor-dashboard-title">
          Welcome back, <span className="mentor-dashboard-name">{mentor.name}</span>
        </h1>
        <p className="mentor-dashboard-subtitle">
          {mentor.coachingCentre && (
            <>
              <span className="mentor-dashboard-centre">{mentor.coachingCentre}</span>
              <span className="mentor-dashboard-separator"> · </span>
            </>
          )}
          Here&apos;s your course overview.
        </p>
      </div>

      <div className="mentor-dashboard-stats">
        <div className="mentor-stat-card mentor-stat-total">
          <span className="mentor-stat-icon" aria-hidden>
            📚
          </span>
          <div className="mentor-stat-content">
            <span className="mentor-stat-count">{totalCourses}</span>
            <span className="mentor-stat-label">Total Courses</span>
          </div>
        </div>
        <div className="mentor-stat-card mentor-stat-approved">
          <span className="mentor-stat-icon" aria-hidden>
            ✓
          </span>
          <div className="mentor-stat-content">
            <span className="mentor-stat-count">{approvedCourses}</span>
            <span className="mentor-stat-label">Approved Courses</span>
          </div>
        </div>
        <div className="mentor-stat-card mentor-stat-pending">
          <span className="mentor-stat-icon" aria-hidden>
            ⏳
          </span>
          <div className="mentor-stat-content">
            <span className="mentor-stat-count">{pendingCourses}</span>
            <span className="mentor-stat-label">Pending Approval</span>
          </div>
        </div>
        <div className="mentor-stat-card mentor-stat-students">
          <span className="mentor-stat-icon" aria-hidden>
            👨‍🎓
          </span>
          <div className="mentor-stat-content">
            <span className="mentor-stat-count">{totalStudents}</span>
            <span className="mentor-stat-label">Total Students</span>
          </div>
        </div>
      </div>

      <div className="mentor-dashboard-actions">
        <Link to="/mentor/create-course" className="btn btn-primary btn-lg mentor-action-btn">
          Create New Course
        </Link>
      </div>

      <section className="mentor-dashboard-recent">
        <h2 className="mentor-section-title">Recent Courses</h2>
        {recentCourses.length > 0 ? (
          <div className="mentor-recent-grid">
            {recentCourses.map((course) => (
              <div key={course.id} className="card mentor-recent-card">
                <div className="mentor-recent-card-thumb">
                  {course.thumbnail ? (
                    <img src={course.thumbnail} alt={course.title} />
                  ) : (
                    <div className="mentor-recent-card-placeholder">📖</div>
                  )}
                  <span
                    className={`badge ${getStatusBadgeClass(course.status)} mentor-recent-badge`}
                  >
                    {STATUS_LABEL[course.status]}
                  </span>
                </div>
                <div className="mentor-recent-card-body">
                  <h3 className="mentor-recent-card-title">{course.title}</h3>
                  <p className="mentor-recent-card-subject">{course.subject}</p>
                  <p className="mentor-recent-card-students">
                    {storage.getEnrollmentCountByCourse(course.id)} students
                  </p>
                  <Link
                    to="/mentor/my-courses"
                    className="btn btn-sm btn-primary mentor-recent-link"
                  >
                    View
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mentor-empty-state">
            <span className="mentor-empty-icon" aria-hidden>
              📚
            </span>
            <p>No courses yet. Create your first course to get started!</p>
            <Link to="/mentor/create-course" className="btn btn-primary mentor-empty-btn">
              Create New Course
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
