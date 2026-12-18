import { useId, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { users as demoUsers } from '../data/users.js';
import { Alert } from '../components/ui/Alert.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Card } from '../components/ui/Card.jsx';
import { FormField } from '../components/ui/FormField.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Modal } from '../components/ui/Modal.jsx';
import { ToothIcon } from '../components/ui/ToothIcon.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useData } from '../hooks/useData.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { ROLE_LABELS } from '../utils/permissions.js';
import { isValidEmail } from '../utils/validators.js';

function ForgotPasswordModal({ open, onClose }) {
  const emailId = useId();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  function close() {
    setEmail('');
    setError('');
    setSent(false);
    onClose();
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!isValidEmail(email)) {
      setError('Informe um e-mail válido.');
      return;
    }
    setError('');
    setSent(true);
  }

  return (
    <Modal
      open={open}
      onClose={close}
      title="Esqueci minha senha"
      description="Informe o e-mail da sua conta para receber as instruções de redefinição."
      footer={
        sent ? (
          <Button onClick={close}>Fechar</Button>
        ) : (
          <>
            <Button variant="secondary" onClick={close}>Cancelar</Button>
            <Button type="submit" form="forgot-form">Enviar instruções</Button>
          </>
        )
      }
    >
      {sent ? (
        <Alert tone="success" title="Solicitação registrada">
          Se este e-mail estiver cadastrado, você receberá as instruções de redefinição.
          Fluxo demonstrativo: nenhum e-mail é enviado de verdade.
        </Alert>
      ) : (
        <form id="forgot-form" onSubmit={handleSubmit} noValidate>
          <FormField id={emailId} label="E-mail" error={error}>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" data-autofocus />
          </FormField>
        </form>
      )}
    </Modal>
  );
}

export default function LoginPage() {
  usePageTitle('Entrar');
  const { login } = useAuth();
  const { resetDemoData } = useData();
  const location = useLocation();
  // Vindo do cadastro de clínica: mostra a confirmação e já preenche o e-mail do administrador.
  const signup = location.state?.signup;
  const uid = useId();
  const emailId = `${uid}-email`;
  const passwordId = `${uid}-password`;

  const [email, setEmail] = useState(signup?.email ?? '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
    setFormError('');
    const next = {};
    if (!email.trim()) next.email = 'Informe seu e-mail.';
    else if (!isValidEmail(email)) next.email = 'Informe um e-mail válido.';
    if (!password) next.password = 'Informe sua senha.';
    setErrors(next);
    if (next.email || next.password) {
      document.getElementById(next.email ? emailId : passwordId)?.focus();
      return;
    }
    // Em caso de sucesso, o redirecionamento por cargo é feito pela rota pública (PublicOnly).
    const result = login({ email, password });
    if (!result.ok) setFormError(result.error);
  }

  function fillDemo(account) {
    setEmail(account.email);
    setPassword(account.password);
    setErrors({});
    setFormError('');
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="mb-4 inline-flex size-14 items-center justify-center rounded-card bg-header text-white">
            <ToothIcon className="size-8" />
          </span>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Bem-vindo ao seu espaço de cuidado.</h1>
          <p className="mt-2 text-muted">Entre com seu e-mail e senha para continuar.</p>
        </div>

        <Card>
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {signup && !formError && (
              <Alert tone="success" title="Clínica cadastrada">
                {signup.clinic} está pronta. Entre com a senha que você acabou de criar.
              </Alert>
            )}
            {formError && <Alert tone="error">{formError}</Alert>}

            <FormField id={emailId} label="E-mail" error={errors.email}>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
                placeholder="voce@email.com"
              />
            </FormField>

            <FormField id={passwordId} label="Senha" error={errors.password}>
              <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} visible={showPassword} onToggle={() => setShowPassword((v) => !v)} />
            </FormField>

            <Button type="submit" size="lg" className="w-full">Entrar</Button>

            <p className="text-center">
              <button
                type="button"
                onClick={() => setForgotOpen(true)}
                className="min-h-9 rounded-sm text-sm font-medium text-ink underline underline-offset-4 hover:text-primary-hover"
              >
                Esqueci minha senha
              </button>
            </p>
          </form>
        </Card>

        <p className="mt-5 text-center text-sm text-muted">
          Sua clínica ainda não usa o sistema?{' '}
          <Link to="/cadastro-clinica" className="font-medium text-ink underline underline-offset-4">Cadastre sua clínica</Link>
        </p>

        <details className="mt-5 rounded-card border border-line bg-surface px-5 py-3 text-sm">
          <summary className="cursor-pointer font-medium text-ink">Contas de demonstração</summary>
          <p className="mt-3 text-muted">Dados fictícios. Escolha uma conta para preencher o formulário.</p>
          <ul className="mt-3 divide-y divide-line">
            {demoUsers.map((account) => (
              <li key={account.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="font-medium text-ink">{ROLE_LABELS[account.role]} · {account.name}</p>
                  <p className="truncate text-muted">{account.email} · {account.password}</p>
                </div>
                <Button variant="secondary" size="sm" onClick={() => fillDemo(account)} aria-label={`Usar conta de ${account.name}`}>
                  Usar
                </Button>
              </li>
            ))}
          </ul>
          <div className="mt-3 border-t border-line pt-3">
            <button
              type="button"
              onClick={() => { resetDemoData(); setResetDone(true); }}
              className="min-h-9 rounded-sm text-sm font-medium text-ink underline underline-offset-4"
            >
              Restaurar dados de demonstração
            </button>
            {resetDone && <p role="status" className="mt-1 text-success">Dados originais restaurados.</p>}
          </div>
        </details>
      </div>

      <ForgotPasswordModal open={forgotOpen} onClose={() => setForgotOpen(false)} />
    </div>
  );
}

// Campo de senha com botão de exibir/ocultar.
function PasswordInput({ visible, onToggle, ...props }) {
  return (
    <div className="relative">
      <Input type={visible ? 'text' : 'password'} autoComplete="current-password" className="pr-12" {...props} />
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={visible}
        aria-label={visible ? 'Ocultar senha' : 'Exibir senha'}
        className="absolute top-1/2 right-1 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-control text-muted hover:text-ink"
      >
        {visible ? <EyeOff aria-hidden="true" className="size-5" /> : <Eye aria-hidden="true" className="size-5" />}
      </button>
    </div>
  );
}
