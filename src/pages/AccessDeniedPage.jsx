import { ShieldAlert } from 'lucide-react';
import { Card } from '../components/ui/Card.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { ButtonLink } from '../components/ui/Button.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { getHomeForRole } from '../utils/permissions.js';

export default function AccessDeniedPage() {
  usePageTitle('Acesso negado');
  const { user } = useAuth();
  return (
    <Card>
      <EmptyState
        icon={ShieldAlert}
        title="Acesso negado"
        description="Seu cargo não tem permissão para acessar esta página."
        action={<ButtonLink to={getHomeForRole(user.role)}>Voltar ao início</ButtonLink>}
      />
    </Card>
  );
}
