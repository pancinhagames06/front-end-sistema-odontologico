import { useLocation, useParams } from 'react-router-dom';
import { Plus, UserX } from 'lucide-react';
import { ProcedureListItem } from '../components/procedures/ProcedureListItem.jsx';
import { Badge } from '../components/ui/Badge.jsx';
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
import { canDentistViewPatient, getProceduresForPatientAsDentist } from '../utils/reportAccess.js';
import { sortProcedures } from '../utils/procedures.js';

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
  const { patients, dentists, procedures, reports } = useData();
  const location = useLocation();
  const patient = patients.find((p) => p.id === patientId);
  const allowed = canDentistViewPatient(user, patient);
  usePageTitle(allowed ? 'Dados do cliente' : 'Paciente indisponível');

  if (!allowed) return <PatientNotAvailable />;

  const anamnesis = getAnamnesisFor(patient, user.organizationId);
  const patientProcedures = sortProcedures(getProceduresForPatientAsDentist(procedures, patients, patient.id, user));
  const newProcedurePath = `/pacientes/${patient.id}/procedimentos/novo`;

  return (
    <>
      <PageHeader
        breadcrumb={[{ label: 'Pacientes', to: '/pacientes' }, { label: 'Dados do cliente' }]}
        title="Dados do cliente"
        subtitle="Informações de contato, anamnese, procedimentos e relatórios em um só lugar."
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
        <Card as="section" aria-labelledby="client-procedures-title">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <h2 id="client-procedures-title" className="text-lg font-semibold text-ink">Procedimentos</h2>
                <Badge tone="neutral">{patientProcedures.length}</Badge>
              </div>
              <p className="mt-1 text-muted">Tratamentos com vários acompanhamentos. O contrato é assinado ao criar.</p>
            </div>
            <ButtonLink to={newProcedurePath} variant="secondary" className="w-full sm:w-auto">
              <Plus aria-hidden="true" className="size-4" />
              Novo procedimento
            </ButtonLink>
          </div>
          {patientProcedures.length > 0 ? (
            <ul className="mt-5 space-y-3">
              {patientProcedures.map((procedure) => (
                <ProcedureListItem
                  key={procedure.id}
                  procedure={procedure}
                  dentist={dentists.find((d) => d.id === procedure.dentistId)}
                  reportCount={reports.filter((r) => r.procedureId === procedure.id).length}
                />
              ))}
            </ul>
          ) : (
            <p className="mt-5 text-sm text-muted">Nenhum procedimento registrado para este paciente na sua clínica.</p>
          )}
        </Card>
        <section aria-labelledby="client-reports-title" className="rounded-card border border-line bg-soft p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 id="client-reports-title" className="text-lg font-semibold text-ink">Relatórios deste cliente</h2>
              <p className="mt-1 text-muted">Consulte o histórico completo ou registre um relatório avulso ou de procedimento.</p>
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
