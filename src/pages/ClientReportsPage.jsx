import { useMemo, useState } from 'react';
import { FileText, SearchX } from 'lucide-react';
import { ReportListItem } from '../components/reports/ReportListItem.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Card } from '../components/ui/Card.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { FormField } from '../components/ui/FormField.jsx';
import { Input, Select } from '../components/ui/Input.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useData } from '../hooks/useData.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { getReportsForClient, sortReportsByDateDesc } from '../utils/reportAccess.js';

// "Meus relatórios": lista consolidada de TODOS os dentistas/clínicas, só do próprio paciente e só se compartilhados.
export default function ClientReportsPage() {
  usePageTitle('Meus relatórios');
  const { user } = useAuth();
  const { reports, dentists, organizations } = useData();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [dentistId, setDentistId] = useState('');

  const visible = useMemo(() => sortReportsByDateDesc(getReportsForClient(reports, user)), [reports, user]);
  const dentistOptions = useMemo(
    () => dentists.filter((d) => visible.some((r) => r.dentistId === d.id)),
    [dentists, visible],
  );
  const filtered = visible.filter(
    (r) => (!from || r.createdAt >= from) && (!to || r.createdAt <= to) && (!dentistId || r.dentistId === dentistId),
  );
  const hasFilters = Boolean(from || to || dentistId);
  const clear = () => { setFrom(''); setTo(''); setDentistId(''); };

  return (
    <>
      <PageHeader
        title="Meus relatórios"
        subtitle="Aqui estão os registros que os profissionais disponibilizaram para você."
      />

      {visible.length > 0 && (
        <Card as="section" aria-label="Filtros" className="mb-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <FormField id="filter-from" label="A partir de">
              <Input type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} />
            </FormField>
            <FormField id="filter-to" label="Até">
              <Input type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} />
            </FormField>
            <FormField id="filter-dentist" label="Dentista">
              <Select value={dentistId} onChange={(e) => setDentistId(e.target.value)}>
                <option value="">Todos</option>
                {dentistOptions.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </Select>
            </FormField>
          </div>
          {hasFilters && (
            <div className="mt-4">
              <Button variant="ghost" size="sm" onClick={clear}>Limpar filtros</Button>
            </div>
          )}
        </Card>
      )}

      <Card as="section" aria-labelledby="my-reports-title">
        <div className="mb-4 flex items-center gap-3">
          <h2 id="my-reports-title" className="text-lg font-semibold text-ink">Relatórios disponíveis</h2>
          <Badge tone="neutral" aria-live="polite">{filtered.length}</Badge>
        </div>
        {filtered.length > 0 ? (
          <ul className="space-y-3">
            {filtered.map((report) => (
              <ReportListItem
                key={report.id}
                report={report}
                to={`/cliente/relatorios/${report.id}`}
                dentist={dentists.find((d) => d.id === report.dentistId)}
                organization={organizations.find((o) => o.id === report.organizationId)}
                showDentist
              />
            ))}
          </ul>
        ) : visible.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="Você ainda não tem relatórios disponíveis"
            description="Quando um profissional compartilhar um relatório com você, ele aparecerá aqui."
          />
        ) : (
          <EmptyState
            icon={SearchX}
            title="Nenhum relatório com esses filtros"
            description="Ajuste o período ou o dentista para ver outros registros."
            action={<Button variant="secondary" onClick={clear}>Limpar filtros</Button>}
          />
        )}
      </Card>
    </>
  );
}
