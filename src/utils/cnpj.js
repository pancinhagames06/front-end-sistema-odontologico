// CNPJ numérico e alfanumérico (Receita Federal, a partir de julho de 2026).
// Mesma regra do backend (odonto-backend/src/common/validators/cnpj.ts):
// 12 caracteres 0-9/A-Z + 2 dígitos verificadores; módulo 11 com valor = código ASCII - 48.

const WEIGHTS_DV1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
const WEIGHTS_DV2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

export function normalizeCnpj(value) {
  return typeof value === 'string' ? value.replace(/[.\-/\s]/g, '').toUpperCase() : '';
}

function checkDigit(chars, weights) {
  let sum = 0;
  for (let i = 0; i < weights.length; i += 1) sum += (chars.charCodeAt(i) - 48) * weights[i];
  const rest = sum % 11;
  return rest < 2 ? 0 : 11 - rest;
}

export function isValidCnpj(value) {
  const cnpj = normalizeCnpj(value);
  if (!/^[0-9A-Z]{12}[0-9]{2}$/.test(cnpj) || /^(.)\1{13}$/.test(cnpj)) return false;
  const dv1 = checkDigit(cnpj, WEIGHTS_DV1);
  const dv2 = checkDigit(`${cnpj.slice(0, 12)}${dv1}`, WEIGHTS_DV2);
  return cnpj.slice(12) === `${dv1}${dv2}`;
}

export function formatCnpj(value) {
  const c = normalizeCnpj(value);
  if (c.length !== 14) return value ?? '';
  return `${c.slice(0, 2)}.${c.slice(2, 5)}.${c.slice(5, 8)}/${c.slice(8, 12)}-${c.slice(12)}`;
}

// Máscara enquanto digita: aceita letras nas 12 primeiras posições e só números nos 2 dígitos finais.
export function maskCnpjInput(raw) {
  const chars = [];
  for (const ch of String(raw ?? '').toUpperCase()) {
    if (chars.length >= 14) break;
    const pos = chars.length;
    if (pos < 12 ? /[0-9A-Z]/.test(ch) : /[0-9]/.test(ch)) chars.push(ch);
  }
  const c = chars.join('');
  let out = c.slice(0, 2);
  if (c.length > 2) out += `.${c.slice(2, 5)}`;
  if (c.length > 5) out += `.${c.slice(5, 8)}`;
  if (c.length > 8) out += `/${c.slice(8, 12)}`;
  if (c.length > 12) out += `-${c.slice(12)}`;
  return out;
}

// (11) 3333-4444 / (11) 98888-7777
export function maskPhoneInput(raw) {
  const d = String(raw ?? '').replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : '';
  const head = `(${d.slice(0, 2)}) `;
  const rest = d.slice(2);
  if (rest.length <= 4) return head + rest;
  const split = rest.length === 9 ? 5 : 4;
  return `${head}${rest.slice(0, split)}-${rest.slice(split)}`;
}
