export type UserRole = 'admin' | 'mentor' | 'mentee';
export type Difficulty = 'beginner' | 'intermediate' | 'advanced';
export type CourseStatus = 'draft' | 'pending_approval' | 'approved' | 'rejected';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  avatar: string;
  createdAt: string;
}

export interface Admin extends User {
  role: 'admin';
}

export interface Mentor extends User {
  role: 'mentor';
  expertise: string[];
  qualification: string;
  experience: string;
  rating: number;
  totalReviews: number;
  coachingCentre: string;
}

export interface Mentee extends User {
  role: 'mentee';
  interests: string[];
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctOptionIndex: number;
}

export interface Assignment {
  id: string;
  title: string;
  description: string;
  questions: Question[];
}

export interface Lecture {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  duration: string;
  order: number;
  assignment: Assignment | null;
}

export interface Module {
  id: string;
  title: string;
  description: string;
  order: number;
  lectures: Lecture[];
}

export interface Course {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  mentorId: string;
  mentorName: string;
  difficulty: Difficulty;
  topic: string;
  subject: string;
  rating: number;
  totalRatings: number;
  totalStudents: number;
  status: CourseStatus;
  modules: Module[];
  createdAt: string;
  updatedAt: string;
}

export interface Enrollment {
  id: string;
  menteeId: string;
  courseId: string;
  completedLectureIds: string[];
  completedAssignmentIds: string[];
  enrolledAt: string;
  lastAccessedAt: string;
}
