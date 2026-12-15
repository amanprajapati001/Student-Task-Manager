import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FiBookOpen,
  FiClock,
  FiBarChart2,
  FiLayers,
  FiArrowRight,
  FiCalendar,
  FiBookmark,
  FiAward,
  FiZap,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const FEATURES = [
  {
    icon: FiLayers,
    title: 'Academic Task Manager',
    description:
      'Organize Assignments, Projects, Exams, Study goals, and College tasks with smart priority & status filters.',
  },
  {
    icon: FiCalendar,
    title: 'Timetable & 75% Attendance',
    description:
      'Track weekly lectures and mark Present/Absent in one click with automatic 75% attendance alerts.',
  },
  {
    icon: FiBookmark,
    title: 'Study Notes & SGPA Hub',
    description:
      'Save quick subject revision notes, viva cheat sheets, and calculate your semester SGPA instantly.',
  },
  {
    icon: FiClock,
    title: 'Pomodoro Focus Timer',
    description:
      'Built-in 25-minute deep study timer and 5-minute break cycles right inside your dashboard.',
  },
  {
    icon: FiBarChart2,
    title: 'Progress Analytics',
    description:
      'Visual completion ring, category breakdown, and upcoming/overdue deadline alerts at a glance.',
  },
  {
    icon: FiAward,
    title: 'Secure Student Workspace',
    description:
      'JWT authentication with bcrypt password hashing keeps your academic schedule private and synced.',
  },
];

const LandingPage = () => {
  const { isAuthenticated, loginAsDemo } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [demoLoading, setDemoLoading] = useState(false);

  const handleDemo = async () => {
    setDemoLoading(true);
    try {
      await loginAsDemo();
      showToast('Logged in as Aman Prajapati (KIET MCA III-A)!');
      navigate('/dashboard');
    } catch {
      showToast('Could not start demo session. Please try Login.', 'error');
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex flex-column landing-hero-bg">
      {/* Top Navbar */}
      <header className="bg-white bg-opacity-75 border-bottom sticky-top" style={{ backdropFilter: 'blur(10px)' }}>
        <div className="container py-3 d-flex align-items-center justify-content-between">
          <Link to="/" className="d-flex align-items-center gap-2 text-decoration-none">
            <div
              className="rounded-3 d-flex align-items-center justify-content-center"
              style={{
                width: '38px',
                height: '38px',
                backgroundColor: 'var(--stm-sage-pill)',
                color: 'var(--stm-indigo-hover)',
              }}
            >
              <FiBookOpen size={20} />
            </div>
            <span className="fw-bold brand-font fs-5">Student Task Manager</span>
          </Link>

          <div className="d-flex align-items-center gap-2">
            {isAuthenticated ? (
              <Link to="/dashboard" className="btn btn-indigo px-4">
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline-indigo px-3 px-sm-4">
                  Login
                </Link>
                <Link to="/register" className="btn btn-indigo px-3 px-sm-4">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-grow-1">
        <section className="container py-5 my-lg-3">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <span
                className="badge rounded-pill px-3 py-2 mb-3 fw-semibold"
                style={{ backgroundColor: 'var(--stm-sage-pill)', color: 'var(--stm-indigo-hover)' }}
              >
                All-in-One College Productivity Suite
              </span>
              <h1 className="display-5 fw-bold mb-3 lh-sm">
                Everything a College Student Needs,{' '}
                <span style={{ color: 'var(--stm-indigo)' }}>In One Place.</span>
              </h1>
              <p className="lead text-secondary mb-4">
                Manage assignments, track 75% attendance, take quick revision notes, calculate your
                SGPA, and stay focused with a built-in Pomodoro timer — designed for modern
                university students.
              </p>
              <div className="d-flex flex-wrap gap-3">
                <Link
                  to={isAuthenticated ? '/dashboard' : '/register'}
                  className="btn btn-indigo btn-lg px-4 d-inline-flex align-items-center gap-2"
                >
                  Get Started Free
                  <FiArrowRight />
                </Link>
                {!isAuthenticated && (
                  <button
                    type="button"
                    onClick={handleDemo}
                    disabled={demoLoading}
                    className="btn btn-outline-indigo btn-lg px-4 d-inline-flex align-items-center gap-2"
                  >
                    <FiZap size={18} />
                    {demoLoading ? 'Loading Demo...' : 'Try Live Demo'}
                  </button>
                )}
              </div>
              <div className="mt-4 d-flex flex-wrap gap-4 text-muted small">
                <span>✓ Pre-loaded Sample Semester</span>
                <span>✓ Attendance & SGPA Tools</span>
                <span>✓ 100% MERN Full-Stack</span>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="saas-card p-3 bg-white overflow-hidden">
                <img
                  src="/images/hero-student.jpg"
                  alt="Student productivity workspace illustration with laptop, books, and task calendar"
                  className="img-fluid rounded-3 w-100"
                  style={{ objectFit: 'cover', maxHeight: '420px' }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="container py-5">
          <div className="text-center mb-5">
            <h2 className="fw-bold mb-2">Built for Every Part of Campus Life</h2>
            <p className="text-secondary mx-auto" style={{ maxWidth: '580px' }}>
              No need to juggle five different apps. Your tasks, classes, notes, and grades live
              together in one clean SaaS dashboard.
            </p>
          </div>

          <div className="row g-4">
            {FEATURES.map(({ icon: Icon, title, description }) => (
              <div key={title} className="col-md-6 col-lg-4">
                <div className="saas-card saas-card-hover p-4 h-100">
                  <div
                    className="rounded-3 d-inline-flex align-items-center justify-content-center mb-3"
                    style={{
                      width: '46px',
                      height: '46px',
                      backgroundColor: 'var(--stm-sage-soft)',
                      color: 'var(--stm-indigo)',
                    }}
                  >
                    <Icon size={22} />
                  </div>
                  <h3 className="h6 fw-bold mb-2">{title}</h3>
                  <p className="text-secondary small mb-0">{description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Showcase Banner */}
        <section className="container py-4 mb-5">
          <div className="saas-card p-4 p-lg-5 bg-white">
            <div className="row align-items-center g-4">
              <div className="col-md-5">
                <img
                  src="/images/study-focus.jpg"
                  alt="Academic focus illustration with notebook, graduation cap, and progress charts"
                  className="img-fluid rounded-3 w-100"
                  style={{ objectFit: 'cover', maxHeight: '280px' }}
                />
              </div>
              <div className="col-md-7">
                <span
                  className="badge rounded-pill px-3 py-1 mb-2 fw-semibold"
                  style={{ backgroundColor: '#dcfce7', color: '#15803d' }}
                >
                  Ready for Demo & Daily Use
                </span>
                <h2 className="h3 fw-bold mb-3">Never Start with an Empty Screen</h2>
                <p className="text-secondary mb-4">
                  Every new student account comes pre-populated with realistic semester tasks,
                  class timetable subjects, attendance logs, and study notes that you can customize,
                  complete, or replace anytime.
                </p>
                <div className="d-flex flex-wrap gap-2">
                  <Link to="/register" className="btn btn-indigo px-4">
                    Create Your Account
                  </Link>
                  <Link to="/login" className="btn btn-outline-indigo px-4">
                    Sign In
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-white border-top py-4">
        <div className="container d-flex flex-column flex-sm-row align-items-center justify-content-between gap-2 text-muted small">
          <span>Student Task Manager — MCA Final Year Project</span>
          <span>Built with MongoDB, Express, React & Node.js</span>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
