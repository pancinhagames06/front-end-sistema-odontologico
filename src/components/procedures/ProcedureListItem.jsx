import { ArrowRight, Calendar, FileText, Stethoscope, User } from 'lucide-react';
import { Badge } from '../ui/Badge.jsx';
import { ButtonLink } from '../ui/Button.jsx';
import { formatDateShort, pluralize } from '../../utils/formatters.js';
import { PROCEDURE_STATUS } from '../../utils/procedures.js';

export function ProcedureStatusBadge({ status, className }) {
  return (
    <Badge tone={status === 'in_progress' ? 'brand' : 'neutral'} className={className}>
      {PROCEDURE_STATUS[status] ?? status}
    </Badge>
  );
}

// Item de lista de procedimentos: nome, status, início, quantidade de relatórios e (opcional) paciente/dentista.
export function ProcedureListItem({ procedure, patient, dentist, reportCount = 0 }) {
  return (
    <li className="flex flex-col gap-4 rounded-card border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold text-ink">{procedure.title}</h3>
          <ProcedureStatusBadge status={procedure.status} />
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
          <span className="inline-flex items-center gap-1.5">
            <Calendar aria-hidden="true" className="size-4" />
            Início em <time dateTime={procedure.createdAt}>{formatDateShort(procedure.createdAt)}</time>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <FileText aria-hidden="true" className="size-4" />
            {pluralize(reportCount, 'relatório', 'relatórios')}
          </span>
          {patient && (
            <span className="inline-flex items-center gap-1.5">
              <User aria-hidden="true" className="size-4" />
              <span className="sr-only">Paciente: </span>
              {patient.name}
            </span>
          )}
          {dentist && (
            <span className="inline-flex items-center gap-1.5">
              <Stethoscope aria-hidden="true" className="size-4" />
              <span className="sr-only">Responsável: </span>
              {dentist.name}
            </span>
          )}
        </div>
      </div>
      <ButtonLink to={`/procedimentos/${procedure.id}`} variant="secondary" className="w-full sm:w-auto">
        Abrir procedimento
        <ArrowRight aria-hidden="true" className="size-4" />
      </ButtonLink>
    </li>
  );
}
