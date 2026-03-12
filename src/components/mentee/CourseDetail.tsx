import React, { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import { useAuth } from '../../contexts/AuthContext';
import * as storage from '../../services/storageService';
import type { Course, Lecture, Enrollment, Doubt, LectureNote, CourseReview, TimestampNote } from '../../types';
import { RichTextEditor } from '../common/RichTextEditor';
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

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

// ── Certificate Modal ──────────────────────────────────────────────────────────
function CertificateModal({
  menteeName,
  courseTitle,
  mentorName,
  completedAt,
  onClose,
}: {
  menteeName: string;
  courseTitle: string;
  mentorName: string;
  completedAt: string;
  onClose: () => void;
}) {
  const handlePrint = () => window.print();

  return (
    <div className="cd-modal-overlay" onClick={onClose}>
      <div className="cd-modal cd-certificate-modal" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="cd-modal-close" onClick={onClose}>✕</button>
        <div className="certificate-wrapper" id="certificate-print-area">
          <div className="certificate">
            <div className="certificate-border" />
            <div className="certificate-content">
              <div className="certificate-logo">LearnHub</div>
              <p className="certificate-subtitle">Certificate of Completion</p>
              <p className="certificate-body">This is to certify that</p>
              <h2 className="certificate-name">{menteeName}</h2>
              <p className="certificate-body">has successfully completed the course</p>
              <h3 className="certificate-course">{courseTitle}</h3>
              <p className="certificate-mentor">Instructed by <strong>{mentorName}</strong></p>
              <p className="certificate-date">Awarded on {formatDate(completedAt)}</p>
              <div className="certificate-seal">
                <div className="certificate-seal-inner">✓</div>
              </div>
            </div>
          </div>
        </div>
        <div className="cd-modal-actions">
          <button type="button" className="btn btn-primary" onClick={handlePrint}>
            Print / Save as PDF
          </button>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Doubt Modal ────────────────────────────────────────────────────────────────
function DoubtModal({
  lectureTitle,
  onSubmit,
  onClose,
}: {
  lectureTitle: string;
  onSubmit: (question: string) => void;
  onClose: () => void;
}) {
  const [question, setQuestion] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (question.trim()) {
      onSubmit(question.trim());
    }
  };

  return (
    <div className="cd-modal-overlay" onClick={onClose}>
      <div className="cd-modal" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="cd-modal-close" onClick={onClose}>✕</button>
        <h3 className="cd-modal-title">Ask a Doubt</h3>
        <p className="cd-modal-subtitle">
          Lecture: <strong>{lectureTitle}</strong>
        </p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="doubt-question">Describe your doubt</label>
            <textarea
              id="doubt-question"
              className="input cd-doubt-textarea"
              placeholder="Write your doubt clearly so the mentor can understand and help you..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              rows={5}
              required
            />
          </div>
          <div className="cd-modal-actions">
            <button type="submit" className="btn btn-primary" disabled={!question.trim()}>
              Submit Doubt
            </button>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Review Section ─────────────────────────────────────────────────────────────
function ReviewSection({
  courseId,
  menteeId,
  menteeName,
  existingReview,
  reviews,
  onReviewSubmit,
}: {
  courseId: string;
  menteeId: string;
  menteeName: string;
  existingReview: CourseReview | undefined;
  reviews: CourseReview[];
  onReviewSubmit: () => void;
}) {
  const [rating, setRating] = useState(existingReview?.rating || 0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState(existingReview?.comment || '');
  const [submitted, setSubmitted] = useState(!!existingReview);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rating) return;
    const review: CourseReview = {
      id: uuidv4(),
      menteeId,
      menteeName,
      courseId,
      rating,
      comment: comment.trim(),
      createdAt: new Date().toISOString(),
    };
    storage.addCourseReview(review);
    setSubmitted(true);
    onReviewSubmit();
  };

  return (
    <section className="cd-reviews-section">
      <h2>Reviews</h2>

      {!submitted ? (
        <div className="cd-review-form-wrap">
          <h3>Rate this Course</h3>
          <form onSubmit={handleSubmit} className="cd-review-form">
            <div className="cd-star-picker">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className={`cd-star-btn ${(hoverRating || rating) >= star ? 'active' : ''}`}
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  aria-label={`Rate ${star} stars`}
                >
                  ★
                </button>
              ))}
              {rating > 0 && <span className="cd-star-label">{rating} / 5</span>}
            </div>
            <div className="form-group">
              <label htmlFor="review-comment">Your Review (optional)</label>
              <textarea
                id="review-comment"
                className="input"
                placeholder="Share your thoughts about this course..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={3}
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={!rating}>
              Submit Review
            </button>
          </form>
        </div>
      ) : (
        <div className="cd-review-submitted">
          <span className="cd-review-submitted-icon">✓</span>
          You reviewed this course — {renderStars(existingReview?.rating || rating)}
        </div>
      )}

      {reviews.length > 0 && (
        <div className="cd-reviews-list">
          <h3>{reviews.length} {reviews.length === 1 ? 'Review' : 'Reviews'}</h3>
          {reviews.map((r) => (
            <div key={r.id} className="cd-review-card">
              <div className="cd-review-header">
                <div className="cd-reviewer-avatar">{r.menteeName.charAt(0)}</div>
                <div className="cd-reviewer-info">
                  <span className="cd-reviewer-name">{r.menteeName}</span>
                  <span className="cd-reviewer-date">{formatDate(r.createdAt)}</span>
                </div>
                <span className="cd-review-stars">{renderStars(r.rating)}</span>
              </div>
              {r.comment && <p className="cd-review-comment">{r.comment}</p>}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────────
export function CourseDetail() {
  const { courseId } = useParams<{ courseId: string }>();
  const { user } = useAuth();
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());
  const [activeLecture, setActiveLecture] = useState<Lecture | null>(null);
  const [assignmentAnswers, setAssignmentAnswers] = useState<Record<string, number>>({});
  const [refresh, setRefresh] = useState(0);
  const [showDoubtModal, setShowDoubtModal] = useState(false);
  const [doubtSubmitted, setDoubtSubmitted] = useState(false);
  const [showCertificate, setShowCertificate] = useState(false);
  const [noteContent, setNoteContent] = useState('');
  const noteSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [timestampNotes, setTimestampNotes] = useState<TimestampNote[]>([]);
  const [tsInput, setTsInput] = useState('');
  const [tsContent, setTsContent] = useState('');

  const course = courseId ? storage.getCourseById(courseId) : undefined;
  const enrollment = useMemo(
    () => (user && courseId ? storage.getEnrollmentByCourseAndMentee(courseId, user.id) : undefined),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user, courseId, refresh]
  );

  const reviews = useMemo(
    () => (courseId ? storage.getCourseReviews(courseId) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [courseId, refresh]
  );

  const existingReview = useMemo(
    () => (user && courseId ? storage.getReviewByCourseAndMentee(courseId, user.id) : undefined),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user, courseId, refresh]
  );

  // Load note and timestamp notes when active lecture changes
  useEffect(() => {
    if (user && activeLecture) {
      const saved = storage.getLectureNote(user.id, activeLecture.id);
      setNoteContent(saved?.content || '');
      setTimestampNotes(storage.getTimestampNotes(user.id, activeLecture.id));
    } else {
      setNoteContent('');
      setTimestampNotes([]);
    }
    setDoubtSubmitted(false);
    setTsInput('');
    setTsContent('');
  }, [user, activeLecture]);

  const handleNoteChange = useCallback(
    (value: string) => {
      setNoteContent(value);
      if (noteSaveTimer.current) clearTimeout(noteSaveTimer.current);
      noteSaveTimer.current = setTimeout(() => {
        if (!user || !activeLecture || !courseId) return;
        const note: LectureNote = {
          id: uuidv4(),
          menteeId: user.id,
          courseId,
          lectureId: activeLecture.id,
          content: value,
          updatedAt: new Date().toISOString(),
        };
        storage.saveLectureNote(note);
      }, 800);
    },
    [user, activeLecture, courseId]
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
    const newEnrollment: Enrollment = {
      id: uuidv4(),
      menteeId: user.id,
      courseId: course.id,
      completedLectureIds: [],
      completedAssignmentIds: [],
      enrolledAt: now,
      lastAccessedAt: now,
    };
    storage.addEnrollment(newEnrollment);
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

  const handleDoubtSubmit = useCallback(
    (question: string) => {
      if (!user || !activeLecture || !course) return;
      const doubt: Doubt = {
        id: uuidv4(),
        menteeId: user.id,
        menteeName: user.name,
        courseId: course.id,
        courseTitle: course.title,
        lectureId: activeLecture.id,
        lectureTitle: activeLecture.title,
        question,
        status: 'open',
        createdAt: new Date().toISOString(),
      };
      storage.addDoubt(doubt);
      setShowDoubtModal(false);
      setDoubtSubmitted(true);
    },
    [user, activeLecture, course]
  );

  const handleClaimCertificate = useCallback(() => {
    if (!user || !course) return;
    const cert = storage.getCertificateByMenteeAndCourse(user.id, course.id);
    if (!cert) {
      storage.addCertificate({
        id: uuidv4(),
        menteeId: user.id,
        menteeName: user.name,
        courseId: course.id,
        courseTitle: course.title,
        mentorName: course.mentorName,
        completedAt: new Date().toISOString(),
      });
      storage.checkAndAwardBadge(user.id, course.id, { name: user.name });
    }
    setShowCertificate(true);
  }, [user, course]);

  const handleAddTimestampNote = useCallback(() => {
    if (!user || !activeLecture || !courseId || !tsContent.trim()) return;
    // Parse MM:SS or just seconds
    let seconds = 0;
    const mmss = tsInput.match(/^(\d+):(\d{2})$/);
    if (mmss) {
      seconds = parseInt(mmss[1], 10) * 60 + parseInt(mmss[2], 10);
    } else {
      seconds = parseInt(tsInput, 10) || 0;
    }
    const note: TimestampNote = {
      id: uuidv4(),
      menteeId: user.id,
      lectureId: activeLecture.id,
      courseId,
      timestampSeconds: seconds,
      content: tsContent.trim(),
      createdAt: new Date().toISOString(),
    };
    storage.addTimestampNote(note);
    setTimestampNotes(storage.getTimestampNotes(user.id, activeLecture.id));
    setTsInput('');
    setTsContent('');
  }, [user, activeLecture, courseId, tsInput, tsContent]);

  const handleDeleteTimestampNote = useCallback(
    (noteId: string) => {
      storage.deleteTimestampNote(noteId);
      if (user && activeLecture) {
        setTimestampNotes(storage.getTimestampNotes(user.id, activeLecture.id));
      }
    },
    [user, activeLecture]
  );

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
  const isCompleted = progress === 100;
  const certificate = user ? storage.getCertificateByMenteeAndCourse(user.id, course.id) : undefined;

  return (
    <div className="course-detail">
      {/* Hero */}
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
                <div className="course-detail-mentor-placeholder">{course.mentorName.charAt(0)}</div>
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
              <div className="cd-progress-row">
                <span className="course-detail-progress-label">
                  {isCompleted ? '🎉 Course Completed!' : `Continue Learning — ${progress}% complete`}
                </span>
                {isCompleted && (
                  <button
                    type="button"
                    className="btn btn-success btn-sm cd-cert-btn"
                    onClick={handleClaimCertificate}
                  >
                    {certificate ? 'View Certificate' : 'Get Certificate'}
                  </button>
                )}
              </div>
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
                          const isLecCompleted = enrollment?.completedLectureIds.includes(lecture.id);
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
                                  {isLecCompleted ? '✓' : '▶'}
                                </span>
                                <span className="course-detail-lecture-title">{lecture.title}</span>
                                <span className="course-detail-lecture-duration">{lecture.duration}</span>
                                {hasAssignment && (
                                  <span className="course-detail-lecture-assign" title="Has assignment">📝</span>
                                )}
                              </div>

                              {activeLecture?.id === lecture.id && enrollment && (
                                <div className="course-detail-lecture-content">
                                  {/* Video */}
                                  <div className="course-detail-video-wrap">
                                    <iframe
                                      src={lecture.videoUrl}
                                      title={lecture.title}
                                      allowFullScreen
                                    />
                                  </div>

                                  <p className="course-detail-lecture-desc">{lecture.description}</p>

                                  {/* Action row */}
                                  <div className="cd-lecture-actions">
                                    <button
                                      type="button"
                                      className="btn btn-success btn-sm"
                                      onClick={() => markLectureComplete(lecture.id)}
                                      disabled={isLecCompleted}
                                    >
                                      {isLecCompleted ? '✓ Completed' : 'Mark as Complete'}
                                    </button>
                                    <button
                                      type="button"
                                      className="btn btn-outline btn-sm cd-doubt-btn"
                                      onClick={() => setShowDoubtModal(true)}
                                    >
                                      Ask a Doubt
                                    </button>
                                  </div>

                                  {doubtSubmitted && (
                                    <div className="cd-doubt-success">
                                      ✓ Your doubt has been sent to the mentor. You'll get a response soon.
                                    </div>
                                  )}

                                  {/* Timestamp Notes */}
                                  <div className="cd-ts-notes-wrap">
                                    <div className="cd-notes-header">
                                      <span className="cd-notes-icon">⏱</span>
                                      <h4>Timestamp Notes</h4>
                                    </div>
                                    <div className="cd-ts-add-row">
                                      <input
                                        type="text"
                                        className="input cd-ts-input"
                                        placeholder="MM:SS"
                                        value={tsInput}
                                        onChange={(e) => setTsInput(e.target.value)}
                                        maxLength={6}
                                      />
                                      <input
                                        type="text"
                                        className="input cd-ts-content-input"
                                        placeholder="Note at this timestamp..."
                                        value={tsContent}
                                        onChange={(e) => setTsContent(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleAddTimestampNote()}
                                      />
                                      <button
                                        type="button"
                                        className="btn btn-outline btn-sm"
                                        onClick={handleAddTimestampNote}
                                        disabled={!tsContent.trim()}
                                      >
                                        Add
                                      </button>
                                    </div>
                                    {timestampNotes.length > 0 && (
                                      <ul className="cd-ts-list">
                                        {timestampNotes.map((tn) => {
                                          const m = Math.floor(tn.timestampSeconds / 60);
                                          const s = tn.timestampSeconds % 60;
                                          const ts = `${m}:${String(s).padStart(2, '0')}`;
                                          return (
                                            <li key={tn.id} className="cd-ts-item">
                                              <span className="cd-ts-badge">{ts}</span>
                                              <span className="cd-ts-text">{tn.content}</span>
                                              <button
                                                type="button"
                                                className="cd-ts-delete"
                                                onClick={() => handleDeleteTimestampNote(tn.id)}
                                                aria-label="Delete"
                                              >
                                                ✕
                                              </button>
                                            </li>
                                          );
                                        })}
                                      </ul>
                                    )}
                                  </div>

                                  {/* Notes */}
                                  <div className="cd-notes-wrap">
                                    <div className="cd-notes-header">
                                      <span className="cd-notes-icon">📝</span>
                                      <h4>My Notes</h4>
                                      <span className="cd-notes-autosave">Auto-saved</span>
                                    </div>
                                    <RichTextEditor
                                      value={noteContent}
                                      onChange={handleNoteChange}
                                      placeholder="Take notes for this lecture... they're saved automatically."
                                    />
                                  </div>

                                  {/* Assignment */}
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

          {/* Reviews — only shown to enrolled mentees */}
          {enrollment && user && (
            <ReviewSection
              courseId={course.id}
              menteeId={user.id}
              menteeName={user.name}
              existingReview={existingReview}
              reviews={reviews}
              onReviewSubmit={() => setRefresh((r) => r + 1)}
            />
          )}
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
              {enrollment && (
                <li>
                  <span className="course-detail-stat-label">Progress</span>
                  <span className="course-detail-stat-value cd-stat-progress">{progress}%</span>
                </li>
              )}
            </ul>
          </div>

          {isCompleted && enrollment && (
            <div className="cd-sidebar-cert-card">
              <span className="cd-cert-icon">🏆</span>
              <p>You completed this course!</p>
              <button
                type="button"
                className="btn btn-success btn-sm"
                onClick={handleClaimCertificate}
              >
                {certificate ? 'View Certificate' : 'Get Certificate'}
              </button>
            </div>
          )}
        </aside>
      </div>

      {/* Modals */}
      {showDoubtModal && activeLecture && (
        <DoubtModal
          lectureTitle={activeLecture.title}
          onSubmit={handleDoubtSubmit}
          onClose={() => setShowDoubtModal(false)}
        />
      )}

      {showCertificate && user && (
        <CertificateModal
          menteeName={user.name}
          courseTitle={course.title}
          mentorName={course.mentorName}
          completedAt={certificate?.completedAt || new Date().toISOString()}
          onClose={() => setShowCertificate(false)}
        />
      )}
    </div>
  );
}
