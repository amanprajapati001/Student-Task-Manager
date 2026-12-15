import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ProtectedRoute, PublicOnlyRoute } from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';

import LandingPage from './pages/LandingPage';
import RegisterPage from './pages/RegisterPage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import AddTaskPage from './pages/AddTaskPage';
import AllTasksPage from './pages/AllTasksPage';
import CompletedTasksPage from './pages/CompletedTasksPage';
import PendingTasksPage from './pages/PendingTasksPage';
import AttendancePage from './pages/AttendancePage';
import TimetablePage from './pages/TimetablePage';
import StudyHubPage from './pages/StudyHubPage';
import ProfilePage from './pages/ProfilePage';
import { MoodlePage } from './pages/AssignmentsMoodlePage';
import { SubjectsPage, SyllabusPage, PyqPage, StudyPlannerPage } from './pages/AcademicExtraPages';
import { PlacementDashboardPage, CompanyTrackerPage, JobApplicationsPage, EmailsPage } from './pages/CareerPages';
import { SettingsPage } from './pages/CalendarSettingsPages';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            {/* Public Landing */}
            <Route path="/" element={<LandingPage />} />

            {/* Auth Routes */}
            <Route element={<PublicOnlyRoute />}>
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/login" element={<LoginPage />} />
            </Route>

            {/* Protected Dashboard Routes */}
            <Route element={<ProtectedRoute />}>
              <Route element={<DashboardLayout />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/tasks/add" element={<AddTaskPage />} />
                <Route path="/tasks" element={<AllTasksPage />} />
                <Route path="/tasks/completed" element={<CompletedTasksPage />} />
                <Route path="/tasks/pending" element={<PendingTasksPage />} />

                {/* Academics */}
                <Route path="/attendance" element={<AttendancePage />} />
                <Route path="/timetable" element={<TimetablePage />} />
                <Route path="/subjects" element={<SubjectsPage />} />
                <Route path="/syllabus" element={<SyllabusPage />} />
                <Route path="/moodle" element={<MoodlePage />} />
                <Route path="/assignments" element={<Navigate to="/moodle" replace />} />
                <Route path="/pyq" element={<PyqPage />} />
                <Route path="/study-hub" element={<StudyHubPage />} />
                <Route path="/study-planner" element={<StudyPlannerPage />} />

                {/* Career */}
                <Route path="/placements" element={<PlacementDashboardPage />} />
                <Route path="/companies" element={<CompanyTrackerPage />} />
                <Route path="/applications" element={<JobApplicationsPage />} />
                <Route path="/emails" element={<EmailsPage />} />

                {/* Personal */}
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Route>
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
