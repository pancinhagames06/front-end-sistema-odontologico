import { useId, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardList, Plus, SearchX } from 'lucide-react';
import { ProcedureListItem } from '../components/procedures/ProcedureListItem.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button, ButtonLink } from '../components/ui/Button.jsx';
import { Card } from '../components/ui/Card.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { FormField } from '../components/ui/FormField.jsx';
import { Input, Select } from '../components/ui/Input.jsx';
import { Modal } from '../components/ui/Modal.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useData } from '../hooks/useData.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { normalizeText } from '../utils/formatters.js';
import { sortProcedures } from '../utils/procedures.js';
import { getPatientsForDentist, getProceduresForDentist } from '../utils/reportAccess.js';

// Escolha do paciente antes de abrir o formulário de novo procedimento.
function ChoosePatientModal({ patients, onClose }) {
  const uid = useId();
  const navigate = useNavigate();
  const [patientId, setPatientId] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    if (!patientId) {
      setError('Escolha o paciente.');
      return;
    }
    navigate(`/pacientes/${patientId}/procedimentos/novo`);
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Novo procedimento"
      description="Para qual paciente é este procedimento?"
      footer={
        patients.length > 0 ? (
          <>
            <Button variant="secondary" onClick={onClose}>Cancelar</Button>
            <Button type="submit" form={`${uid}-form`}>Continuar</Button>
          </>
        ) : (
          <Button variant="secondary" onClick={onClose}>Fechar</Button>
        )
      }
    >
      {patients.length > 0 ? (
        <form id={`${uid}-form`} onSubmit={handleSubmit} noValidate>
          <FormField id={`${uid}-patient`} label="Paciente" error={error}>
            <Select value={patientId} onChange={(e) => { setPatientId(e.target.value); setError(''); }} data-autofocus>
              <option value="">Selecione…</option>
              {patients.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </Select>
          </FormField>
        </form>
      ) : (
        <p className="text-sm text-muted">
          Nenhum paciente cadastrado na sua clínica.{' '}
          <ButtonLink to="/pacientes/novo" variant="ghost" size="sm">Adicionar paciente</ButtonLink>
        </p>
      )}
    </Modal>
  );
}

// Procedimentos da clínica: tratamentos com vários relatórios de acompanhamento.
export default function ProceduresPage() {
  usePageTitle('Procedimentos');
  const { user } = useAuth();
  const { procedures, patients, dentists, reports } = useData();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [mine, setMine] = useState(false);
  const [choosing, setChoosing] = useState(false);

  const scoped = useMemo(() => sortProcedures(getProceduresForDentist(procedures, patients, user)), [procedures, patients, user]);
  const scopedPatients = useMemo(() => getPatientsForDentist(patients, user), [patients, user]);
  const patientOf = (id) => patients.find((p) => p.id === id);

  const filtered = scoped.filter((procedure) => {
    const text = normalizeText(`${procedure.title} ${patientOf(procedure.patientId)?.name ?? ''}`);
    return (!q.trim() || text.includes(normalizeText(q)))
      && (!status || procedure.status === status)
      && (!mine || procedure.dentistId === user.dentistId);
  });
  const hasFilters = Boolean(q.trim() || status || mine);
  const clear = () => { setQ(''); setStatus(''); setMine(false); };

  return (
    <>
      <PageHeader
        breadcrumb={[{ label: 'Início', to: '/inicio' }, { label: 'Procedimentos' }]}
        title="Procedimentos"
        subtitle="Tratamentos com vários acompanhamentos, cada um com o contrato assinado pelo paciente no início."
        actions={
          <Button onClick={() => setChoosing(true)} className="w-full sm:w-auto">
            <Plus aria-hidden="true" className="size-4" />
            Novo procedimento
          </Button>
        }
      />

      <Card as="section" aria-label="Filtros" className="mb-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <FormField id="proc-q" label="Buscar por procedimento ou paciente">
            <Input type="search" value={q} onChange={(e) => setQ(e.target.value)} />
          </FormField>
          <FormField id="proc-status" label="Status">
            <Select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">Todos</option>
              <option value="in_progress">Em andamento</option>
              <option value="completed">Concluídos</option>
            </Select>
          </FormField>
          <div className="flex items-end">
            <label className="flex min-h-11 items-center gap-3 text-sm text-ink">
              <input type="checkbox" checked={mine} onChange={(e) => setMine(e.target.checked)} className="size-5 accent-primary" />
              Somente os meus
            </label>
          </div>
        </div>
        {hasFilters && (
          <div className="mt-4"><Button variant="ghost" size="sm" onClick={clear}>Limpar filtros</Button></div>
        )}
      </Card>

      <Card as="section" aria-labelledby="procedures-title">
        <div className="mb-4 flex items-center gap-3">
          <h2 id="procedures-title" className="text-lg font-semibold text-ink">Procedimentos da clínica</h2>
          <Badge tone="neutral" aria-live="polite">{filtered.length}</Badge>
        </div>
        {filtered.length > 0 ? (
          <ul className="space-y-3">
            {filtered.map((procedure) => (
              <ProcedureListItem
                key={procedure.id}
                procedure={procedure}
                patient={patientOf(procedure.patientId)}
                dentist={dentists.find((d) => d.id === procedure.dentistId)}
                reportCount={reports.filter((r) => r.procedureId === procedure.id).length}
              />
            ))}
          </ul>
        ) : scoped.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="Nenhum procedimento registrado"
            description="Crie um procedimento quando o tratamento tiver vários acompanhamentos. Consultas de rotina podem ser registradas como relatório avulso."
            action={<Button onClick={() => setChoosing(true)}>Novo procedimento</Button>}
          />
        ) : (
          <EmptyState
            icon={SearchX}
            title="Nenhum procedimento com esses filtros"
            action={<Button variant="secondary" onClick={clear}>Limpar filtros</Button>}
          />
        )}
      </Card>

      {choosing && <ChoosePatientModal patients={scopedPatients} onClose={() => setChoosing(false)} />}
    </>
  );
}
