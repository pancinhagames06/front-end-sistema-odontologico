import { useNavigate, useParams } from 'react-router-dom';
import { PatientIdentityCard } from '../components/patients/PatientIdentityCard.jsx';
import { ProcedureForm } from '../components/procedures/ProcedureForm.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useData } from '../hooks/useData.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { PatientNotAvailable } from './PatientDetailsPage.jsx';
import { canDentistCreateReportFor } from '../utils/reportAccess.js';

// Novo procedimento para um paciente. O contrato é assinado aqui, antes de o tratamento começar.
export default function CreateProcedurePage() {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { patients, createProcedure } = useData();
  const patient = patients.find((p) => p.id === patientId);
  const allowed = canDentistCreateReportFor(user, patient);
  usePageTitle(allowed ? 'Novo procedimento' : 'Paciente indisponível');

  if (!allowed) return <PatientNotAvailable />;

  const detailsPath = `/pacientes/${patient.id}`;

  function handleSubmit(values) {
    const result = createProcedure(user, patient.id, values);
    if (result.ok) navigate(`/procedimentos/${result.procedure.id}`, { state: { created: true } });
    return result;
  }

  return (
    <>
      <PageHeader
        breadcrumb={[
          { label: 'Pacientes', to: '/pacientes' },
          { label: 'Dados do cliente', to: detailsPath },
          { label: 'Novo procedimento' },
        ]}
        title="Novo procedimento"
        subtitle="Agrupe os relatórios de um tratamento que terá vários acompanhamentos."
      />
      <div className="space-y-6">
        <PatientIdentityCard patient={patient} />
        <ProcedureForm onSubmit={handleSubmit} onCancel={() => navigate(detailsPath)} />
      </div>
    </>
  );
}
