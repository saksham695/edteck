import { User, Mentor, Mentee, Course, Enrollment, CourseStatus } from '../types';
import { adminUsers, mentorUsers, menteeUsers, mockCourses, mockEnrollments } from '../data/mockData';

const KEYS = {
  USERS: 'learnhub_users',
  COURSES: 'learnhub_courses',
  ENROLLMENTS: 'learnhub_enrollments',
  INITIALIZED: 'learnhub_initialized',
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
