import { useEffect, useState, useCallback } from 'react';
import {
  FiAlertTriangle,
  FiCheckCircle,
  FiUpload,
  FiInfo,
  FiCalendar,
  FiClock,
} from 'react-icons/fi';
import { subjectAPI, integrationAPI } from '../services/api';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const calcNeededFor75 = (attended, total) => {
  if (total === 0) return 0;
  if (attended / total >= 0.75) return 0;
  return Math.max(0, Math.ceil((0.75 * total - attended) / 0.25));
};

const calcCanMiss = (attended, total) => {
  if (total === 0) return 0;
  if (attended / total < 0.75) return 0;
  return Math.max(0, Math.floor(attended / 0.75 - total));
};

const AttendancePage = () => {
  const { showToast } = useToast();
  const [subjects, setSubjects] = useState([]);
  const [integration, setIntegration] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('attendance'); // 'attendance' | 'leave'
  const [showImport, setShowImport] = useState(false);
  const [csvText, setCsvText] = useState(
    'Code,Name,Instructor,Attended,Total\nCA206B,Web Development (WD),Ms. Anita (ANI),24,27'
  );
  const [leaveDate, setLeaveDate] = useState(() => new Date().toISOString().split('T')[0]);

  const fetchData = useCallback(async () => {
    try {
      const [subRes, intRes] = await Promise.all([
        subjectAPI.getAll(),
        integrationAPI.getStatus(),
      ]);
      setSubjects(subRes.data.subjects || []);
      setIntegration(intRes.data.cyberVidya);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load attendance.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleCsvImport = async (e) => {
    e.preventDefault();
    const lines = csvText.split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines.length < 2) {
      showToast('Please enter CSV header and at least 1 row.', 'error');
      return;
    }
    const items = lines.slice(1).map((line) => {
      const [code, name, instructor, attended, total] = line.split(',').map((s) => s.trim());
      return {
        code,
        name: name || code,
        instructor,
        attendedClasses: Number(attended) || 0,
        totalClasses: Number(total) || 0,
      };
    });
    try {
      await subjectAPI.importBulk(items);
      showToast(`Synced ${items.length} Cyber Vidya record(s)!`);
      setShowImport(false);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Import failed.', 'error');
    }
  };

  if (loading) return <LoadingSpinner message="Loading Cyber Vidya attendance..." />;

  const totalAttended = subjects.reduce((s, x) => s + x.attendedClasses, 0);
  const totalConducted = subjects.reduce((s, x) => s + x.totalClasses, 0);
  const totalAbsent = Math.max(0, totalConducted - totalAttended);
  const overallPct = totalConducted > 0 ? ((totalAttended / totalConducted) * 100).toFixed(1) : '100.0';
  const overallSafe = Number(overallPct) >= 75;

  // Leave Planner calculations
  const todayName = WEEKDAYS[new Date().getDay()] || 'Monday';
  const leaveDayObj = new Date(leaveDate + 'T00:00:00');
  const leaveWeekday = WEEKDAYS[leaveDayObj.getDay()] || 'Monday';

  const affectedSubjects = subjects
    .map((subj) => {
      const slotsOnDay = (subj.slots || []).filter((slot) => slot.day === leaveWeekday);
      const missedCount = slotsOnDay.length === 0 && subj.day === leaveWeekday ? 1 : slotsOnDay.length;
      return { subj, missedCount };
    })
    .filter((item) => item.missedCount > 0);

  const totalMissedOnDay = affectedSubjects.reduce((s, x) => s + x.missedCount, 0);
  const afterOverall =
    totalConducted + totalMissedOnDay > 0
      ? ((totalAttended / (totalConducted + totalMissedOnDay)) * 100).toFixed(1)
      : '100.0';

  return (
    <div>
      <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">Attendance & Leave Planner</h1>
          <p className="text-muted small mb-0">
            KIET MCA III-A • 75% Minimum Requirement • Cyber Vidya Synced Status
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline-indigo btn-sm px-3 py-2 d-inline-flex align-items-center gap-2 align-self-start"
          onClick={() => setShowImport((v) => !v)}
        >
          <FiUpload size={15} />
          Sync Cyber Vidya CSV
        </button>
      </div>

      {/* Tabs: Attendance vs Leave Planner */}
      <div className="d-flex gap-2 mb-4">
        <button
          type="button"
          onClick={() => setActiveTab('attendance')}
          className={`btn btn-sm rounded-pill px-4 ${activeTab === 'attendance' ? 'btn-indigo' : 'btn-light border'}`}
        >
          Cyber Vidya Attendance
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('leave')}
          className={`btn btn-sm rounded-pill px-4 ${activeTab === 'leave' ? 'btn-indigo' : 'btn-light border'}`}
        >
          Leave Planner
        </button>
      </div>

      {/* Cyber Vidya Integration Banner */}
      <div className="saas-card p-3 mb-4 d-flex flex-wrap align-items-center justify-content-between gap-2">
        <div className="d-flex align-items-center gap-2 small">
          <FiInfo className="text-primary flex-shrink-0" size={17} />
          <span>
            <strong>Cyber Vidya Status:</strong>{' '}
            {integration?.configured
              ? 'Official Cyber Vidya API Connected — Today’s attendance syncs automatically.'
              : 'Synced from Cyber Vidya CSV / Portal Snapshot (Official API key can be added in .env; manual clicking disabled).'}
          </span>
        </div>
        <span className="badge bg-light text-dark border">Today: {todayName}</span>
      </div>

      {showImport && (
        <div className="saas-card p-4 mb-4">
          <h2 className="h6 fw-bold mb-2">Import Cyber Vidya Attendance CSV</h2>
          <p className="text-muted small mb-2">Format: <code>Code,Name,Instructor,Attended,Total</code></p>
          <form onSubmit={handleCsvImport}>
            <textarea
              rows={4}
              className="form-control font-monospace small mb-3"
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
            />
            <div className="d-flex justify-content-end gap-2">
              <button type="button" className="btn btn-light border btn-sm" onClick={() => setShowImport(false)}>Cancel</button>
              <button type="submit" className="btn btn-indigo btn-sm px-3">Import & Sync</button>
            </div>
          </form>
        </div>
      )}

      {/* Overall Summary Cards */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <div className="pastel-card pastel-sage p-3">
            <div className="text-muted small">Overall Attendance</div>
            <div className={`h3 fw-bold mb-0 ${overallSafe ? 'text-success' : 'text-danger'}`}>{overallPct}%</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="pastel-card pastel-blue p-3">
            <div className="text-muted small">Total Conducted</div>
            <div className="h3 fw-bold mb-0">{totalConducted}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="pastel-card pastel-lavender p-3">
            <div className="text-muted small">Attended Lectures</div>
            <div className="h3 fw-bold mb-0">{totalAttended}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="pastel-card pastel-peach p-3">
            <div className="text-muted small">Absent Lectures</div>
            <div className="h3 fw-bold mb-0">{totalAbsent}</div>
          </div>
        </div>
      </div>

      {activeTab === 'attendance' ? (
        <div className="saas-card p-3 p-md-4">
          <h2 className="h6 fw-bold mb-3">Subject-Wise Attendance & Today&apos;s Cyber Vidya Status</h2>
          <div className="table-wrapper" tabIndex={0} role="region" aria-label="Subject attendance">
            <table className="stm-table">
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Attended / Total</th>
                  <th>Percentage</th>
                  <th>75% Projection</th>
                  <th>Today&apos;s Cyber Vidya</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {subjects.map((s) => {
                  const pct = s.totalClasses > 0 ? Math.round((s.attendedClasses / s.totalClasses) * 100) : 100;
                  const safe = pct >= 75;
                  const need = calcNeededFor75(s.attendedClasses, s.totalClasses);
                  const canMiss = calcCanMiss(s.attendedClasses, s.totalClasses);
                  const hasClassToday = (s.slots || []).some((sl) => sl.day === todayName);
                  const latestHistory = s.attendanceHistory?.[s.attendanceHistory.length - 1];
                  const isTodayMarked =
                    latestHistory &&
                    new Date(latestHistory.date).toDateString() === new Date().toDateString();

                  return (
                    <tr key={s._id}>
                      <td data-label="Subject">
                        <div className="fw-semibold">{s.name}</div>
                        <div className="text-muted small">{s.code} • {s.instructor}</div>
                      </td>
                      <td data-label="Attended / Total" className="fw-medium">
                        {s.attendedClasses} / {s.totalClasses}
                      </td>
                      <td data-label="Percentage">
                        <div className="d-flex align-items-center gap-2" style={{ minWidth: '110px' }}>
                          <div className="progress flex-grow-1" style={{ height: '7px' }}>
                            <div
                              className={`progress-bar ${safe ? 'bg-success' : 'bg-danger'}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="fw-bold small">{pct}%</span>
                        </div>
                      </td>
                      <td data-label="75% Projection" className="small">
                        {safe ? (
                          <span className="text-success">Can miss {canMiss} class(es)</span>
                        ) : (
                          <span className="text-danger fw-semibold">Attend next {need} class(es)</span>
                        )}
                      </td>
                      <td data-label="Today's Cyber Vidya">
                        {!hasClassToday ? (
                          <span className="badge bg-light text-muted border">No Lecture Today</span>
                        ) : isTodayMarked ? (
                          <span className={`badge rounded-pill ${latestHistory.status === 'present' ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'}`}>
                            {latestHistory.status === 'present' ? 'Marked Present' : 'Marked Absent'}
                          </span>
                        ) : (
                          <span className="badge bg-warning-subtle text-warning-emphasis rounded-pill d-inline-flex align-items-center gap-1">
                            <FiClock size={12} /> Not Marked Yet
                          </span>
                        )}
                      </td>
                      <td data-label="Status">
                        {safe ? (
                          <span className="badge rounded-pill bg-success-subtle text-success d-inline-flex align-items-center gap-1">
                            <FiCheckCircle size={12} /> Safe
                          </span>
                        ) : (
                          <span className="badge rounded-pill bg-danger-subtle text-danger d-inline-flex align-items-center gap-1">
                            <FiAlertTriangle size={12} /> Warning
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* LEAVE PLANNER TAB */
        <div className="row g-4">
          <div className="col-md-4">
            <div className="saas-card p-4 h-100">
              <label htmlFor="leave-date" className="form-label fw-bold small d-flex align-items-center gap-2">
                <FiCalendar className="text-primary" />
                Select Planned Leave Date
              </label>
              <input
                id="leave-date"
                type="date"
                className="form-control mb-3"
                value={leaveDate}
                onChange={(e) => setLeaveDate(e.target.value)}
              />
              <div className="p-3 rounded-3 pastel-sage small mb-3">
                <div><strong>Day:</strong> {leaveWeekday}</div>
                <div><strong>Lectures Missed:</strong> {totalMissedOnDay}</div>
              </div>
              <div className="row g-2">
                <div className="col-6">
                  <div className="pastel-card pastel-blue p-2 text-center">
                    <div className="text-muted" style={{ fontSize: '0.72rem' }}>Before Leave</div>
                    <div className="h5 fw-bold mb-0">{overallPct}%</div>
                  </div>
                </div>
                <div className="col-6">
                  <div className={`pastel-card ${Number(afterOverall) >= 75 ? 'pastel-sage' : 'pastel-peach'} p-2 text-center`}>
                    <div className="text-muted" style={{ fontSize: '0.72rem' }}>After Leave</div>
                    <div className={`h5 fw-bold mb-0 ${Number(afterOverall) < 75 ? 'text-danger' : 'text-success'}`}>
                      {afterOverall}%
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-md-8">
            <div className="saas-card p-4 h-100">
              <h2 className="h6 fw-bold mb-3">Impact on {leaveWeekday}&apos;s Subjects</h2>
              {affectedSubjects.length === 0 ? (
                <div className="text-muted small py-3">
                  No scheduled lectures on {leaveWeekday} — 0% attendance impact!
                </div>
              ) : (
                <div className="table-wrapper">
                  <table className="stm-table">
                    <thead>
                      <tr>
                        <th>Subject</th>
                        <th>Missed</th>
                        <th>Before</th>
                        <th>After</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {affectedSubjects.map(({ subj, missedCount }) => {
                        const before = subj.totalClasses > 0 ? ((subj.attendedClasses / subj.totalClasses) * 100).toFixed(1) : '100.0';
                        const after =
                          subj.totalClasses + missedCount > 0
                            ? ((subj.attendedClasses / (subj.totalClasses + missedCount)) * 100).toFixed(1)
                            : '100.0';
                        const safe = Number(after) >= 75;
                        return (
                          <tr key={subj._id}>
                            <td data-label="Subject" className="fw-semibold">{subj.name}</td>
                            <td data-label="Missed">{missedCount}</td>
                            <td data-label="Before">{before}%</td>
                            <td data-label="After" className={`fw-bold ${safe ? 'text-success' : 'text-danger'}`}>{after}%</td>
                            <td data-label="Status">
                              <span className={`badge rounded-pill ${safe ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'}`}>
                                {safe ? 'Safe' : 'Below 75%!'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendancePage;
