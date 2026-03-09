import React, { useState, useCallback } from 'react';
import * as storage from '../../services/storageService';
import type { Course, Difficulty } from '../../types';
import './ApproveCourses.css';

type TabType = 'pending' | 'approved' | 'rejected';

export function ApproveCourses() {
  const [activeTab, setActiveTab] = useState<TabType>('pending');
  const [courses, setCourses] = useState<Course[]>([]);

  const refreshCourses = useCallback(() => {
    const all = storage.getCourses();
    switch (activeTab) {
      case 'pending':
        setCourses(all.filter((c) => c.status === 'pending_approval'));
        break;
      case 'approved':
        setCourses(
          all
            .filter((c) => c.status === 'approved')
            .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
        );
        break;
      case 'rejected':
        setCourses(all.filter((c) => c.status === 'rejected'));
        break;
      default:
        setCourses([]);
    }
  }, [activeTab]);

  React.useEffect(() => {
    refreshCourses();
  }, [refreshCourses]);

  const handleApprove = (courseId: string) => {
    storage.updateCourseStatus(courseId, 'approved');
    refreshCourses();
  };

  const handleReject = (courseId: string) => {
    storage.updateCourseStatus(courseId, 'rejected');
    refreshCourses();
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const getDifficultyBadgeClass = (difficulty: Difficulty) => {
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

  const truncateDesc = (desc: string, maxLen: number) => {
    if (desc.length <= maxLen) return desc;
    return desc.slice(0, maxLen).trim() + '...';
  };

  const tabs: { key: TabType; label: string }[] = [
    { key: 'pending', label: 'All Pending' },
    { key: 'approved', label: 'Recently Approved' },
    { key: 'rejected', label: 'Rejected' },
  ];

  return (
    <div className="approve-courses">
      <div className="approve-courses-header">
        <h1 className="approve-courses-title">Course Approvals</h1>
        <p className="approve-courses-subtitle">Review and approve or reject course submissions.</p>
      </div>

      <div className="approve-courses-tabs">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={`approve-courses-tab ${activeTab === tab.key ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="approve-courses-content">
        {courses.length > 0 ? (
          <div className="approve-courses-grid">
            {courses.map((course) => (
              <div key={course.id} className="card approve-courses-card">
                <div className="approve-courses-card-thumb">
                  <img src={course.thumbnail} alt={course.title} />
                  <span className={`badge ${getDifficultyBadgeClass(course.difficulty)} approve-courses-badge`}>
                    {course.difficulty}
                  </span>
                </div>
                <div className="approve-courses-card-body">
                  <h3 className="approve-courses-card-title">{course.title}</h3>
                  <p className="approve-courses-card-mentor">{course.mentorName}</p>
                  <p className="approve-courses-card-subject">{course.subject}</p>
                  <p className="approve-courses-card-desc">{truncateDesc(course.description, 120)}</p>
                  <p className="approve-courses-card-date">Created: {formatDate(course.createdAt)}</p>
                  {course.status === 'pending_approval' && (
                    <div className="approve-courses-actions">
                      <button
                        type="button"
                        className="btn btn-success btn-sm"
                        onClick={() => handleApprove(course.id)}
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => handleReject(course.id)}
                      >
                        Reject
                      </button>
                    </div>
                  )}
                  {course.status === 'approved' && (
                    <span className="badge badge-success approve-courses-status">Approved</span>
                  )}
                  {course.status === 'rejected' && (
                    <span className="badge badge-danger approve-courses-status">Rejected</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="approve-courses-empty">
            <span className="approve-courses-empty-icon" aria-hidden>
              {activeTab === 'pending' ? '📋' : activeTab === 'approved' ? '✓' : '✗'}
            </span>
            <p>
              {activeTab === 'pending' && 'No pending courses to review.'}
              {activeTab === 'approved' && 'No approved courses yet.'}
              {activeTab === 'rejected' && 'No rejected courses.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
