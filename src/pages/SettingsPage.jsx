import { useId, useRef, useState } from 'react';
import { Check, Circle, ExternalLink, FileText, Printer, Upload } from 'lucide-react';
import { Alert } from '../components/ui/Alert.jsx';
import { Avatar } from '../components/ui/Avatar.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Card } from '../components/ui/Card.jsx';
import { FormField } from '../components/ui/FormField.jsx';
import { Input } from '../components/ui/Input.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useData } from '../hooks/useData.js';
import { useTheme } from '../hooks/useTheme.js';
import { useContractTemplate } from '../hooks/useContractTemplate.js';
import { Modal } from '../components/ui/Modal.jsx';
import { formatFileSize, printPdf } from '../utils/pdf.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { resizeImageToDataUrl } from '../utils/image.js';
import { formatCpf, todayIso } from '../utils/formatters.js';
import { ROLE_LABELS } from '../utils/permissions.js';
import { PASSWORD_RULES, getPasswordIssues } from '../utils/validators.js';

function Section({ title, description, children }) {
  const id = useId();
  return (
    <Card as="section" aria-labelledby={id}>
      <h2 id={id} className="text-lg font-semibold text-ink">{title}</h2>
      {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      <div className="mt-5">{children}</div>
    </Card>
  );
}

function ProfileSection() {
  const { user, updateProfile } = useAuth();
  const uid = useId();
  const fileRef = useRef(null);
  const [name, setName] = useState(user.name);
  const [photo, setPhoto] = useState(undefined); // undefined = sem mudança · null = remover · string = nova
  const [nameError, setNameError] = useState('');
  const [photoError, setPhotoError] = useState('');
  const [feedback, setFeedback] = useState(null);

  const shownPhoto = photo === undefined ? user.photo : photo;

  async function onFile(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      setPhoto(await resizeImageToDataUrl(file));
      setPhotoError('');
    } catch (err) {
      setPhotoError(err.message);
    }
  }

  function save(event) {
    event.preventDefault();
    setFeedback(null);
    const result = updateProfile({ name, photo });
    if (result.ok) {
      setNameError('');
      setPhoto(undefined);
      setFeedback({ tone: 'success', text: 'Perfil atualizado com sucesso.' });
    } else if (result.field === 'name') setNameError(result.error);
    else setFeedback({ tone: 'error', text: result.error });
  }

  return (
    <Section title="Perfil" description="Foto, nome e dados da sua conta.">
      <form onSubmit={save} noValidate className="space-y-5">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar name={name || user.name} src={shownPhoto} size="lg" />
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" size="sm" onClick={() => fileRef.current?.click()}>Alterar foto</Button>
              {shownPhoto && <Button variant="ghost" size="sm" onClick={() => { setPhoto(null); setPhotoError(''); }}>Remover foto</Button>}
            </div>
            <input ref={fileRef} type="file" accept="image/*" onChange={onFile} className="sr-only" tabIndex={-1} aria-label="Escolher foto de perfil" />
            {photo !== undefined && <p className="text-sm text-muted">Prévia da foto. Salve para aplicar.</p>}
            {photoError && <p className="text-sm font-medium text-danger">{photoError}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField id={`${uid}-name`} label="Nome" error={nameError}>
            <Input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
          </FormField>
          <FormField id={`${uid}-role`} label="Cargo">
            <Input value={ROLE_LABELS[user.role]} readOnly disabled />
          </FormField>
          <FormField id={`${uid}-email`} label="E-mail" hint="Para trocar, use a seção Alterar e-mail." className="sm:col-span-2">
            <Input value={user.email} readOnly disabled />
          </FormField>
        </div>

        {feedback && <Alert tone={feedback.tone}>{feedback.text}</Alert>}
        <Button type="submit">Salvar alterações</Button>
      </form>
    </Section>
  );
}

// Só o próprio paciente altera os seus dados pessoais. Nome: Perfil; e-mail: Alterar e-mail; CPF fixo.
function PersonalDataSection() {
  const { user } = useAuth();
  const { patients, updateOwnPersonalData } = useData();
  const uid = useId();
  const patient = patients.find((p) => p.id === user.patientId);
  const [phone, setPhone] = useState(patient?.phone ?? '');
  const [birthDate, setBirthDate] = useState(patient?.birthDate ?? '');
  const [errors, setErrors] = useState({});
  const [feedback, setFeedback] = useState(null);

  if (!patient) return null;

  function save(event) {
    event.preventDefault();
    setFeedback(null);
    const result = updateOwnPersonalData(user, { phone, birthDate });
    if (result.ok) {
      setErrors({});
      setFeedback({ tone: 'success', text: 'Dados pessoais atualizados com sucesso.' });
    } else if (result.errors) setErrors(result.errors);
    else setFeedback({ tone: 'error', text: result.error });
  }

  return (
    <Section
      title="Dados pessoais"
      description="Somente você pode alterar estes dados. As clínicas que atendem você passam a ver as informações atualizadas."
    >
      <form onSubmit={save} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField id={`${uid}-cpf`} label="CPF" hint="O CPF não pode ser alterado." className="sm:col-span-2">
          <Input value={formatCpf(patient.cpf)} readOnly disabled />
        </FormField>
        <FormField id={`${uid}-phone`} label="Telefone" optional>
          <Input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" />
        </FormField>
        <FormField id={`${uid}-birth`} label="Data de nascimento" optional error={errors.birthDate}>
          <Input type="date" value={birthDate} max={todayIso()} onChange={(e) => setBirthDate(e.target.value)} />
        </FormField>
        {feedback && <Alert tone={feedback.tone} className="sm:col-span-2">{feedback.text}</Alert>}
        <div className="sm:col-span-2"><Button type="submit">Salvar dados pessoais</Button></div>
      </form>
    </Section>
  );
}

function EmailSection() {
  const { user, changeEmail } = useAuth();
  const uid = useId();
  const [newEmail, setNewEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [feedback, setFeedback] = useState(null);

  function submit(event) {
    event.preventDefault();
    setFeedback(null);
    const next = {};
    if (!newEmail.trim()) next.newEmail = 'Informe o novo e-mail.';
    if (!password) next.password = 'Confirme com a sua senha.';
    if (Object.keys(next).length) { setErrors(next); return; }
    const result = changeEmail({ newEmail, password });
    if (result.ok) {
      setErrors({}); setNewEmail(''); setPassword('');
      setFeedback({ tone: 'success', text: 'E-mail atualizado com sucesso.' });
    } else if (result.field) setErrors({ [result.field]: result.error });
    else setFeedback({ tone: 'error', text: result.error });
  }

  return (
    <Section title="Alterar e-mail" description="Confirme com a sua senha para trocar o e-mail de acesso.">
      <form onSubmit={submit} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField id={`${uid}-current`} label="E-mail atual" className="sm:col-span-2">
          <Input value={user.email} readOnly disabled />
        </FormField>
        <FormField id={`${uid}-new`} label="Novo e-mail" error={errors.newEmail}>
          <Input type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} autoComplete="off" />
        </FormField>
        <FormField id={`${uid}-pw`} label="Senha para confirmar" error={errors.password}>
          <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
        </FormField>
        {feedback && <Alert tone={feedback.tone} className="sm:col-span-2">{feedback.text}</Alert>}
        <div className="sm:col-span-2"><Button type="submit">Atualizar e-mail</Button></div>
      </form>
    </Section>
  );
}

function PasswordSection() {
  const { changePassword } = useAuth();
  const uid = useId();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState({});
  const [feedback, setFeedback] = useState(null);
  const issues = getPasswordIssues(next);

  function submit(event) {
    event.preventDefault();
    setFeedback(null);
    const e = {};
    if (!current) e.current = 'Informe a senha atual.';
    if (issues.length) e.next = 'A nova senha não atende aos requisitos abaixo.';
    if (confirm !== next) e.confirm = 'A confirmação não é igual à nova senha.';
    if (Object.keys(e).length) { setErrors(e); return; }
    const result = changePassword({ currentPassword: current, newPassword: next });
    if (result.ok) {
      setErrors({}); setCurrent(''); setNext(''); setConfirm('');
      setFeedback({ tone: 'success', text: 'Senha alterada com sucesso.' });
    } else if (result.field === 'currentPassword') setErrors({ current: result.error });
    else setFeedback({ tone: 'error', text: result.error });
  }

  return (
    <Section title="Alterar senha">
      <form onSubmit={submit} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField id={`${uid}-cur`} label="Senha atual" error={errors.current} className="sm:col-span-2">
          <Input type="password" value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" />
        </FormField>
        <FormField id={`${uid}-new`} label="Nova senha" error={errors.next}>
          <Input type="password" value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" />
        </FormField>
        <FormField id={`${uid}-conf`} label="Confirmar nova senha" error={errors.confirm}>
          <Input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
        </FormField>
        <ul className="space-y-1 text-sm sm:col-span-2" aria-label="Requisitos da senha">
          {PASSWORD_RULES.map((rule) => {
            const ok = !issues.includes(rule.id);
            const Icon = ok ? Check : Circle;
            return (
              <li key={rule.id} className={`flex items-center gap-2 ${ok ? 'text-success' : 'text-muted'}`}>
                <Icon aria-hidden="true" className="size-4" />
                {rule.label}
                <span className="sr-only">{ok ? ' (atendido)' : ' (pendente)'}</span>
              </li>
            );
          })}
        </ul>
        {feedback && <Alert tone={feedback.tone} className="sm:col-span-2">{feedback.text}</Alert>}
        <div className="sm:col-span-2"><Button type="submit">Alterar senha</Button></div>
      </form>
    </Section>
  );
}

// Somente dentistas: PDF do contrato padrão usado nos relatórios e nos procedimentos.
function ContractSection() {
  const { user } = useAuth();
  const { status, template, url, save, remove } = useContractTemplate(user.dentistId);
  const fileRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [confirmRemove, setConfirmRemove] = useState(false);

  async function onFile(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setBusy(true);
    setFeedback(null);
    const replacing = Boolean(template);
    const result = await save(file);
    setBusy(false);
    setFeedback(result.ok
      ? { tone: 'success', text: replacing ? 'Contrato padrão substituído.' : 'Contrato padrão enviado.' }
      : { tone: 'error', text: result.error });
  }

  async function onRemove() {
    setConfirmRemove(false);
    const result = await remove();
    setFeedback(result.ok ? { tone: 'success', text: 'Contrato padrão removido.' } : { tone: 'error', text: result.error });
  }

  return (
    <Section
      title="Contrato padrão"
      description="PDF impresso para o paciente assinar antes de cada relatório e no início de cada procedimento."
    >
      <input
        ref={fileRef}
        type="file"
        accept="application/pdf,.pdf"
        onChange={onFile}
        className="sr-only"
        tabIndex={-1}
        aria-label="Escolher PDF do contrato padrão"
      />

      {status === 'loading' ? (
        <p role="status" className="text-sm text-muted">Carregando…</p>
      ) : template ? (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-card border border-line bg-soft p-4">
            <FileText aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" />
            <div className="min-w-0">
              <p className="font-medium break-words text-ink">{template.fileName}</p>
              <p className="text-sm text-muted">
                Enviado em {new Date(template.uploadedAt).toLocaleDateString('pt-BR')} · {formatFileSize(template.size)}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={() => printPdf(url)} disabled={!url}>
              <Printer aria-hidden="true" className="size-4" />
              Imprimir
            </Button>
            <a
              href={url ?? undefined}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-9 items-center justify-center gap-2 rounded-control border border-line bg-surface px-3.5 py-1.5 text-sm font-medium text-ink hover:bg-soft"
            >
              <ExternalLink aria-hidden="true" className="size-4" />
              Abrir PDF
              <span className="sr-only">(abre em nova aba)</span>
            </a>
            <Button variant="secondary" size="sm" loading={busy} onClick={() => fileRef.current?.click()}>
              <Upload aria-hidden="true" className="size-4" />
              Substituir PDF
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setConfirmRemove(true)}>Remover</Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-start gap-3 rounded-card border border-dashed border-field p-5">
          <p className="text-sm text-muted">Nenhum contrato enviado. Envie um PDF de até 10 MB.</p>
          <Button size="sm" loading={busy} onClick={() => fileRef.current?.click()}>
            <Upload aria-hidden="true" className="size-4" />
            Enviar PDF do contrato
          </Button>
        </div>
      )}

      {feedback && <Alert tone={feedback.tone} className="mt-4">{feedback.text}</Alert>}
      <p className="mt-4 text-sm text-muted">
        Demonstração: o PDF fica guardado apenas neste navegador. Relatórios e procedimentos já criados mantêm o registro da assinatura mesmo que o contrato seja trocado.
      </p>

      <Modal
        open={confirmRemove}
        onClose={() => setConfirmRemove(false)}
        title="Remover o contrato padrão?"
        description="Você poderá enviar outro PDF depois. As assinaturas já registradas não são afetadas."
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmRemove(false)}>Cancelar</Button>
            <Button variant="danger" onClick={onRemove}>Remover</Button>
          </>
        }
      />
    </Section>
  );
}

function AppearanceSection() {
  const { theme, toggleTheme } = useTheme();
  const dark = theme === 'dark';
  const labelId = useId();
  return (
    <Section title="Aparência" description="A preferência é aplicada na hora e lembrada neste navegador.">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p id={labelId} className="font-medium text-ink">Modo escuro</p>
          <p className="text-sm text-muted">{dark ? 'Ativado' : 'Desativado'}</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={dark}
          aria-labelledby={labelId}
          onClick={toggleTheme}
          className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border border-line transition-colors ${dark ? 'bg-primary' : 'bg-soft'}`}
        >
          <span className={`inline-block size-6 rounded-full bg-surface shadow transition-transform ${dark ? 'translate-x-7' : 'translate-x-1'}`} />
        </button>
      </div>
    </Section>
  );
}

export default function SettingsPage() {
  usePageTitle('Configurações');
  const { user } = useAuth();
  return (
    <>
      <PageHeader
        title="Configurações"
        subtitle={user.role === 'dentist' ? 'Dados da conta, contrato padrão, segurança e aparência.' : 'Dados da conta, segurança e aparência.'}
      />
      <div className="max-w-3xl space-y-6">
        <ProfileSection />
        {user.role === 'client' && <PersonalDataSection />}
        {user.role === 'dentist' && <ContractSection />}
        <EmailSection />
        <PasswordSection />
        <AppearanceSection />
        <p className="text-sm text-muted">Alterações ficam salvas apenas neste navegador (demonstração).</p>
      </div>
    </>
  );
}
