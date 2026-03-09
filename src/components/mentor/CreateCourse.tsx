import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import { useAuth } from '../../contexts/AuthContext';
import * as storage from '../../services/storageService';
import type { Mentor, Course, Difficulty, CourseStatus, Module } from '../../types';
import './CreateCourse.css';

const SUBJECTS = [
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'Computer Science',
  'English',
] as const;

const DIFFICULTIES: { value: Difficulty; label: string }[] = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

interface FormModule {
  id: string;
  title: string;
  description: string;
  order: number;
  lectures: FormLecture[];
  expanded: boolean;
}

interface FormLecture {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  duration: string;
  order: number;
  hasAssignment: boolean;
  assignment: FormAssignment | null;
}

interface FormAssignment {
  id: string;
  title: string;
  description: string;
  questions: FormQuestion[];
}

interface FormQuestion {
  id: string;
  text: string;
  options: [string, string, string, string];
  correctOptionIndex: number;
}

const createEmptyQuestion = (): FormQuestion => ({
  id: uuidv4(),
  text: '',
  options: ['', '', '', ''],
  correctOptionIndex: 0,
});

const createEmptyAssignment = (): FormAssignment => ({
  id: uuidv4(),
  title: '',
  description: '',
  questions: [createEmptyQuestion()],
});

const createEmptyLecture = (order: number): FormLecture => ({
  id: uuidv4(),
  title: '',
  description: '',
  videoUrl: '',
  duration: '',
  order,
  hasAssignment: false,
  assignment: null,
});

const createEmptyModule = (order: number): FormModule => ({
  id: uuidv4(),
  title: '',
  description: '',
  order,
  lectures: [createEmptyLecture(1)],
  expanded: true,
});

export function CreateCourse() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const mentor = user as Mentor;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [thumbnail, setThumbnail] = useState('');
  const [subject, setSubject] = useState<string>('');
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('beginner');
  const [modules, setModules] = useState<FormModule[]>([createEmptyModule(1)]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!title.trim()) newErrors.title = 'Title is required';
    if (!description.trim()) newErrors.description = 'Description is required';
    if (!subject) newErrors.subject = 'Subject is required';

    const validModules = modules.filter(
      (m) => m.title.trim() && m.lectures.some((l) => l.title.trim() && l.videoUrl.trim())
    );
    if (validModules.length === 0) {
      newErrors.modules = 'Add at least one module with at least one lecture (title and video URL)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const addModule = () => {
    setModules((prev) => [
      ...prev,
      createEmptyModule(prev.length + 1),
    ]);
  };

  const removeModule = (moduleId: string) => {
    if (modules.length <= 1) return;
    setModules((prev) => prev.filter((m) => m.id !== moduleId));
  };

  const toggleModuleExpanded = (moduleId: string) => {
    setModules((prev) =>
      prev.map((m) => (m.id === moduleId ? { ...m, expanded: !m.expanded } : m))
    );
  };

  const updateModule = (moduleId: string, updates: Partial<FormModule>) => {
    setModules((prev) =>
      prev.map((m) => (m.id === moduleId ? { ...m, ...updates } : m))
    );
  };

  const addLecture = (moduleId: string) => {
    setModules((prev) =>
      prev.map((m) => {
        if (m.id !== moduleId) return m;
        const newOrder = m.lectures.length + 1;
        return {
          ...m,
          lectures: [...m.lectures, createEmptyLecture(newOrder)],
        };
      })
    );
  };

  const removeLecture = (moduleId: string, lectureId: string) => {
    setModules((prev) =>
      prev.map((m) => {
        if (m.id !== moduleId) return m;
        if (m.lectures.length <= 1) return m;
        return {
          ...m,
          lectures: m.lectures.filter((l) => l.id !== lectureId),
        };
      })
    );
  };

  const updateLecture = (
    moduleId: string,
    lectureId: string,
    updates: Partial<FormLecture>
  ) => {
    setModules((prev) =>
      prev.map((m) => {
        if (m.id !== moduleId) return m;
        return {
          ...m,
          lectures: m.lectures.map((l) =>
            l.id === lectureId ? { ...l, ...updates } : l
          ),
        };
      })
    );
  };

  const toggleLectureAssignment = (moduleId: string, lectureId: string) => {
    setModules((prev) =>
      prev.map((m) => {
        if (m.id !== moduleId) return m;
        return {
          ...m,
          lectures: m.lectures.map((l) => {
            if (l.id !== lectureId) return l;
            const hasAssignment = !l.hasAssignment;
            return {
              ...l,
              hasAssignment,
              assignment: hasAssignment ? createEmptyAssignment() : null,
            };
          }),
        };
      })
    );
  };

  const addQuestion = (moduleId: string, lectureId: string) => {
    setModules((prev) =>
      prev.map((m) => {
        if (m.id !== moduleId) return m;
        return {
          ...m,
          lectures: m.lectures.map((l) => {
            if (l.id !== lectureId || !l.assignment) return l;
            return {
              ...l,
              assignment: {
                ...l.assignment,
                questions: [...l.assignment.questions, createEmptyQuestion()],
              },
            };
          }),
        };
      })
    );
  };

  const removeQuestion = (
    moduleId: string,
    lectureId: string,
    questionId: string
  ) => {
    setModules((prev) =>
      prev.map((m) => {
        if (m.id !== moduleId) return m;
        return {
          ...m,
          lectures: m.lectures.map((l) => {
            if (l.id !== lectureId || !l.assignment) return l;
            const newQuestions = l.assignment.questions.filter(
              (q) => q.id !== questionId
            );
            if (newQuestions.length === 0) return l;
            return {
              ...l,
              assignment: { ...l.assignment, questions: newQuestions },
            };
          }),
        };
      })
    );
  };

  const updateQuestion = (
    moduleId: string,
    lectureId: string,
    questionId: string,
    updates: Partial<FormQuestion>
  ) => {
    setModules((prev) =>
      prev.map((m) => {
        if (m.id !== moduleId) return m;
        return {
          ...m,
          lectures: m.lectures.map((l) => {
            if (l.id !== lectureId || !l.assignment) return l;
            return {
              ...l,
              assignment: {
                ...l.assignment,
                questions: l.assignment.questions.map((q) =>
                  q.id === questionId ? { ...q, ...updates } : q
                ),
              },
            };
          }),
        };
      })
    );
  };

  const updateAssignment = (
    moduleId: string,
    lectureId: string,
    updates: Partial<FormAssignment>
  ) => {
    setModules((prev) =>
      prev.map((m) => {
        if (m.id !== moduleId) return m;
        return {
          ...m,
          lectures: m.lectures.map((l) => {
            if (l.id !== lectureId || !l.assignment) return l;
            return {
              ...l,
              assignment: { ...l.assignment, ...updates },
            };
          }),
        };
      })
    );
  };

  const buildCourse = (): Course => {
    const now = new Date().toISOString();
    const courseModules: Module[] = modules
      .filter((m) => m.title.trim())
      .map((m, idx) => ({
        id: m.id,
        title: m.title,
        description: m.description,
        order: idx + 1,
        lectures: m.lectures
          .filter((l) => l.title.trim() && l.videoUrl.trim())
          .map((l, lIdx) => ({
            id: l.id,
            title: l.title,
            description: l.description,
            videoUrl: l.videoUrl,
            duration: l.duration || '0:00',
            order: lIdx + 1,
            assignment: l.hasAssignment && l.assignment
              ? {
                  id: l.assignment.id,
                  title: l.assignment.title,
                  description: l.assignment.description,
                  questions: l.assignment.questions
                    .filter((q) => q.text.trim() && q.options.some((o) => o.trim()))
                    .map((q) => ({
                      id: q.id,
                      text: q.text,
                      options: q.options.filter((o) => o.trim()),
                      correctOptionIndex: Math.min(
                        q.correctOptionIndex,
                        q.options.filter((o) => o.trim()).length - 1
                      ),
                    })),
                }
              : null,
          })),
      }))
      .filter((m) => m.lectures.length > 0);

    return {
      id: uuidv4(),
      title: title.trim(),
      description: description.trim(),
      thumbnail: thumbnail.trim() || 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=400&h=250&fit=crop',
      mentorId: mentor.id,
      mentorName: mentor.name,
      difficulty,
      topic: topic.trim(),
      subject,
      rating: 0,
      totalRatings: 0,
      totalStudents: 0,
      status: 'pending_approval' as CourseStatus,
      modules: courseModules,
      createdAt: now,
      updatedAt: now,
    };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || !mentor) return;

    const course = buildCourse();
    storage.addCourse(course);
    navigate('/mentor/my-courses');
  };

  if (!mentor) return null;

  return (
    <div className="container create-course">
      <h1 className="create-course-title">Create New Course</h1>

      <form onSubmit={handleSubmit} className="create-course-form">
        {/* Course Details */}
        <section className="create-course-section">
          <h2 className="create-course-section-title">Course Details</h2>
          <div className="create-course-section-content">
            <div className="form-group">
              <label htmlFor="title">Title *</label>
              <input
                id="title"
                type="text"
                className="input"
                placeholder="Enter course title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              {errors.title && (
                <span className="create-course-error">{errors.title}</span>
              )}
            </div>
            <div className="form-group">
              <label htmlFor="description">Description *</label>
              <textarea
                id="description"
                className="textarea"
                placeholder="Describe your course"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              {errors.description && (
                <span className="create-course-error">{errors.description}</span>
              )}
            </div>
            <div className="form-group">
              <label htmlFor="thumbnail">Thumbnail URL</label>
              <input
                id="thumbnail"
                type="url"
                className="input"
                placeholder="https://example.com/image.jpg"
                value={thumbnail}
                onChange={(e) => setThumbnail(e.target.value)}
              />
              {thumbnail && (
                <div className="create-course-thumbnail-preview">
                  <img src={thumbnail} alt="Thumbnail preview" />
                </div>
              )}
            </div>
            <div className="create-course-row">
              <div className="form-group create-course-half">
                <label htmlFor="subject">Subject *</label>
                <select
                  id="subject"
                  className="select"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                >
                  <option value="">Select subject</option>
                  {SUBJECTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                {errors.subject && (
                  <span className="create-course-error">{errors.subject}</span>
                )}
              </div>
              <div className="form-group create-course-half">
                <label htmlFor="topic">Topic</label>
                <input
                  id="topic"
                  type="text"
                  className="input"
                  placeholder="e.g. Calculus, Mechanics"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                />
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="difficulty">Difficulty</label>
              <select
                id="difficulty"
                className="select"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty)}
              >
                {DIFFICULTIES.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Modules */}
        <section className="create-course-section">
          <div className="create-course-section-header">
            <h2 className="create-course-section-title">Modules & Lectures</h2>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={addModule}
            >
              + Add Module
            </button>
          </div>
          {errors.modules && (
            <span className="create-course-error create-course-module-error">
              {errors.modules}
            </span>
          )}
          <div className="create-course-modules">
            {modules.map((module, modIdx) => (
              <div key={module.id} className="create-course-module">
                <div
                  className="create-course-module-header"
                  onClick={() => toggleModuleExpanded(module.id)}
                >
                  <span className="create-course-module-toggle">
                    {module.expanded ? '▼' : '▶'}
                  </span>
                  <span className="create-course-module-title">
                    Module {modIdx + 1}: {module.title || 'Untitled Module'}
                  </span>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm create-course-remove"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeModule(module.id);
                    }}
                    disabled={modules.length <= 1}
                    title="Remove module"
                  >
                    ✕
                  </button>
                </div>
                {module.expanded && (
                  <div className="create-course-module-content">
                    <div className="form-group">
                      <label>Module Title</label>
                      <input
                        type="text"
                        className="input"
                        placeholder="Module title"
                        value={module.title}
                        onChange={(e) =>
                          updateModule(module.id, { title: e.target.value })
                        }
                      />
                    </div>
                    <div className="form-group">
                      <label>Module Description</label>
                      <textarea
                        className="textarea"
                        placeholder="Brief description"
                        rows={2}
                        value={module.description}
                        onChange={(e) =>
                          updateModule(module.id, {
                            description: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="create-course-lectures">
                      <div className="create-course-lectures-header">
                        <h3 className="create-course-lectures-title">Lectures</h3>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => addLecture(module.id)}
                        >
                          + Add Lecture
                        </button>
                      </div>
                      {module.lectures.map((lecture, lecIdx) => (
                        <div
                          key={lecture.id}
                          className="create-course-lecture"
                        >
                          <div className="create-course-lecture-header">
                            <span className="create-course-lecture-label">
                              Lecture {lecIdx + 1}
                            </span>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm create-course-remove"
                              onClick={() =>
                                removeLecture(module.id, lecture.id)
                              }
                              disabled={module.lectures.length <= 1}
                              title="Remove lecture"
                            >
                              ✕
                            </button>
                          </div>
                          <div className="create-course-lecture-fields">
                            <div className="form-group">
                              <label>Title</label>
                              <input
                                type="text"
                                className="input"
                                placeholder="Lecture title"
                                value={lecture.title}
                                onChange={(e) =>
                                  updateLecture(module.id, lecture.id, {
                                    title: e.target.value,
                                  })
                                }
                              />
                            </div>
                            <div className="form-group">
                              <label>Description</label>
                              <textarea
                                className="textarea"
                                placeholder="Brief description"
                                rows={2}
                                value={lecture.description}
                                onChange={(e) =>
                                  updateLecture(module.id, lecture.id, {
                                    description: e.target.value,
                                  })
                                }
                              />
                            </div>
                            <div className="create-course-row">
                              <div className="form-group create-course-half">
                                <label>Video URL</label>
                                <input
                                  type="url"
                                  className="input"
                                  placeholder="https://youtube.com/embed/..."
                                  value={lecture.videoUrl}
                                  onChange={(e) =>
                                    updateLecture(module.id, lecture.id, {
                                      videoUrl: e.target.value,
                                    })
                                  }
                                />
                              </div>
                              <div className="form-group create-course-half">
                                <label>Duration</label>
                                <input
                                  type="text"
                                  className="input"
                                  placeholder="e.g. 15:30"
                                  value={lecture.duration}
                                  onChange={(e) =>
                                    updateLecture(module.id, lecture.id, {
                                      duration: e.target.value,
                                    })
                                  }
                                />
                              </div>
                            </div>
                            <div className="form-group create-course-assignment-toggle">
                              <label className="create-course-checkbox-label">
                                <input
                                  type="checkbox"
                                  checked={lecture.hasAssignment}
                                  onChange={() =>
                                    toggleLectureAssignment(
                                      module.id,
                                      lecture.id
                                    )
                                  }
                                />
                                Add Assignment
                              </label>
                            </div>
                            {lecture.hasAssignment && lecture.assignment && (
                              <div className="create-course-assignment">
                                <div className="create-course-assignment-header">
                                  <h4>Assignment</h4>
                                </div>
                                <div className="form-group">
                                  <label>Assignment Title</label>
                                  <input
                                    type="text"
                                    className="input"
                                    placeholder="Assignment title"
                                    value={lecture.assignment.title}
                                    onChange={(e) =>
                                      updateAssignment(
                                        module.id,
                                        lecture.id,
                                        { title: e.target.value }
                                      )
                                    }
                                  />
                                </div>
                                <div className="form-group">
                                  <label>Assignment Description</label>
                                  <textarea
                                    className="textarea"
                                    placeholder="Instructions"
                                    rows={2}
                                    value={lecture.assignment.description}
                                    onChange={(e) =>
                                      updateAssignment(
                                        module.id,
                                        lecture.id,
                                        { description: e.target.value }
                                      )
                                    }
                                  />
                                </div>
                                <div className="create-course-questions">
                                  <div className="create-course-questions-header">
                                    <h4>Questions</h4>
                                    <button
                                      type="button"
                                      className="btn btn-secondary btn-sm"
                                      onClick={() =>
                                        addQuestion(
                                          module.id,
                                          lecture.id
                                        )
                                      }
                                    >
                                      + Add Question
                                    </button>
                                  </div>
                                  {lecture.assignment.questions.map(
                                    (q, qIdx) => (
                                      <div
                                        key={q.id}
                                        className="create-course-question"
                                      >
                                        <div className="create-course-question-header">
                                          <span>Question {qIdx + 1}</span>
                                          <button
                                            type="button"
                                            className="btn btn-danger btn-sm create-course-remove"
                                            onClick={() =>
                                              removeQuestion(
                                                module.id,
                                                lecture.id,
                                                q.id
                                              )
                                            }
                                            disabled={
                                              lecture.assignment!.questions
                                                .length <= 1
                                            }
                                          >
                                            ✕
                                          </button>
                                        </div>
                                        <div className="form-group">
                                          <label>Question Text</label>
                                          <input
                                            type="text"
                                            className="input"
                                            placeholder="Enter question"
                                            value={q.text}
                                            onChange={(e) =>
                                              updateQuestion(
                                                module.id,
                                                lecture.id,
                                                q.id,
                                                { text: e.target.value }
                                              )
                                            }
                                          />
                                        </div>
                                        <div className="create-course-options">
                                          {([0, 1, 2, 3] as const).map(
                                            (optIdx) => (
                                              <div
                                                key={optIdx}
                                                className="create-course-option-row"
                                              >
                                                <input
                                                  type="radio"
                                                  name={`q-${q.id}`}
                                                  checked={
                                                    q.correctOptionIndex ===
                                                    optIdx
                                                  }
                                                  onChange={() =>
                                                    updateQuestion(
                                                      module.id,
                                                      lecture.id,
                                                      q.id,
                                                      {
                                                        correctOptionIndex:
                                                          optIdx,
                                                      }
                                                    )
                                                  }
                                                  title="Correct answer"
                                                />
                                                <input
                                                  type="text"
                                                  className="input"
                                                  placeholder={`Option ${optIdx + 1}`}
                                                  value={q.options[optIdx]}
                                                  onChange={(e) => {
                                                    const newOpts = [
                                                      ...q.options,
                                                    ] as [string, string, string, string];
                                                    newOpts[optIdx] =
                                                      e.target.value;
                                                    updateQuestion(
                                                      module.id,
                                                      lecture.id,
                                                      q.id,
                                                      { options: newOpts }
                                                    );
                                                  }}
                                                />
                                              </div>
                                            )
                                          )}
                                        </div>
                                        <span className="create-course-correct-hint">
                                          Select the correct option (radio)
                                        </span>
                                      </div>
                                    )
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        <div className="create-course-actions">
          <button type="submit" className="btn btn-primary btn-lg">
            Create Course
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-lg"
            onClick={() => navigate('/mentor/my-courses')}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
