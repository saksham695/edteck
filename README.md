# LearnHub - EdTech Platform

An online EdTech platform for coaching centres, built with React and TypeScript.

## Features

### Three Roles

- **Admin** - Onboard mentors, approve/reject courses
- **Mentor** - Create courses with modules, lectures (video), and assignments
- **Mentee** - Browse, search, filter courses, enroll, and track progress

### Key Capabilities

- Course creation with nested modules → lectures → MCQ assignments
- Course approval workflow (Mentor submits → Admin approves)
- Advanced search and filtering (subject, difficulty, rating, mentor)
- Progress tracking with completion percentages
- Role-based routing and authentication

## Tech Stack

- React 18 + TypeScript
- React Router v6
- localStorage for data persistence
- CSS Variables design system (no Tailwind)
- Create React App

## Getting Started

```bash
npm install
npm start
```

The app runs on [http://localhost:3000](http://localhost:3000).

## Demo Credentials

| Role    | Email               | Password   |
|---------|---------------------|------------|
| Admin   | admin@learnhub.com  | admin123   |
| Mentor  | priya@learnhub.com  | mentor123  |
| Mentee  | arjun@learnhub.com  | mentee123  |

## Project Structure

```
src/
├── types/                  # TypeScript interfaces
├── data/mockData.ts        # Mock datasets (users, courses, enrollments)
├── services/               # localStorage CRUD service
├── contexts/               # Auth context
├── styles/                 # CSS variables / design tokens
├── components/
│   ├── common/             # Navbar, CourseCard, ProgressBar, StarRating
│   ├── admin/              # AdminDashboard, OnboardMentor, ApproveCourses
│   ├── mentor/             # MentorDashboard, CreateCourse, MentorCourses
│   └── mentee/             # MenteeDashboard, BrowseCourses, CourseDetail, EnrolledCourses
└── App.tsx                 # Routing and login page
```

## Scripts

| Command         | Description                  |
|-----------------|------------------------------|
| `npm start`     | Run dev server on port 3000  |
| `npm run build` | Create production build      |
| `npm test`      | Run tests                    |
