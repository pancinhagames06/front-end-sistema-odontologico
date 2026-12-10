import { useParams, useNavigate } from 'react-router-dom';
import { PatientIdentityCard } from '../components/patients/PatientIdentityCard.jsx';
import { ReportForm } from '../components/reports/ReportForm.jsx';
import { BackLink } from '../components/ui/Breadcrumb.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useData } from '../hooks/useData.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { PatientNotAvailable } from './PatientDetailsPage.jsx';
import { canDentistCreateReportFor } from '../utils/reportAccess.js';

// Tela "Cliente — Novo relatório" (ação do profissional).
export default function CreateReportPage() {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { patients, createReport } = useData();
  const patient = patients.find((p) => p.id === patientId);
  const allowed = canDentistCreateReportFor(user, patient);
  usePageTitle(allowed ? 'Novo relatório' : 'Paciente indisponível');

  if (!allowed) return <PatientNotAvailable />;

  const listPath = `/pacientes/${patient.id}/relatorios`;

  // Paciente = o da rota já validada; dentista e clínica = conta autenticada (feito na camada de dados).
  function handleSubmit(values) {
    const result = createReport(user, patient.id, values);
    if (result.ok) {
      navigate(`/relatorios/${result.report.id}`, { state: { saved: true } });
    }
    return result;
  }

  return (
    <>
      <BackLink to={listPath}>Relatórios do cliente</BackLink>
      <header className="mb-8">
        <h1 className="text-[1.75rem] leading-tight font-semibold tracking-tight text-ink sm:text-3xl">Novo relatório</h1>
        <p className="mt-2 text-base text-muted">Registre as informações do atendimento deste cliente.</p>
      </header>
      <div className="space-y-6">
        <PatientIdentityCard patient={patient} />
        <ReportForm onSubmit={handleSubmit} onCancel={() => navigate(listPath)} />
      </div>
    </>
  );
}
