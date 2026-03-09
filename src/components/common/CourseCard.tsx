import React from 'react';
import type { Course, Difficulty, CourseStatus } from '../../types';
import { StarRating } from './StarRating';
import './CourseCard.css';

interface CourseCardProps {
  course: Course;
  onClick?: () => void;
  showStatus?: boolean;
}

const DIFFICULTY_CLASS: Record<Difficulty, string> = {
  beginner: 'course-card-badge-difficulty-beginner',
  intermediate: 'course-card-badge-difficulty-intermediate',
  advanced: 'course-card-badge-difficulty-advanced',
};

const STATUS_CLASS: Record<CourseStatus, string> = {
  draft: 'course-card-badge-status-draft',
  pending_approval: 'course-card-badge-status-pending_approval',
  approved: 'course-card-badge-status-approved',
  rejected: 'course-card-badge-status-rejected',
};

const STATUS_LABEL: Record<CourseStatus, string> = {
  draft: 'Draft',
  pending_approval: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
};

export function CourseCard({ course, onClick, showStatus = false }: CourseCardProps) {
  const handleClick = () => {
    onClick?.();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick?.();
    }
  };

  return (
    <article
      className="course-card"
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      <div className="course-card-thumbnail-wrapper">
        {course.thumbnail ? (
          <img
            src={course.thumbnail}
            alt={course.title}
            className="course-card-thumbnail"
          />
        ) : (
          <div className="course-card-thumbnail-placeholder">📚</div>
        )}
      </div>
      <div className="course-card-body">
        <div className="course-card-header">
          <div className="course-card-badges">
            <span
              className={`course-card-badge ${DIFFICULTY_CLASS[course.difficulty]}`}
            >
              {course.difficulty}
            </span>
            <span className="course-card-badge course-card-badge-subject">
              {course.subject}
            </span>
            {showStatus && (
              <span
                className={`course-card-badge ${STATUS_CLASS[course.status]}`}
              >
                {STATUS_LABEL[course.status]}
              </span>
            )}
          </div>
        </div>
        <h3 className="course-card-title">{course.title}</h3>
        <p className="course-card-mentor">by {course.mentorName}</p>
        <div className="course-card-meta">
          <StarRating
            rating={course.rating}
            totalRatings={course.totalRatings}
            size="sm"
          />
          <span className="course-card-students">
            {course.totalStudents} students
          </span>
        </div>
        <p className="course-card-description">{course.description}</p>
      </div>
    </article>
  );
}
