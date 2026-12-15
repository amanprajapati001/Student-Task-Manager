import { useEffect, useState, useCallback } from 'react';
import { FiCalendar, FiAlertTriangle, FiCheckCircle } from 'react-icons/fi';
import { subjectAPI } from '../services/api';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const LeavePlannerPage = () => {
  const { showToast } = useToast();
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);

  const fetchSubjects = useCallback(async () => {
    try {
      const { data } = await subjectAPI.getAll();
      setSubjects(data.subjects || []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load subjects.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchSubjects();
  }, [fetchSubjects]);

  if (loading) return <LoadingSpinner message="Loading Leave Planner..." />;

  const dayObj = new Date(selectedDate + 'T00:00:00');
  const weekday = WEEKDAYS[dayObj.getDay()] || 'Monday';

  // Count how many slots each subject has on the selected weekday
  const affectedSubjects = subjects
    .map((subj) => {
      const slotsOnDay = (subj.slots || []).filter((slot) => slot.day === weekday);
      const fallbackCount = slotsOnDay.length === 0 && subj.day === weekday ? 1 : slotsOnDay.length;
      return { subj, missedCount: fallbackCount, slotsOnDay };
    })
    .filter((item) => item.missedCount > 0);

  const totalAttended = subjects.reduce((s, x) => s + x.attendedClasses, 0);
  const totalConducted = subjects.reduce((s, x) => s + x.totalClasses, 0);
  const totalMissedOnDay = affectedSubjects.reduce((s, x) => s + x.missedCount, 0);

  const beforeOverall = totalConducted > 0 ? ((totalAttended / totalConducted) * 100).toFixed(1) : '100.0';
  const afterOverall =
    totalConducted + totalMissedOnDay > 0
      ? ((totalAttended / (totalConducted + totalMissedOnDay)) * 100).toFixed(1)
      : '100.0';

  return (
    <div>
      <div className="mb-4">
        <h1 className="h3 fw-bold mb-1">Leave Planner & Attendance Impact</h1>
        <p className="text-muted small mb-0">
          Select any date to simulate missing that day&apos;s KIET MCA III-A lectures before taking leave
        </p>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-md-5">
          <div className="saas-card p-4 h-100">
            <label htmlFor="leave-date" className="form-label fw-bold small d-flex align-items-center gap-2">
              <FiCalendar className="text-primary" />
              Select Planned Leave Date
            </label>
            <input
              id="leave-date"
              type="date"
              className="form-control mb-3"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
            <div className="p-3 rounded-3 pastel-sage small">
              <div><strong>Selected Day:</strong> {weekday}</div>
              <div><strong>Scheduled Lectures Missed:</strong> {totalMissedOnDay}</div>
            </div>
          </div>
        </div>

        <div className="col-md-7">
          <div className="saas-card p-4 h-100 d-flex flex-column justify-content-center">
            <h2 className="h6 fw-bold mb-3">Overall Attendance Impact</h2>
            <div className="row g-3">
              <div className="col-6">
                <div className="pastel-card pastel-blue p-3 text-center">
                  <div className="text-muted small">Before Leave</div>
                  <div className="h2 fw-bold mb-0">{beforeOverall}%</div>
                </div>
              </div>
              <div className="col-6">
                <div className={`pastel-card ${Number(afterOverall) >= 75 ? 'pastel-sage' : 'pastel-peach'} p-3 text-center`}>
                  <div className="text-muted small">After Leave</div>
                  <div className={`h2 fw-bold mb-0 ${Number(afterOverall) < 75 ? 'text-danger' : 'text-success'}`}>
                    {afterOverall}%
                  </div>
                </div>
              </div>
            </div>
            {Number(afterOverall) < 75 && (
              <div className="alert alert-danger mt-3 mb-0 py-2 small d-flex align-items-center gap-2">
                <FiAlertTriangle />
                Warning: Taking leave on {weekday} drops your overall attendance below 75%!
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="saas-card p-4">
        <h2 className="h6 fw-bold mb-3">Affected Subjects on {weekday}</h2>
        {affectedSubjects.length === 0 ? (
          <div className="text-muted small py-3">
            No scheduled lectures on {weekday} — safe to take leave with 0% attendance impact!
          </div>
        ) : (
          <div className="table-wrapper" tabIndex={0} role="region" aria-label="Affected subjects">
            <table className="stm-table">
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Lectures Missed</th>
                  <th>Before Leave</th>
                  <th>After Leave</th>
                  <th>Impact Status</th>
                </tr>
              </thead>
              <tbody>
                {affectedSubjects.map(({ subj, missedCount }) => {
                  const before =
                    subj.totalClasses > 0
                      ? ((subj.attendedClasses / subj.totalClasses) * 100).toFixed(1)
                      : '100.0';
                  const after =
                    subj.totalClasses + missedCount > 0
                      ? ((subj.attendedClasses / (subj.totalClasses + missedCount)) * 100).toFixed(1)
                      : '100.0';
                  const safe = Number(after) >= 75;

                  return (
                    <tr key={subj._id}>
                      <td data-label="Subject">
                        <div className="fw-semibold">{subj.name}</div>
                        <div className="text-muted small">{subj.code}</div>
                      </td>
                      <td data-label="Lectures Missed">{missedCount}</td>
                      <td data-label="Before Leave">{before}%</td>
                      <td data-label="After Leave" className={`fw-bold ${safe ? 'text-success' : 'text-danger'}`}>
                        {after}%
                      </td>
                      <td data-label="Status">
                        {safe ? (
                          <span className="badge bg-success-subtle text-success rounded-pill d-inline-flex align-items-center gap-1">
                            <FiCheckCircle size={12} /> Safe (&ge;75%)
                          </span>
                        ) : (
                          <span className="badge bg-danger-subtle text-danger rounded-pill d-inline-flex align-items-center gap-1">
                            <FiAlertTriangle size={12} /> Drops Below 75%
                          </span>
                        )}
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
  );
};

export default LeavePlannerPage;
