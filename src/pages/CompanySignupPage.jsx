import { useId, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Check, Circle, CircleCheck, UserRound } from 'lucide-react';
import { Alert } from '../components/ui/Alert.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Card } from '../components/ui/Card.jsx';
import { FormField } from '../components/ui/FormField.jsx';
import { Input } from '../components/ui/Input.jsx';
import { ToothIcon } from '../components/ui/ToothIcon.jsx';
import { useData } from '../hooks/useData.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { isValidCnpj, maskCnpjInput, maskPhoneInput, normalizeCnpj } from '../utils/cnpj.js';
import { EMPTY_COMPANY_SIGNUP, validateCompanySignup } from '../utils/companyForm.js';
import { PASSWORD_RULES, getPasswordIssues } from '../utils/validators.js';

// Ordem de foco dos erros = ordem visual dos campos.
const FIELD_ORDER = [
  'company.legalName',
  'company.tradeName',
  'company.cnpj',
  'company.email',
  'company.phone',
  'admin.name',
  'admin.email',
  'admin.password',
  'admin.confirmPassword',
];

function SectionTitle({ id, icon: Icon, title, description }) {
  return (
    <div className="mb-5 flex items-start gap-3">
      <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-control bg-soft text-primary">
        <Icon aria-hidden="true" className="size-5" />
      </span>
      <div>
        <h2 id={id} className="text-lg font-semibold text-ink">{title}</h2>
        <p className="mt-0.5 text-sm text-muted">{description}</p>
      </div>
    </div>
  );
}

// Campo de CNPJ com o ícone de "válido". Recebe id/aria-* do FormField e os repassa ao <input>.
function CnpjInput({ valid, ...props }) {
  return (
    <div className="relative">
      <Input
        inputMode="text"
        autoCapitalize="characters"
        spellCheck={false}
        placeholder="00.000.000/0000-00"
        className="pr-10 font-mono tracking-wide uppercase"
        {...props}
      />
      {valid && <CircleCheck aria-hidden="true" className="absolute top-1/2 right-3 size-5 -translate-y-1/2 text-success" />}
    </div>
  );
}

// Cadastro público de clínica (CNPJ numérico ou alfanumérico) + primeiro administrador.
// Contrato igual ao do backend: POST /api/v1/companies { company: {...}, admin: {...} }.
export default function CompanySignupPage() {
  usePageTitle('Cadastrar clínica');
  const navigate = useNavigate();
  const { createCompany } = useData();
  const uid = useId();
  const fieldId = (key) => `${uid}-${key.replace('.', '-')}`;

  const [values, setValues] = useState(EMPTY_COMPANY_SIGNUP);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const set = (group, field) => (event) => {
    let value = event.target.value;
    if (group === 'company' && field === 'cnpj') value = maskCnpjInput(value);
    if (group === 'company' && field === 'phone') value = maskPhoneInput(value);
    setValues((v) => ({ ...v, [group]: { ...v[group], [field]: value } }));
    // Limpa o erro do campo ao editar.
    setErrors((e) => (e[`${group}.${field}`] ? { ...e, [`${group}.${field}`]: undefined } : e));
  };

  const cnpjComplete = normalizeCnpj(values.company.cnpj).length === 14;
  const cnpjOk = cnpjComplete && isValidCnpj(values.company.cnpj);
  const passwordIssues = getPasswordIssues(values.admin.password);

  function showErrors(next) {
    setErrors(next);
    const first = FIELD_ORDER.find((key) => next[key]);
    if (first) document.getElementById(fieldId(first))?.focus();
  }

  function handleSubmit(event) {
    event.preventDefault();
    setFormError('');
    const local = validateCompanySignup(values);
    if (Object.keys(local).length) {
      showErrors(local);
      return;
    }
    setSubmitting(true);
    // A confirmação de senha fica só na tela; não faz parte do contrato da API.
    const { confirmPassword, ...admin } = values.admin; // eslint-disable-line no-unused-vars
    const result = createCompany({ company: values.company, admin });
    setSubmitting(false);
    if (result.ok) {
      navigate('/login', { replace: true, state: { signup: { clinic: result.company.name, email: result.admin.email } } });
      return;
    }
    if (result.errors) showErrors(result.errors);
    else setFormError(result.error ?? 'Não foi possível cadastrar a clínica. Tente novamente.');
  }

  const field = (key) => ({ id: fieldId(key), error: errors[key] });

  return (
    <div className="flex min-h-screen justify-center bg-canvas px-4 py-10">
      <div className="w-full max-w-2xl">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="mb-4 inline-flex size-14 items-center justify-center rounded-card bg-header text-white">
            <ToothIcon className="size-8" />
          </span>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Cadastre sua clínica</h1>
          <p className="mt-2 max-w-md text-muted">
            Informe os dados da clínica e crie a conta de quem vai administrá-la. Depois, é só entrar e cadastrar a equipe.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          {formError && <Alert tone="error">{formError}</Alert>}
          {Object.values(errors).some(Boolean) && (
            <Alert tone="error" title="Não foi possível cadastrar">
              Revise os campos destacados abaixo.
            </Alert>
          )}

          <Card as="section" aria-labelledby={`${uid}-company`}>
            <SectionTitle
              id={`${uid}-company`}
              icon={Building2}
              title="Dados da clínica"
              description="Como a clínica está registrada na Receita Federal."
            />
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField {...field('company.legalName')} label="Razão social" className="sm:col-span-2">
                <Input
                  value={values.company.legalName}
                  onChange={set('company', 'legalName')}
                  maxLength={150}
                  autoComplete="organization"
                  placeholder="Ex.: Clínica Sorriso Ltda."
                />
              </FormField>
              <FormField
                {...field('company.tradeName')}
                label="Nome fantasia"
                hint="É o nome que aparece no sistema."
                className="sm:col-span-2"
              >
                <Input
                  value={values.company.tradeName}
                  onChange={set('company', 'tradeName')}
                  maxLength={120}
                  placeholder="Ex.: Clínica Sorriso"
                />
              </FormField>
              <FormField
                {...field('company.cnpj')}
                label="CNPJ"
                hint="Aceita o formato numérico e o novo formato com letras."
              >
                <CnpjInput value={values.company.cnpj} onChange={set('company', 'cnpj')} valid={cnpjOk && !errors['company.cnpj']} />
              </FormField>
              <FormField {...field('company.phone')} label="Telefone" optional>
                <Input
                  type="tel"
                  value={values.company.phone}
                  onChange={set('company', 'phone')}
                  autoComplete="tel"
                  placeholder="(11) 3333-4444"
                />
              </FormField>
              <FormField {...field('company.email')} label="E-mail da clínica" className="sm:col-span-2">
                <Input
                  type="email"
                  value={values.company.email}
                  onChange={set('company', 'email')}
                  autoComplete="email"
                  placeholder="contato@suaclinica.com.br"
                />
              </FormField>
            </div>
            <p role="status" className="sr-only">{cnpjComplete ? (cnpjOk ? 'CNPJ válido.' : 'CNPJ inválido.') : ''}</p>
          </Card>

          <Card as="section" aria-labelledby={`${uid}-admin`}>
            <SectionTitle
              id={`${uid}-admin`}
              icon={UserRound}
              title="Administrador da clínica"
              description="Esta pessoa entra no sistema com o e-mail e a senha abaixo e cadastra dentistas e pacientes."
            />
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField {...field('admin.name')} label="Nome completo" className="sm:col-span-2">
                <Input value={values.admin.name} onChange={set('admin', 'name')} maxLength={120} autoComplete="name" />
              </FormField>
              <FormField {...field('admin.email')} label="E-mail de acesso" hint="Usado para entrar no sistema." className="sm:col-span-2">
                <Input type="email" value={values.admin.email} onChange={set('admin', 'email')} autoComplete="username" />
              </FormField>
              <FormField {...field('admin.password')} label="Senha">
                <Input type="password" value={values.admin.password} onChange={set('admin', 'password')} autoComplete="new-password" />
              </FormField>
              <FormField {...field('admin.confirmPassword')} label="Confirmar senha">
                <Input
                  type="password"
                  value={values.admin.confirmPassword}
                  onChange={set('admin', 'confirmPassword')}
                  autoComplete="new-password"
                />
              </FormField>
              <ul className="space-y-1 text-sm sm:col-span-2" aria-label="Requisitos da senha">
                {PASSWORD_RULES.map((rule) => {
                  const ok = values.admin.password && !passwordIssues.includes(rule.id);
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
            </div>
          </Card>

          <div className="flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted">
              Já tem conta?{' '}
              <Link to="/login" className="font-medium text-ink underline underline-offset-4">Entrar</Link>
            </p>
            <Button type="submit" size="lg" loading={submitting} className="w-full sm:w-auto">
              Cadastrar clínica
            </Button>
          </div>
          <p className="text-center text-xs text-muted">
            Demonstração: os dados ficam salvos apenas neste navegador.
          </p>
        </form>
      </div>
    </div>
  );
}
