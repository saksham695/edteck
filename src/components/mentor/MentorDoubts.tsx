import React, { useState, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import * as storage from '../../services/storageService';
import type { Mentor, Doubt } from '../../types';
import './MentorDoubts.css';

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatDateTime(dateStr: string): string {
  return new Date(dateStr).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

type FilterTab = 'all' | 'open' | 'resolved';

export function MentorDoubts() {
  const { user } = useAuth();
  const mentor = user as Mentor;
  const [filter, setFilter] = useState<FilterTab>('open');
  const [respondingId, setRespondingId] = useState<string | null>(null);
  const [responseText, setResponseText] = useState('');
  const [refresh, setRefresh] = useState(0);

  const allDoubts = mentor ? storage.getDoubtsByMentor(mentor.id) : [];

  const filtered = allDoubts
    .filter((d) => {
      if (filter === 'open') return d.status === 'open';
      if (filter === 'resolved') return d.status === 'resolved';
      return true;
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const openCount = allDoubts.filter((d) => d.status === 'open').length;
  const resolvedCount = allDoubts.filter((d) => d.status === 'resolved').length;

  const handleRespond = useCallback(
    (doubt: Doubt) => {
      setRespondingId(doubt.id);
      setResponseText(doubt.mentorResponse || '');
    },
    []
  );

  const handleSubmitResponse = useCallback(
    (doubt: Doubt) => {
      if (!responseText.trim()) return;
      const updated: Doubt = {
        ...doubt,
        mentorResponse: responseText.trim(),
        status: 'resolved',
        respondedAt: new Date().toISOString(),
      };
      storage.updateDoubt(updated);
      setRespondingId(null);
      setResponseText('');
      setRefresh((r) => r + 1);
    },
    [responseText]
  );

  const handleCancelResponse = useCallback(() => {
    setRespondingId(null);
    setResponseText('');
  }, []);

  if (!mentor) return null;

  return (
    <div className="container mentor-doubts">
      <div className="mentor-doubts-header">
        <h1 className="mentor-doubts-title">Student Doubts</h1>
        <p className="mentor-doubts-subtitle">
          Review and respond to questions from your students.
        </p>
      </div>

      {/* Stats */}
      <div className="mentor-doubts-stats">
        <div className="md-stat-card md-stat-open">
          <span className="md-stat-icon">❓</span>
          <div className="md-stat-content">
            <span className="md-stat-count">{openCount}</span>
            <span className="md-stat-label">Open Doubts</span>
          </div>
        </div>
        <div className="md-stat-card md-stat-resolved">
          <span className="md-stat-icon">✓</span>
          <div className="md-stat-content">
            <span className="md-stat-count">{resolvedCount}</span>
            <span className="md-stat-label">Resolved</span>
          </div>
        </div>
        <div className="md-stat-card md-stat-total">
          <span className="md-stat-icon">📋</span>
          <div className="md-stat-content">
            <span className="md-stat-count">{allDoubts.length}</span>
            <span className="md-stat-label">Total Doubts</span>
          </div>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="md-tabs">
        {(['open', 'resolved', 'all'] as FilterTab[]).map((tab) => (
          <button
            key={tab}
            type="button"
            className={`md-tab ${filter === tab ? 'active' : ''}`}
            onClick={() => setFilter(tab)}
          >
            {tab === 'open' && `Open (${openCount})`}
            {tab === 'resolved' && `Resolved (${resolvedCount})`}
            {tab === 'all' && `All (${allDoubts.length})`}
          </button>
        ))}
      </div>

      {/* Doubts list */}
      {filtered.length === 0 ? (
        <div className="md-empty">
          <span className="md-empty-icon">
            {filter === 'open' ? '✓' : filter === 'resolved' ? '📋' : '💬'}
          </span>
          <p>
            {filter === 'open'
              ? 'No open doubts — you\'re all caught up!'
              : filter === 'resolved'
              ? 'No resolved doubts yet.'
              : 'No doubts yet.'}
          </p>
        </div>
      ) : (
        <div className="md-list">
          {filtered.map((doubt) => (
            <div
              key={doubt.id}
              className={`md-doubt-card ${doubt.status === 'open' ? 'md-doubt-open' : 'md-doubt-resolved'}`}
            >
              {/* Card header */}
              <div className="md-doubt-header">
                <div className="md-doubt-meta">
                  <div className="md-student-avatar">{doubt.menteeName.charAt(0)}</div>
                  <div className="md-doubt-info">
                    <span className="md-student-name">{doubt.menteeName}</span>
                    <span className="md-doubt-date">{formatDateTime(doubt.createdAt)}</span>
                  </div>
                </div>
                <span className={`badge ${doubt.status === 'open' ? 'badge-warning' : 'badge-success'} md-status-badge`}>
                  {doubt.status === 'open' ? 'Open' : 'Resolved'}
                </span>
              </div>

              {/* Course & lecture */}
              <div className="md-doubt-context">
                <span className="md-context-item">
                  <span className="md-context-label">Course:</span> {doubt.courseTitle}
                </span>
                <span className="md-context-sep">·</span>
                <span className="md-context-item">
                  <span className="md-context-label">Lecture:</span> {doubt.lectureTitle}
                </span>
              </div>

              {/* Question */}
              <div className="md-doubt-question">
                <p className="md-question-label">Question</p>
                <p className="md-question-text">{doubt.question}</p>
              </div>

              {/* Existing response */}
              {doubt.mentorResponse && respondingId !== doubt.id && (
                <div className="md-doubt-response">
                  <p className="md-response-label">Your Response</p>
                  <p className="md-response-text">{doubt.mentorResponse}</p>
                  {doubt.respondedAt && (
                    <p className="md-response-date">Responded on {formatDate(doubt.respondedAt)}</p>
                  )}
                  <button
                    type="button"
                    className="btn btn-sm btn-secondary md-edit-btn"
                    onClick={() => handleRespond(doubt)}
                  >
                    Edit Response
                  </button>
                </div>
              )}

              {/* Respond form */}
              {respondingId === doubt.id ? (
                <div className="md-respond-form">
                  <p className="md-response-label">Your Response</p>
                  <textarea
                    className="input md-response-textarea"
                    placeholder="Type your response to the student's doubt..."
                    value={responseText}
                    onChange={(e) => setResponseText(e.target.value)}
                    rows={4}
                    autoFocus
                  />
                  <div className="md-respond-actions">
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => handleSubmitResponse(doubt)}
                      disabled={!responseText.trim()}
                    >
                      Submit & Resolve
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={handleCancelResponse}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                doubt.status === 'open' && (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm md-respond-btn"
                    onClick={() => handleRespond(doubt)}
                  >
                    Respond
                  </button>
                )
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
