import { useEffect, useState, useCallback } from 'react';
import {
  FiBriefcase,
  FiPlus,
  FiTrash2,
  FiMail,
  FiCheckCircle,
  FiInfo,
  FiTrendingUp,
  FiAward,
} from 'react-icons/fi';
import { placementAPI, emailAPI, integrationAPI } from '../services/api';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';

const STATUSES = ['Wishlist', 'Applied', 'Online Test', 'Interview', 'Offer', 'Rejected'];

const VISITING_COMPANIES = [
  {
    company: 'TCS Digital',
    role: 'Software Developer (MCA)',
    packageLpa: '7.0 LPA',
    eligibility: '60% throughout, No active backlogs',
    rounds: 'Aptitude + Advanced Coding + Technical + HR',
    location: 'Noida / Pan-India',
  },
  {
    company: 'Accenture',
    role: 'Associate Software Engineer',
    packageLpa: '4.6 LPA',
    eligibility: '6.5+ CGPA, All MCA branches',
    rounds: 'Cognitive + Coding + Communication + Interview',
    location: 'Gurugram / Bengaluru',
  },
  {
    company: 'Capgemini',
    role: 'Full Stack Trainee (MERN)',
    packageLpa: '5.75 LPA',
    eligibility: '60% in 10th, 12th, Graduation & MCA',
    rounds: 'Pseudocode + Coding + Spoken English + Tech Interview',
    location: 'Noida / Pune',
  },
  {
    company: 'Cognizant GenC Next',
    role: 'Programmer Analyst',
    packageLpa: '6.75 LPA',
    eligibility: '7.0+ CGPA, Strong DSA & SQL',
    rounds: 'Skill Assessment + Technical Interview',
    location: 'Chennai / Noida',
  },
];

// 1. PLACEMENT DASHBOARD PAGE
export const PlacementDashboardPage = () => {
  const [placements, setPlacements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [readiness, setReadiness] = useState([
    { id: 1, label: 'Updated ATS Resume (with TaskFlow MERN Project)', done: true },
    { id: 2, label: '150+ DSA Problems (Arrays, Trees, Graphs, DP)', done: true },
    { id: 3, label: 'Core CS Subjects (DBMS, OS, CN, OOPS)', done: false },
    { id: 4, label: 'Mock HR & GD Practice (HS301P CE)', done: false },
  ]);

  useEffect(() => {
    placementAPI
      .getAll()
      .then((r) => setPlacements(r.data.placements || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner message="Loading Placement Dashboard..." />;

  const interviews = placements.filter((p) => p.status === 'Interview').length;
  const offers = placements.filter((p) => p.status === 'Offer').length;
  const readyPct = Math.round((readiness.filter((r) => r.done).length / readiness.length) * 100);

  return (
    <div>
      <div className="mb-4">
        <h1 className="h3 fw-bold mb-1">Placement Dashboard — Aman Prajapati</h1>
        <p className="text-muted small mb-0">
          KIET Placement Cell Readiness, Eligibility & Drive Overview
        </p>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <div className="pastel-card pastel-sage p-3">
            <div className="text-muted small">Current CGPA</div>
            <div className="h3 fw-bold mb-0">8.45</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="pastel-card pastel-blue p-3">
            <div className="text-muted small">Active Applications</div>
            <div className="h3 fw-bold mb-0">{placements.length}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="pastel-card pastel-peach p-3">
            <div className="text-muted small">Interviews</div>
            <div className="h3 fw-bold mb-0">{interviews}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="pastel-card pastel-lavender p-3">
            <div className="text-muted small">Offers Received</div>
            <div className="h3 fw-bold mb-0">{offers}</div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-6">
          <div className="saas-card p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h2 className="h6 fw-bold mb-0 d-flex align-items-center gap-2">
                <FiAward className="text-primary" /> Placement Readiness Checklist
              </h2>
              <span className="badge bg-success-subtle text-success">{readyPct}% Ready</span>
            </div>
            <div className="progress mb-3" style={{ height: '7px' }}>
              <div className="progress-bar bg-success" style={{ width: `${readyPct}%` }} />
            </div>
            <div className="d-flex flex-column gap-2">
              {readiness.map((item) => (
                <label key={item.id} className="d-flex align-items-center gap-2 small" style={{ cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    className="form-check-input mt-0"
                    checked={item.done}
                    onChange={() =>
                      setReadiness((prev) =>
                        prev.map((x) => (x.id === item.id ? { ...x, done: !x.done } : x))
                      )
                    }
                  />
                  <span className={item.done ? 'text-decoration-line-through text-muted' : ''}>
                    {item.label}
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="saas-card p-4 h-100">
            <h2 className="h6 fw-bold mb-3 d-flex align-items-center gap-2">
              <FiTrendingUp className="text-primary" /> Active Drive Highlights
            </h2>
            <div className="d-flex flex-column gap-2">
              {placements.map((p) => (
                <div key={p._id} className="p-3 rounded-3 pastel-sage d-flex justify-content-between align-items-center">
                  <div>
                    <div className="fw-bold small">{p.company} — {p.role}</div>
                    <div className="text-muted" style={{ fontSize: '0.75rem' }}>{p.packageLpa} • {p.location}</div>
                  </div>
                  <span className="badge bg-white text-dark border">{p.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// 2. COMPANY TRACKER PAGE
export const CompanyTrackerPage = () => {
  const { showToast } = useToast();
  const [search, setSearch] = useState('');

  const handleTrackCompany = async (comp) => {
    try {
      await placementAPI.create({
        company: comp.company,
        role: comp.role,
        packageLpa: comp.packageLpa,
        location: comp.location,
        status: 'Applied',
        notes: `Rounds: ${comp.rounds}`,
      });
      showToast(`Added ${comp.company} to Job Applications!`);
    } catch {
      showToast('Could not add company.', 'error');
    }
  };

  const filtered = VISITING_COMPANIES.filter((c) =>
    c.company.toLowerCase().includes(search.toLowerCase()) ||
    c.role.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">Company Tracker</h1>
          <p className="text-muted small mb-0">Explore campus-visiting companies, eligibility criteria, and interview rounds</p>
        </div>
        <input
          type="search"
          className="form-control form-control-sm"
          style={{ width: '240px' }}
          placeholder="Search companies..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="row g-4">
        {filtered.map((c) => (
          <div key={c.company} className="col-md-6">
            <div className="saas-card saas-card-hover p-4 h-100 d-flex flex-column">
              <div className="d-flex justify-content-between align-items-start mb-2">
                <div>
                  <h2 className="h5 fw-bold mb-0">{c.company}</h2>
                  <div className="text-muted small">{c.role}</div>
                </div>
                <span className="badge pastel-sage text-dark border fw-bold">{c.packageLpa}</span>
              </div>
              <div className="small text-secondary mb-1"><strong>Eligibility:</strong> {c.eligibility}</div>
              <div className="small text-secondary mb-1"><strong>Selection Rounds:</strong> {c.rounds}</div>
              <div className="small text-muted mb-3"><strong>Location:</strong> {c.location}</div>
              <button
                type="button"
                className="btn btn-outline-indigo btn-sm mt-auto align-self-start"
                onClick={() => handleTrackCompany(c)}
              >
                <FiPlus className="me-1" /> Apply & Track
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// 3. JOB APPLICATIONS PAGE
export const JobApplicationsPage = () => {
  const { showToast } = useToast();
  const [placements, setPlacements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    company: '',
    role: 'Software Developer',
    packageLpa: '6.5 LPA',
    location: 'Noida',
    status: 'Applied',
    notes: '',
  });

  const load = useCallback(async () => {
    try {
      const { data } = await placementAPI.getAll();
      setPlacements(data.placements || []);
    } catch {
      showToast('Failed to load applications.', 'error');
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
      await placementAPI.create(form);
      showToast('Job application added!');
      setForm({ company: '', role: 'Software Developer', packageLpa: '6.5 LPA', location: 'Noida', status: 'Applied', notes: '' });
      setShowAdd(false);
      load();
    } catch {
      showToast('Could not add application.', 'error');
    }
  };

  const handleStatusChange = async (id, status) => {
    await placementAPI.update(id, { status });
    showToast(`Application updated to ${status}`);
    load();
  };

  const handleDelete = async (id) => {
    await placementAPI.remove(id);
    showToast('Application removed.');
    load();
  };

  if (loading) return <LoadingSpinner message="Loading your job applications..." />;

  const filtered = statusFilter === 'All' ? placements : placements.filter((p) => p.status === statusFilter);

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">My Job Applications</h1>
          <p className="text-muted small mb-0">Manage your submitted applications, online tests, and interview stages</p>
        </div>
        <button type="button" className="btn btn-indigo btn-sm px-3" onClick={() => setShowAdd((v) => !v)}>
          <FiPlus className="me-1" /> New Application
        </button>
      </div>

      <div className="d-flex flex-wrap gap-2 mb-4">
        {['All', ...STATUSES].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatusFilter(s)}
            className={`btn btn-sm rounded-pill px-3 ${statusFilter === s ? 'btn-indigo' : 'btn-light border'}`}
          >
            {s}
          </button>
        ))}
      </div>

      {showAdd && (
        <div className="saas-card p-4 mb-4">
          <form onSubmit={handleAdd} className="row g-3">
            <div className="col-md-4">
              <input className="form-control" placeholder="Company Name *" required value={form.company} onChange={(e) => setForm((p) => ({ ...p, company: e.target.value }))} />
            </div>
            <div className="col-md-4">
              <input className="form-control" placeholder="Role *" required value={form.role} onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))} />
            </div>
            <div className="col-md-2">
              <input className="form-control" placeholder="CTC (LPA)" value={form.packageLpa} onChange={(e) => setForm((p) => ({ ...p, packageLpa: e.target.value }))} />
            </div>
            <div className="col-md-2">
              <select className="form-select" value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}>
                {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="col-12 d-flex justify-content-end gap-2">
              <button type="button" className="btn btn-light border btn-sm" onClick={() => setShowAdd(false)}>Cancel</button>
              <button type="submit" className="btn btn-indigo btn-sm px-3">Save</button>
            </div>
          </form>
        </div>
      )}

      <div className="saas-card p-4">
        <div className="table-wrapper">
          <table className="stm-table">
            <thead>
              <tr>
                <th>Company</th>
                <th>Role</th>
                <th>Package</th>
                <th>Stage</th>
                <th className="text-end">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p._id}>
                  <td data-label="Company" className="fw-bold"><FiBriefcase className="me-2 text-primary" />{p.company}</td>
                  <td data-label="Role">{p.role}</td>
                  <td data-label="Package">{p.packageLpa}</td>
                  <td data-label="Stage">
                    <select
                      className="form-select form-select-sm"
                      style={{ width: '140px' }}
                      value={p.status}
                      onChange={(e) => handleStatusChange(p._id, e.target.value)}
                    >
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td data-label="Action" className="text-end">
                    <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(p._id)} aria-label="Delete">
                      <FiTrash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// 4. PLACEMENT EMAILS PAGE
export const EmailsPage = () => {
  const { showToast } = useToast();
  const [emails, setEmails] = useState([]);
  const [gmailStatus, setGmailStatus] = useState(null);
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const [eRes, iRes] = await Promise.all([emailAPI.getAll(), integrationAPI.getStatus()]);
      setEmails(eRes.data.emails || []);
      setGmailStatus(iRes.data.gmail);
    } catch {
      showToast('Failed to load emails.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleConfirm = async (id) => {
    try {
      const { data } = await emailAPI.confirm(id);
      showToast(data.message);
      load();
    } catch {
      showToast('Could not confirm email details.', 'error');
    }
  };

  if (loading) return <LoadingSpinner message="Loading classified emails..." />;

  const categories = ['All', 'College', 'Assignments', 'Placements', 'Interviews', 'Important', 'General'];
  const filtered = category === 'All' ? emails : emails.filter((e) => e.category === category);

  return (
    <div>
      <div className="mb-4">
        <h1 className="h3 fw-bold mb-1">Placement & College Emails (Gmail Sync)</h1>
        <p className="text-muted small mb-0">
          Smart classification & confirmation before saving extracted assignment/placement deadlines
        </p>
      </div>

      <div className="saas-card p-3 mb-4 d-flex flex-wrap align-items-center justify-content-between gap-2">
        <div className="d-flex align-items-center gap-2 small">
          <FiInfo className="text-primary flex-shrink-0" size={17} />
          <span>
            <strong>Google Gmail API (Read-Only OAuth):</strong>{' '}
            {gmailStatus?.configured
              ? 'Official OAuth Configured'
              : 'Configure GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET in backend/.env for live Gmail sync. Showing saved college & placement alerts.'}
          </span>
        </div>
      </div>

      <div className="d-flex flex-wrap gap-2 mb-4">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`btn btn-sm rounded-pill px-3 ${category === cat ? 'btn-indigo' : 'btn-light border'}`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="d-flex flex-column gap-3">
        {filtered.map((em) => (
          <div key={em._id} className="saas-card p-4">
            <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
              <div>
                <span className="badge pastel-sage text-dark border me-2">{em.category}</span>
                <span className="text-muted small"><FiMail className="me-1" />{em.sender}</span>
              </div>
              {em.confirmed ? (
                <span className="badge bg-success-subtle text-success rounded-pill">
                  <FiCheckCircle className="me-1" /> Confirmed & Saved
                </span>
              ) : (
                <button type="button" className="btn btn-sm btn-indigo" onClick={() => handleConfirm(em._id)}>
                  Confirm & Save to Moodle
                </button>
              )}
            </div>
            <h2 className="h6 fw-bold mb-1">{em.subject}</h2>
            <p className="text-muted small mb-2">{em.snippet}</p>
            {em.extractedDetails?.assignmentName && (
              <div className="p-2 rounded-3 pastel-blue small">
                <strong>Extracted:</strong> {em.extractedDetails.assignmentName} •{' '}
                {em.extractedDetails.subjectName} • Due: {em.extractedDetails.deadline} •{' '}
                File: {em.extractedDetails.requiredFile}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
