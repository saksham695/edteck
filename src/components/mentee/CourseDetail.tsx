import React, { useState, useCallback, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import { useAuth } from '../../contexts/AuthContext';
import * as storage from '../../services/storageService';
import type { Course, Lecture, Enrollment } from '../../types';
import './CourseDetail.css';

const DIFFICULTY_LABEL: Record<string, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

function parseDuration(dur: string): number {
  if (!dur) return 0;
  const match = dur.match(/^(\d+):(\d+)$/);
  if (match) return parseInt(match[1], 10) * 60 + parseInt(match[2], 10);
  const minMatch = dur.match(/(\d+)\s*min/i);
  if (minMatch) return parseInt(minMatch[1], 10) * 60;
  return 0;
}

function formatTotalMinutes(totalSec: number): string {
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m} min`;
}

function getTotalDuration(course: Course): number {
  return course.modules.reduce((sum, mod) => {
    return sum + mod.lectures.reduce((s, lec) => s + parseDuration(lec.duration), 0);
  }, 0);
}

function renderStars(rating: number): string {
  const full = Math.floor(rating);
  return '★'.repeat(full) + '☆'.repeat(5 - full);
}

export function CourseDetail() {
  const { courseId } = useParams<{ courseId: string }>();
  const { user } = useAuth();
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());
  const [activeLecture, setActiveLecture] = useState<Lecture | null>(null);
  const [assignmentAnswers, setAssignmentAnswers] = useState<Record<string, number>>({});
  const [refresh, setRefresh] = useState(0);

  const course = courseId ? storage.getCourseById(courseId) : undefined;
  const enrollment = useMemo(
    () => (user && courseId ? storage.getEnrollmentByCourseAndMentee(courseId, user.id) : undefined),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- refresh intentionally triggers re-fetch after enrollment updates
    [user, courseId, refresh]
  );

  const toggleModule = useCallback((modId: string) => {
    setExpandedModules((prev) => {
      const next = new Set(prev);
      if (next.has(modId)) next.delete(modId);
      else next.add(modId);
      return next;
    });
  }, []);

  const handleEnroll = useCallback(() => {
    if (!user || !course) return;
    const now = new Date().toISOString();
    const enrollment: Enrollment = {
      id: uuidv4(),
      menteeId: user.id,
      courseId: course.id,
      completedLectureIds: [],
      completedAssignmentIds: [],
      enrolledAt: now,
      lastAccessedAt: now,
    };
    storage.addEnrollment(enrollment);
    setRefresh((r) => r + 1);
  }, [user, course]);

  const markLectureComplete = useCallback(
    (lectureId: string) => {
      if (!enrollment || !course) return;
      if (enrollment.completedLectureIds.includes(lectureId)) return;
      const updated: Enrollment = {
        ...enrollment,
        completedLectureIds: [...enrollment.completedLectureIds, lectureId],
        lastAccessedAt: new Date().toISOString(),
      };
      storage.updateEnrollment(updated);
      setRefresh((r) => r + 1);
    },
    [enrollment, course]
  );

  const handleAssignmentSubmit = useCallback(
    (assignmentId: string) => {
      if (!enrollment || !course) return;
      const updated: Enrollment = {
        ...enrollment,
        completedAssignmentIds: enrollment.completedAssignmentIds.includes(assignmentId)
          ? enrollment.completedAssignmentIds
          : [...enrollment.completedAssignmentIds, assignmentId],
        lastAccessedAt: new Date().toISOString(),
      };
      storage.updateEnrollment(updated);
      setRefresh((r) => r + 1);
    },
    [enrollment, course]
  );

  const setAnswer = useCallback((qId: string, optionIndex: number) => {
    setAssignmentAnswers((prev) => ({ ...prev, [qId]: optionIndex }));
  }, []);

  if (!courseId || !course) {
    return (
      <div className="course-detail course-detail-404">
        <h1>Course Not Found</h1>
        <p>The course you&apos;re looking for doesn&apos;t exist or has been removed.</p>
        <Link to="/courses" className="btn btn-primary">Browse Courses</Link>
      </div>
    );
  }

  const mentor = storage.getUserById(course.mentorId);
  const totalLectures = storage.getTotalLecturesInCourse(course);
  const totalDuration = getTotalDuration(course);
  const progress = enrollment ? storage.getProgressPercentage(enrollment, course) : 0;

  return (
    <div className="course-detail">
      <div
        className="course-detail-hero"
        style={{ backgroundImage: course.thumbnail ? `url(${course.thumbnail})` : undefined }}
      >
        <div className="course-detail-hero-overlay" />
        <div className="course-detail-hero-content">
          <h1 className="course-detail-title">{course.title}</h1>
          <div className="course-detail-hero-meta">
            <div className="course-detail-mentor">
              {mentor?.avatar ? (
                <img src={mentor.avatar} alt={course.mentorName} className="course-detail-mentor-avatar" />
              ) : (
                <div className="course-detail-mentor-placeholder">
                  {course.mentorName.charAt(0)}
                </div>
              )}
              <span className="course-detail-mentor-name">{course.mentorName}</span>
            </div>
            <span className="badge badge-info">{DIFFICULTY_LABEL[course.difficulty]}</span>
            <span className="badge badge-primary">{course.subject}</span>
            <span className="course-detail-rating">
              <span className="course-detail-stars">{renderStars(course.rating)}</span>
              {course.rating > 0 && (
                <span className="course-detail-rating-text">
                  {course.rating.toFixed(1)} ({course.totalRatings} ratings)
                </span>
              )}
            </span>
            <span className="course-detail-students">{course.totalStudents.toLocaleString()} students</span>
          </div>
          {!enrollment ? (
            <button type="button" className="btn btn-primary btn-lg course-detail-enroll-btn" onClick={handleEnroll}>
              Enroll Now
            </button>
          ) : (
            <div className="course-detail-progress-wrap">
              <div className="course-detail-progress-bar">
                <div className="course-detail-progress-fill" style={{ width: `${progress}%` }} />
              </div>
              <span className="course-detail-progress-label">Continue Learning — {progress}% complete</span>
            </div>
          )}
        </div>
      </div>

      <div className="course-detail-layout">
        <main className="course-detail-main">
          <section className="course-detail-description">
            <h2>About This Course</h2>
            <p>{course.description}</p>
          </section>

          <section className="course-detail-modules">
            <h2>Course Content</h2>
            {course.modules
              .sort((a, b) => a.order - b.order)
              .map((module) => (
                <div key={module.id} className="course-detail-module">
                  <button
                    type="button"
                    className="course-detail-module-header"
                    onClick={() => toggleModule(module.id)}
                  >
                    <span className="course-detail-module-toggle">
                      {expandedModules.has(module.id) ? '▼' : '▶'}
                    </span>
                    <span className="course-detail-module-title">{module.title}</span>
                    <span className="course-detail-module-count">
                      {module.lectures.length} {module.lectures.length === 1 ? 'lecture' : 'lectures'}
                    </span>
                  </button>
                  {expandedModules.has(module.id) && (
                    <div className="course-detail-lectures">
                      {module.lectures
                        .sort((a, b) => a.order - b.order)
                        .map((lecture) => {
                          const isCompleted = enrollment?.completedLectureIds.includes(lecture.id);
                          const hasAssignment = !!lecture.assignment;
                          const assignmentCompleted = !!(
                            hasAssignment &&
                            lecture.assignment &&
                            enrollment?.completedAssignmentIds?.includes(lecture.assignment.id)
                          );

                          return (
                            <div key={lecture.id} className="course-detail-lecture">
                              <div
                                className={`course-detail-lecture-row ${activeLecture?.id === lecture.id ? 'active' : ''}`}
                                onClick={() => {
                                  if (enrollment) {
                                    setActiveLecture(lecture);
                                    setExpandedModules((prev) => new Set(prev).add(module.id));
                                  }
                                }}
                              >
                                <span className="course-detail-lecture-icon">
                                  {isCompleted ? '✓' : '▶'}
                                </span>
                                <span className="course-detail-lecture-title">{lecture.title}</span>
                                <span className="course-detail-lecture-duration">{lecture.duration}</span>
                                {hasAssignment && (
                                  <span className="course-detail-lecture-assign" title="Has assignment">
                                    📝
                                  </span>
                                )}
                              </div>
                              {activeLecture?.id === lecture.id && enrollment && (
                                <div className="course-detail-lecture-content">
                                  <div className="course-detail-video-wrap">
                                    <iframe
                                      src={lecture.videoUrl}
                                      title={lecture.title}
                                      allowFullScreen
                                    />
                                  </div>
                                  <p className="course-detail-lecture-desc">{lecture.description}</p>
                                  <button
                                    type="button"
                                    className="btn btn-success btn-sm"
                                    onClick={() => markLectureComplete(lecture.id)}
                                    disabled={isCompleted}
                                  >
                                    {isCompleted ? 'Completed' : 'Mark as Complete'}
                                  </button>
                                  {lecture.assignment && (
                                    <div className="course-detail-assignment">
                                      <h4>{lecture.assignment.title}</h4>
                                      <p>{lecture.assignment.description}</p>
                                      {lecture.assignment.questions.map((q) => (
                                        <div key={q.id} className="course-detail-question">
                                          <p className="course-detail-question-text">{q.text}</p>
                                          <div className="course-detail-options">
                                            {q.options.map((opt, i) => (
                                              <label key={i} className="course-detail-option">
                                                <input
                                                  type="radio"
                                                  name={q.id}
                                                  checked={assignmentAnswers[q.id] === i}
                                                  onChange={() => setAnswer(q.id, i)}
                                                />
                                                <span>{opt}</span>
                                              </label>
                                            ))}
                                          </div>
                                        </div>
                                      ))}
                                      <button
                                        type="button"
                                        className="btn btn-primary"
                                        onClick={() =>
                                          lecture.assignment && handleAssignmentSubmit(lecture.assignment.id)
                                        }
                                        disabled={assignmentCompleted}
                                      >
                                        {assignmentCompleted ? 'Submitted' : 'Submit Assignment'}
                                      </button>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                    </div>
                  )}
                </div>
              ))}
          </section>
        </main>

        <aside className="course-detail-sidebar">
          <div className="course-detail-sidebar-card">
            <h3>Course Stats</h3>
            <ul className="course-detail-stats">
              <li>
                <span className="course-detail-stat-label">Modules</span>
                <span className="course-detail-stat-value">{course.modules.length}</span>
              </li>
              <li>
                <span className="course-detail-stat-label">Lectures</span>
                <span className="course-detail-stat-value">{totalLectures}</span>
              </li>
              <li>
                <span className="course-detail-stat-label">Duration</span>
                <span className="course-detail-stat-value">{formatTotalMinutes(totalDuration)}</span>
              </li>
              <li>
                <span className="course-detail-stat-label">Difficulty</span>
                <span className="course-detail-stat-value">{DIFFICULTY_LABEL[course.difficulty]}</span>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
