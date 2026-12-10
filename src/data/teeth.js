// Sistema FDI — dentição permanente (32 dentes).
// A ordem de cada quadrante segue a ordem VISUAL do odontograma (da esquerda para a direita
// do desenho, que representa o paciente de frente: lado direito dele aparece à esquerda).

export const QUADRANTS = [
  { id: 'UR', label: 'Superior direito', arch: 'upper', side: 'right', teeth: ['18', '17', '16', '15', '14', '13', '12', '11'] },
  { id: 'UL', label: 'Superior esquerdo', arch: 'upper', side: 'left', teeth: ['21', '22', '23', '24', '25', '26', '27', '28'] },
  { id: 'LR', label: 'Inferior direito', arch: 'lower', side: 'right', teeth: ['48', '47', '46', '45', '44', '43', '42', '41'] },
  { id: 'LL', label: 'Inferior esquerdo', arch: 'lower', side: 'left', teeth: ['31', '32', '33', '34', '35', '36', '37', '38'] },
];

export const UPPER_ARCH = [...QUADRANTS[0].teeth, ...QUADRANTS[1].teeth];
export const LOWER_ARCH = [...QUADRANTS[2].teeth, ...QUADRANTS[3].teeth];
export const ALL_TEETH = [...UPPER_ARCH, ...LOWER_ARCH];

// Posição do dente dentro do quadrante (1 = mais próximo da linha média).
const POSITIONS = {
  1: { name: 'Incisivo central', type: 'incisor' },
  2: { name: 'Incisivo lateral', type: 'incisor' },
  3: { name: 'Canino', type: 'canine' },
  4: { name: '1º pré-molar', type: 'premolar' },
  5: { name: '2º pré-molar', type: 'premolar' },
  6: { name: '1º molar', type: 'molar' },
  7: { name: '2º molar', type: 'molar' },
  8: { name: '3º molar', type: 'molar' },
};

const QUADRANT_BY_DIGIT = { 1: 'UR', 2: 'UL', 3: 'LL', 4: 'LR' };
const VALID = new Set(ALL_TEETH);

export function isValidTooth(code) {
  return VALID.has(String(code));
}

export function getToothInfo(code) {
  const value = String(code);
  const quadrant = QUADRANTS.find((q) => q.id === QUADRANT_BY_DIGIT[value[0]]);
  const position = POSITIONS[value[1]];
  if (!quadrant || !position) return null;
  return {
    code: value,
    name: position.name,
    type: position.type,
    arch: quadrant.arch,
    quadrantId: quadrant.id,
    quadrantLabel: quadrant.label,
  };
}

// Ex.: "Dente 16, 1º molar, superior direito"
export function getToothDescription(code) {
  const info = getToothInfo(code);
  return info ? `Dente ${info.code}, ${info.name}, ${info.quadrantLabel.toLowerCase()}` : `Dente ${code}`;
}

export function sortTeeth(list) {
  return [...list].sort((a, b) => Number(a) - Number(b));
}

// Mantém apenas códigos FDI válidos, sem repetição.
export function sanitizeTeeth(list) {
  return sortTeeth([...new Set((Array.isArray(list) ? list : []).map(String).filter(isValidTooth))]);
}
