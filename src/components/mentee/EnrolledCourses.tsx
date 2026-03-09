import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import * as storage from '../../services/storageService';
import './EnrolledCourses.css';

type FilterTab = 'all' | 'in_progress' | 'completed';
type SortOption = 'last_accessed' | 'progress' | 'enrolled_date';

export function EnrolledCourses() {
  const { user } = useAuth();
  const [filterTab, setFilterTab] = useState<FilterTab>('all');
  const [sortBy, setSortBy] = useState<SortOption>('last_accessed');

  const enrollments = useMemo(
    () => (user ? storage.getEnrollmentsByMentee(user.id) : []),
    [user]
  );
  const coursesWithProgress = useMemo(() => {
    return enrollments
      .map((enr) => {
        const course = storage.getCourseById(enr.courseId);
        if (!course) return null;
        const progress = storage.getProgressPercentage(enr, course);
        const totalLectures = storage.getTotalLecturesInCourse(course);
        return {
          course,
          enrollment: enr,
          progress,
          completedLectures: enr.completedLectureIds.length,
          totalLectures,
          isCompleted: progress === 100,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [enrollments]);

  const filtered = useMemo(() => {
    let result = coursesWithProgress;
    if (filterTab === 'in_progress') {
      result = result.filter((x) => !x.isCompleted);
    } else if (filterTab === 'completed') {
      result = result.filter((x) => x.isCompleted);
    }
    switch (sortBy) {
      case 'progress':
        result = [...result].sort((a, b) => b.progress - a.progress);
        break;
      case 'enrolled_date':
        result = [...result].sort(
          (a, b) =>
            new Date(b.enrollment.enrolledAt).getTime() -
            new Date(a.enrollment.enrolledAt).getTime()
        );
        break;
      default:
        result = [...result].sort(
          (a, b) =>
            new Date(b.enrollment.lastAccessedAt).getTime() -
            new Date(a.enrollment.lastAccessedAt).getTime()
        );
    }
    return result;
  }, [coursesWithProgress, filterTab, sortBy]);

  if (!user) return null;

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="enrolled-courses container">
      <h1 className="enrolled-courses-title">My Learning</h1>

      <div className="enrolled-courses-toolbar">
        <div className="enrolled-courses-tabs">
          <button
            type="button"
            className={`enrolled-courses-tab ${filterTab === 'all' ? 'active' : ''}`}
            onClick={() => setFilterTab('all')}
          >
            All
          </button>
          <button
            type="button"
            className={`enrolled-courses-tab ${filterTab === 'in_progress' ? 'active' : ''}`}
            onClick={() => setFilterTab('in_progress')}
          >
            In Progress
          </button>
          <button
            type="button"
            className={`enrolled-courses-tab ${filterTab === 'completed' ? 'active' : ''}`}
            onClick={() => setFilterTab('completed')}
          >
            Completed
          </button>
        </div>
        <div className="enrolled-courses-sort">
          <label htmlFor="sort-enrolled" className="enrolled-courses-sort-label">Sort by</label>
          <select
            id="sort-enrolled"
            className="select enrolled-courses-sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
          >
            <option value="last_accessed">Last Accessed</option>
            <option value="progress">Progress</option>
            <option value="enrolled_date">Enrolled Date</option>
          </select>
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="enrolled-courses-grid">
          {filtered.map(({ course, enrollment, progress, completedLectures, totalLectures, isCompleted }) => (
            <div key={course.id} className="card enrolled-courses-card">
              <div className="enrolled-courses-card-thumb">
                {course.thumbnail ? (
                  <img src={course.thumbnail} alt={course.title} />
                ) : (
                  <div className="enrolled-courses-card-placeholder">📖</div>
                )}
                {isCompleted && (
                  <span className="badge badge-success enrolled-courses-complete-badge">Completed</span>
                )}
              </div>
              <div className="enrolled-courses-card-body">
                <h3 className="enrolled-courses-card-title">{course.title}</h3>
                <p className="enrolled-courses-card-mentor">{course.mentorName}</p>
                <div className="enrolled-courses-progress-wrap">
                  <div
                    className="enrolled-courses-progress-bar"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="enrolled-courses-lecture-count">
                  {completedLectures} / {totalLectures} lectures completed
                </p>
                <p className="enrolled-courses-date">Enrolled {formatDate(enrollment.enrolledAt)}</p>
                <Link
                  to={`/courses/${course.id}`}
                  className={`btn btn-sm ${isCompleted ? 'btn-secondary' : 'btn-primary'} enrolled-courses-action-btn`}
                >
                  {isCompleted ? 'Review' : 'Continue'}
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="enrolled-courses-empty">
          <span className="enrolled-courses-empty-icon" aria-hidden>📚</span>
          <h3>No courses yet</h3>
          <p>
            {filterTab === 'all'
              ? "You haven't enrolled in any courses. Browse our catalog to get started!"
              : filterTab === 'in_progress'
              ? "You don't have any courses in progress."
              : "You haven't completed any courses yet."}
          </p>
          <Link to="/courses" className="btn btn-primary">Browse Courses</Link>
        </div>
      )}
    </div>
  );
}
