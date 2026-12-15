import { useEffect, useState, useCallback } from 'react';
import { FiGlobe, FiPlus, FiCheckCircle, FiClock, FiTrash2, FiUpload, FiInfo } from 'react-icons/fi';
import { assignmentAPI, integrationAPI } from '../services/api';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';

const AssignmentsMoodleView = ({ isMoodle = false }) => {
  const { showToast } = useToast();
  const [assignments, setAssignments] = useState([]);
  const [moodleStatus, setMoodleStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [showCsv, setShowCsv] = useState(false);

  const [form, setForm] = useState({
    subjectCode: 'CA206B',
    subjectName: 'Web Development (WD)',
    title: '',
    instructions: '',
    requiredFormat: 'PDF',
    deadline: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0],
  });
  const [csvText, setCsvText] = useState(
    'SubjectCode,SubjectName,Title,RequiredFormat,Deadline\nCA205L,Analysis & Design of Algorithm,Graph Lab Sheet,PDF,2026-12-22'
  );

  const fetchAll = useCallback(async () => {
    try {
      const [aRes, iRes] = await Promise.all([
        assignmentAPI.getAll(),
        integrationAPI.getStatus(),
      ]);
      setAssignments(aRes.data.assignments || []);
      setMoodleStatus(iRes.data.moodle);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load assignments.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await assignmentAPI.create({ ...form, source: isMoodle ? 'Moodle' : 'Manual' });
      showToast('Assignment added!');
      setForm((p) => ({ ...p, title: '', instructions: '' }));
      setShowAdd(false);
      fetchAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not add assignment.', 'error');
    }
  };

  const handleImportCsv = async (e) => {
    e.preventDefault();
    const lines = csvText.split('\n').map((l) => l.trim()).filter(Boolean).slice(1);
    const items = lines.map((l) => {
      const [subjectCode, subjectName, title, requiredFormat, deadline] = l.split(',').map((s) => s.trim());
      return { subjectCode, subjectName, title, requiredFormat, deadline };
    });
    try {
      await assignmentAPI.importBulk(items);
      showToast(`Imported ${items.length} assignment(s)!`);
      setShowCsv(false);
      fetchAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'CSV import failed.', 'error');
    }
  };

  const handleToggle = async (id) => {
    try {
      await assignmentAPI.toggle(id);
      showToast('Submission status updated!');
      fetchAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Update failed.', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await assignmentAPI.remove(id);
      showToast('Assignment removed.');
      fetchAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed.', 'error');
    }
  };

  if (loading) return <LoadingSpinner message="Loading Moodle & Assignments..." />;

  const pending = assignments.filter((a) => a.status === 'Pending');
  const submitted = assignments.filter((a) => a.status === 'Submitted');

  return (
    <div>
      <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">
            {isMoodle ? 'Moodle Coursework & Submissions' : 'Assignments Tracker'}
          </h1>
          <p className="text-muted small mb-0">
            Track pending submissions, required file formats, and last dates across all KIET MCA courses
          </p>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <button type="button" className="btn btn-light border btn-sm px-3" onClick={() => setShowCsv((v) => !v)}>
            <FiUpload className="me-1" /> Import CSV
          </button>
          <button type="button" className="btn btn-indigo btn-sm px-3" onClick={() => setShowAdd((v) => !v)}>
            <FiPlus className="me-1" /> Add Assignment
          </button>
        </div>
      </div>

      {isMoodle && (
        <div className="saas-card p-3 mb-4 d-flex flex-wrap align-items-center justify-content-between gap-2">
          <div className="d-flex align-items-center gap-2 small">
            <FiGlobe className="text-primary flex-shrink-0" size={17} />
            <span>
              <strong>Moodle Web Services API:</strong>{' '}
              {moodleStatus?.configured
                ? 'Official Moodle API Connected'
                : 'Official Moodle token not configured in .env — using Manual Entry & CSV Import (no fake live Moodle data).'}
            </span>
          </div>
          <span className="badge bg-light text-dark border">
            <FiInfo className="me-1" /> {pending.length} Pending
          </span>
        </div>
      )}

      {showAdd && (
        <div className="saas-card p-4 mb-4">
          <h2 className="h6 fw-bold mb-3">Add New Assignment</h2>
          <form onSubmit={handleCreate} className="row g-3">
            <div className="col-md-3">
              <label className="form-label small fw-medium">Subject Code</label>
              <input
                type="text"
                className="form-control"
                value={form.subjectCode}
                onChange={(e) => setForm((p) => ({ ...p, subjectCode: e.target.value }))}
              />
            </div>
            <div className="col-md-5">
              <label className="form-label small fw-medium">Subject Name *</label>
              <input
                type="text"
                className="form-control"
                required
                value={form.subjectName}
                onChange={(e) => setForm((p) => ({ ...p, subjectName: e.target.value }))}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-medium">Required File Format</label>
              <input
                type="text"
                className="form-control"
                value={form.requiredFormat}
                onChange={(e) => setForm((p) => ({ ...p, requiredFormat: e.target.value }))}
              />
            </div>
            <div className="col-md-8">
              <label className="form-label small fw-medium">Assignment Title *</label>
              <input
                type="text"
                className="form-control"
                required
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-medium">Last Date *</label>
              <input
                type="date"
                className="form-control"
                required
                value={form.deadline}
                onChange={(e) => setForm((p) => ({ ...p, deadline: e.target.value }))}
              />
            </div>
            <div className="col-12">
              <label className="form-label small fw-medium">Instructions</label>
              <input
                type="text"
                className="form-control"
                value={form.instructions}
                onChange={(e) => setForm((p) => ({ ...p, instructions: e.target.value }))}
              />
            </div>
            <div className="col-12 d-flex justify-content-end gap-2">
              <button type="button" className="btn btn-light border btn-sm" onClick={() => setShowAdd(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-indigo btn-sm px-4">
                Save Assignment
              </button>
            </div>
          </form>
        </div>
      )}

      {showCsv && (
        <div className="saas-card p-4 mb-4">
          <h2 className="h6 fw-bold mb-2">Import Assignments via CSV</h2>
          <form onSubmit={handleImportCsv}>
            <textarea
              rows={3}
              className="form-control font-monospace small mb-2"
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
            />
            <button type="submit" className="btn btn-indigo btn-sm">Import CSV</button>
          </form>
        </div>
      )}

      {/* Pending Submissions Section */}
      <div className="saas-card p-4 mb-4">
        <h2 className="h6 fw-bold mb-3 d-flex align-items-center gap-2">
          <FiClock className="text-warning" />
          Pending Submissions ({pending.length})
        </h2>
        {pending.length === 0 ? (
          <div className="text-muted small">All assignments submitted!</div>
        ) : (
          <div className="row g-3">
            {pending.map((a) => (
              <div key={a._id} className="col-md-6">
                <div className="pastel-card pastel-peach p-3 h-100 d-flex flex-column">
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
                    <span className="badge bg-white text-dark border small">
                      {a.subjectCode} • {a.subjectName}
                    </span>
                    <span className="badge bg-warning-subtle text-warning-emphasis small">
                      Format: {a.requiredFormat}
                    </span>
                  </div>
                  <div className="fw-bold mt-1">{a.title}</div>
                  {a.instructions && <div className="text-muted small mt-1">{a.instructions}</div>}
                  <div className="mt-auto pt-3 d-flex justify-content-between align-items-center">
                    <span className="small fw-semibold text-danger">
                      Due: {new Date(a.deadline).toLocaleDateString()}
                    </span>
                    <div className="d-flex gap-1">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-success"
                        onClick={() => handleToggle(a._id)}
                      >
                        <FiCheckCircle className="me-1" /> Mark Submitted
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDelete(a._id)}
                        aria-label="Delete assignment"
                      >
                        <FiTrash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Submission History */}
      <div className="saas-card p-4">
        <h2 className="h6 fw-bold mb-3 d-flex align-items-center gap-2">
          <FiCheckCircle className="text-success" />
          Submission History ({submitted.length})
        </h2>
        {submitted.length === 0 ? (
          <div className="text-muted small">No submissions recorded yet.</div>
        ) : (
          <div className="table-wrapper">
            <table className="stm-table">
              <thead>
                <tr>
                  <th>Assignment</th>
                  <th>Subject</th>
                  <th>Format</th>
                  <th>Status</th>
                  <th className="text-end">Action</th>
                </tr>
              </thead>
              <tbody>
                {submitted.map((a) => (
                  <tr key={a._id}>
                    <td data-label="Assignment" className="fw-semibold">{a.title}</td>
                    <td data-label="Subject">{a.subjectName}</td>
                    <td data-label="Format">{a.requiredFormat}</td>
                    <td data-label="Status">
                      <span className="badge bg-success-subtle text-success rounded-pill">Submitted</span>
                    </td>
                    <td data-label="Action" className="text-end">
                      <button type="button" className="btn btn-sm btn-light border" onClick={() => handleToggle(a._id)}>
                        Reopen
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export const AssignmentsPage = () => <AssignmentsMoodleView isMoodle={false} />;
export const MoodlePage = () => <AssignmentsMoodleView isMoodle={true} />;
