import { useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { FileX, Pencil } from 'lucide-react';
import { ReportDetails } from '../components/reports/ReportDetails.jsx';
import { Alert } from '../components/ui/Alert.jsx';
import { Button, ButtonLink } from '../components/ui/Button.jsx';
import { BackLink } from '../components/ui/Breadcrumb.jsx';
import { Card } from '../components/ui/Card.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useData } from '../hooks/useData.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { canDentistEditReport, canDentistViewReport } from '../utils/reportAccess.js';

// Leitura do relatório pelo profissional. Sem autorização, nenhum dado do registro é exibido.
export default function ReportDetailsPage() {
  const { reportId } = useParams();
  const location = useLocation();
  const { user } = useAuth();
  const { reports, patients, dentists, organizations, procedures, setReportShared } = useData();
  const [feedback, setFeedback] = useState(null);

  const report = reports.find((r) => r.id === reportId);
  const patient = patients.find((p) => p.id === report?.patientId);
  const allowed = canDentistViewReport(user, report, patient);
  usePageTitle(allowed ? report.title : 'Relatório indisponível');

  if (!allowed) {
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

  const canEdit = canDentistEditReport(user, report, patient);
  const dentist = dentists.find((d) => d.id === report.dentistId);
  const organization = organizations.find((o) => o.id === report.organizationId);
  const procedure = procedures.find((p) => p.id === report.procedureId);

  function toggleShared() {
    const result = setReportShared(user, report.id, !report.sharedWithPatient);
    setFeedback(
      result.ok
        ? { tone: 'success', text: !report.sharedWithPatient ? 'Relatório compartilhado com o paciente.' : 'Compartilhamento removido.' }
        : { tone: 'error', text: result.error },
    );
  }

  return (
    <>
      {procedure ? (
        <BackLink to={`/procedimentos/${procedure.id}`}>{procedure.title}</BackLink>
      ) : (
        <BackLink to={`/pacientes/${patient.id}/relatorios`}>Relatórios do cliente</BackLink>
      )}
      {location.state?.updated && !feedback && (
        <Alert tone="success" title="Relatório atualizado com sucesso." className="mb-6" />
      )}
      {location.state?.saved && !feedback && (
        <Alert tone="success" title="Relatório salvo com sucesso." className="mb-6">
          {report.sharedWithPatient ? 'O paciente já pode consultá-lo.' : 'Ele ainda não está visível para o paciente.'}
        </Alert>
      )}
      {feedback && <Alert tone={feedback.tone} className="mb-6">{feedback.text}</Alert>}
      <ReportDetails
        report={report}
        patient={patient}
        dentist={dentist}
        organization={organization}
        procedure={procedure}
        audience="professional"
        actions={
          canEdit ? (
            <div className="flex flex-col gap-2 sm:flex-row">
              <ButtonLink to={`/relatorios/${report.id}/editar`} size="sm">
                <Pencil aria-hidden="true" className="size-4" />
                Editar relatório
              </ButtonLink>
              <Button variant="secondary" size="sm" onClick={toggleShared}>
                {report.sharedWithPatient ? 'Deixar de compartilhar com o paciente' : 'Compartilhar com o paciente'}
              </Button>
            </div>
          ) : (
            <p className="text-sm text-muted">Somente o dentista responsável pode editar este relatório.</p>
          )
        }
      />
    </>
  );
}
