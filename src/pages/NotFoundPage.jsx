import { SearchX } from 'lucide-react';
import { Card } from '../components/ui/Card.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { ButtonLink } from '../components/ui/Button.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { getHomeForRole } from '../utils/permissions.js';

export default function NotFoundPage() {
  usePageTitle('Página não encontrada');
  const { user } = useAuth();
  return (
    <Card>
      <EmptyState
        icon={SearchX}
        title="Página não encontrada"
        description="O endereço acessado não existe. Verifique o link ou volte ao início."
        action={<ButtonLink to={getHomeForRole(user.role)}>Voltar ao início</ButtonLink>}
      />
    </Card>
  );
}
