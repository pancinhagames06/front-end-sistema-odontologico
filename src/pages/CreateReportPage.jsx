import { useMemo } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { PatientIdentityCard } from '../components/patients/PatientIdentityCard.jsx';
import { ReportForm } from '../components/reports/ReportForm.jsx';
import { BackLink } from '../components/ui/Breadcrumb.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useData } from '../hooks/useData.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { PatientNotAvailable } from './PatientDetailsPage.jsx';
import { canDentistAddReportToProcedure, canDentistCreateReportFor } from '../utils/reportAccess.js';
import { sortProcedures } from '../utils/procedures.js';

// Tela "Cliente — Novo relatório" (ação do profissional).
// ?procedimento=<id> já seleciona o procedimento (botão "Novo relatório" na tela do procedimento).
export default function CreateReportPage() {
  const { patientId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { patients, procedures, createReport } = useData();
  const patient = patients.find((p) => p.id === patientId);
  const allowed = canDentistCreateReportFor(user, patient);
  usePageTitle(allowed ? 'Novo relatório' : 'Paciente indisponível');

  // Só procedimentos em andamento deste paciente, na clínica do dentista.
  const procedureOptions = useMemo(
    () => (allowed
      ? sortProcedures(procedures.filter((p) => p.patientId === patientId && canDentistAddReportToProcedure(user, p, patient)))
      : []),
    [allowed, procedures, patientId, user, patient],
  );

  if (!allowed) return <PatientNotAvailable />;

  const requested = searchParams.get('procedimento');
  const preselected = procedureOptions.find((p) => p.id === requested);
  const backPath = preselected ? `/procedimentos/${preselected.id}` : `/pacientes/${patient.id}/relatorios`;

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
      <BackLink to={backPath}>{preselected ? preselected.title : 'Relatórios do cliente'}</BackLink>
      <header className="mb-8">
        <h1 className="text-[1.75rem] leading-tight font-semibold tracking-tight text-ink sm:text-3xl">Novo relatório</h1>
        <p className="mt-2 text-base text-muted">Registre as informações do atendimento deste cliente.</p>
      </header>
      <div className="space-y-6">
        <PatientIdentityCard patient={patient} />
        <ReportForm
          initialValues={{ procedureId: preselected?.id ?? '' }}
          procedureOptions={procedureOptions}
          patientId={patient.id}
          onSubmit={handleSubmit}
          onCancel={() => navigate(backPath)}
        />
      </div>
    </>
  );
}
