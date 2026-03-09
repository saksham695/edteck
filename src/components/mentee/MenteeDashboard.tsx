import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import * as storage from '../../services/storageService';
import type { Difficulty } from '../../types';
import './MenteeDashboard.css';

const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

export function MenteeDashboard() {
  const { user } = useAuth();

  if (!user) return null;

  const enrollments = storage.getEnrollmentsByMentee(user.id);
  const approvedCourses = storage.getApprovedCourses();
  const enrolledCourseIds = new Set(enrollments.map((e) => e.courseId));

  const enrolledCoursesWithProgress = enrollments
    .map((enr) => {
      const course = storage.getCourseById(enr.courseId);
      if (!course) return null;
      return { course, enrollment: enr, progress: storage.getProgressPercentage(enr, course) };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null)
    .sort((a, b) => new Date(b.enrollment.lastAccessedAt).getTime() - new Date(a.enrollment.lastAccessedAt).getTime());

  const recommendedCourses = approvedCourses
    .filter((c) => !enrolledCourseIds.has(c.id))
    .slice(0, 6);

  const totalLecturesCompleted = enrollments.reduce((sum, enr) => {
    const course = storage.getCourseById(enr.courseId);
    return sum + (course ? enr.completedLectureIds.length : 0);
  }, 0);

  const completedCount = enrolledCoursesWithProgress.filter((x) => x.progress === 100).length;
  const inProgressCount = enrolledCoursesWithProgress.filter((x) => x.progress > 0 && x.progress < 100).length;

  return (
    <div className="mentee-dashboard">
      <div className="mentee-dashboard-header">
        <h1 className="mentee-dashboard-title">
          Welcome back, <span className="mentee-dashboard-name">{user.name}</span>
        </h1>
        <p className="mentee-dashboard-subtitle">
          Continue your learning journey and explore new courses.
        </p>
      </div>

      <div className="mentee-dashboard-stats">
        <div className="mentee-stat-card mentee-stat-enrolled">
          <span className="mentee-stat-icon" aria-hidden>📚</span>
          <div className="mentee-stat-content">
            <span className="mentee-stat-count">{enrollments.length}</span>
            <span className="mentee-stat-label">Enrolled Courses</span>
          </div>
        </div>
        <div className="mentee-stat-card mentee-stat-completed">
          <span className="mentee-stat-icon" aria-hidden>✓</span>
          <div className="mentee-stat-content">
            <span className="mentee-stat-count">{completedCount}</span>
            <span className="mentee-stat-label">Completed Courses</span>
          </div>
        </div>
        <div className="mentee-stat-card mentee-stat-progress">
          <span className="mentee-stat-icon" aria-hidden>⏳</span>
          <div className="mentee-stat-content">
            <span className="mentee-stat-count">{inProgressCount}</span>
            <span className="mentee-stat-label">In Progress</span>
          </div>
        </div>
        <div className="mentee-stat-card mentee-stat-lectures">
          <span className="mentee-stat-icon" aria-hidden>🎯</span>
          <div className="mentee-stat-content">
            <span className="mentee-stat-count">{totalLecturesCompleted}</span>
            <span className="mentee-stat-label">Lectures Completed</span>
          </div>
        </div>
      </div>

      <section className="mentee-dashboard-section">
        <h2 className="mentee-section-title">Continue Learning</h2>
        {enrolledCoursesWithProgress.length > 0 ? (
          <div className="mentee-continue-grid">
            {enrolledCoursesWithProgress.slice(0, 6).map(({ course, enrollment, progress }) => (
              <div key={course.id} className="card mentee-continue-card">
                <div className="mentee-continue-card-thumb">
                  {course.thumbnail ? (
                    <img src={course.thumbnail} alt={course.title} />
                  ) : (
                    <div className="mentee-continue-card-placeholder">📖</div>
                  )}
                </div>
                <div className="mentee-continue-card-body">
                  <h3 className="mentee-continue-card-title">{course.title}</h3>
                  <p className="mentee-continue-card-mentor">{course.mentorName}</p>
                  <div className="mentee-continue-progress-wrap">
                    <div
                      className="mentee-continue-progress-bar"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <span className="mentee-continue-progress-text">{progress}% complete</span>
                  <Link to={`/courses/${course.id}`} className="btn btn-primary btn-sm mentee-continue-btn">
                    Continue
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mentee-empty-continue">
            <span className="mentee-empty-icon" aria-hidden>📖</span>
            <p>You haven&apos;t enrolled in any courses yet.</p>
            <Link to="/courses" className="btn btn-primary">Browse Courses</Link>
          </div>
        )}
      </section>

      <section className="mentee-dashboard-section">
        <h2 className="mentee-section-title">Recommended Courses</h2>
        {recommendedCourses.length > 0 ? (
          <div className="mentee-recommended-grid">
            {recommendedCourses.map((course) => (
              <div key={course.id} className="card mentee-recommended-card">
                <Link to={`/courses/${course.id}`} className="mentee-recommended-link">
                  <div className="mentee-recommended-card-thumb">
                    {course.thumbnail ? (
                      <img src={course.thumbnail} alt={course.title} />
                    ) : (
                      <div className="mentee-recommended-card-placeholder">📖</div>
                    )}
                    <span className={`badge badge-info mentee-recommended-badge`}>
                      {DIFFICULTY_LABEL[course.difficulty]}
                    </span>
                  </div>
                  <div className="mentee-recommended-card-body">
                    <h3 className="mentee-recommended-card-title">{course.title}</h3>
                    <p className="mentee-recommended-card-mentor">{course.mentorName}</p>
                    <span className="btn btn-secondary btn-sm mentee-explore-btn">Explore</span>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div className="mentee-empty-recommended">
            <p>You&apos;ve enrolled in all available courses! Check back later for new content.</p>
          </div>
        )}
      </section>
    </div>
  );
}
