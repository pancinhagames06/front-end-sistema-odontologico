import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { FileText, Plus } from 'lucide-react';
import { PatientIdentityCard } from '../components/patients/PatientIdentityCard.jsx';
import { ReportListItem } from '../components/reports/ReportListItem.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { ButtonLink } from '../components/ui/Button.jsx';
import { Card } from '../components/ui/Card.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useData } from '../hooks/useData.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { PatientNotAvailable } from './PatientDetailsPage.jsx';
import { canDentistViewPatient, getReportsForPatientAsDentist, sortReportsByDateDesc } from '../utils/reportAccess.js';

// Tela "Cliente — Relatórios": histórico do paciente, do mais recente ao mais antigo.
export default function PatientReportsPage() {
  const { patientId } = useParams();
  const { user } = useAuth();
  const { patients, reports, procedures } = useData();
  const patient = patients.find((p) => p.id === patientId);
  const allowed = canDentistViewPatient(user, patient);
  usePageTitle(allowed ? 'Relatórios do cliente' : 'Paciente indisponível');

  const list = useMemo(
    () => (allowed ? sortReportsByDateDesc(getReportsForPatientAsDentist(reports, patients, patientId, user)) : []),
    [allowed, reports, patients, patientId, user],
  );

  if (!allowed) return <PatientNotAvailable />;

  const newReportPath = `/pacientes/${patient.id}/relatorios/novo`;

  return (
    <>
      <PageHeader
        breadcrumb={[{ label: 'Dados do cliente', to: `/pacientes/${patient.id}` }, { label: 'Relatórios' }]}
        title="Relatórios do cliente"
        subtitle="Um histórico de cuidado, sempre organizado."
      />

      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-stretch">
          <PatientIdentityCard patient={patient} className="flex-1" />
          <ButtonLink to={newReportPath} size="lg" className="sm:self-center">
            <Plus aria-hidden="true" className="size-4" />
            Novo relatório
          </ButtonLink>
        </div>

        <Card as="section" aria-labelledby="saved-reports-title">
          <div className="mb-4 flex items-center gap-3">
            <h2 id="saved-reports-title" className="text-lg font-semibold text-ink">Relatórios salvos</h2>
            <Badge tone="neutral">{list.length}</Badge>
          </div>
          {list.length > 0 ? (
            <ul className="space-y-3">
              {list.map((report) => (
                <ReportListItem
                  key={report.id}
                  report={report}
                  to={`/relatorios/${report.id}`}
                  procedure={procedures.find((p) => p.id === report.procedureId)}
                  showProcedure
                  showSharing
                />
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={FileText}
              title="Nenhum relatório registrado"
              description="Quando você registrar o primeiro atendimento deste cliente, ele aparecerá aqui."
              action={<ButtonLink to={newReportPath}>Criar primeiro relatório</ButtonLink>}
            />
          )}
        </Card>
        <p className="text-sm text-muted">Dados demonstrativos.</p>
      </div>
    </>
  );
}
