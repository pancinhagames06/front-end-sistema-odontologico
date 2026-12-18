import { normalizeCpf, todayIso } from './formatters.js';

export function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value ?? '').trim());
}

// CPF fictício nos mocks: valida apenas o formato (11 dígitos), não o dígito verificador.
export function isCpfShape(value) {
  return normalizeCpf(value).length === 11;
}

export const PASSWORD_RULES = [
  { id: 'length', label: 'Pelo menos 8 caracteres', test: (v) => v.length >= 8 },
  { id: 'letter', label: 'Pelo menos uma letra', test: (v) => /[A-Za-zÀ-ÿ]/.test(v) },
  { id: 'digit', label: 'Pelo menos um número', test: (v) => /\d/.test(v) },
];

export function getPasswordIssues(value = '') {
  return PASSWORD_RULES.filter((rule) => !rule.test(String(value))).map((rule) => rule.id);
}

export function isEmailTaken(users, email, ignoreUserId) {
  const target = String(email).trim().toLowerCase();
  return users.some((u) => u.id !== ignoreUserId && u.email.toLowerCase() === target);
}

// Validação do formulário de usuários (usada na tela e novamente na camada de dados).
export function validateUserForm(values, { isNew, users, patients, editingUser }) {
  const errors = {};
  if (!values.name?.trim()) errors.name = 'Informe o nome completo.';

  if (!values.email?.trim()) errors.email = 'Informe o e-mail.';
  else if (!isValidEmail(values.email)) errors.email = 'Informe um e-mail válido.';
  else if (isEmailTaken(users, values.email, editingUser?.id)) errors.email = 'Este e-mail já está cadastrado.';

  if (isNew && getPasswordIssues(values.password).length > 0) {
    errors.password = 'A senha deve ter ao menos 8 caracteres, com letras e números.';
  }

  if (values.role === 'dentist') {
    if (!values.cro?.trim()) errors.cro = 'Informe o registro profissional (CRO).';
    if (!values.specialty?.trim()) errors.specialty = 'Informe a especialidade.';
  }

  if (values.role === 'client') {
    const ignoreId = editingUser?.patientId;
    if (values.birthDate && (values.birthDate > todayIso() || values.birthDate < '1900-01-01')) {
      errors.birthDate = 'Informe uma data de nascimento válida.';
    }
    if (!isCpfShape(values.cpf)) errors.cpf = 'Informe um CPF com 11 dígitos.';
    else if (patients.some((p) => p.id !== ignoreId && normalizeCpf(p.cpf) === normalizeCpf(values.cpf))) {
      errors.cpf = 'Este CPF já está cadastrado.';
    }
  }
  return errors;
}
