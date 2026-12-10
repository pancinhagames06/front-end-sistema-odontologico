import { useLocation, useParams } from 'react-router-dom';
import { UserX } from 'lucide-react';
import { AnamnesisSummary } from '../components/patients/AnamnesisSummary.jsx';
import { PatientSummary } from '../components/patients/PatientSummary.jsx';
import { Alert } from '../components/ui/Alert.jsx';
import { ButtonLink } from '../components/ui/Button.jsx';
import { Card } from '../components/ui/Card.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useData } from '../hooks/useData.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { getAnamnesisFor } from '../data/anamnesis.js';
import { canDentistViewPatient } from '../utils/reportAccess.js';

export function PatientNotAvailable() {
  return (
    <Card>
      <EmptyState
        icon={UserX}
        title="Paciente não encontrado ou indisponível"
        description="Verifique o endereço ou busque o paciente novamente."
        action={<ButtonLink to="/pacientes" variant="secondary">Buscar pacientes</ButtonLink>}
      />
    </Card>
  );
}

// Tela "Cliente — Dados pessoais" + anamnese da clínica do dentista (dado de saúde, restrito ao dentista).
export default function PatientDetailsPage() {
  const { patientId } = useParams();
  const { user } = useAuth();
  const { patients, dentists } = useData();
  const location = useLocation();
  const patient = patients.find((p) => p.id === patientId);
  const allowed = canDentistViewPatient(user, patient);
  usePageTitle(allowed ? 'Dados do cliente' : 'Paciente indisponível');

  if (!allowed) return <PatientNotAvailable />;

  const anamnesis = getAnamnesisFor(patient, user.organizationId);

  return (
    <>
      <PageHeader
        breadcrumb={[{ label: 'Pacientes', to: '/pacientes' }, { label: 'Dados do cliente' }]}
        title="Dados do cliente"
        subtitle="Informações de contato, anamnese e relatórios em um só lugar."
      />
      <div className="space-y-6">
        {location.state?.created && (
          <Alert tone="success" title="Paciente cadastrado com sucesso.">
            Os dados pessoais e a anamnese foram salvos. Já é possível registrar relatórios.
          </Alert>
        )}
        {location.state?.anamnesisSaved && <Alert tone="success" title="Anamnese salva com sucesso." />}
        <PatientSummary patient={patient} />
        <AnamnesisSummary
          patientId={patient.id}
          anamnesis={anamnesis}
          dentist={dentists.find((d) => d.id === anamnesis?.filledBy)}
        />
        <section aria-labelledby="client-reports-title" className="rounded-card border border-line bg-soft p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 id="client-reports-title" className="text-lg font-semibold text-ink">Relatórios deste cliente</h2>
              <p className="mt-1 text-muted">Consulte o histórico ou registre um novo relatório.</p>
            </div>
            <ButtonLink to={`/pacientes/${patient.id}/relatorios`} className="w-full sm:w-auto">
              Acessar relatórios
            </ButtonLink>
          </div>
        </section>
      </div>
    </>
  );
}
