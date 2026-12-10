import { useContext } from 'react';
import { DataContext } from '../app/providers/contexts.js';

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData deve ser usado dentro de <DataProvider>.');
  return ctx;
}
