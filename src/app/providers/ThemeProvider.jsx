import { useCallback, useEffect, useMemo, useState } from 'react';
import { ThemeContext } from './contexts.js';
import { storage } from '../../utils/storage.js';

export const THEME_STORAGE_KEY = 'odonto.theme';

function readInitialTheme() {
  return storage.getRaw(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light';
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(readInitialTheme);

  // Aplica imediatamente e persiste a preferência (localStorage demonstrativo).
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    storage.setRaw(THEME_STORAGE_KEY, theme);
  }, [theme]);

  const setTheme = useCallback((next) => setThemeState(next === 'dark' ? 'dark' : 'light'), []);
  const toggleTheme = useCallback(() => setThemeState((t) => (t === 'dark' ? 'light' : 'dark')), []);

  const value = useMemo(() => ({ theme, setTheme, toggleTheme }), [theme, setTheme, toggleTheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
