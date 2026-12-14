import { useMemo, useState } from 'react';
import { ClipboardList, SearchX } from 'lucide-react';
import { Alert } from '../components/ui/Alert.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Card } from '../components/ui/Card.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { FormField } from '../components/ui/FormField.jsx';
import { Input, Select } from '../components/ui/Input.jsx';
import { Modal } from '../components/ui/Modal.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useData } from '../hooks/useData.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { formatDateLong, formatDateShort, pluralize } from '../utils/formatters.js';
import { getReportsForAdmin, sortReportsByDateDesc } from '../utils/reportAccess.js';

// Administrador vê METADADOS dos relatórios da sua organização; o texto clínico não é exibido (minimização de dados, LGPD).
export default function AdminReportsPage() {
  usePageTitle('Relatórios');
  const { user: admin } = useAuth();
  const { reports, patients, dentists, organizations, procedures } = useData();
  const [patientId, setPatientId] = useState('');
  const [dentistId, setDentistId] = useState('');
  const [orgId, setOrgId] = useState(admin.organizationId);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [shared, setShared] = useState('');
  const [selected, setSelected] = useState(null);

  const scoped = useMemo(() => sortReportsByDateDesc(getReportsForAdmin(reports, admin)), [reports, admin]);
  const orgOptions = organizations.filter((o) => scoped.some((r) => r.organizationId === o.id) || o.id === admin.organizationId);
  const patientOptions = patients.filter((p) => scoped.some((r) => r.patientId === p.id));
  const dentistOptions = dentists.filter((d) => d.organizationId === admin.organizationId);

  const filtered = scoped.filter((r) =>
    (!patientId || r.patientId === patientId)
    && (!dentistId || r.dentistId === dentistId)
    && (!orgId || r.organizationId === orgId)
    && (!from || r.createdAt >= from)
    && (!to || r.createdAt <= to)
    && (!shared || (shared === 'yes') === r.sharedWithPatient));

  const clear = () => { setPatientId(''); setDentistId(''); setFrom(''); setTo(''); setShared(''); };
  const hasFilters = Boolean(patientId || dentistId || from || to || shared);
  const nameOf = (list, id) => list.find((i) => i.id === id)?.name ?? '—';
  const nameOfProcedure = (id) => procedures.find((p) => p.id === id)?.title ?? '—';

  return (
    <>
      <PageHeader title="Relatórios" subtitle="Registros da sua organização, sem o conteúdo clínico." />

      <Card as="section" aria-label="Filtros" className="mb-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <FormField id="ar-patient" label="Paciente">
            <Select value={patientId} onChange={(e) => setPatientId(e.target.value)}>
              <option value="">Todos</option>
              {patientOptions.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </Select>
          </FormField>
          <FormField id="ar-dentist" label="Dentista">
            <Select value={dentistId} onChange={(e) => setDentistId(e.target.value)}>
              <option value="">Todos</option>
              {dentistOptions.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </Select>
          </FormField>
          <FormField id="ar-org" label="Organização" hint={orgOptions.length === 1 ? 'Seu acesso é limitado a esta organização.' : undefined}>
            <Select value={orgId} onChange={(e) => setOrgId(e.target.value)} disabled={orgOptions.length <= 1}>
              {orgOptions.length > 1 && <option value="">Todas</option>}
              {orgOptions.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
            </Select>
          </FormField>
          <FormField id="ar-from" label="A partir de">
            <Input type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} />
          </FormField>
          <FormField id="ar-to" label="Até">
            <Input type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} />
          </FormField>
          <FormField id="ar-status" label="Status">
            <Select value={shared} onChange={(e) => setShared(e.target.value)}>
              <option value="">Todos</option>
              <option value="yes">Compartilhado com o paciente</option>
              <option value="no">Não compartilhado</option>
            </Select>
          </FormField>
        </div>
        {hasFilters && <div className="mt-4"><Button variant="ghost" size="sm" onClick={clear}>Limpar filtros</Button></div>}
      </Card>

      <Card as="section" aria-labelledby="ar-title">
        <h2 id="ar-title" className="mb-4 text-lg font-semibold text-ink" aria-live="polite">{pluralize(filtered.length, 'relatório', 'relatórios')}</h2>
        {filtered.length === 0 ? (
          scoped.length === 0
            ? <EmptyState icon={ClipboardList} title="Nenhum relatório na organização" description="Os registros feitos pelos dentistas aparecerão aqui." />
            : <EmptyState icon={SearchX} title="Nenhum relatório com esses filtros" action={<Button variant="secondary" onClick={clear}>Limpar filtros</Button>} />
        ) : (
          <ul className="space-y-3">
            {filtered.map((r) => (
              <li key={r.id} className="flex flex-col gap-3 rounded-card border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <h3 className="font-semibold text-ink">{r.title}</h3>
                  <p className="mt-1 text-sm text-muted">
                    {nameOf(patients, r.patientId)} · {nameOf(dentists, r.dentistId)} · <time dateTime={r.createdAt}>{formatDateShort(r.createdAt)}</time>
                  </p>
                  <Badge tone={r.sharedWithPatient ? 'brand' : 'warning'} className="mt-2">
                    {r.sharedWithPatient ? 'Compartilhado' : 'Não compartilhado'}
                  </Badge>
                </div>
                <Button variant="secondary" size="sm" onClick={() => setSelected(r)} aria-label={`Ver detalhes de ${r.title}`}>Ver detalhes</Button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={selected?.title ?? ''} description="Detalhes administrativos do registro."
        footer={<Button onClick={() => setSelected(null)}>Fechar</Button>}>
        {selected && (
          <>
            <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
              {[
                ['Paciente', nameOf(patients, selected.patientId)],
                ['Dentista', nameOf(dentists, selected.dentistId)],
                ['Organização', nameOf(organizations, selected.organizationId)],
                ['Data de registro', formatDateLong(selected.createdAt)],
                ['Categoria', selected.category ?? '—'],
                ['Procedimento', selected.procedureId ? nameOfProcedure(selected.procedureId) : 'Consulta avulsa'],
                ['Contrato', selected.contract?.signed ? `Assinado pelo paciente em ${formatDateShort(selected.contract.signedAt)}` : 'Não registrado'],
                ['Dentes registrados', selected.selectedTeeth?.length ? selected.selectedTeeth.join(', ') : 'Nenhum'],
                ['Compartilhamento', selected.sharedWithPatient ? 'Compartilhado com o paciente' : 'Ainda não compartilhado'],
              ].map(([k, v]) => (
                <div key={k}><dt className="text-muted">{k}</dt><dd className="mt-0.5 font-medium text-ink">{v}</dd></div>
              ))}
            </dl>
            <Alert className="mt-5">O conteúdo clínico é visível apenas ao profissional responsável e ao paciente.</Alert>
          </>
        )}
      </Modal>
    </>
  );
}
