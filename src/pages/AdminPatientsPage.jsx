import { useMemo, useState } from 'react';
import { KeyRound, SearchX, UserPlus, Users } from 'lucide-react';
import { UserFormModal } from '../components/admin/UserFormModal.jsx';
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
import { normalizeCpf, normalizeText, pluralize } from '../utils/formatters.js';

// CPF mascarado: a recepção confere o paciente sem ver o documento inteiro (mesmo formato da API).
export function maskCpf(cpf) {
  const d = normalizeCpf(cpf);
  return d.length === 11 ? `***.${d.slice(3, 6)}.${d.slice(6, 9)}-**` : '***';
}

// Recepção (administrador): cadastra o paciente antes da consulta e confere se ele já existe.
// Mostra só nome, CPF mascarado e se tem acesso: nada de e-mail, telefone, anamnese ou relatórios.
export default function AdminPatientsPage() {
  usePageTitle('Pacientes');
  const { user: admin } = useAuth();
  const { users, patients, createUser, createPatientAccess } = useData();
  const [q, setQ] = useState('');
  const [access, setAccess] = useState('');
  const [registering, setRegistering] = useState(false);
  const [accessTarget, setAccessTarget] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const rows = useMemo(() => {
    const withAccess = new Set(users.filter((u) => u.role === 'client').map((u) => u.patientId));
    return patients
      .filter((p) => p.organizationIds?.includes(admin.organizationId))
      .map((p) => ({ id: p.id, name: p.name, cpf: normalizeCpf(p.cpf), hasAccess: withAccess.has(p.id) }))
      .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  }, [users, patients, admin.organizationId]);

  const filtered = rows.filter((p) => {
    const text = q.trim();
    const digits = text.replace(/\D/g, '');
    const byCpf = /^[\d.\-\s]+$/.test(text) && digits && p.cpf.includes(digits);
    const matches = !text || byCpf || normalizeText(p.name).includes(normalizeText(text));
    return matches && (!access || (access === 'with') === p.hasAccess);
  });
  const hasFilters = Boolean(q.trim() || access);

  function handleRegister(values) {
    const result = createUser(admin, { ...values, role: 'client' });
    if (result.ok) {
      setFeedback({ tone: 'success', text: `${values.name.trim()} foi cadastrado(a). O paciente já pode entrar com o e-mail e a senha inicial.` });
      setRegistering(false);
    }
    return result;
  }

  return (
    <>
      <PageHeader
        title="Pacientes"
        subtitle="Cadastre o paciente antes da consulta e confira se ele já tem cadastro na clínica."
        actions={
          <Button onClick={() => { setFeedback(null); setRegistering(true); }} className="w-full sm:w-auto">
            <UserPlus aria-hidden="true" className="size-4" />
            Cadastrar paciente
          </Button>
        }
      />

      {feedback && <Alert tone={feedback.tone} className="mb-6">{feedback.text}</Alert>}

      <Card as="section" aria-label="Busca" className="mb-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <FormField id="patients-q" label="Buscar por nome ou CPF" className="sm:col-span-2">
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ex.: Ana ou 222.333" autoComplete="off" />
          </FormField>
          <FormField id="patients-access" label="Acesso">
            <Select value={access} onChange={(e) => setAccess(e.target.value)}>
              <option value="">Todos</option>
              <option value="with">Com acesso</option>
              <option value="without">Sem acesso</option>
            </Select>
          </FormField>
        </div>
        {hasFilters && (
          <div className="mt-4"><Button variant="ghost" size="sm" onClick={() => { setQ(''); setAccess(''); }}>Limpar filtros</Button></div>
        )}
      </Card>

      <Card as="section" aria-labelledby="admin-patients-title">
        <h2 id="admin-patients-title" className="text-lg font-semibold text-ink">{pluralize(filtered.length, 'paciente', 'pacientes')}</h2>
        <p className="mt-1 mb-4 text-sm text-muted">
          Por privacidade, aqui aparecem só o nome e parte do CPF. Os dados pessoais são alterados pelo próprio paciente,
          e a anamnese e os relatórios ficam com os dentistas.
        </p>
        {filtered.length === 0 ? (
          hasFilters ? (
            <EmptyState
              icon={SearchX}
              title="Nenhum paciente encontrado"
              description="Se o paciente ainda não tem cadastro, cadastre-o agora."
              action={<Button onClick={() => setRegistering(true)}>Cadastrar paciente</Button>}
            />
          ) : (
            <EmptyState icon={Users} title="Nenhum paciente cadastrado" description="Cadastre o primeiro paciente da clínica." />
          )
        ) : (
          <ul className="space-y-3">
            {filtered.map((p) => (
              <li key={p.id} className="flex flex-col gap-3 rounded-card border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="font-semibold break-words text-ink">{p.name}</p>
                  <p className="text-sm text-muted">CPF {maskCpf(p.cpf)}</p>
                  <div className="mt-1.5">
                    <Badge tone={p.hasAccess ? 'brand' : 'neutral'}>{p.hasAccess ? 'Com acesso' : 'Sem acesso'}</Badge>
                  </div>
                </div>
                {!p.hasAccess && (
                  <Button variant="secondary" size="sm" onClick={() => { setFeedback(null); setAccessTarget(p); }} aria-label={`Criar acesso para ${p.name}`}>
                    <KeyRound aria-hidden="true" className="size-4" />
                    Criar acesso
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>

      {registering && (
        <UserFormModal
          mode="create"
          lockRole
          initial={{ role: 'client' }}
          title="Cadastrar paciente"
          description="Os dados e a senha inicial do paciente. Ele poderá conferir e corrigir os dados entrando na conta."
          submitLabel="Cadastrar paciente"
          onClose={() => setRegistering(false)}
          onSubmit={handleRegister}
        />
      )}

      {accessTarget && (
        <AccessModal
          key={accessTarget.id}
          patient={accessTarget}
          onClose={() => setAccessTarget(null)}
          onSubmit={(values) => {
            const result = createPatientAccess(admin, accessTarget.id, values);
            if (result.ok) {
              setFeedback({ tone: 'success', text: `Acesso criado para ${accessTarget.name}. Ele entra com o e-mail do cadastro e a senha inicial.` });
              setAccessTarget(null);
            }
            return result;
          }}
        />
      )}
    </>
  );
}

// Criar o acesso (login) de um paciente já cadastrado: usa os dados do cadastro; o admin só define a senha.
function AccessModal({ patient, onClose, onSubmit }) {
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');

  function submit(event) {
    event.preventDefault();
    setFormError('');
    const result = onSubmit({ password, email });
    if (result.ok) return;
    setErrors(result.errors ?? {});
    if (result.error) setFormError(result.error);
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Criar acesso"
      description={`${patient.name} · CPF ${maskCpf(patient.cpf)}`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button type="submit" form="access-form">Criar acesso</Button>
        </>
      }
    >
      <form id="access-form" onSubmit={submit} noValidate className="grid grid-cols-1 gap-4">
        {formError && <Alert tone="error">{formError}</Alert>}
        <FormField id="access-password" label="Senha inicial" error={errors.password} hint="Mínimo de 8 caracteres, com letras e números.">
          <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
        </FormField>
        <FormField
          id="access-email"
          label="Outro e-mail de acesso"
          optional
          error={errors.email}
          hint="Deixe em branco para usar o e-mail do cadastro."
        >
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="off" />
        </FormField>
      </form>
    </Modal>
  );
}
