import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import * as storage from '../../services/storageService';
import type { Badge } from '../../types';
import './MenteeProfile.css';

const SUBJECT_COLORS: Record<string, string> = {
  Mathematics: '#4F46E5',
  Physics: '#0EA5E9',
  Chemistry: '#10B981',
  Biology: '#F59E0B',
  History: '#EF4444',
  Geography: '#8B5CF6',
  English: '#EC4899',
  'Computer Science': '#06B6D4',
};

function getBadgeColor(subject: string): string {
  return SUBJECT_COLORS[subject] || '#6366F1';
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function MenteeProfile() {
  const { user } = useAuth();

  const enrollments = useMemo(() => (user ? storage.getEnrollmentsByMentee(user.id) : []), [user]);
  const badges = useMemo<Badge[]>(() => (user ? storage.getBadgesByMentee(user.id) : []), [user]);
  const certificates = useMemo(
    () => (user ? storage.getCertificates().filter((c) => c.menteeId === user.id) : []),
    [user]
  );
  const doubts = useMemo(
    () => (user ? storage.getDoubtsByMentee(user.id) : []),
    [user]
  );

  const completedEnrollments = useMemo(() => {
    return enrollments.filter((e) => {
      const course = storage.getCourseById(e.courseId);
      if (!course) return false;
      return storage.getProgressPercentage(e, course) === 100;
    });
  }, [enrollments]);

  const totalLecturesCompleted = useMemo(() => {
    return enrollments.reduce((sum, e) => sum + e.completedLectureIds.length, 0);
  }, [enrollments]);

  if (!user) return null;

  return (
    <div className="profile-page">
      {/* Profile Header */}
      <div className="profile-hero">
        <div className="profile-avatar-wrap">
          {user.avatar ? (
            <img src={user.avatar} alt={user.name} className="profile-avatar" />
          ) : (
            <div className="profile-avatar-placeholder">
              {user.name.charAt(0).toUpperCase()}
            </div>
          )}
        </div>
        <div className="profile-hero-info">
          <h1 className="profile-name">{user.name}</h1>
          <p className="profile-email">{user.email}</p>
          <span className="badge badge-primary profile-role-badge">Learner</span>
        </div>
      </div>

      {/* Stats */}
      <div className="profile-stats-grid">
        <div className="profile-stat-card">
          <span className="profile-stat-value">{enrollments.length}</span>
          <span className="profile-stat-label">Enrolled Courses</span>
        </div>
        <div className="profile-stat-card profile-stat-success">
          <span className="profile-stat-value">{completedEnrollments.length}</span>
          <span className="profile-stat-label">Completed</span>
        </div>
        <div className="profile-stat-card profile-stat-primary">
          <span className="profile-stat-value">{totalLecturesCompleted}</span>
          <span className="profile-stat-label">Lectures Done</span>
        </div>
        <div className="profile-stat-card profile-stat-secondary">
          <span className="profile-stat-value">{badges.length}</span>
          <span className="profile-stat-label">Badges Earned</span>
        </div>
        <div className="profile-stat-card profile-stat-warning">
          <span className="profile-stat-value">{doubts.filter((d) => d.status === 'resolved').length}</span>
          <span className="profile-stat-label">Doubts Resolved</span>
        </div>
      </div>

      <div className="profile-body">
        {/* Badges */}
        <section className="profile-section">
          <h2 className="profile-section-title">
            <span className="profile-section-icon">🏅</span>
            Badges Earned
          </h2>
          {badges.length === 0 ? (
            <div className="profile-empty">
              <p>No badges yet. Complete a course to earn your first badge!</p>
              <Link to="/courses" className="btn btn-primary btn-sm">Browse Courses</Link>
            </div>
          ) : (
            <div className="profile-badges-grid">
              {badges.map((badge) => {
                const color = getBadgeColor(badge.subject);
                return (
                  <div
                    key={badge.id}
                    className="profile-badge-card"
                    style={{ '--badge-color': color } as React.CSSProperties}
                  >
                    <div className="profile-badge-icon">🏆</div>
                    <div className="profile-badge-info">
                      <p className="profile-badge-title">{badge.courseTitle}</p>
                      <span className="profile-badge-subject">{badge.subject}</span>
                      <span className="profile-badge-date">Earned {formatDate(badge.earnedAt)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Certificates */}
        <section className="profile-section">
          <h2 className="profile-section-title">
            <span className="profile-section-icon">📜</span>
            Certificates
          </h2>
          {certificates.length === 0 ? (
            <div className="profile-empty">
              <p>No certificates yet. Complete a course to earn one!</p>
            </div>
          ) : (
            <div className="profile-certs-list">
              {certificates.map((cert) => (
                <div key={cert.id} className="profile-cert-card">
                  <div className="profile-cert-seal">✓</div>
                  <div className="profile-cert-info">
                    <p className="profile-cert-title">{cert.courseTitle}</p>
                    <p className="profile-cert-meta">
                      By {cert.mentorName} · Completed {formatDate(cert.completedAt)}
                    </p>
                  </div>
                  <Link
                    to={`/courses/${cert.courseId}`}
                    className="btn btn-outline btn-sm"
                  >
                    View Course
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Enrollments */}
        <section className="profile-section">
          <h2 className="profile-section-title">
            <span className="profile-section-icon">📚</span>
            My Courses
          </h2>
          {enrollments.length === 0 ? (
            <div className="profile-empty">
              <p>You haven't enrolled in any courses yet.</p>
              <Link to="/courses" className="btn btn-primary btn-sm">Browse Courses</Link>
            </div>
          ) : (
            <div className="profile-courses-list">
              {enrollments.map((e) => {
                const course = storage.getCourseById(e.courseId);
                if (!course) return null;
                const progress = storage.getProgressPercentage(e, course);
                return (
                  <Link key={e.id} to={`/courses/${course.id}`} className="profile-course-row">
                    <div className="profile-course-info">
                      <p className="profile-course-title">{course.title}</p>
                      <p className="profile-course-mentor">by {course.mentorName}</p>
                    </div>
                    <div className="profile-course-progress">
                      <div className="profile-progress-bar">
                        <div className="profile-progress-fill" style={{ width: `${progress}%` }} />
                      </div>
                      <span className="profile-progress-label">{progress}%</span>
                    </div>
                    {progress === 100 && (
                      <span className="badge badge-success profile-course-done">Completed</span>
                    )}
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
