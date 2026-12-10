import { normalizeCpf, normalizeText } from './formatters.js';

// Busca por nome, e-mail ou CPF (com ou sem pontuação).
export function searchPatients(patients, rawQuery) {
  const query = String(rawQuery ?? '').trim();
  if (!query) return patients;

  const text = normalizeText(query);
  // Só trata como CPF quando a busca contém apenas dígitos e pontuação (ex.: 111.111.111-11).
  const looksLikeCpf = /^[\d.\-\s]+$/.test(query);
  const digits = normalizeCpf(query);

  return patients.filter((patient) => {
    if (normalizeText(patient.name).includes(text)) return true;
    if (normalizeText(patient.email).includes(text)) return true;
    return looksLikeCpf && digits.length > 0 && normalizeCpf(patient.cpf).includes(digits);
  });
}
