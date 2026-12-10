import { useNavigate } from 'react-router-dom';
import { PatientForm } from '../components/patients/PatientForm.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useData } from '../hooks/useData.js';
import { usePageTitle } from '../hooks/usePageTitle.js';

// Cadastro de paciente (dados pessoais + anamnese). O vínculo com a clínica vem da conta do dentista.
export default function CreatePatientPage() {
  usePageTitle('Adicionar paciente');
  const navigate = useNavigate();
  const { user } = useAuth();
  const { createPatient } = useData();

  function handleSubmit(values) {
    const result = createPatient(user, values);
    if (result.ok) navigate(`/pacientes/${result.patient.id}`, { state: { created: true } });
    return result;
  }

  return (
    <>
      <PageHeader
        breadcrumb={[{ label: 'Pacientes', to: '/pacientes' }, { label: 'Adicionar paciente' }]}
        title="Adicionar paciente"
        subtitle="Cadastre os dados do paciente e a anamnese para o primeiro atendimento."
      />
      <PatientForm mode="create" onSubmit={handleSubmit} onCancel={() => navigate('/pacientes')} />
    </>
  );
}
