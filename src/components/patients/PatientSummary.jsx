import { Card } from '../ui/Card.jsx';
import { formatCpf, formatDateShort, getAge } from '../../utils/formatters.js';

// Cartão "Informações pessoais": uma coluna no celular, duas a partir de sm.
export function PatientSummary({ patient }) {
  const fields = [
    { label: 'Nome completo', value: patient.name },
    { label: 'E-mail', value: patient.email },
    { label: 'CPF', value: formatCpf(patient.cpf) },
    { label: 'Telefone', value: patient.phone || 'Não informado' },
    { label: 'Data de nascimento', value: patient.birthDate ? `${formatDateShort(patient.birthDate)} (${getAge(patient.birthDate)} anos)` : 'Não informada' },
  ];
  return (
    <Card as="section" aria-labelledby="personal-info-title">
      <h2 id="personal-info-title" className="text-lg font-semibold text-ink">Informações pessoais</h2>
      <dl className="mt-5 grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
        {fields.map((field) => (
          <div key={field.label} className="min-w-0">
            <dt className="text-sm text-muted">{field.label}</dt>
            <dd className="mt-1 text-[15px] font-medium break-words text-ink">{field.value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
