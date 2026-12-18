import { isValidCnpj } from './cnpj.js';
import { getPasswordIssues, isValidEmail } from './validators.js';

export const EMPTY_COMPANY_SIGNUP = {
  company: { legalName: '', tradeName: '', cnpj: '', email: '', phone: '' },
  admin: { name: '', email: '', password: '', confirmPassword: '' },
};

// Mesmas regras e mensagens do backend (CreateCompanyDto). Chaves no formato da API: "company.cnpj".
export function validateCompanySignup(values) {
  const { company = {}, admin = {} } = values ?? {};
  const errors = {};

  if (!company.legalName?.trim()) errors['company.legalName'] = 'Informe a razão social.';
  else if (company.legalName.trim().length > 150) errors['company.legalName'] = 'A razão social deve ter no máximo 150 caracteres.';
  if (!company.tradeName?.trim()) errors['company.tradeName'] = 'Informe o nome fantasia.';
  else if (company.tradeName.trim().length > 120) errors['company.tradeName'] = 'O nome fantasia deve ter no máximo 120 caracteres.';
  if (!company.cnpj?.trim()) errors['company.cnpj'] = 'Informe o CNPJ.';
  else if (!isValidCnpj(company.cnpj)) errors['company.cnpj'] = 'CNPJ inválido. Confira os números e os dígitos verificadores.';
  if (!isValidEmail(company.email)) errors['company.email'] = 'Informe um e-mail válido para a clínica.';
  const phone = String(company.phone ?? '').replace(/\D/g, '');
  if (phone && !/^\d{10,11}$/.test(phone)) errors['company.phone'] = 'Informe o telefone com DDD (10 ou 11 dígitos).';

  if (!admin.name?.trim()) errors['admin.name'] = 'Informe o nome do administrador.';
  if (!isValidEmail(admin.email)) errors['admin.email'] = 'Informe um e-mail válido.';
  const issues = getPasswordIssues(admin.password ?? '');
  if (!admin.password) errors['admin.password'] = 'Informe a senha.';
  else if (issues.includes('length')) errors['admin.password'] = 'A senha deve ter pelo menos 8 caracteres.';
  else if (issues.includes('letter')) errors['admin.password'] = 'A senha deve conter pelo menos uma letra.';
  else if (issues.includes('digit')) errors['admin.password'] = 'A senha deve conter pelo menos um número.';
  // Confirmação só existe na tela (não vai para a API).
  if (admin.confirmPassword !== undefined && admin.password && admin.confirmPassword !== admin.password) {
    errors['admin.confirmPassword'] = 'As senhas não conferem.';
  }
  return errors;
}
