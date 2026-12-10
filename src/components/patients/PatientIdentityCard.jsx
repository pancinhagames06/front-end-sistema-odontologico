import { Badge } from '../ui/Badge.jsx';
import { Card } from '../ui/Card.jsx';
import { formatCpf } from '../../utils/formatters.js';

// Bloco verde-água com nome, CPF e o indicador "CLIENTE".
export function PatientIdentityCard({ patient, className }) {
  return (
    <Card tone="soft" className={className} aria-label="Identificação do paciente">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold text-ink">{patient.name}</p>
          <p className="mt-0.5 text-sm text-muted">CPF {formatCpf(patient.cpf)}</p>
        </div>
        <Badge uppercase>Cliente</Badge>
      </div>
    </Card>
  );
}
