import { useCallback, useMemo, useState } from 'react';
import { AuthContext } from './contexts.js';
import { SESSION_STORAGE_KEY } from './DataProvider.jsx';
import { useData } from '../../hooks/useData.js';
import { storage } from '../../utils/storage.js';
import { isValidEmail } from '../../utils/validators.js';

// Nunca expõe a senha aos componentes.
function toPublicUser(user) {
  if (!user) return null;
  // eslint-disable-next-line no-unused-vars
  const { password, ...publicUser } = user;
  return publicUser;
}

/*
 * Autenticação DEMONSTRATIVA contra usuários mockados. O cargo vem da conta (não há seletor de cargo).
 * Somente o id do usuário é guardado em localStorage; produção exige autenticação no servidor.
 */
export function AuthProvider({ children }) {
  const { users, patchUser } = useData();
  const [sessionUserId, setSessionUserId] = useState(() => storage.get(SESSION_STORAGE_KEY));

  const rawUser = useMemo(() => users.find((u) => u.id === sessionUserId) ?? null, [users, sessionUserId]);
  // Conta desativada pelo administrador perde o acesso imediatamente.
  const user = useMemo(() => (rawUser && rawUser.status !== 'inactive' ? toPublicUser(rawUser) : null), [rawUser]);

  const login = useCallback(({ email, password }) => {
    const found = users.find((u) => u.email.toLowerCase() === String(email).trim().toLowerCase());
    if (!found || found.password !== password) return { ok: false, error: 'E-mail ou senha incorretos.' };
    if (found.status === 'inactive') {
      return { ok: false, error: 'Esta conta está desativada. Procure o administrador da sua clínica.' };
    }
    storage.set(SESSION_STORAGE_KEY, found.id);
    setSessionUserId(found.id);
    return { ok: true, user: toPublicUser(found) };
  }, [users]);

  const logout = useCallback(() => {
    storage.remove(SESSION_STORAGE_KEY);
    setSessionUserId(null);
  }, []);

  const updateProfile = useCallback(({ name, photo }) => {
    if (!rawUser) return { ok: false, error: 'Sessão expirada. Entre novamente.' };
    if (!name?.trim()) return { ok: false, field: 'name', error: 'Informe o seu nome.' };
    const patch = { name: name.trim() };
    if (photo !== undefined) patch.photo = photo; // string = nova foto, null = remover
    return patchUser(rawUser.id, patch);
  }, [rawUser, patchUser]);

  const changeEmail = useCallback(({ newEmail, password }) => {
    if (!rawUser) return { ok: false, error: 'Sessão expirada. Entre novamente.' };
    if (!isValidEmail(newEmail)) return { ok: false, field: 'newEmail', error: 'Informe um e-mail válido.' };
    if (newEmail.trim().toLowerCase() === rawUser.email.toLowerCase()) {
      return { ok: false, field: 'newEmail', error: 'O novo e-mail é igual ao atual.' };
    }
    if (password !== rawUser.password) return { ok: false, field: 'password', error: 'Senha incorreta.' };
    const result = patchUser(rawUser.id, { email: newEmail.trim() });
    return result.ok ? result : { ...result, field: result.field === 'email' ? 'newEmail' : result.field };
  }, [rawUser, patchUser]);

  const changePassword = useCallback(({ currentPassword, newPassword }) => {
    if (!rawUser) return { ok: false, error: 'Sessão expirada. Entre novamente.' };
    if (currentPassword !== rawUser.password) return { ok: false, field: 'currentPassword', error: 'Senha atual incorreta.' };
    return patchUser(rawUser.id, { password: newPassword });
  }, [rawUser, patchUser]);

  const value = useMemo(() => ({
    user,
    isAuthenticated: Boolean(user),
    login,
    logout,
    updateProfile,
    changeEmail,
    changePassword,
  }), [user, login, logout, updateProfile, changeEmail, changePassword]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
