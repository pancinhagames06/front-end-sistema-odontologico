import { useParams, useNavigate } from 'react-router-dom';
import { PatientForm } from '../components/patients/PatientForm.jsx';
import { PatientIdentityCard } from '../components/patients/PatientIdentityCard.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useData } from '../hooks/useData.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { PatientNotAvailable } from './PatientDetailsPage.jsx';
import { getAnamnesisFor } from '../data/anamnesis.js';
import { anamnesisToValues } from '../utils/patientForm.js';
import { canDentistViewPatient } from '../utils/reportAccess.js';

// Registrar/atualizar a anamnese da SUA clínica para um paciente já cadastrado.
export default function PatientAnamnesisPage() {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { patients, saveAnamnesis } = useData();
  const patient = patients.find((p) => p.id === patientId);
  const allowed = canDentistViewPatient(user, patient);
  usePageTitle(allowed ? 'Anamnese' : 'Paciente indisponível');

  if (!allowed) return <PatientNotAvailable />;

  const current = getAnamnesisFor(patient, user.organizationId);
  const detailsPath = `/pacientes/${patient.id}`;

  function handleSubmit(values) {
    const result = saveAnamnesis(user, patient.id, values);
    if (result.ok) navigate(detailsPath, { state: { anamnesisSaved: true } });
    return result;
  }

  return (
    <>
      <PageHeader
        breadcrumb={[{ label: 'Pacientes', to: '/pacientes' }, { label: 'Dados do cliente', to: detailsPath }, { label: 'Anamnese' }]}
        title={current ? 'Atualizar anamnese' : 'Registrar anamnese'}
        subtitle="Informações de saúde relatadas pelo paciente, visíveis aos dentistas da sua clínica."
      />
      <div className="space-y-6">
        <PatientIdentityCard patient={patient} />
        <PatientForm mode="anamnesis" initialValues={anamnesisToValues(current)} onSubmit={handleSubmit} onCancel={() => navigate(detailsPath)} />
      </div>
    </>
  );
}
