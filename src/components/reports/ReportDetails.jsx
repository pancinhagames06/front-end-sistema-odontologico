import { Link } from 'react-router-dom';
import { Calendar, ClipboardList, PenLine, Tag } from 'lucide-react';
import { getToothInfo } from '../../data/teeth.js';
import { Badge } from '../ui/Badge.jsx';
import { Card } from '../ui/Card.jsx';
import { PatientIdentityCard } from '../patients/PatientIdentityCard.jsx';
import { Odontogram } from './Odontogram.jsx';
import { formatDateLong } from '../../utils/formatters.js';
import { ContractStatus } from '../contracts/ContractSignature.jsx';

// Leitura do relatório (profissional e paciente). Mostra só o conteúdo destinado à leitura.
// "actions" é um espaço opcional para controles do profissional (ex.: compartilhar com o paciente).
// "procedure": procedimento ao qual o relatório pertence (ausente = consulta avulsa); o profissional ganha o link.
export function ReportDetails({ report, patient, dentist, organization, procedure, audience = 'professional', actions }) {
  const teeth = report.selectedTeeth ?? [];
  const sectionTitle = 'text-base font-semibold text-ink';

  return (
    <article>
      <header className="mb-6">
        <h1 className="text-[1.75rem] leading-tight font-semibold tracking-tight text-ink sm:text-3xl">{report.title}</h1>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
          <span className="inline-flex items-center gap-1.5">
            <Calendar aria-hidden="true" className="size-4" />
            Registrado em <time dateTime={report.createdAt}>{formatDateLong(report.createdAt)}</time>
          </span>
          {report.updatedAt && report.updatedAt !== report.createdAt && (
            <span>
              Atualizado em <time dateTime={report.updatedAt}>{formatDateLong(report.updatedAt)}</time>
            </span>
          )}
          {report.category && (
            <span className="inline-flex items-center gap-1.5">
              <Tag aria-hidden="true" className="size-4" />
              {report.category}
            </span>
          )}
          {audience === 'professional' && (
            <Badge tone={report.sharedWithPatient ? 'brand' : 'warning'}>
              {report.sharedWithPatient ? 'Compartilhado com o paciente' : 'Ainda não compartilhado com o paciente'}
            </Badge>
          )}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
          <span className="inline-flex items-center gap-1.5">
            <ClipboardList aria-hidden="true" className="size-4" />
            {procedure ? (
              <>
                Procedimento:{' '}
                {audience === 'professional' ? (
                  <Link to={`/procedimentos/${procedure.id}`} className="font-medium text-ink underline underline-offset-4">
                    {procedure.title}
                  </Link>
                ) : (
                  <span className="font-medium text-ink">{procedure.title}</span>
                )}
              </>
            ) : (
              'Consulta avulsa'
            )}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <PenLine aria-hidden="true" className="size-4" />
            <ContractStatus contract={report.contract} />
          </span>
        </div>
        {actions && <div className="mt-4">{actions}</div>}
      </header>

      <PatientIdentityCard patient={patient} className="mb-6" />

      <Card as="section" aria-label="Conteúdo do relatório" className="space-y-7">
        <section aria-labelledby="report-assessment">
          <h2 id="report-assessment" className={sectionTitle}>Avaliação</h2>
          <p className="mt-2 max-w-prose leading-relaxed whitespace-pre-line text-ink">{report.assessment}</p>
        </section>

        <hr className="border-line" />

        <section aria-labelledby="report-observations">
          <h2 id="report-observations" className={sectionTitle}>Observações e orientações</h2>
          {report.observations ? (
            <p className="mt-2 max-w-prose leading-relaxed whitespace-pre-line text-ink">{report.observations}</p>
          ) : (
            <p className="mt-2 text-muted">Nenhuma observação registrada neste relatório.</p>
          )}
        </section>

        {teeth.length > 0 && (
          <>
            <hr className="border-line" />
            <section aria-labelledby="report-teeth">
              <h2 id="report-teeth" className={sectionTitle}>Dentes relacionados</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {teeth.map((code) => (
                  <li key={code}>
                    <Badge tone="neutral" className="text-sm">{code} · {getToothInfo(code)?.name}</Badge>
                  </li>
                ))}
              </ul>
              <div className="mt-4">
                <Odontogram value={teeth} readOnly />
              </div>
            </section>
          </>
        )}

        <hr className="border-line" />

        <section aria-labelledby="report-dentist">
          <h2 id="report-dentist" className={sectionTitle}>Profissional responsável</h2>
          {dentist ? (
            <dl className="mt-3 grid grid-cols-1 gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted">Dentista</dt>
                <dd className="mt-0.5 font-medium text-ink">{dentist.name}</dd>
              </div>
              <div>
                <dt className="text-muted">Registro profissional</dt>
                <dd className="mt-0.5 font-medium text-ink">{dentist.cro}</dd>
              </div>
              {dentist.specialty && (
                <div>
                  <dt className="text-muted">Especialidade</dt>
                  <dd className="mt-0.5 font-medium text-ink">{dentist.specialty}</dd>
                </div>
              )}
              {organization && (
                <div>
                  <dt className="text-muted">Clínica</dt>
                  <dd className="mt-0.5 font-medium text-ink">{organization.name}</dd>
                </div>
              )}
            </dl>
          ) : (
            <p className="mt-2 text-muted">Profissional não identificado.</p>
          )}
        </section>
      </Card>
    </article>
  );
}
