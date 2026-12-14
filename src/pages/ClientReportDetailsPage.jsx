import { useParams } from 'react-router-dom';
import { FileX } from 'lucide-react';
import { ReportDetails } from '../components/reports/ReportDetails.jsx';
import { ButtonLink } from '../components/ui/Button.jsx';
import { BackLink } from '../components/ui/Breadcrumb.jsx';
import { Card } from '../components/ui/Card.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useData } from '../hooks/useData.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { canClientViewReport } from '../utils/reportAccess.js';

// Leitura pelo paciente. Passos (seção 9): localizar → validar vínculo → validar compartilhamento → só então renderizar.
export default function ClientReportDetailsPage() {
  const { reportId } = useParams();
  const { user } = useAuth();
  const { reports, patients, dentists, organizations, procedures } = useData();

  const report = reports.find((r) => r.id === reportId);
  const allowed = canClientViewReport(report, user);
  usePageTitle(allowed ? report.title : 'Relatório indisponível');

  if (!allowed) {
    // Mensagem única para "não existe", "é de outro paciente" e "não compartilhado": nada é revelado.
    return (
      <Card>
        <EmptyState
          icon={FileX}
          title="Relatório não encontrado ou indisponível"
          description="Ele pode não existir ou ainda não ter sido compartilhado com você."
          action={<ButtonLink to="/cliente/relatorios" variant="secondary">Voltar para Meus relatórios</ButtonLink>}
        />
      </Card>
    );
  }

  const patient = patients.find((p) => p.id === report.patientId);
  return (
    <>
      <BackLink to="/cliente/relatorios">Meus relatórios</BackLink>
      <ReportDetails
        report={report}
        patient={patient}
        dentist={dentists.find((d) => d.id === report.dentistId)}
        organization={organizations.find((o) => o.id === report.organizationId)}
        procedure={procedures.find((p) => p.id === report.procedureId)}
        audience="client"
      />
    </>
  );
}
