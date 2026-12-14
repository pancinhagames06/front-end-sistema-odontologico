// Armazena o PDF do contrato padrão de cada dentista no IndexedDB do navegador (demonstração).
// O localStorage tem pouco espaço (~5 MB) e só guarda texto; o IndexedDB guarda o arquivo (Blob) como está.
// Sem IndexedDB (ex.: navegação privada restrita), funciona só em memória até recarregar a página.
// Em produção, o arquivo iria para o servidor/armazenamento de objetos, vinculado à conta do dentista.

const DB_NAME = 'odonto-contracts';
const STORE = 'templates';

export const CONTRACT_MAX_BYTES = 10 * 1024 * 1024;

const memory = new Map();
let dbPromise;

function openDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve) => {
    try {
      if (!window.indexedDB) return resolve(null);
      const request = window.indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: 'dentistId' });
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
      request.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

async function run(mode, operation) {
  const db = await openDb();
  if (!db) return null;
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const request = operation(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(request?.result ?? null);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

export function validateContractFile(file) {
  if (!file) return 'Escolha um arquivo PDF.';
  const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name ?? '');
  if (!isPdf) return 'Envie o contrato em formato PDF.';
  if (file.size > CONTRACT_MAX_BYTES) return 'O PDF deve ter no máximo 10 MB.';
  if (file.size === 0) return 'O arquivo está vazio.';
  return '';
}

export async function getContractTemplate(dentistId) {
  if (!dentistId) return null;
  try {
    const db = await openDb();
    if (!db) return memory.get(dentistId) ?? null;
    return (await run('readonly', (store) => store.get(dentistId))) ?? null;
  } catch {
    return memory.get(dentistId) ?? null;
  }
}

export async function saveContractTemplate(dentistId, file) {
  const record = {
    dentistId,
    fileName: file.name || 'contrato.pdf',
    size: file.size,
    uploadedAt: new Date().toISOString(),
    // Converte para Blob "puro" (um File também funciona, mas assim o tipo fica garantido).
    blob: new Blob([file], { type: 'application/pdf' }),
  };
  const db = await openDb();
  if (!db) {
    memory.set(dentistId, record);
    return record;
  }
  await run('readwrite', (store) => store.put(record));
  return record;
}

export async function deleteContractTemplate(dentistId) {
  memory.delete(dentistId);
  const db = await openDb();
  if (db) await run('readwrite', (store) => store.delete(dentistId));
}

// Usado em "Restaurar dados de demonstração".
export async function clearContractTemplates() {
  memory.clear();
  try {
    const db = await openDb();
    if (db) await run('readwrite', (store) => store.clear());
  } catch {
    /* ignora: restauração continua mesmo sem limpar o arquivo */
  }
}
