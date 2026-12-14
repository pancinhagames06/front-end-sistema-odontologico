import { ArrowRight, Calendar, ClipboardList, Stethoscope, Tag, User } from 'lucide-react';
import { Badge } from '../ui/Badge.jsx';
import { ButtonLink } from '../ui/Button.jsx';
import { formatDateShort } from '../../utils/formatters.js';

// Item de lista: título, data, categoria e botão "Ler relatório".
// Na área do paciente (showDentist) mostra também o profissional e a clínica.
// "procedure" (opcional) mostra a qual procedimento o relatório pertence; showProcedure exibe "Consulta avulsa" quando não há.
// "label" (opcional) substitui o título, ex.: "Sessão 2 · Título" na linha do tempo do procedimento.
export function ReportListItem({ report, to, patient, dentist, organization, procedure, label, showDentist = false, showSharing = false, showProcedure = false }) {
  return (
    <li className="flex flex-col gap-4 rounded-card border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <div className="min-w-0">
        <h3 className="font-semibold text-ink">{label ?? report.title}</h3>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
          <span className="inline-flex items-center gap-1.5">
            <Calendar aria-hidden="true" className="size-4" />
            <span className="sr-only">Data: </span>
            <time dateTime={report.createdAt}>{formatDateShort(report.createdAt)}</time>
          </span>
          {patient && (
            <span className="inline-flex items-center gap-1.5">
              <User aria-hidden="true" className="size-4" />
              <span className="sr-only">Paciente: </span>
              {patient.name}
            </span>
          )}
          {report.category && (
            <span className="inline-flex items-center gap-1.5">
              <Tag aria-hidden="true" className="size-4" />
              <span className="sr-only">Categoria: </span>
              {report.category}
            </span>
          )}
          {showDentist && dentist && (
            <span className="inline-flex items-center gap-1.5">
              <Stethoscope aria-hidden="true" className="size-4" />
              <span className="sr-only">Profissional: </span>
              {dentist.name}
              {organization ? `, ${organization.name}` : ''}
            </span>
          )}
        </div>
        {showProcedure && (
          <Badge tone={procedure ? 'brand' : 'neutral'} className="mt-2 mr-2">
            <ClipboardList aria-hidden="true" className="size-3.5" />
            {procedure ? procedure.title : 'Consulta avulsa'}
          </Badge>
        )}
        {showSharing && !report.sharedWithPatient && (
          <Badge tone="warning" className="mt-2">Ainda não compartilhado com o paciente</Badge>
        )}
      </div>
      <ButtonLink to={to} variant="secondary" className="w-full sm:w-auto">
        Ler relatório
        <ArrowRight aria-hidden="true" className="size-4" />
      </ButtonLink>
    </li>
  );
}
