import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { HomeRedirect, PublicOnly, RequireAuth, RequireRole } from './guards.jsx';
import { LoadingState } from '../components/ui/EmptyState.jsx';

// Páginas carregadas sob demanda (o estado de carregamento é o fallback do Suspense).
const LoginPage = lazy(() => import('../pages/LoginPage.jsx'));
const CompanySignupPage = lazy(() => import('../pages/CompanySignupPage.jsx'));
const HomePage = lazy(() => import('../pages/HomePage.jsx'));
const PatientsPage = lazy(() => import('../pages/PatientsPage.jsx'));
const PatientDetailsPage = lazy(() => import('../pages/PatientDetailsPage.jsx'));
const PatientAnamnesisPage = lazy(() => import('../pages/PatientAnamnesisPage.jsx'));
const PatientReportsPage = lazy(() => import('../pages/PatientReportsPage.jsx'));
const CreateReportPage = lazy(() => import('../pages/CreateReportPage.jsx'));
const ReportDetailsPage = lazy(() => import('../pages/ReportDetailsPage.jsx'));
const EditReportPage = lazy(() => import('../pages/EditReportPage.jsx'));
const ProceduresPage = lazy(() => import('../pages/ProceduresPage.jsx'));
const CreateProcedurePage = lazy(() => import('../pages/CreateProcedurePage.jsx'));
const ProcedureDetailsPage = lazy(() => import('../pages/ProcedureDetailsPage.jsx'));
const ClientDashboardPage = lazy(() => import('../pages/ClientDashboardPage.jsx'));
const ClientReportsPage = lazy(() => import('../pages/ClientReportsPage.jsx'));
const ClientReportDetailsPage = lazy(() => import('../pages/ClientReportDetailsPage.jsx'));
const AdminDashboardPage = lazy(() => import('../pages/AdminDashboardPage.jsx'));
const AdminUsersPage = lazy(() => import('../pages/AdminUsersPage.jsx'));
const AdminPatientsPage = lazy(() => import('../pages/AdminPatientsPage.jsx'));
const AdminReportsPage = lazy(() => import('../pages/AdminReportsPage.jsx'));
const SettingsPage = lazy(() => import('../pages/SettingsPage.jsx'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage.jsx'));

const DENTIST = ['dentist'];
const CLIENT = ['client'];
const ADMIN = ['admin'];

export function AppRoutes() {
  return (
    <Suspense fallback={<LoadingState fullScreen />}>
      <Routes>
        <Route path="/login" element={<PublicOnly><LoginPage /></PublicOnly>} />
        <Route path="/cadastro-clinica" element={<PublicOnly><CompanySignupPage /></PublicOnly>} />

        <Route element={<RequireAuth />}>
          <Route path="/" element={<HomeRedirect />} />

          <Route element={<RequireRole roles={DENTIST} />}>
            <Route path="/inicio" element={<HomePage />} />
            <Route path="/pacientes" element={<PatientsPage />} />
            <Route path="/pacientes/:patientId" element={<PatientDetailsPage />} />
            <Route path="/pacientes/:patientId/anamnese" element={<PatientAnamnesisPage />} />
            <Route path="/pacientes/:patientId/relatorios" element={<PatientReportsPage />} />
            <Route path="/pacientes/:patientId/relatorios/novo" element={<CreateReportPage />} />
            <Route path="/pacientes/:patientId/procedimentos/novo" element={<CreateProcedurePage />} />
            <Route path="/procedimentos" element={<ProceduresPage />} />
            <Route path="/procedimentos/:procedureId" element={<ProcedureDetailsPage />} />
            <Route path="/relatorios/:reportId" element={<ReportDetailsPage />} />
            <Route path="/relatorios/:reportId/editar" element={<EditReportPage />} />
          </Route>

          <Route element={<RequireRole roles={CLIENT} />}>
            <Route path="/cliente" element={<ClientDashboardPage />} />
            <Route path="/cliente/relatorios" element={<ClientReportsPage />} />
            <Route path="/cliente/relatorios/:reportId" element={<ClientReportDetailsPage />} />
          </Route>

          <Route element={<RequireRole roles={ADMIN} />}>
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/admin/usuarios" element={<AdminUsersPage />} />
            <Route path="/admin/pacientes" element={<AdminPatientsPage />} />
            <Route path="/admin/relatorios" element={<AdminReportsPage />} />
          </Route>

          <Route path="/configuracoes" element={<SettingsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
