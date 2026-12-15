import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  FiCheckCircle,
  FiClock,
  FiLoader,
  FiLayers,
  FiPlus,
  FiArrowRight,
  FiCalendar,
  FiBookmark,
  FiPlay,
  FiPause,
  FiList,
} from 'react-icons/fi';
import { motion } from 'framer-motion';
import { useToast } from '../context/ToastContext';
import { taskAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { MotionReveal } from '../components/MotionPage';
import { getDeadlineMeta } from '../components/TaskBadges';

const DOT_COLORS = ['#45825b', '#3b82f6', '#f59e0b', '#8b5cf6'];

const DashboardPage = () => {
  const { showToast } = useToast();
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    pending: 0,
    inProgress: 0,
    overdue: 0,
    completionRate: 0,
  });
  const [loading, setLoading] = useState(true);

  // Compact inline Pomodoro state for the "Start Focus Session" / "Focus Timer" card
  const [focusRunning, setFocusRunning] = useState(false);
  const [focusSeconds, setFocusSeconds] = useState(25 * 60);

  const fetchDashboardData = useCallback(async () => {
    try {
      const { data } = await taskAPI.getAll({ sort: 'dueDate_asc' });
      setTasks(data.tasks || []);
      setStats(
        data.stats || {
          total: 0,
          completed: 0,
          pending: 0,
          inProgress: 0,
          overdue: 0,
          completionRate: 0,
        }
      );
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load dashboard data.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  useEffect(() => {
    if (!focusRunning) return undefined;
    const timer = setInterval(() => {
      setFocusSeconds((prev) => {
        if (prev <= 1) {
          setFocusRunning(false);
          showToast('25-minute focus session complete! Great job.', 'info');
          return 25 * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [focusRunning, showToast]);

  if (loading) {
    return <LoadingSpinner message="Loading your dashboard..." />;
  }

  const upcomingTasks = tasks.filter((t) => t.status !== 'Completed').slice(0, 4);
  const pendingPct = stats.total ? Math.round((stats.pending / stats.total) * 100) : 0;
  const inProgressPct = stats.total ? Math.round((stats.inProgress / stats.total) * 100) : 0;

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (stats.completionRate / 100) * circumference;

  const focusMins = String(Math.floor(focusSeconds / 60)).padStart(2, '0');
  const focusSecs = String(focusSeconds % 60).padStart(2, '0');

  const metricCards = [
    {
      label: 'Total Tasks',
      value: stats.total,
      pct: stats.total > 0 ? 100 : 0,
      tintClass: 'pastel-sage',
      iconBg: '#dce8de',
      iconColor: '#2d553c',
      barColor: '#45825b',
      icon: FiLayers,
    },
    {
      label: 'Completed',
      value: stats.completed,
      pct: stats.completionRate,
      tintClass: 'pastel-blue',
      iconBg: '#dbeafe',
      iconColor: '#2563eb',
      barColor: '#3b82f6',
      icon: FiCheckCircle,
    },
    {
      label: 'Pending',
      value: stats.pending,
      pct: pendingPct,
      tintClass: 'pastel-peach',
      iconBg: '#ffedd5',
      iconColor: '#ea580c',
      barColor: '#f97316',
      icon: FiClock,
    },
    {
      label: 'In Progress',
      value: stats.inProgress,
      pct: inProgressPct,
      tintClass: 'pastel-lavender',
      iconBg: '#ede9fe',
      iconColor: '#7c3aed',
      barColor: '#8b5cf6',
      icon: FiLoader,
    },
  ];

  return (
    <div>
      {/* Subtitle matching reference */}
      <p className="text-muted small mb-4">
        KIET Deemed-to-be University • MCA Semester III (Section A • Room A-201) — You&apos;re doing great!
      </p>

      <div className="row g-4">
        {/* LEFT COLUMN */}
        <div className="col-xl-8 d-flex flex-column gap-4">
          {/* Today's Reminder Hero Card */}
          <MotionReveal>
          <div
            className="p-4 p-md-4 position-relative overflow-hidden"
            style={{
              borderRadius: '20px',
              background: 'linear-gradient(120deg, #dce8dd 0%, #e9f2ea 55%, #f4f8f4 100%)',
              border: '1px solid #d5e3d7',
              minHeight: '195px',
            }}
          >
            <div className="row align-items-center g-3 position-relative" style={{ zIndex: 2 }}>
              <div className="col-md-8">
                <div
                  className="text-uppercase fw-semibold mb-2"
                  style={{ fontSize: '0.72rem', letterSpacing: '0.06em', color: '#4c6654' }}
                >
                  Today&apos;s Reminder
                </div>
                <h1 className="h2 fw-bold mb-3 lh-sm" style={{ color: '#1a261f', maxWidth: '410px' }}>
                  A focused mind leads to a brighter semester.
                </h1>
                <div className="d-flex flex-wrap align-items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setFocusRunning((r) => !r)}
                    className="btn bg-white rounded-pill px-4 py-2 fw-semibold shadow-sm d-inline-flex align-items-center gap-2"
                    style={{ color: '#1a261f', fontSize: '0.88rem' }}
                  >
                    {focusRunning ? <FiPause size={15} /> : <FiPlay size={15} />}
                    {focusRunning ? `Focus Running (${focusMins}:${focusSecs})` : 'Start Focus Session'}
                  </button>
                  <Link
                    to="/tasks/add"
                    className="btn btn-indigo rounded-pill px-3 py-2 fw-semibold d-inline-flex align-items-center gap-1"
                    style={{ fontSize: '0.86rem' }}
                  >
                    <FiPlus size={15} />
                    Add Task
                  </Link>
                </div>
              </div>

              <div className="col-md-4 d-none d-md-flex flex-column align-items-end justify-content-between">
                <div
                  className="fst-italic fw-medium mb-2"
                  style={{ color: '#4c6654', fontSize: '0.95rem' }}
                >
                  You Got This ♡
                </div>
                <img
                  src="/images/study-focus.jpg"
                  alt="Study focus visual"
                  className="rounded-4 shadow-sm"
                  style={{ width: '155px', height: '115px', objectFit: 'cover' }}
                />
              </div>
            </div>
          </div>
          </MotionReveal>

          {/* Your Daily Academics (4 Pastel Cards) */}
          <MotionReveal delay={0.08}>
          <div>
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h2 className="h6 fw-bold mb-0">Your Daily Academics</h2>
              <Link
                to="/tasks"
                className="small fw-medium text-decoration-none"
                style={{ color: 'var(--stm-text-secondary)' }}
              >
                View All
              </Link>
            </div>

            <div className="row g-3">
              {metricCards.map(
                ({ label, value, pct, tintClass, iconBg, iconColor, barColor, icon: Icon }) => (
                  <div key={label} className="col-6 col-sm-3">
                    <div className={`pastel-card ${tintClass} p-3 h-100 d-flex flex-column`}>
                      <div
                        className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                        style={{ width: '38px', height: '38px', backgroundColor: iconBg, color: iconColor }}
                      >
                        <Icon size={18} />
                      </div>

                      <div className="h4 fw-bold mb-0">{value}</div>
                      <div className="text-muted small mb-3">{label}</div>

                      <div className="mt-auto d-flex align-items-center gap-2">
                        <div className="progress flex-grow-1 bg-white" style={{ height: '6px' }}>
                          <motion.div
                            className="progress-bar"
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{ duration: 0.65, ease: 'easeOut' }}
                            style={{ backgroundColor: barColor, borderRadius: '999px' }}
                          />
                        </div>
                        <span className="text-muted" style={{ fontSize: '0.72rem' }}>
                          {pct}%
                        </span>
                      </div>
                    </div>
                  </div>
                )
              )}
            </div>
          </div>
          </MotionReveal>

          {/* Recommended for You (3 Clean Cards) */}
          <MotionReveal delay={0.14}>
          <div>
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h2 className="h6 fw-bold mb-0">Recommended for You</h2>
              <Link
                to="/study-hub"
                className="small fw-medium text-decoration-none"
                style={{ color: 'var(--stm-text-secondary)' }}
              >
                See All
              </Link>
            </div>

            <div className="row g-3">
              <div className="col-md-4">
                <div className="saas-card saas-card-hover p-2 h-100 d-flex flex-column">
                  <img
                    src="/images/hero-student.jpg"
                    alt="Deep Focus Timer"
                    className="rounded-3 w-100 mb-2"
                    style={{ height: '92px', objectFit: 'cover' }}
                  />
                  <div className="px-2 pb-2 d-flex align-items-center justify-content-between mt-auto">
                    <div>
                      <div className="fw-bold small">Focus Timer</div>
                      <div className="text-muted" style={{ fontSize: '0.73rem' }}>
                        {focusRunning ? `${focusMins}:${focusSecs} left` : '25 mins — Deep study'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFocusRunning((r) => !r)}
                      className="btn btn-sm rounded-circle d-flex align-items-center justify-content-center"
                      style={{
                        width: '30px',
                        height: '30px',
                        backgroundColor: 'var(--stm-text-primary)',
                        color: '#fff',
                      }}
                      aria-label={focusRunning ? 'Pause focus timer' : 'Start focus timer'}
                    >
                      {focusRunning ? <FiPause size={13} /> : <FiPlay size={13} />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="col-md-4">
                <Link to="/timetable" className="text-decoration-none text-dark">
                  <div className="saas-card saas-card-hover p-2 h-100 d-flex flex-column">
                    <img
                      src="/images/study-focus.jpg"
                      alt="Class Timetable and Attendance"
                      className="rounded-3 w-100 mb-2"
                      style={{ height: '92px', objectFit: 'cover' }}
                    />
                    <div className="px-2 pb-2 d-flex align-items-center justify-content-between mt-auto">
                      <div>
                        <div className="fw-bold small">75% Attendance</div>
                        <div className="text-muted" style={{ fontSize: '0.73rem' }}>
                          Track lectures & schedule
                        </div>
                      </div>
                      <span className="text-muted">
                        <FiArrowRight size={16} />
                      </span>
                    </div>
                  </div>
                </Link>
              </div>

              <div className="col-md-4">
                <Link to="/study-hub" className="text-decoration-none text-dark">
                  <div className="saas-card saas-card-hover p-2 h-100 d-flex flex-column">
                    <div
                      className="rounded-3 w-100 mb-2 d-flex align-items-center justify-content-center"
                      style={{
                        height: '92px',
                        background: 'linear-gradient(135deg, #dce8dd, #edf5fd)',
                        color: '#2d553c',
                      }}
                    >
                      <FiBookmark size={28} />
                    </div>
                    <div className="px-2 pb-2 d-flex align-items-center justify-content-between mt-auto">
                      <div>
                        <div className="fw-bold small">Notes & SGPA</div>
                        <div className="text-muted" style={{ fontSize: '0.73rem' }}>
                          Viva notes & grade calc
                        </div>
                      </div>
                      <span className="text-muted">
                        <FiArrowRight size={16} />
                      </span>
                    </div>
                  </div>
                </Link>
              </div>
            </div>
          </div>
          </MotionReveal>
        </div>

        {/* RIGHT COLUMN */}
        <div className="col-xl-4 d-flex flex-column gap-4">
          {/* Today's Progress Card */}
          <MotionReveal delay={0.1}>
          <div className="pastel-card pastel-sage p-4">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h2 className="h6 fw-bold mb-0">Today&apos;s Progress</h2>
              <Link
                to="/tasks"
                className="small fw-medium text-decoration-none"
                style={{ color: 'var(--stm-text-secondary)' }}
              >
                View Details
              </Link>
            </div>

            <div className="d-flex align-items-center gap-3">
              <div className="position-relative d-inline-flex align-items-center justify-content-center flex-shrink-0">
                <svg
                  width="112"
                  height="112"
                  viewBox="0 0 112 112"
                  aria-label={`Completion rate ${stats.completionRate}%`}
                >
                  <circle cx="56" cy="56" r={radius} fill="none" stroke="#d3e3d5" strokeWidth="10" />
                  <circle
                    cx="56"
                    cy="56"
                    r={radius}
                    fill="none"
                    stroke="var(--stm-indigo)"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    transform="rotate(-90 56 56)"
                    style={{ transition: 'stroke-dashoffset 0.45s ease' }}
                  />
                </svg>
                <div className="position-absolute text-center">
                  <div className="h5 fw-bold mb-0">{stats.completionRate}%</div>
                </div>
              </div>

              <div>
                <div className="fw-bold small mb-1">
                  {stats.completionRate >= 50 ? "You're on track!" : 'Keep building momentum!'}
                </div>
                <p className="text-muted small mb-0">
                  {stats.overdue > 0
                    ? `${stats.overdue} overdue task(s) need attention.`
                    : 'Keep going to reach your semester goals.'}
                </p>
              </div>
            </div>
          </div>
          </MotionReveal>

          {/* Quick Actions (2x2 Pastel Grid) */}
          <div>
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h2 className="h6 fw-bold mb-0">Quick Actions</h2>
              <Link
                to="/tasks"
                className="small fw-medium text-decoration-none"
                style={{ color: 'var(--stm-text-secondary)' }}
              >
                See All
              </Link>
            </div>

            <div className="row g-2">
              <div className="col-6">
                <Link to="/tasks/add" className="text-decoration-none text-dark">
                  <div className="pastel-card pastel-sage p-3 d-flex align-items-center gap-2">
                    <span
                      className="rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0"
                      style={{ width: '32px', height: '32px', backgroundColor: '#dce8de', color: '#2d553c' }}
                    >
                      <FiPlus size={16} />
                    </span>
                    <span className="fw-semibold small">Add Task</span>
                  </div>
                </Link>
              </div>

              <div className="col-6">
                <Link to="/timetable" className="text-decoration-none text-dark">
                  <div className="pastel-card pastel-peach p-3 d-flex align-items-center gap-2">
                    <span
                      className="rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0"
                      style={{ width: '32px', height: '32px', backgroundColor: '#ffedd5', color: '#ea580c' }}
                    >
                      <FiCalendar size={15} />
                    </span>
                    <span className="fw-semibold small">Timetable</span>
                  </div>
                </Link>
              </div>

              <div className="col-6">
                <Link to="/study-hub" className="text-decoration-none text-dark">
                  <div className="pastel-card pastel-blue p-3 d-flex align-items-center gap-2">
                    <span
                      className="rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0"
                      style={{ width: '32px', height: '32px', backgroundColor: '#dbeafe', color: '#2563eb' }}
                    >
                      <FiBookmark size={15} />
                    </span>
                    <span className="fw-semibold small">Study Notes</span>
                  </div>
                </Link>
              </div>

              <div className="col-6">
                <Link to="/tasks" className="text-decoration-none text-dark">
                  <div className="pastel-card pastel-lavender p-3 d-flex align-items-center gap-2">
                    <span
                      className="rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0"
                      style={{ width: '32px', height: '32px', backgroundColor: '#ede9fe', color: '#7c3aed' }}
                    >
                      <FiList size={15} />
                    </span>
                    <span className="fw-semibold small">All Tasks</span>
                  </div>
                </Link>
              </div>
            </div>
          </div>

          {/* Upcoming Timeline + Quote Card */}
          <div className="mt-auto">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h2 className="h6 fw-bold mb-0">Upcoming</h2>
              <Link
                to="/tasks/pending"
                className="small fw-medium text-decoration-none"
                style={{ color: 'var(--stm-text-secondary)' }}
              >
                View All
              </Link>
            </div>

            <div className="row g-2 align-items-stretch">
              <div className="col-8">
                {upcomingTasks.length === 0 ? (
                  <div className="text-muted small py-3">All tasks completed!</div>
                ) : (
                  <div className="d-flex flex-column gap-2">
                    {upcomingTasks.map((task, idx) => {
                      const meta = getDeadlineMeta(task.dueDate, task.status);
                      return (
                        <Link
                          key={task._id}
                          to="/tasks/pending"
                          className="d-flex align-items-center gap-2 text-decoration-none text-dark py-1"
                        >
                          <span
                            className="rounded-circle flex-shrink-0"
                            style={{
                              width: '8px',
                              height: '8px',
                              backgroundColor: DOT_COLORS[idx % DOT_COLORS.length],
                            }}
                          />
                          <span
                            className="text-muted flex-shrink-0"
                            style={{ fontSize: '0.73rem', minWidth: '62px' }}
                          >
                            {meta.formatted.replace(/,\s*\d{4}$/, '')}
                          </span>
                          <span className="small fw-medium text-truncate">{task.title}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="col-4">
                <div className="pastel-card pastel-sage p-3 h-100 d-flex flex-column justify-content-center">
                  <div className="fw-bold mb-1" style={{ color: 'var(--stm-indigo)', fontSize: '1.1rem' }}>
                    &ldquo;
                  </div>
                  <div className="small fw-medium lh-sm" style={{ color: '#2d4536', fontSize: '0.78rem' }}>
                    Progress, not perfection.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
