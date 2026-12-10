export function normalizeCpf(value) {
  return String(value ?? '').replace(/\D/g, '');
}

export function formatCpf(value) {
  const digits = normalizeCpf(value);
  if (digits.length !== 11) return String(value ?? '');
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
}

// Minúsculas e sem acentos, para buscas tolerantes.
export function normalizeText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

// "2026-11-09" → Date local (evita deslocamento de fuso causado por new Date("2026-11-09")).
export function parseIsoDate(iso) {
  const [year, month, day] = String(iso).split('-').map(Number);
  return new Date(year, (month || 1) - 1, day || 1);
}

export function formatDateLong(iso) {
  return parseIsoDate(iso).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function formatDateShort(iso) {
  return parseIsoDate(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export function todayIso() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function getAge(iso, today = new Date()) {
  const born = parseIsoDate(iso);
  let age = today.getFullYear() - born.getFullYear();
  const beforeBirthday = today.getMonth() < born.getMonth() || (today.getMonth() === born.getMonth() && today.getDate() < born.getDate());
  if (beforeBirthday) age -= 1;
  return age;
}

export function getFirstName(name = '') {
  const parts = name.trim().split(/\s+/).filter((p) => !/^(dr|dra)\.?$/i.test(p));
  return parts[0] ?? '';
}

export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter((p) => !/^(dr|dra|da|de|do)\.?$/i.test(p));
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}

export function pluralize(count, singular, plural) {
  return `${count} ${count === 1 ? singular : plural}`;
}
