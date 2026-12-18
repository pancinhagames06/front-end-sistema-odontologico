import { useId, useState } from 'react';
import { Alert } from '../ui/Alert.jsx';
import { Button } from '../ui/Button.jsx';
import { FormField } from '../ui/FormField.jsx';
import { Input, Select } from '../ui/Input.jsx';
import { Modal } from '../ui/Modal.jsx';
import { ROLE_LABELS } from '../../utils/permissions.js';
import { todayIso } from '../../utils/formatters.js';

// Criar/editar usuário. O cargo só pode ser escolhido na criação. Montar com "key" para reiniciar o estado.
// lockRole: abre já com o cargo definido (ex.: "Cadastrar paciente" em Admin › Pacientes).
export function UserFormModal({ mode, initial, onClose, onSubmit, lockRole = false, title, description, submitLabel }) {
  const uid = useId();
  const isNew = mode === 'create';
  const [values, setValues] = useState({
    role: 'dentist', name: '', email: '', password: '', cro: '', specialty: '', cpf: '', phone: '', birthDate: '', ...initial,
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (field) => (e) => setValues((v) => ({ ...v, [field]: e.target.value }));
  const id = (field) => `${uid}-${field}`;

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');
    setSaving(true);
    const result = await onSubmit(values);
    setSaving(false);
    if (result.ok) return;
    setErrors(result.errors ?? {});
    if (result.error) setFormError(result.error);
    const firstField = Object.keys(result.errors ?? {})[0];
    if (firstField) document.getElementById(id(firstField))?.focus();
  }

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={title ?? (isNew ? 'Novo usuário' : 'Editar usuário')}
      description={description ?? (isNew ? 'Crie uma conta para a sua organização.' : 'Atualize os dados do usuário.')}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button type="submit" form={`${uid}-form`} loading={saving}>{submitLabel ?? (isNew ? 'Criar usuário' : 'Salvar alterações')}</Button>
        </>
      }
    >
      <form id={`${uid}-form`} onSubmit={handleSubmit} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {formError && <Alert tone="error" className="sm:col-span-2">{formError}</Alert>}

        {!lockRole && (
          <FormField id={id('role')} label="Cargo" error={errors.role}>
            <Select value={values.role} onChange={set('role')} disabled={!isNew}>
              {Object.entries(ROLE_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </Select>
          </FormField>
        )}
        <FormField id={id('name')} label="Nome completo" error={errors.name} className={lockRole ? 'sm:col-span-2' : undefined}>
          <Input value={values.name} onChange={set('name')} autoComplete="off" />
        </FormField>
        <FormField id={id('email')} label="E-mail" error={errors.email} className="sm:col-span-2">
          <Input type="email" value={values.email} onChange={set('email')} autoComplete="off" />
        </FormField>

        {isNew && (
          <FormField id={id('password')} label="Senha inicial" error={errors.password} hint="Mínimo de 8 caracteres, com letras e números." className="sm:col-span-2">
            <Input type="password" value={values.password} onChange={set('password')} autoComplete="new-password" />
          </FormField>
        )}

        {values.role === 'dentist' && (
          <>
            <FormField id={id('cro')} label="Registro profissional (CRO)" error={errors.cro}>
              <Input value={values.cro} onChange={set('cro')} placeholder="CRO-SP 000000" />
            </FormField>
            <FormField id={id('specialty')} label="Especialidade" error={errors.specialty}>
              <Input value={values.specialty} onChange={set('specialty')} />
            </FormField>
          </>
        )}

        {values.role === 'client' && (
          <>
            <FormField id={id('cpf')} label="CPF" error={errors.cpf} hint="Use dados fictícios.">
              <Input value={values.cpf} onChange={set('cpf')} inputMode="numeric" />
            </FormField>
            <FormField id={id('phone')} label="Telefone" optional>
              <Input value={values.phone} onChange={set('phone')} inputMode="tel" />
            </FormField>
            {isNew && (
              <FormField id={id('birthDate')} label="Data de nascimento" optional error={errors.birthDate}>
                <Input type="date" value={values.birthDate} max={todayIso()} onChange={set('birthDate')} />
              </FormField>
            )}
          </>
        )}
      </form>
    </Modal>
  );
}
