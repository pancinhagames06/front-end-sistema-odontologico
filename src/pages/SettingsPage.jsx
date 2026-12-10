import { useId, useRef, useState } from 'react';
import { Check, Circle } from 'lucide-react';
import { Alert } from '../components/ui/Alert.jsx';
import { Avatar } from '../components/ui/Avatar.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Card } from '../components/ui/Card.jsx';
import { FormField } from '../components/ui/FormField.jsx';
import { Input } from '../components/ui/Input.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useTheme } from '../hooks/useTheme.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { resizeImageToDataUrl } from '../utils/image.js';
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
  return (
    <>
      <PageHeader title="Configurações" subtitle="Dados da conta, segurança e aparência." />
      <div className="max-w-3xl space-y-6">
        <ProfileSection />
        <EmailSection />
        <PasswordSection />
        <AppearanceSection />
        <p className="text-sm text-muted">Alterações ficam salvas apenas neste navegador (demonstração).</p>
      </div>
    </>
  );
}
