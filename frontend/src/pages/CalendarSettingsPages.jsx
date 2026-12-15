import { useEffect, useState, useCallback } from 'react';
import { FiCalendar, FiSettings, FiCheckCircle, FiInfo } from 'react-icons/fi';
import { taskAPI, assignmentAPI, placementAPI, integrationAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

export const CalendarPage = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const [tRes, aRes, pRes] = await Promise.all([
        taskAPI.getAll(),
        assignmentAPI.getAll(),
        placementAPI.getAll(),
      ]);
      const combined = [
        ...(tRes.data.tasks || []).map((t) => ({ id: t._id, title: t.title, date: t.dueDate, type: 'Task', badge: 'pastel-sage' })),
        ...(aRes.data.assignments || []).map((a) => ({ id: a._id, title: `${a.subjectCode}: ${a.title}`, date: a.deadline, type: 'Assignment', badge: 'pastel-peach' })),
        ...(pRes.data.placements || []).map((p) => ({ id: p._id, title: `${p.company} (${p.status})`, date: p.deadline, type: 'Placement', badge: 'pastel-blue' })),
      ].sort((a, b) => new Date(a.date) - new Date(b.date));
      setEvents(combined);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <LoadingSpinner message="Loading academic calendar..." />;

  return (
    <div>
      <div className="mb-4">
        <h1 className="h3 fw-bold mb-1">Academic & Placement Calendar</h1>
        <p className="text-muted small mb-0">Unified timeline of tasks, Moodle assignments, and placement drives</p>
      </div>
      <div className="row g-3">
        {events.map((ev) => (
          <div key={`${ev.type}-${ev.id}`} className="col-md-6 col-lg-4">
            <div className={`pastel-card ${ev.badge} p-3 h-100`}>
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="badge bg-white text-dark border small">{ev.type}</span>
                <span className="small fw-semibold">
                  <FiCalendar className="me-1" />
                  {new Date(ev.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
              </div>
              <div className="fw-bold small">{ev.title}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const SettingsPage = () => {
  const [status, setStatus] = useState(null);

  useEffect(() => {
    integrationAPI.getStatus().then((r) => setStatus(r.data)).catch(() => {});
  }, []);

  return (
    <div style={{ maxWidth: '820px' }}>
      <div className="mb-4">
        <h1 className="h3 fw-bold mb-1">Settings & Integrations</h1>
        <p className="text-muted small mb-0">Manage official API connections for Cyber Vidya, Moodle, and Gmail</p>
      </div>

      <div className="saas-card p-4 mb-4">
        <h2 className="h6 fw-bold mb-3 d-flex align-items-center gap-2">
          <FiSettings className="text-primary" />
          Official Integration Status
        </h2>
        <div className="d-flex flex-column gap-3">
          {[
            { name: 'Cyber Vidya Attendance', info: status?.cyberVidya },
            { name: 'Moodle Web Services', info: status?.moodle },
            { name: 'Google Gmail OAuth (Read-Only)', info: status?.gmail },
          ].map((item) => (
            <div key={item.name} className="p-3 rounded-3 border d-flex justify-content-between align-items-center">
              <div>
                <div className="fw-bold small">{item.name}</div>
                <div className="text-muted small">{item.info?.mode || 'Manual / CSV Mode'}</div>
              </div>
              <span className={`badge rounded-pill ${item.info?.configured ? 'bg-success-subtle text-success' : 'bg-light text-dark border'}`}>
                {item.info?.configured ? <><FiCheckCircle className="me-1" />Connected</> : <><FiInfo className="me-1" />Manual / CSV</>}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
