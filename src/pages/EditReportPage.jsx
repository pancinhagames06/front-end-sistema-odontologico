import { useParams, useNavigate } from 'react-router-dom';
import { FileX, Lock } from 'lucide-react';
import { PatientIdentityCard } from '../components/patients/PatientIdentityCard.jsx';
import { ReportForm } from '../components/reports/ReportForm.jsx';
import { ButtonLink } from '../components/ui/Button.jsx';
import { BackLink } from '../components/ui/Breadcrumb.jsx';
import { Card } from '../components/ui/Card.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useData } from '../hooks/useData.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { canDentistAddReportToProcedure, canDentistEditReport, canDentistViewReport } from '../utils/reportAccess.js';
import { sortProcedures } from '../utils/procedures.js';

// Edição de relatório: exclusiva do dentista responsável. A autorização é revalidada aqui (rota)
// e na camada de dados; paciente, dentista e clínica não são editáveis.
export default function EditReportPage() {
  const { reportId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { reports, patients, procedures, updateReport } = useData();

  const report = reports.find((r) => r.id === reportId);
  const patient = patients.find((p) => p.id === report?.patientId);
  const canView = canDentistViewReport(user, report, patient);
  const canEdit = canDentistEditReport(user, report, patient);
  usePageTitle(canEdit ? `Editar: ${report.title}` : 'Editar relatório');

  if (!canView) {
    return (
      <Card>
        <EmptyState
          icon={FileX}
          title="Relatório não encontrado ou indisponível"
          description="Ele pode ter sido removido ou você não tem permissão para acessá-lo."
          action={<ButtonLink to="/pacientes" variant="secondary">Buscar pacientes</ButtonLink>}
        />
      </Card>
    );
  }

  if (!canEdit) {
    return (
      <Card>
        <EmptyState
          icon={Lock}
          title="Você não pode editar este relatório"
          description="Somente o dentista responsável pelo registro pode alterá-lo."
          action={<ButtonLink to={`/relatorios/${report.id}`} variant="secondary">Voltar ao relatório</ButtonLink>}
        />
      </Card>
    );
  }

  const readPath = `/relatorios/${report.id}`;
  // Procedimentos em andamento do paciente + o vínculo atual (mesmo que já concluído).
  const procedureOptions = sortProcedures(procedures.filter((p) =>
    p.patientId === patient.id && (p.id === report.procedureId || canDentistAddReportToProcedure(user, p, patient))));

  function handleSubmit(values) {
    const result = updateReport(user, report.id, values);
    if (result.ok) navigate(readPath, { state: { updated: true } });
    return result;
  }

  return (
    <>
      <BackLink to={readPath}>Voltar ao relatório</BackLink>
      <header className="mb-8">
        <h1 className="text-[1.75rem] leading-tight font-semibold tracking-tight text-ink sm:text-3xl">Editar relatório</h1>
        <p className="mt-2 text-base text-muted">Atualize as informações deste atendimento.</p>
      </header>
      <div className="space-y-6">
        <PatientIdentityCard patient={patient} />
        <ReportForm
          mode="edit"
          initialValues={{
            title: report.title,
            content: report.assessment,
            observations: report.observations ?? '',
            selectedTeeth: report.selectedTeeth ?? [],
            sharedWithPatient: report.sharedWithPatient,
            procedureId: report.procedureId ?? '',
          }}
          procedureOptions={procedureOptions}
          patientId={patient.id}
          contract={report.contract}
          onSubmit={handleSubmit}
          onCancel={() => navigate(readPath)}
        />
      </div>
    </>
  );
}
