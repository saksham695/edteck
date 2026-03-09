import React, { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useAuth } from '../../contexts/AuthContext';
import * as storage from '../../services/storageService';
import type { Mentor } from '../../types';
import './OnboardMentor.css';

const EXPERIENCE_OPTIONS = [
  '1-5 years',
  '5-10 years',
  '10-15 years',
  '15+ years',
];

const COACHING_CENTRES = [
  'Apex Learning Academy',
  'BrightMind Institute',
  "Scholar's Point",
  'Newton Education Hub',
  'Excel Coaching Centre',
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FormState {
  name: string;
  email: string;
  password: string;
  qualification: string;
  experience: string;
  coachingCentre: string;
  expertise: string;
}

const initialForm: FormState = {
  name: '',
  email: '',
  password: '',
  qualification: '',
  experience: '',
  coachingCentre: '',
  expertise: '',
};

export function OnboardMentor() {
  useAuth();
  const [form, setForm] = useState<FormState>(initialForm);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [success, setSuccess] = useState(false);

  const mentors = storage.getMentors();

  const handleChange = (field: keyof FormState) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
    if (success) setSuccess(false);
  };

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof FormState, string>> = {};

    if (!form.name.trim()) newErrors.name = 'Name is required';
    if (!form.email.trim()) newErrors.email = 'Email is required';
    else if (!EMAIL_REGEX.test(form.email)) newErrors.email = 'Invalid email format';
    if (!form.password.trim()) newErrors.password = 'Password is required';
    else if (form.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    if (!form.qualification.trim()) newErrors.qualification = 'Qualification is required';
    if (!form.experience) newErrors.experience = 'Experience is required';
    if (!form.coachingCentre) newErrors.coachingCentre = 'Coaching centre is required';
    if (!form.expertise.trim()) newErrors.expertise = 'Expertise is required';

    const existingUser = storage.getUsers().find((u) => u.email.toLowerCase() === form.email.toLowerCase());
    if (existingUser && !newErrors.email) newErrors.email = 'Email already registered';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const expertiseList = form.expertise
      .split(/[,;]/)
      .map((s) => s.trim())
      .filter(Boolean);

    const mentor: Mentor = {
      id: uuidv4(),
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      password: form.password,
      role: 'mentor',
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(form.name.trim())}&background=4F46E5&color=fff&size=150`,
      expertise: expertiseList,
      qualification: form.qualification.trim(),
      experience: form.experience,
      rating: 0,
      totalReviews: 0,
      coachingCentre: form.coachingCentre,
      createdAt: new Date().toISOString(),
    };

    storage.addUser(mentor);
    setForm(initialForm);
    setErrors({});
    setSuccess(true);
  };

  return (
    <div className="onboard-mentor">
      <div className="onboard-mentor-header">
        <h1 className="onboard-mentor-title">Onboard New Mentor</h1>
        <p className="onboard-mentor-subtitle">Add a new mentor to the LearnHub platform.</p>
      </div>

      <form onSubmit={handleSubmit} className="onboard-mentor-form card">
        <div className="onboard-mentor-form-grid">
          <div className="form-group">
            <label htmlFor="name">Name *</label>
            <input
              id="name"
              type="text"
              className={`input ${errors.name ? 'input-error' : ''}`}
              placeholder="Full name"
              value={form.name}
              onChange={handleChange('name')}
            />
            {errors.name && <span className="onboard-mentor-error">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="email">Email *</label>
            <input
              id="email"
              type="email"
              className={`input ${errors.email ? 'input-error' : ''}`}
              placeholder="mentor@example.com"
              value={form.email}
              onChange={handleChange('email')}
            />
            {errors.email && <span className="onboard-mentor-error">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="password">Password *</label>
            <input
              id="password"
              type="password"
              className={`input ${errors.password ? 'input-error' : ''}`}
              placeholder="Min 6 characters"
              value={form.password}
              onChange={handleChange('password')}
            />
            {errors.password && <span className="onboard-mentor-error">{errors.password}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="qualification">Qualification *</label>
            <input
              id="qualification"
              type="text"
              className={`input ${errors.qualification ? 'input-error' : ''}`}
              placeholder="e.g. Ph.D. in Mathematics, IIT Delhi"
              value={form.qualification}
              onChange={handleChange('qualification')}
            />
            {errors.qualification && <span className="onboard-mentor-error">{errors.qualification}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="experience">Experience *</label>
            <select
              id="experience"
              className={`select ${errors.experience ? 'input-error' : ''}`}
              value={form.experience}
              onChange={handleChange('experience')}
            >
              <option value="">Select experience</option>
              {EXPERIENCE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            {errors.experience && <span className="onboard-mentor-error">{errors.experience}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="coachingCentre">Coaching Centre *</label>
            <select
              id="coachingCentre"
              className={`select ${errors.coachingCentre ? 'input-error' : ''}`}
              value={form.coachingCentre}
              onChange={handleChange('coachingCentre')}
            >
              <option value="">Select coaching centre</option>
              {COACHING_CENTRES.map((centre) => (
                <option key={centre} value={centre}>
                  {centre}
                </option>
              ))}
            </select>
            {errors.coachingCentre && <span className="onboard-mentor-error">{errors.coachingCentre}</span>}
          </div>
        </div>

        <div className="form-group onboard-mentor-expertise">
          <label htmlFor="expertise">Expertise *</label>
          <input
            id="expertise"
            type="text"
            className={`input ${errors.expertise ? 'input-error' : ''}`}
            placeholder="Comma or semicolon separated, e.g. Calculus, Linear Algebra, Statistics"
            value={form.expertise}
            onChange={handleChange('expertise')}
          />
          {errors.expertise && <span className="onboard-mentor-error">{errors.expertise}</span>}
        </div>

        {success && (
          <div className="onboard-mentor-success">
            Mentor onboarded successfully!
          </div>
        )}

        <button type="submit" className="btn btn-primary btn-lg onboard-mentor-submit">
          Onboard Mentor
        </button>
      </form>

      <section className="onboard-mentor-list">
        <h2 className="onboard-mentor-list-title">Existing Mentors</h2>
        {mentors.length > 0 ? (
          <div className="onboard-mentor-grid">
            {mentors.map((m) => (
              <div key={m.id} className="card onboard-mentor-card">
                <div className="onboard-mentor-card-header">
                  <img src={m.avatar} alt={m.name} className="onboard-mentor-card-avatar" />
                  <div>
                    <h3 className="onboard-mentor-card-name">{m.name}</h3>
                    <p className="onboard-mentor-card-email">{m.email}</p>
                  </div>
                </div>
                <p className="onboard-mentor-card-centre">{m.coachingCentre}</p>
                <div className="onboard-mentor-card-expertise">
                  {m.expertise.map((e) => (
                    <span key={e} className="badge badge-info onboard-mentor-tag">
                      {e}
                    </span>
                  ))}
                </div>
                <div className="onboard-mentor-card-rating">
                  <span className="onboard-mentor-star">★</span> {m.rating.toFixed(1)} ({m.totalReviews} reviews)
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="onboard-mentor-empty">No mentors yet. Onboard the first one above!</p>
        )}
      </section>
    </div>
  );
}
