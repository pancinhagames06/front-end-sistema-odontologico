import { useMemo, useState } from 'react';
import { Plus, SearchX } from 'lucide-react';
import { UserFormModal } from '../components/admin/UserFormModal.jsx';
import { Alert } from '../components/ui/Alert.jsx';
import { Avatar } from '../components/ui/Avatar.jsx';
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
import { normalizeText, pluralize } from '../utils/formatters.js';
import { ROLE_LABELS, isUserInAdminScope } from '../utils/permissions.js';

export default function AdminUsersPage() {
  usePageTitle('Usuários');
  const { user: admin } = useAuth();
  const { users, patients, dentists, createUser, updateUser, setUserStatus } = useData();
  const [q, setQ] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');
  const [modal, setModal] = useState(null); // { mode: 'create' } | { mode: 'edit', user }
  const [toggleTarget, setToggleTarget] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const scoped = useMemo(() => users.filter((u) => isUserInAdminScope(admin, u, patients)), [users, patients, admin]);
  const filtered = scoped.filter((u) => {
    const text = normalizeText(`${u.name} ${u.email}`);
    return (!q.trim() || text.includes(normalizeText(q)))
      && (!role || u.role === role)
      && (!status || (u.status ?? 'active') === status);
  });
  const hasFilters = Boolean(q.trim() || role || status);

  function initialFor(target) {
    const patient = patients.find((p) => p.id === target.patientId);
    const dentist = dentists.find((d) => d.id === target.dentistId);
    return {
      role: target.role, name: target.name, email: target.email,
      cro: dentist?.cro ?? '', specialty: dentist?.specialty ?? '',
      cpf: patient?.cpf ?? '', phone: patient?.phone ?? '',
    };
  }

  function handleSubmit(values) {
    const result = modal.mode === 'create'
      ? createUser(admin, values)
      : updateUser(admin, modal.user.id, values);
    if (result.ok) {
      setFeedback({ tone: 'success', text: modal.mode === 'create' ? 'Usuário criado com sucesso.' : 'Usuário atualizado com sucesso.' });
      setModal(null);
    }
    return result;
  }

  function confirmToggle() {
    const next = (toggleTarget.status ?? 'active') === 'active' ? 'inactive' : 'active';
    const result = setUserStatus(admin, toggleTarget.id, next);
    setFeedback(result.ok
      ? { tone: 'success', text: next === 'inactive' ? 'Usuário desativado.' : 'Usuário reativado.' }
      : { tone: 'error', text: result.error });
    setToggleTarget(null);
  }

  const deactivating = toggleTarget && (toggleTarget.status ?? 'active') === 'active';

  return (
    <>
      <PageHeader
        title="Usuários"
        subtitle="Crie, edite e desative as contas da sua organização."
        actions={
          <Button onClick={() => setModal({ mode: 'create' })} className="w-full sm:w-auto">
            <Plus aria-hidden="true" className="size-4" />
            Novo usuário
          </Button>
        }
      />

      {feedback && <Alert tone={feedback.tone} className="mb-6">{feedback.text}</Alert>}

      <Card as="section" aria-label="Filtros" className="mb-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <FormField id="users-q" label="Buscar por nome ou e-mail">
            <Input type="search" value={q} onChange={(e) => setQ(e.target.value)} />
          </FormField>
          <FormField id="users-role" label="Cargo">
            <Select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="">Todos</option>
              {Object.entries(ROLE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </Select>
          </FormField>
          <FormField id="users-status" label="Status">
            <Select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">Todos</option>
              <option value="active">Ativo</option>
              <option value="inactive">Desativado</option>
            </Select>
          </FormField>
        </div>
        {hasFilters && (
          <div className="mt-4"><Button variant="ghost" size="sm" onClick={() => { setQ(''); setRole(''); setStatus(''); }}>Limpar filtros</Button></div>
        )}
      </Card>

      <Card as="section" aria-labelledby="users-title">
        <h2 id="users-title" className="mb-4 text-lg font-semibold text-ink">{pluralize(filtered.length, 'usuário', 'usuários')}</h2>
        {filtered.length === 0 ? (
          <EmptyState icon={SearchX} title="Nenhum usuário encontrado" description="Ajuste a busca ou os filtros." />
        ) : (
          <ul className="space-y-3">
            {filtered.map((u) => {
              const active = (u.status ?? 'active') === 'active';
              return (
                <li key={u.id} className="flex flex-col gap-4 rounded-card border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar name={u.name} src={u.photo} size="sm" />
                    <div className="min-w-0">
                      <p className="font-semibold text-ink">{u.name}</p>
                      <p className="text-sm break-words text-muted">{u.email}</p>
                      <div className="mt-1.5 flex gap-2">
                        <Badge tone="neutral">{ROLE_LABELS[u.role]}</Badge>
                        <Badge tone={active ? 'brand' : 'danger'}>{active ? 'Ativo' : 'Desativado'}</Badge>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {u.role === 'client' ? (
                      // Dados pessoais do cliente: só o próprio paciente altera, na conta dele.
                      <p className="text-sm text-muted">Dados alterados pelo paciente</p>
                    ) : (
                      <Button variant="secondary" size="sm" onClick={() => setModal({ mode: 'edit', user: u })} aria-label={`Editar ${u.name}`}>Editar</Button>
                    )}
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={u.id === admin.id}
                      onClick={() => setToggleTarget(u)}
                      aria-label={`${active ? 'Desativar' : 'Reativar'} ${u.name}`}
                    >
                      {active ? 'Desativar' : 'Reativar'}
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      {modal && (
        <UserFormModal
          key={modal.user?.id ?? 'new'}
          mode={modal.mode}
          initial={modal.mode === 'edit' ? initialFor(modal.user) : undefined}
          onClose={() => setModal(null)}
          onSubmit={handleSubmit}
        />
      )}

      <Modal
        open={Boolean(toggleTarget)}
        onClose={() => setToggleTarget(null)}
        title={deactivating ? 'Desativar usuário?' : 'Reativar usuário?'}
        description={deactivating
          ? `${toggleTarget?.name} perderá o acesso ao sistema até ser reativado.`
          : `${toggleTarget?.name} voltará a acessar o sistema.`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setToggleTarget(null)}>Cancelar</Button>
            <Button variant={deactivating ? 'danger' : 'primary'} onClick={confirmToggle}>{deactivating ? 'Desativar' : 'Reativar'}</Button>
          </>
        }
      />
    </>
  );
}
