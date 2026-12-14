import { useCallback, useEffect, useState } from 'react';
import {
  deleteContractTemplate,
  getContractTemplate,
  saveContractTemplate,
  validateContractFile,
} from '../utils/contractStore.js';

// Contrato padrão (PDF) do dentista: carrega do navegador e expõe um endereço local (blob:) para abrir/imprimir.
// O endereço já fica pronto antes do clique, para que "abrir em nova aba" não seja bloqueado pelo navegador.
export function useContractTemplate(dentistId) {
  const [template, setTemplate] = useState(null);
  const [status, setStatus] = useState('loading'); // loading | ready
  const [url, setUrl] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    getContractTemplate(dentistId).then((record) => {
      if (cancelled) return;
      setTemplate(record);
      setStatus('ready');
    });
    // Ao voltar para a aba (ex.: depois de enviar o PDF em Configurações em outra aba), recarrega se mudou.
    const onFocus = () => {
      getContractTemplate(dentistId).then((record) => {
        if (cancelled) return;
        setTemplate((current) => (current?.uploadedAt === record?.uploadedAt ? current : record));
      });
    };
    window.addEventListener('focus', onFocus);
    return () => {
      cancelled = true;
      window.removeEventListener('focus', onFocus);
    };
  }, [dentistId]);

  useEffect(() => {
    if (!template?.blob) {
      setUrl(null);
      return undefined;
    }
    const objectUrl = URL.createObjectURL(template.blob);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [template]);

  const save = useCallback(async (file) => {
    const error = validateContractFile(file);
    if (error) return { ok: false, error };
    try {
      const record = await saveContractTemplate(dentistId, file);
      setTemplate(record);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Não foi possível guardar o PDF neste navegador. Verifique o espaço disponível e tente novamente.' };
    }
  }, [dentistId]);

  const remove = useCallback(async () => {
    try {
      await deleteContractTemplate(dentistId);
      setTemplate(null);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Não foi possível remover o PDF.' };
    }
  }, [dentistId]);

  return { status, template, url, save, remove };
}
