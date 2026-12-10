// Acesso defensivo ao localStorage (uso somente demonstrativo: sessão, tema e alterações locais).
let available;

function isAvailable() {
  if (available !== undefined) return available;
  try {
    const probe = '__odonto_probe__';
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
    available = true;
  } catch {
    available = false;
  }
  return available;
}

export const storage = {
  get(key, fallback = null) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  },
  // Retorna false se a gravação falhar (ex.: cota excedida). Sem localStorage, opera só em memória.
  set(key, value) {
    if (!isAvailable()) return true;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  },
  getRaw(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setRaw(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      /* ignora: persistência é opcional */
    }
  },
  remove(key) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* ignora */
    }
  },
};
