import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import DashboardLayout from '../layouts/DashboardLayout';
import PublicLayout from '../layouts/PublicLayout';
import ChangePasswordPage from '../pages/account/ChangePasswordPage';
import NotificationsPage from '../pages/account/NotificationsPage';
import ProfilePage from '../pages/account/ProfilePage';
import AdminAuditLogsPage from '../pages/admin/AdminAuditLogsPage';
import AdminCompaniesPage from '../pages/admin/AdminCompaniesPage';
import AdminDashboardPage from '../pages/admin/AdminDashboardPage';
import AdminJobsPage from '../pages/admin/AdminJobsPage';
import AdminUsersPage from '../pages/admin/AdminUsersPage';
import CvFormPage from '../pages/candidate/CvFormPage';
import CvListPage from '../pages/candidate/CvListPage';
import FollowedCompaniesPage from '../pages/candidate/FollowedCompaniesPage';
import MyApplicationsPage from '../pages/candidate/MyApplicationsPage';
import SavedJobsPage from '../pages/candidate/SavedJobsPage';
import ApplicationDetailPage from '../pages/employer/ApplicationDetailPage';
import EmployerApplicationsPage from '../pages/employer/EmployerApplicationsPage';
import EmployerCompanyPage from '../pages/employer/EmployerCompanyPage';
import EmployerDashboardPage from '../pages/employer/EmployerDashboardPage';
import EmployerJobsPage from '../pages/employer/EmployerJobsPage';
import JobFormPage from '../pages/employer/JobFormPage';
import CompaniesPage from '../pages/public/CompaniesPage';
import CompanyDetailPage from '../pages/public/CompanyDetailPage';
import HomePage from '../pages/public/HomePage';
import JobDetailPage from '../pages/public/JobDetailPage';
import JobsPage from '../pages/public/JobsPage';
import LoginPage from '../pages/public/LoginPage';
import RegisterPage from '../pages/public/RegisterPage';
import ProtectedRoute from './ProtectedRoute';

function RoleAwareAccountLayout() {
  const { user } = useAuth();
  return <DashboardLayout role={user?.role || 'CANDIDATE'} />;
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/jobs" element={<JobsPage />} />
          <Route path="/jobs/:id" element={<JobDetailPage />} />
          <Route path="/companies" element={<CompaniesPage />} />
          <Route path="/companies/:id" element={<CompanyDetailPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {/* Shared Account & Notifications (C, E, A) */}
        <Route
          element={
            <ProtectedRoute allowedRoles={['CANDIDATE', 'EMPLOYER', 'ADMIN']}>
              <RoleAwareAccountLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/account/profile" element={<ProfilePage />} />
          <Route path="/account/password" element={<ChangePasswordPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
        </Route>

        {/* Candidate */}
        <Route
          path="/candidate"
          element={
            <ProtectedRoute allowedRoles={['CANDIDATE']}>
              <DashboardLayout role="CANDIDATE" />
            </ProtectedRoute>
          }
        >
          <Route path="cvs" element={<CvListPage />} />
          <Route path="cvs/new" element={<CvFormPage />} />
          <Route path="cvs/:id/edit" element={<CvFormPage />} />
          <Route path="applications" element={<MyApplicationsPage />} />
          <Route path="saved-jobs" element={<SavedJobsPage />} />
          <Route path="followed-companies" element={<FollowedCompaniesPage />} />
        </Route>

        {/* Employer */}
        <Route
          path="/employer"
          element={
            <ProtectedRoute allowedRoles={['EMPLOYER']}>
              <DashboardLayout role="EMPLOYER" />
            </ProtectedRoute>
          }
        >
          <Route index element={<EmployerDashboardPage />} />
          <Route path="company" element={<EmployerCompanyPage />} />
          <Route path="jobs" element={<EmployerJobsPage />} />
          <Route path="jobs/new" element={<JobFormPage />} />
          <Route path="jobs/:id/edit" element={<JobFormPage />} />
          <Route path="jobs/:id/applications" element={<EmployerApplicationsPage />} />
          <Route path="applications" element={<EmployerApplicationsPage />} />
          <Route path="applications/:id" element={<ApplicationDetailPage />} />
        </Route>

        {/* Admin */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <DashboardLayout role="ADMIN" />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboardPage />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="companies" element={<AdminCompaniesPage />} />
          <Route path="jobs" element={<AdminJobsPage />} />
          <Route path="audit-logs" element={<AdminAuditLogsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
