import React, { useState, useMemo } from 'react';
import * as storage from '../../services/storageService';
import type { AuditAction, UserRole } from '../../types';
import './AdminAuditLog.css';

const ACTION_LABELS: Record<AuditAction, string> = {
  course_published: 'Course Published',
  course_approved: 'Course Approved',
  course_rejected: 'Course Rejected',
  enrollment_created: 'Enrolled',
  lecture_completed: 'Lecture Completed',
  doubt_raised: 'Doubt Raised',
  doubt_resolved: 'Doubt Resolved',
  note_saved: 'Note Saved',
  review_submitted: 'Review Submitted',
  certificate_earned: 'Certificate Earned',
  mentor_onboarded: 'Mentor Onboarded',
};

const ACTION_COLORS: Record<AuditAction, string> = {
  course_published: 'primary',
  course_approved: 'success',
  course_rejected: 'danger',
  enrollment_created: 'secondary',
  lecture_completed: 'success',
  doubt_raised: 'warning',
  doubt_resolved: 'success',
  note_saved: 'neutral',
  review_submitted: 'primary',
  certificate_earned: 'success',
  mentor_onboarded: 'primary',
};

const PAGE_SIZE = 20;

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function AdminAuditLog() {
  const [roleFilter, setRoleFilter] = useState<UserRole | 'all'>('all');
  const [actionFilter, setActionFilter] = useState<AuditAction | 'all'>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const allLogs = storage.getAuditLogs();

  const filtered = useMemo(() => {
    return allLogs.filter((log) => {
      if (roleFilter !== 'all' && log.userRole !== roleFilter) return false;
      if (actionFilter !== 'all' && log.action !== actionFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          log.userName.toLowerCase().includes(q) ||
          log.details.toLowerCase().includes(q) ||
          ACTION_LABELS[log.action].toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [allLogs, roleFilter, actionFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleFilterChange = (setter: (v: any) => void) => (e: React.ChangeEvent<HTMLSelectElement>) => {
    setter(e.target.value);
    setPage(1);
  };

  return (
    <div className="audit-page">
      <div className="audit-header">
        <div>
          <h1>Audit Log</h1>
          <p className="audit-subtitle">Track all platform actions in real-time</p>
        </div>
        <div className="audit-total-badge">{filtered.length} events</div>
      </div>

      <div className="audit-filters">
        <input
          type="text"
          className="input audit-search"
          placeholder="Search by user, action, or detail..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
        <select className="input audit-select" value={roleFilter} onChange={handleFilterChange(setRoleFilter)}>
          <option value="all">All Roles</option>
          <option value="admin">Admin</option>
          <option value="mentor">Mentor</option>
          <option value="mentee">Mentee</option>
        </select>
        <select className="input audit-select" value={actionFilter} onChange={handleFilterChange(setActionFilter)}>
          <option value="all">All Actions</option>
          {(Object.keys(ACTION_LABELS) as AuditAction[]).map((a) => (
            <option key={a} value={a}>{ACTION_LABELS[a]}</option>
          ))}
        </select>
      </div>

      {paginated.length === 0 ? (
        <div className="audit-empty">
          <div className="audit-empty-icon">📋</div>
          <p>No audit events found</p>
          <span>Actions on the platform will appear here automatically.</span>
        </div>
      ) : (
        <>
          <div className="audit-table-wrap">
            <table className="audit-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>User</th>
                  <th>Role</th>
                  <th>Action</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((log) => (
                  <tr key={log.id}>
                    <td className="audit-td-time">{formatDateTime(log.timestamp)}</td>
                    <td className="audit-td-user">
                      <div className="audit-user-cell">
                        <div className="audit-avatar">{log.userName.charAt(0).toUpperCase()}</div>
                        <span>{log.userName}</span>
                      </div>
                    </td>
                    <td>
                      <span className={`audit-role-badge audit-role-${log.userRole}`}>
                        {log.userRole}
                      </span>
                    </td>
                    <td>
                      <span className={`audit-action-badge audit-action-${ACTION_COLORS[log.action]}`}>
                        {ACTION_LABELS[log.action]}
                      </span>
                    </td>
                    <td className="audit-td-details">{log.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="audit-pagination">
              <button
                className="btn btn-outline btn-sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                ← Prev
              </button>
              <span className="audit-page-info">Page {page} of {totalPages}</span>
              <button
                className="btn btn-outline btn-sm"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
