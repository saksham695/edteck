import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as storage from '../../services/storageService';
import type { Difficulty } from '../../types';
import './BrowseCourses.css';

const SUBJECTS = ['All', 'Mathematics', 'Physics', 'Chemistry', 'Biology', 'Computer Science', 'English'];
const DIFFICULTIES: { value: string; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];
const RATINGS = [
  { value: 'all', label: 'All' },
  { value: '4', label: '4+ Stars' },
  { value: '3', label: '3+ Stars' },
];
const SORT_OPTIONS = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'rating', label: 'Rating (High to Low)' },
  { value: 'students', label: 'Students (Most)' },
  { value: 'newest', label: 'Newest' },
];

const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

function renderStars(rating: number): string {
  const full = Math.floor(rating);
  const half = rating - full >= 0.5 ? 1 : 0;
  const empty = 5 - full - half;
  return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(empty);
}

export function BrowseCourses() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [subject, setSubject] = useState('All');
  const [difficulty, setDifficulty] = useState('all');
  const [mentor, setMentor] = useState('all');
  const [rating, setRating] = useState('all');
  const [sortBy, setSortBy] = useState('relevance');

  const mentors = storage.getMentors();
  const allCourses = storage.getApprovedCourses();

  const filteredCourses = useMemo(() => {
    let result = [...allCourses];

    if (search.trim()) {
      const q = search.toLowerCase().trim();
      result = result.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q) ||
          c.mentorName.toLowerCase().includes(q)
      );
    }

    if (subject !== 'All') {
      result = result.filter((c) => c.subject === subject);
    }

    if (difficulty !== 'all') {
      result = result.filter((c) => c.difficulty === difficulty);
    }

    if (mentor !== 'all') {
      result = result.filter((c) => c.mentorName === mentor);
    }

    if (rating !== 'all') {
      const minRating = parseFloat(rating);
      result = result.filter((c) => c.rating >= minRating);
    }

    switch (sortBy) {
      case 'rating':
        result.sort((a, b) => b.rating - a.rating);
        break;
      case 'students':
        result.sort((a, b) => b.totalStudents - a.totalStudents);
        break;
      case 'newest':
        result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      default:
        break;
    }

    return result;
  }, [allCourses, search, subject, difficulty, mentor, rating, sortBy]);

  return (
    <div className="browse-courses container">
      <h1 className="browse-courses-title">Browse Courses</h1>

      <div className="browse-courses-search">
        <input
          type="search"
          className="input browse-courses-search-input"
          placeholder="Search by title, description, or mentor name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="browse-courses-filters">
        <div className="browse-courses-filter-group">
          <label htmlFor="filter-subject" className="browse-courses-filter-label">Subject</label>
          <select
            id="filter-subject"
            className="select browse-courses-filter-select"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          >
            {SUBJECTS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div className="browse-courses-filter-group">
          <label htmlFor="filter-difficulty" className="browse-courses-filter-label">Difficulty</label>
          <select
            id="filter-difficulty"
            className="select browse-courses-filter-select"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
          >
            {DIFFICULTIES.map((d) => (
              <option key={d.value} value={d.value}>{d.label}</option>
            ))}
          </select>
        </div>
        <div className="browse-courses-filter-group">
          <label htmlFor="filter-mentor" className="browse-courses-filter-label">Mentor</label>
          <select
            id="filter-mentor"
            className="select browse-courses-filter-select"
            value={mentor}
            onChange={(e) => setMentor(e.target.value)}
          >
            <option value="all">All</option>
            {mentors.map((m) => (
              <option key={m.id} value={m.name}>{m.name}</option>
            ))}
          </select>
        </div>
        <div className="browse-courses-filter-group">
          <label htmlFor="filter-rating" className="browse-courses-filter-label">Rating</label>
          <select
            id="filter-rating"
            className="select browse-courses-filter-select"
            value={rating}
            onChange={(e) => setRating(e.target.value)}
          >
            {RATINGS.map((r) => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </select>
        </div>
        <div className="browse-courses-filter-group">
          <label htmlFor="filter-sort" className="browse-courses-filter-label">Sort by</label>
          <select
            id="filter-sort"
            className="select browse-courses-filter-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            {SORT_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>
      </div>

      <p className="browse-courses-count">
        {filteredCourses.length} {filteredCourses.length === 1 ? 'course' : 'courses'} found
      </p>

      {filteredCourses.length > 0 ? (
        <div className="browse-courses-grid">
          {filteredCourses.map((course) => (
            <div
              key={course.id}
              className="card browse-courses-card"
              onClick={() => navigate(`/courses/${course.id}`)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && navigate(`/courses/${course.id}`)}
            >
              <div className="browse-courses-card-thumb">
                {course.thumbnail ? (
                  <img src={course.thumbnail} alt={course.title} />
                ) : (
                  <div className="browse-courses-card-placeholder">📖</div>
                )}
                <span className="badge badge-info browse-courses-card-difficulty">
                  {DIFFICULTY_LABEL[course.difficulty]}
                </span>
              </div>
              <div className="browse-courses-card-body">
                <h3 className="browse-courses-card-title">{course.title}</h3>
                <p className="browse-courses-card-mentor">{course.mentorName}</p>
                <div className="browse-courses-card-badges">
                  <span className="badge badge-primary">{course.subject}</span>
                </div>
                <div className="browse-courses-card-rating">
                  <span className="browse-courses-stars" title={`${course.rating} out of 5`}>
                    {renderStars(course.rating)}
                  </span>
                  <span className="browse-courses-rating-text">
                    {course.rating > 0 ? `${course.rating.toFixed(1)} (${course.totalRatings})` : 'No ratings'}
                  </span>
                </div>
                <p className="browse-courses-card-students">
                  {course.totalStudents.toLocaleString()} students
                </p>
                <p className="browse-courses-card-desc">
                  {course.description.slice(0, 100)}
                  {course.description.length > 100 ? '...' : ''}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="browse-courses-empty">
          <span className="browse-courses-empty-icon" aria-hidden>🔍</span>
          <h3>No courses match your filters</h3>
          <p>Try adjusting your search or filter criteria to find more courses.</p>
        </div>
      )}
    </div>
  );
}
