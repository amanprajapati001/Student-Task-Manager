import { useEffect, useState, useCallback } from 'react';
import { FiBookmark, FiPlus, FiTrash2, FiAward, FiDownload } from 'react-icons/fi';
import { noteAPI } from '../services/api';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { downloadPdf } from '../utils/pdfGenerator';

const SUBJECT_OPTIONS = [
  'CA206B Web Development',
  'CA205L ADA',
  'CA220L FML',
  'CA301P Major Project-I',
  'HS301P Comm. for Employability',
  'CA107P Internship',
];

const NOTE_COLORS = {
  indigo: { bg: '#eef2ff', border: '#c7d2fe' },
  purple: { bg: '#f3e8ff', border: '#d8b4fe' },
  blue: { bg: '#e0f2fe', border: '#bae6fd' },
  amber: { bg: '#fef3c7', border: '#fde68a' },
  emerald: { bg: '#dcfce7', border: '#bbf7d0' },
};

const GRADE_POINTS = {
  'O (10)': 10,
  'A+ (9)': 9,
  'A (8)': 8,
  'B+ (7)': 7,
  'B (6)': 6,
  'C (5)': 5,
  'F (0)': 0,
};

const StudyHubPage = () => {
  const { showToast } = useToast();

  const [notes, setNotes] = useState([]);
  const [loadingNotes, setLoadingNotes] = useState(true);
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [noteForm, setNoteForm] = useState({
    subject: 'CA206B Web Development',
    title: '',
    content: '',
    color: 'emerald',
  });
  const [savingNote, setSavingNote] = useState(false);

  const [courses, setCourses] = useState([
    { id: 1, name: 'CA206B Web Development (WD)', credits: 4, grade: 'O (10)' },
    { id: 2, name: 'CA205L ADA', credits: 4, grade: 'A+ (9)' },
    { id: 3, name: 'CA220L FML', credits: 4, grade: 'A (8)' },
    { id: 4, name: 'CA301P Major Project-I (MJP)', credits: 6, grade: 'O (10)' },
  ]);

  const fetchNotes = useCallback(async () => {
    try {
      const { data } = await noteAPI.getAll();
      setNotes(data.notes || []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load study notes.', 'error');
    } finally {
      setLoadingNotes(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  const handleSaveNote = async (e) => {
    e.preventDefault();
    if (!noteForm.title.trim() || !noteForm.content.trim()) return;
    setSavingNote(true);
    try {
      await noteAPI.create(noteForm);
      showToast('Study note saved!');
      setNoteForm((p) => ({ ...p, title: '', content: '' }));
      fetchNotes();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not save note.', 'error');
    } finally {
      setSavingNote(false);
    }
  };

  const handleDeleteNote = async (id) => {
    try {
      await noteAPI.remove(id);
      showToast('Note deleted.');
      fetchNotes();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete note.', 'error');
    }
  };

  const handleDownloadNotePdf = (note) => {
    const safeName = note.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    downloadPdf(
      `${safeName}.pdf`,
      `${note.subject || 'General'} — ${note.title}`,
      'KIET Deemed-to-be University • Aman Prajapati (MCA III-A)',
      note.content.split('\n')
    );
    showToast(`Downloaded "${safeName}.pdf"`);
  };

  const filteredNotes =
    selectedSubject === 'All'
      ? notes
      : notes.filter((n) => (n.subject || '').toLowerCase().includes(selectedSubject.split(' ')[0].toLowerCase()));

  const totalCredits = courses.reduce((sum, c) => sum + Number(c.credits || 0), 0);
  const weightedSum = courses.reduce(
    (sum, c) => sum + Number(c.credits || 0) * (GRADE_POINTS[c.grade] ?? 0),
    0
  );
  const sgpa = totalCredits > 0 ? (weightedSum / totalCredits).toFixed(2) : '0.00';

  const addCourseRow = () => {
    setCourses((prev) => [
      ...prev,
      { id: Date.now(), name: `Course ${prev.length + 1}`, credits: 3, grade: 'A (8)' },
    ]);
  };

  const updateCourse = (id, field, value) => {
    setCourses((prev) => prev.map((c) => (c.id === id ? { ...c, [field]: value } : c)));
  };

  const removeCourse = (id) => {
    setCourses((prev) => prev.filter((c) => c.id !== id));
  };

  return (
    <div>
      <div className="mb-4">
        <h1 className="h3 fw-bold mb-1">Notes & Resources Hub</h1>
        <p className="text-muted small mb-0">
          Subject-wise revision notes with instant PDF download & Semester SGPA Calculator
        </p>
      </div>

      <div className="row g-4">
        {/* Left: Subject-wise Notes + PDF Export */}
        <div className="col-lg-7">
          <div className="saas-card p-4 mb-4">
            <h2 className="h6 fw-bold mb-3 d-flex align-items-center gap-2">
              <FiBookmark className="text-primary" />
              Create Subject Note
            </h2>
            <form onSubmit={handleSaveNote}>
              <div className="row g-2 mb-2">
                <div className="col-sm-5">
                  <select
                    className="form-select form-select-sm"
                    value={noteForm.subject}
                    onChange={(e) => setNoteForm((p) => ({ ...p, subject: e.target.value }))}
                  >
                    {SUBJECT_OPTIONS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div className="col-sm-5">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Note Title *"
                    required
                    value={noteForm.title}
                    onChange={(e) => setNoteForm((p) => ({ ...p, title: e.target.value }))}
                  />
                </div>
                <div className="col-sm-2">
                  <select
                    className="form-select form-select-sm"
                    aria-label="Note color"
                    value={noteForm.color}
                    onChange={(e) => setNoteForm((p) => ({ ...p, color: e.target.value }))}
                  >
                    <option value="emerald">Green</option>
                    <option value="blue">Blue</option>
                    <option value="amber">Amber</option>
                    <option value="indigo">Indigo</option>
                    <option value="purple">Purple</option>
                  </select>
                </div>
              </div>
              <textarea
                rows={3}
                className="form-control form-control-sm mb-2"
                placeholder="Write formulas, viva points, or lecture summary..."
                required
                value={noteForm.content}
                onChange={(e) => setNoteForm((p) => ({ ...p, content: e.target.value }))}
              />
              <div className="d-flex justify-content-end">
                <button type="submit" className="btn btn-indigo btn-sm px-3" disabled={savingNote}>
                  <FiPlus className="me-1" />
                  {savingNote ? 'Saving...' : 'Save Note'}
                </button>
              </div>
            </form>
          </div>

          {/* Subject Filter Pills */}
          <div className="d-flex flex-wrap gap-2 mb-3">
            {['All', ...SUBJECT_OPTIONS].map((subj) => (
              <button
                key={subj}
                type="button"
                onClick={() => setSelectedSubject(subj)}
                className={`btn btn-sm rounded-pill px-3 ${
                  selectedSubject === subj ? 'btn-indigo' : 'btn-light border'
                }`}
              >
                {subj === 'All' ? 'All Subjects' : subj.split(' ')[0]}
              </button>
            ))}
          </div>

          {loadingNotes ? (
            <LoadingSpinner message="Loading notes..." />
          ) : (
            <div className="row g-3">
              {filteredNotes.map((note) => {
                const palette = NOTE_COLORS[note.color] || NOTE_COLORS.emerald;
                return (
                  <div key={note._id} className="col-md-6">
                    <div
                      className="p-3 rounded-3 h-100 d-flex flex-column"
                      style={{
                        backgroundColor: palette.bg,
                        border: `1px solid ${palette.border}`,
                      }}
                    >
                      <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
                        <span className="badge bg-white text-dark border small">
                          {note.subject || 'General'}
                        </span>
                        <div className="d-flex gap-2">
                          <button
                            type="button"
                            className="btn btn-sm btn-link text-dark p-0"
                            title="Download as PDF"
                            aria-label={`Download ${note.title} as PDF`}
                            onClick={() => handleDownloadNotePdf(note)}
                          >
                            <FiDownload size={14} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-link text-danger p-0"
                            aria-label={`Delete note ${note.title}`}
                            onClick={() => handleDeleteNote(note._id)}
                          >
                            <FiTrash2 size={14} />
                          </button>
                        </div>
                      </div>
                      <h3 className="h6 fw-bold mb-2">{note.title}</h3>
                      <p className="small text-secondary mb-3" style={{ whiteSpace: 'pre-line' }}>
                        {note.content}
                      </p>
                      <button
                        type="button"
                        className="btn btn-sm btn-light border mt-auto align-self-start d-inline-flex align-items-center gap-1"
                        onClick={() => handleDownloadNotePdf(note)}
                      >
                        <FiDownload size={13} /> Download PDF
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: SGPA Calculator */}
        <div className="col-lg-5">
          <div className="saas-card p-4">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h2 className="h6 fw-bold mb-0 d-flex align-items-center gap-2">
                <FiAward className="text-primary" />
                Semester SGPA Calculator
              </h2>
              <button type="button" className="btn btn-sm btn-outline-indigo" onClick={addCourseRow}>
                <FiPlus size={14} className="me-1" />
                Add Course
              </button>
            </div>

            <div
              className="p-3 rounded-3 text-center mb-3"
              style={{ backgroundColor: 'var(--stm-bg-subtle)', border: '1px solid var(--stm-border)' }}
            >
              <div className="text-muted small">Estimated SGPA</div>
              <div className="display-6 fw-bold" style={{ color: 'var(--stm-indigo)' }}>
                {sgpa}
              </div>
              <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                Total Credits: {totalCredits}
              </div>
            </div>

            <div className="d-flex flex-column gap-2">
              {courses.map((course) => (
                <div key={course.id} className="row g-2 align-items-center">
                  <div className="col-5">
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      aria-label="Course name"
                      value={course.name}
                      onChange={(e) => updateCourse(course.id, 'name', e.target.value)}
                    />
                  </div>
                  <div className="col-2">
                    <input
                      type="number"
                      min={1}
                      max={10}
                      className="form-control form-control-sm"
                      aria-label="Credits"
                      value={course.credits}
                      onChange={(e) => updateCourse(course.id, 'credits', e.target.value)}
                    />
                  </div>
                  <div className="col-4">
                    <select
                      className="form-select form-select-sm"
                      aria-label="Grade"
                      value={course.grade}
                      onChange={(e) => updateCourse(course.id, 'grade', e.target.value)}
                    >
                      {Object.keys(GRADE_POINTS).map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-1 text-end">
                    <button
                      type="button"
                      className="btn btn-sm btn-link text-danger p-0"
                      aria-label="Remove course"
                      onClick={() => removeCourse(course.id)}
                    >
                      <FiTrash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudyHubPage;
