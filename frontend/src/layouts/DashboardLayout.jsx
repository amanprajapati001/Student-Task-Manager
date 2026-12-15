import { useState } from 'react';
import { NavLink, Outlet, useNavigate, Link, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import {
  FiHome,
  FiList,
  FiCalendar,
  FiCheckSquare,
  FiClock,
  FiBook,
  FiLayers,
  FiFileText,
  FiGlobe,
  FiArchive,
  FiBookmark,
  FiCompass,
  FiBriefcase,
  FiTrendingUp,
  FiSend,
  FiMail,
  FiUser,
  FiSettings,
  FiLogOut,
  FiMenu,
  FiX,
  FiSearch,
  FiBookOpen,
  FiBell,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { MotionPage } from '../components/MotionPage';

const SIDEBAR_SECTIONS = [
  {
    title: 'DASHBOARD',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: FiHome },
      { to: '/tasks', label: 'My Tasks', icon: FiList, end: true },
    ],
  },
  {
    title: 'ACADEMICS',
    items: [
      { to: '/attendance', label: 'Attendance', icon: FiCheckSquare },
      { to: '/timetable', label: 'Timetable', icon: FiLayers },
      { to: '/subjects', label: 'My Subjects', icon: FiBook },
      { to: '/syllabus', label: 'Syllabus', icon: FiFileText },
      { to: '/moodle', label: 'Moodle', icon: FiGlobe },
      { to: '/pyq', label: 'Previous Year Papers', icon: FiArchive },
      { to: '/study-hub', label: 'Notes & Resources', icon: FiBookmark },
      { to: '/study-planner', label: 'Study Planner', icon: FiCompass },
    ],
  },
  {
    title: 'CAREER',
    items: [
      { to: '/placements', label: 'Placement Dashboard', icon: FiTrendingUp },
      { to: '/companies', label: 'Company Tracker', icon: FiBriefcase },
      { to: '/applications', label: 'Job Applications', icon: FiSend },
      { to: '/emails', label: 'Placement Emails', icon: FiMail },
    ],
  },
  {
    title: 'PERSONAL',
    items: [
      { to: '/profile', label: 'Profile', icon: FiUser },
      { to: '/settings', label: 'Settings', icon: FiSettings },
    ],
  },
];

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
};

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState('');

  const handleLogout = () => {
    logout();
    showToast('You have been logged out.', 'info');
    navigate('/login');
  };

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const query = quickSearch.trim();
    if (query) {
      navigate(`/tasks?search=${encodeURIComponent(query)}`);
    } else {
      navigate('/tasks');
    }
    setMobileMenuOpen(false);
  };

  const firstName = user?.name?.split(' ')[0] || 'Aman';

  const renderSidebarContent = (onNavigate) => (
    <>
      <Link
        to="/dashboard"
        onClick={onNavigate}
        className="d-flex align-items-center gap-2 text-decoration-none px-2 py-2 mb-3"
      >
        <div
          className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
          style={{
            width: '38px',
            height: '38px',
            backgroundColor: 'var(--stm-sage-pill)',
            color: 'var(--stm-indigo-hover)',
          }}
        >
          <FiBookOpen size={19} />
        </div>
        <div>
          <div className="fw-bold brand-font lh-1" style={{ fontSize: '1.05rem' }}>
            TaskFlow
          </div>
          <div className="text-muted" style={{ fontSize: '0.68rem' }}>
            KIET MCA III-A • Academic Hub
          </div>
        </div>
      </Link>

      <div className="flex-grow-1 overflow-y-auto pe-1" style={{ scrollbarWidth: 'thin' }}>
        {SIDEBAR_SECTIONS.map((section) => (
          <div key={section.title} className="mb-3">
            <div
              className="px-2 mb-1 fw-bold text-uppercase"
              style={{ fontSize: '0.66rem', letterSpacing: '0.07em', color: 'var(--stm-text-muted)' }}
            >
              {section.title}
            </div>
            <nav className="d-flex flex-column gap-1" aria-label={section.title}>
              {section.items.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={onNavigate}
                  className={({ isActive }) => `sidebar-nav-link ${isActive ? 'active' : ''}`}
                >
                  <Icon size={16} />
                  <span className="text-truncate">{label}</span>
                </NavLink>
              ))}
            </nav>
          </div>
        ))}
      </div>

      <div className="pt-2 border-top mt-2">
        <button
          type="button"
          onClick={handleLogout}
          className="sidebar-nav-link w-100 border-0 bg-transparent text-danger"
        >
          <FiLogOut size={16} />
          <span>Logout</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="dashboard-shell">
      {/* Desktop Sticky Sidebar */}
      <aside className="sidebar-desktop d-none d-lg-flex p-3">{renderSidebarContent()}</aside>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="d-lg-none position-fixed top-0 start-0 w-100 h-100"
          style={{ zIndex: 1050, backgroundColor: 'rgba(26, 38, 31, 0.42)' }}
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="h-100 p-3 d-flex flex-column shadow-lg"
            style={{ width: '275px', backgroundColor: 'var(--stm-bg-sidebar)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="d-flex justify-content-end mb-1">
              <button
                type="button"
                className="btn btn-sm btn-light"
                aria-label="Close navigation menu"
                onClick={() => setMobileMenuOpen(false)}
              >
                <FiX size={18} />
              </button>
            </div>
            {renderSidebarContent(() => setMobileMenuOpen(false))}
          </div>
        </div>
      )}

      {/* Main Scrollable Content Area */}
      <div className="dashboard-main">
        <header className="topbar px-3 px-lg-4 pt-3 pb-2 border-bottom">
          <div className="d-flex align-items-center justify-content-between gap-3">
            <div className="d-flex align-items-center gap-3">
              <button
                type="button"
                className="btn btn-light border d-lg-none"
                aria-label="Open navigation menu"
                onClick={() => setMobileMenuOpen(true)}
              >
                <FiMenu size={20} />
              </button>

              <div>
                <div className="text-muted small lh-1 mb-1">{getGreeting()},</div>
                <div className="h4 fw-bold mb-0 d-flex align-items-center gap-2">
                  <span>{user?.name || 'Aman Prajapati'}</span>
                  <span aria-hidden="true">☀️</span>
                </div>
              </div>
            </div>

            <div className="d-flex align-items-center gap-3">
              <form onSubmit={handleQuickSearch} className="d-none d-md-block">
                <div className="pill-search">
                  <input
                    type="search"
                    placeholder="Search anything..."
                    aria-label="Search tasks"
                    enterKeyHint="search"
                    value={quickSearch}
                    onChange={(e) => setQuickSearch(e.target.value)}
                  />
                  <FiSearch size={16} className="text-muted flex-shrink-0" />
                </div>
              </form>

              <Link
                to="/emails"
                className="btn btn-light rounded-circle position-relative p-2 border-0"
                style={{ backgroundColor: '#f3f5f3' }}
                aria-label="View important emails and deadlines"
                title="Important Emails & Alerts"
              >
                <FiBell size={18} className="text-dark" />
                <span
                  className="position-absolute top-0 end-0 translate-middle-y rounded-circle bg-danger"
                  style={{ width: '8px', height: '8px', marginTop: '8px', marginRight: '4px' }}
                />
              </Link>

              <Link
                to="/profile"
                className="text-decoration-none d-flex align-items-center gap-2"
                title={`${user?.name || firstName} (${user?.email || ''})`}
              >
                <img
                  src="/images/aman-avatar.jpg"
                  alt={user?.name || 'Aman Prajapati'}
                  className="rounded-circle shadow-sm border"
                  style={{ width: '40px', height: '40px', objectFit: 'cover' }}
                />
              </Link>
            </div>
          </div>
        </header>

        <main className="px-3 px-lg-4 pb-5 pt-3 flex-grow-1">
          <div className="container-fluid px-0" style={{ maxWidth: '1340px' }}>
            <AnimatePresence mode="wait">
              <MotionPage key={location.pathname}>
                <Outlet />
              </MotionPage>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
