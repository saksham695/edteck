import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import * as storage from '../../services/storageService';
import type { Mentor, Course, CourseStatus } from '../../types';
import { StarRating } from '../common/StarRating';
import './MentorCourses.css';

const STATUS_LABEL: Record<CourseStatus, string> = {
  draft: 'Draft',
  pending_approval: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
};

type FilterTab = 'all' | CourseStatus;

const FILTER_TABS: { value: FilterTab; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'approved', label: 'Approved' },
  { value: 'pending_approval', label: 'Pending' },
  { value: 'draft', label: 'Draft' },
  { value: 'rejected', label: 'Rejected' },
];

export function MentorCourses() {
  const { user } = useAuth();
  const mentor = user as Mentor;

  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');

  const courses = mentor ? storage.getCoursesByMentor(mentor.id) : [];
  const filteredCourses =
    activeFilter === 'all'
      ? courses
      : courses.filter((c) => c.status === activeFilter);

  const getStatusBadgeClass = (status: CourseStatus) => {
    switch (status) {
      case 'approved':
        return 'badge-success';
      case 'pending_approval':
        return 'badge-warning';
      case 'draft':
        return 'mentor-courses-badge-draft';
      case 'rejected':
        return 'badge-danger';
      default:
        return 'badge-info';
    }
  };

  const getDifficultyBadgeClass = (difficulty: Course['difficulty']) => {
    switch (difficulty) {
      case 'beginner':
        return 'mentor-courses-badge-beginner';
      case 'intermediate':
        return 'mentor-courses-badge-intermediate';
      case 'advanced':
        return 'mentor-courses-badge-advanced';
      default:
        return 'mentor-courses-badge-beginner';
    }
  };

  if (!mentor) return null;

  return (
    <div className="container mentor-courses">
      <h1 className="mentor-courses-title">My Courses</h1>

      <div className="mentor-courses-tabs">
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            className={`mentor-courses-tab ${
              activeFilter === tab.value ? 'mentor-courses-tab-active' : ''
            }`}
            onClick={() => setActiveFilter(tab.value)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filteredCourses.length > 0 ? (
        <div className="mentor-courses-grid">
          {filteredCourses.map((course) => {
            const studentCount = storage.getEnrollmentCountByCourse(course.id);
            return (
              <article key={course.id} className="card mentor-courses-card">
                <div className="mentor-courses-card-thumb">
                  {course.thumbnail ? (
                    <img src={course.thumbnail} alt={course.title} />
                  ) : (
                    <div className="mentor-courses-card-placeholder">📚</div>
                  )}
                  <span
                    className={`badge ${getStatusBadgeClass(course.status)} mentor-courses-card-status`}
                  >
                    {STATUS_LABEL[course.status]}
                  </span>
                </div>
                <div className="mentor-courses-card-body">
                  <div className="mentor-courses-card-badges">
                    <span
                      className={`badge ${getDifficultyBadgeClass(course.difficulty)}`}
                    >
                      {course.difficulty}
                    </span>
                    <span className="badge mentor-courses-badge-subject">
                      {course.subject}
                    </span>
                  </div>
                  <h3 className="mentor-courses-card-title">{course.title}</h3>
                  <div className="mentor-courses-card-meta">
                    <StarRating
                      rating={course.rating}
                      totalRatings={course.totalRatings}
                      size="sm"
                    />
                    <span className="mentor-courses-card-students">
                      {studentCount} students
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="mentor-courses-empty">
          <span className="mentor-courses-empty-icon" aria-hidden>
            📖
          </span>
          <p className="mentor-courses-empty-text">
            {activeFilter === 'all'
              ? 'No courses yet. Create your first course to get started!'
              : `No ${activeFilter.replace('_', ' ')} courses.`}
          </p>
        </div>
      )}
    </div>
  );
}
