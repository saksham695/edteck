import { User, Mentor, Mentee, Course, Enrollment, CourseStatus, CourseReview, LectureNote, Doubt, Certificate, AuditLog, AuditAction, TimestampNote, Badge, UserRole } from '../types';
import { adminUsers, mentorUsers, menteeUsers, mockCourses, mockEnrollments } from '../data/mockData';

const KEYS = {
  USERS: 'learnhub_users',
  COURSES: 'learnhub_courses',
  ENROLLMENTS: 'learnhub_enrollments',
  INITIALIZED: 'learnhub_initialized',
  REVIEWS: 'learnhub_reviews',
  NOTES: 'learnhub_notes',
  DOUBTS: 'learnhub_doubts',
  CERTIFICATES: 'learnhub_certificates',
  AUDIT_LOGS: 'learnhub_audit_logs',
  TIMESTAMP_NOTES: 'learnhub_timestamp_notes',
  BADGES: 'learnhub_badges',
};

function initializeData() {
  if (localStorage.getItem(KEYS.INITIALIZED)) return;

  const allUsers: User[] = [...adminUsers, ...mentorUsers, ...menteeUsers];
  localStorage.setItem(KEYS.USERS, JSON.stringify(allUsers));
  localStorage.setItem(KEYS.COURSES, JSON.stringify(mockCourses));
  localStorage.setItem(KEYS.ENROLLMENTS, JSON.stringify(mockEnrollments));
  localStorage.setItem(KEYS.INITIALIZED, 'true');
}

initializeData();

// ── Users ──

export function getUsers(): User[] {
  return JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
}

export function getUserById(id: string): User | undefined {
  return getUsers().find((u) => u.id === id);
}

export function getUserByEmail(email: string): User | undefined {
  return getUsers().find((u) => u.email === email);
}

export function getMentors(): Mentor[] {
  return getUsers().filter((u) => u.role === 'mentor') as Mentor[];
}

export function getMentees(): Mentee[] {
  return getUsers().filter((u) => u.role === 'mentee') as Mentee[];
}

export function addUser(user: User): void {
  const users = getUsers();
  users.push(user);
  localStorage.setItem(KEYS.USERS, JSON.stringify(users));
}

export function updateUser(updated: User): void {
  const users = getUsers().map((u) => (u.id === updated.id ? updated : u));
  localStorage.setItem(KEYS.USERS, JSON.stringify(users));
}

// ── Courses ──

export function getCourses(): Course[] {
  return JSON.parse(localStorage.getItem(KEYS.COURSES) || '[]');
}

export function getApprovedCourses(): Course[] {
  return getCourses().filter((c) => c.status === 'approved');
}

export function getPendingCourses(): Course[] {
  return getCourses().filter((c) => c.status === 'pending_approval');
}

export function getCourseById(id: string): Course | undefined {
  return getCourses().find((c) => c.id === id);
}

export function getCoursesByMentor(mentorId: string): Course[] {
  return getCourses().filter((c) => c.mentorId === mentorId);
}

export function addCourse(course: Course): void {
  const courses = getCourses();
  courses.push(course);
  localStorage.setItem(KEYS.COURSES, JSON.stringify(courses));
}

export function updateCourse(updated: Course): void {
  const courses = getCourses().map((c) => (c.id === updated.id ? updated : c));
  localStorage.setItem(KEYS.COURSES, JSON.stringify(courses));
}

export function updateCourseStatus(courseId: string, status: CourseStatus): void {
  const course = getCourseById(courseId);
  if (course) {
    updateCourse({ ...course, status, updatedAt: new Date().toISOString() });
  }
}

// ── Enrollments ──

export function getEnrollments(): Enrollment[] {
  return JSON.parse(localStorage.getItem(KEYS.ENROLLMENTS) || '[]');
}

export function getEnrollmentsByMentee(menteeId: string): Enrollment[] {
  return getEnrollments().filter((e) => e.menteeId === menteeId);
}

export function getEnrollmentByCourseAndMentee(courseId: string, menteeId: string): Enrollment | undefined {
  return getEnrollments().find((e) => e.courseId === courseId && e.menteeId === menteeId);
}

export function getEnrollmentCountByCourse(courseId: string): number {
  return getEnrollments().filter((e) => e.courseId === courseId).length;
}

export function addEnrollment(enrollment: Enrollment): void {
  const enrollments = getEnrollments();
  enrollments.push(enrollment);
  localStorage.setItem(KEYS.ENROLLMENTS, JSON.stringify(enrollments));
}

export function updateEnrollment(updated: Enrollment): void {
  const enrollments = getEnrollments().map((e) => (e.id === updated.id ? updated : e));
  localStorage.setItem(KEYS.ENROLLMENTS, JSON.stringify(enrollments));
}

// ── Helpers ──

export function getTotalLecturesInCourse(course: Course): number {
  return course.modules.reduce((total, mod) => total + mod.lectures.length, 0);
}

export function getProgressPercentage(enrollment: Enrollment, course: Course): number {
  const total = getTotalLecturesInCourse(course);
  if (total === 0) return 0;
  return Math.round((enrollment.completedLectureIds.length / total) * 100);
}

export function resetData(): void {
  localStorage.removeItem(KEYS.INITIALIZED);
  localStorage.removeItem(KEYS.USERS);
  localStorage.removeItem(KEYS.COURSES);
  localStorage.removeItem(KEYS.ENROLLMENTS);
  initializeData();
}

// ── Reviews ──

export function getCourseReviews(courseId: string): CourseReview[] {
  const all: CourseReview[] = JSON.parse(localStorage.getItem(KEYS.REVIEWS) || '[]');
  return all.filter((r) => r.courseId === courseId);
}

export function getReviewByCourseAndMentee(courseId: string, menteeId: string): CourseReview | undefined {
  const all: CourseReview[] = JSON.parse(localStorage.getItem(KEYS.REVIEWS) || '[]');
  return all.find((r) => r.courseId === courseId && r.menteeId === menteeId);
}

export function addCourseReview(review: CourseReview): void {
  const all: CourseReview[] = JSON.parse(localStorage.getItem(KEYS.REVIEWS) || '[]');
  all.push(review);
  localStorage.setItem(KEYS.REVIEWS, JSON.stringify(all));
  // Recalculate course rating
  const courseReviews = all.filter((r) => r.courseId === review.courseId);
  const avgRating = courseReviews.reduce((sum, r) => sum + r.rating, 0) / courseReviews.length;
  const course = getCourseById(review.courseId);
  if (course) {
    updateCourse({ ...course, rating: Math.round(avgRating * 10) / 10, totalRatings: courseReviews.length });
  }
}

// ── Notes ──

export function getLectureNote(menteeId: string, lectureId: string): LectureNote | undefined {
  const all: LectureNote[] = JSON.parse(localStorage.getItem(KEYS.NOTES) || '[]');
  return all.find((n) => n.menteeId === menteeId && n.lectureId === lectureId);
}

export function saveLectureNote(note: LectureNote): void {
  const all: LectureNote[] = JSON.parse(localStorage.getItem(KEYS.NOTES) || '[]');
  const idx = all.findIndex((n) => n.menteeId === note.menteeId && n.lectureId === note.lectureId);
  if (idx >= 0) {
    all[idx] = note;
  } else {
    all.push(note);
  }
  localStorage.setItem(KEYS.NOTES, JSON.stringify(all));
}

// ── Doubts ──

export function getDoubts(): Doubt[] {
  return JSON.parse(localStorage.getItem(KEYS.DOUBTS) || '[]');
}

export function getDoubtsByMentee(menteeId: string): Doubt[] {
  return getDoubts().filter((d) => d.menteeId === menteeId);
}

export function getDoubtsByMentor(mentorId: string): Doubt[] {
  const mentorCourseIds = getCoursesByMentor(mentorId).map((c) => c.id);
  return getDoubts().filter((d) => mentorCourseIds.includes(d.courseId));
}

export function addDoubt(doubt: Doubt): void {
  const doubts = getDoubts();
  doubts.push(doubt);
  localStorage.setItem(KEYS.DOUBTS, JSON.stringify(doubts));
}

export function updateDoubt(updated: Doubt): void {
  const doubts = getDoubts().map((d) => (d.id === updated.id ? updated : d));
  localStorage.setItem(KEYS.DOUBTS, JSON.stringify(doubts));
}

// ── Certificates ──

export function getCertificates(): Certificate[] {
  return JSON.parse(localStorage.getItem(KEYS.CERTIFICATES) || '[]');
}

export function getCertificateByMenteeAndCourse(menteeId: string, courseId: string): Certificate | undefined {
  return getCertificates().find((c) => c.menteeId === menteeId && c.courseId === courseId);
}

export function addCertificate(cert: Certificate): void {
  const certs = getCertificates();
  if (!certs.find((c) => c.menteeId === cert.menteeId && c.courseId === cert.courseId)) {
    certs.push(cert);
    localStorage.setItem(KEYS.CERTIFICATES, JSON.stringify(certs));
  }
}

export function getCompletedEnrollments(): Enrollment[] {
  const enrollments = getEnrollments();
  return enrollments.filter((e) => {
    const course = getCourseById(e.courseId);
    if (!course) return false;
    return getProgressPercentage(e, course) === 100;
  });
}

// ── Audit Logs ──

export function getAuditLogs(): AuditLog[] {
  return JSON.parse(localStorage.getItem(KEYS.AUDIT_LOGS) || '[]');
}

export function getAuditLogsByRole(role: UserRole): AuditLog[] {
  return getAuditLogs().filter((l) => l.userRole === role);
}

export function getAuditLogsByAction(action: AuditAction): AuditLog[] {
  return getAuditLogs().filter((l) => l.action === action);
}

export function addAuditLog(log: AuditLog): void {
  const logs = getAuditLogs();
  logs.unshift(log); // newest first
  // Keep max 500 entries to prevent storage bloat
  if (logs.length > 500) logs.splice(500);
  localStorage.setItem(KEYS.AUDIT_LOGS, JSON.stringify(logs));
}

// ── Timestamp Notes ──

export function getTimestampNotes(menteeId: string, lectureId: string): TimestampNote[] {
  const all: TimestampNote[] = JSON.parse(localStorage.getItem(KEYS.TIMESTAMP_NOTES) || '[]');
  return all
    .filter((n) => n.menteeId === menteeId && n.lectureId === lectureId)
    .sort((a, b) => a.timestampSeconds - b.timestampSeconds);
}

export function addTimestampNote(note: TimestampNote): void {
  const all: TimestampNote[] = JSON.parse(localStorage.getItem(KEYS.TIMESTAMP_NOTES) || '[]');
  all.push(note);
  localStorage.setItem(KEYS.TIMESTAMP_NOTES, JSON.stringify(all));
}

export function deleteTimestampNote(noteId: string): void {
  const all: TimestampNote[] = JSON.parse(localStorage.getItem(KEYS.TIMESTAMP_NOTES) || '[]');
  localStorage.setItem(KEYS.TIMESTAMP_NOTES, JSON.stringify(all.filter((n) => n.id !== noteId)));
}

// ── Badges ──

export function getBadgesByMentee(menteeId: string): Badge[] {
  const all: Badge[] = JSON.parse(localStorage.getItem(KEYS.BADGES) || '[]');
  return all.filter((b) => b.menteeId === menteeId);
}

export function addBadge(badge: Badge): void {
  const all: Badge[] = JSON.parse(localStorage.getItem(KEYS.BADGES) || '[]');
  const exists = all.find((b) => b.menteeId === badge.menteeId && b.courseId === badge.courseId);
  if (!exists) {
    all.push(badge);
    localStorage.setItem(KEYS.BADGES, JSON.stringify(all));
  }
}

export function checkAndAwardBadge(
  menteeId: string,
  courseId: string,
  user: { name: string },
): Badge | null {
  const course = getCourseById(courseId);
  if (!course) return null;
  const all: Badge[] = JSON.parse(localStorage.getItem(KEYS.BADGES) || '[]');
  const exists = all.find((b) => b.menteeId === menteeId && b.courseId === courseId);
  if (exists) return null;
  const badge: Badge = {
    id: `badge_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    menteeId,
    courseId,
    courseTitle: course.title,
    subject: course.subject,
    earnedAt: new Date().toISOString(),
  };
  all.push(badge);
  localStorage.setItem(KEYS.BADGES, JSON.stringify(all));
  return badge;
}
