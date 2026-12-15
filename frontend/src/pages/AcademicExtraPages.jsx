import { useEffect, useState, useCallback } from 'react';
import { FiBook, FiDownload, FiExternalLink, FiPlus, FiTrash2, FiClock } from 'react-icons/fi';
import { subjectAPI } from '../services/api';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import PomodoroWidget from '../components/PomodoroWidget';
import { downloadPdf, openPdf } from '../utils/pdfGenerator';

export const SubjectsPage = () => {
  const { showToast } = useToast();
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ code: '', name: '', instructor: '', credits: 4, room: 'A-201' });

  const load = useCallback(async () => {
    try {
      const { data } = await subjectAPI.getAll();
      setSubjects(data.subjects || []);
    } catch {
      showToast('Failed to load subjects.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await subjectAPI.create(form);
      showToast('Subject added!');
      setForm({ code: '', name: '', instructor: '', credits: 4, room: 'A-201' });
      setShowAdd(false);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not add subject.', 'error');
    }
  };

  const handleDelete = async (id) => {
    await subjectAPI.remove(id);
    showToast('Subject removed.');
    load();
  };

  if (loading) return <LoadingSpinner message="Loading your subjects..." />;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">My Subjects — KIET MCA III-A</h1>
          <p className="text-muted small mb-0">All enrolled courses, faculty coordinators, and credits</p>
        </div>
        <button type="button" className="btn btn-indigo btn-sm px-3" onClick={() => setShowAdd((v) => !v)}>
          <FiPlus className="me-1" /> Add Subject
        </button>
      </div>

      {showAdd && (
        <div className="saas-card p-4 mb-4">
          <form onSubmit={handleAdd} className="row g-3">
            <div className="col-md-3">
              <input className="form-control" placeholder="Code (e.g. CA205L)" value={form.code} onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))} />
            </div>
            <div className="col-md-5">
              <input className="form-control" placeholder="Subject Name *" required value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
            </div>
            <div className="col-md-4">
              <input className="form-control" placeholder="Faculty Name" value={form.instructor} onChange={(e) => setForm((p) => ({ ...p, instructor: e.target.value }))} />
            </div>
            <div className="col-12 d-flex justify-content-end gap-2">
              <button type="button" className="btn btn-light border btn-sm" onClick={() => setShowAdd(false)}>Cancel</button>
              <button type="submit" className="btn btn-indigo btn-sm px-3">Save</button>
            </div>
          </form>
        </div>
      )}

      <div className="row g-3">
        {subjects.map((s) => (
          <div key={s._id} className="col-md-6 col-lg-4">
            <div className="saas-card saas-card-hover p-4 h-100 d-flex flex-column">
              <div className="d-flex justify-content-between align-items-start mb-2">
                <span className="badge pastel-sage text-dark border">{s.code} • {s.credits} Credits</span>
                <button type="button" className="btn btn-sm btn-link text-danger p-0" onClick={() => handleDelete(s._id)} aria-label="Delete subject">
                  <FiTrash2 size={14} />
                </button>
              </div>
              <h2 className="h6 fw-bold mb-1">{s.name}</h2>
              <p className="text-muted small mb-2">{s.instructor}</p>
              <div className="mt-auto text-muted small d-flex justify-content-between pt-2 border-top">
                <span>Room: {s.room}</span>
                <span><FiBook className="me-1" />{(s.syllabus || []).length} Units</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const SyllabusPage = () => {
  const { showToast } = useToast();
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const { data } = await subjectAPI.getAll();
      setSubjects(data.subjects || []);
    } catch {
      showToast('Failed to load syllabus.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleToggle = async (subjectId, topicId) => {
    try {
      await subjectAPI.toggleSyllabus(subjectId, topicId);
      load();
    } catch {
      showToast('Could not update topic.', 'error');
    }
  };

  if (loading) return <LoadingSpinner message="Loading syllabus tracker..." />;

  return (
    <div>
      <div className="mb-4">
        <h1 className="h3 fw-bold mb-1">Syllabus Completion Tracker</h1>
        <p className="text-muted small mb-0">Check off completed units across your KIET MCA III-A subjects</p>
      </div>

      <div className="row g-4">
        {subjects.map((subj) => {
          const topics = subj.syllabus || [];
          const done = topics.filter((t) => t.completed).length;
          const pct = topics.length > 0 ? Math.round((done / topics.length) * 100) : 0;

          return (
            <div key={subj._id} className="col-md-6">
              <div className="saas-card p-4 h-100">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <h2 className="h6 fw-bold mb-0">{subj.code} — {subj.name}</h2>
                  <span className="badge bg-success-subtle text-success">{pct}%</span>
                </div>
                <div className="progress mb-3" style={{ height: '6px' }}>
                  <div className="progress-bar bg-success" style={{ width: `${pct}%` }} />
                </div>
                {topics.length === 0 ? (
                  <p className="text-muted small mb-0">No syllabus units added yet.</p>
                ) : (
                  <div className="d-flex flex-column gap-2">
                    {topics.map((t) => (
                      <label key={t._id} className="d-flex align-items-center gap-2 small" style={{ cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          className="form-check-input mt-0"
                          checked={t.completed}
                          onChange={() => handleToggle(subj._id, t._id)}
                        />
                        <span className={t.completed ? 'text-decoration-line-through text-muted' : ''}>
                          <strong>{t.unit}:</strong> {t.title}
                        </span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const PYQ_DATA = [
  {
    code: 'CA205L',
    subject: 'Analysis & Design of Algorithm (ADA)',
    faculty: 'Dr. Prashant (PRA)',
    sampleQuestions: [
      'Q1. Solve recurrence T(n) = 2T(n/2) + n log n using Master Theorem.',
      'Q2. Explain Matrix Chain Multiplication using Dynamic Programming.',
      'Q3. Compare Prim and Kruskal Minimum Spanning Tree algorithms.',
      'Q4. Write short notes on P, NP, NP-Hard, and NP-Complete problems.',
    ],
  },
  {
    code: 'CA220L',
    subject: 'Fund. of Machine Learning (FML)',
    faculty: 'Dr. Neelam (NEE)',
    sampleQuestions: [
      'Q1. Derive Gradient Descent update rule for Linear Regression.',
      'Q2. Explain Bias-Variance tradeoff with suitable diagrams.',
      'Q3. Compare Decision Tree Gini Index vs Entropy Information Gain.',
      'Q4. Explain SVM Kernel Trick and K-Means Clustering steps.',
    ],
  },
  {
    code: 'CA206B',
    subject: 'Web Development (WD)',
    faculty: 'Ms. Anita (ANI) / Mr. Animesh (ANIM)',
    sampleQuestions: [
      'Q1. Explain RESTful API design principles and HTTP status codes.',
      'Q2. Draw and explain JWT Authentication flow in MERN Stack.',
      'Q3. Compare useState, useEffect, and Context API in React.js.',
      'Q4. Write Mongoose schema and aggregation pipeline example.',
    ],
  },
  {
    code: 'HS301P',
    subject: 'Comm. for Employability (CE)',
    faculty: 'Ms. Arunita Mukhopadhyay (ARU)',
    sampleQuestions: [
      'Q1. Explain STAR framework for behavioral interview questions.',
      'Q2. Write a professional cover letter for Software Engineer role.',
      'Q3. Key do’s and don’ts in Group Discussion rounds.',
    ],
  },
];

export const PyqPage = () => {
  const { showToast } = useToast();
  const [yearFilter, setYearFilter] = useState('All');

  const years = ['2025-26', '2024-25'];
  const exams = ['MSE-1', 'MSE-2', 'ESE'];

  const handlePaperAction = (subj, year, exam, action) => {
    const title = `KIET University — ${subj.code} ${subj.subject}`;
    const subtitle = `Exam: ${exam} (${year}) • Faculty: ${subj.faculty} • MCA III-A`;
    const lines = [
      'Time: 2 Hours (MSE) / 3 Hours (ESE)   |   Max Marks: 30 / 70',
      'Attempt all sections carefully.',
      '',
      ...subj.sampleQuestions,
    ];

    if (action === 'open') {
      openPdf(title, subtitle, lines);
    } else {
      downloadPdf(`${subj.code}-${exam}-${year}.pdf`, title, subtitle, lines);
      showToast(`Downloaded ${subj.code}-${exam}-${year}.pdf`);
    }
  };

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">Previous Year Question Papers (PYQ)</h1>
          <p className="text-muted small mb-0">
            Last 2 Years (2025-26 & 2024-25) • MSE-1, MSE-2 & ESE Question Papers in PDF
          </p>
        </div>
        <div className="d-flex gap-2">
          {['All', '2025-26', '2024-25'].map((y) => (
            <button
              key={y}
              type="button"
              onClick={() => setYearFilter(y)}
              className={`btn btn-sm rounded-pill px-3 ${yearFilter === y ? 'btn-indigo' : 'btn-light border'}`}
            >
              {y === 'All' ? 'All Years' : y}
            </button>
          ))}
        </div>
      </div>

      <div className="row g-4">
        {PYQ_DATA.map((subj) => (
          <div key={subj.code} className="col-lg-6">
            <div className="saas-card p-4 h-100">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="badge pastel-sage text-dark border">{subj.code}</span>
                <span className="text-muted small">{subj.faculty}</span>
              </div>
              <h2 className="h6 fw-bold mb-3">{subj.subject}</h2>

              <div className="d-flex flex-column gap-2">
                {years
                  .filter((y) => yearFilter === 'All' || yearFilter === y)
                  .map((year) => (
                    <div key={year} className="p-2 rounded-3 bg-light border">
                      <div className="fw-semibold small mb-2 text-secondary">Academic Year {year}</div>
                      <div className="d-flex flex-wrap gap-2">
                        {exams.map((exam) => (
                          <div key={exam} className="d-inline-flex align-items-center bg-white border rounded-2 px-2 py-1 gap-2">
                            <span className="small fw-bold">{exam}</span>
                            <button
                              type="button"
                              className="btn btn-sm btn-link p-0 text-primary"
                              title={`Open ${exam} ${year} PDF`}
                              onClick={() => handlePaperAction(subj, year, exam, 'open')}
                            >
                              <FiExternalLink size={13} />
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-link p-0 text-success"
                              title={`Download ${exam} ${year} PDF`}
                              onClick={() => handlePaperAction(subj, year, exam, 'download')}
                            >
                              <FiDownload size={13} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const StudyPlannerPage = () => (
  <div>
    <div className="mb-4">
      <h1 className="h3 fw-bold mb-1">Study Planner & Focus Timer</h1>
      <p className="text-muted small mb-0">Plan deep study blocks around your KIET MCA III-A lecture schedule</p>
    </div>
    <div className="row g-4">
      <div className="col-lg-5">
        <PomodoroWidget />
      </div>
      <div className="col-lg-7">
        <div className="saas-card p-4 h-100">
          <h2 className="h6 fw-bold mb-3 d-flex align-items-center gap-2">
            <FiClock className="text-primary" />
            Recommended Daily Study Blocks
          </h2>
          <div className="d-flex flex-column gap-3">
            {[
              { slot: '06:30 PM – 07:30 PM', focus: 'CA205L ADA — Practice 2 DP / Graph problems (Dr. Prashant)' },
              { slot: '07:45 PM – 08:45 PM', focus: 'CA206B Web Dev & CA301P Major Project-I coding' },
              { slot: '09:30 PM – 10:15 PM', focus: 'CA220L FML Revision & Placement Aptitude' },
            ].map((b) => (
              <div key={b.slot} className="pastel-card pastel-sage p-3">
                <div className="fw-bold small text-success">{b.slot}</div>
                <div className="small text-dark mt-1">{b.focus}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  </div>
);
