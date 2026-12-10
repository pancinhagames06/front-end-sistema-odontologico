import { useId, useState } from 'react';
import { Search } from 'lucide-react';
import { Button, ButtonLink } from '../ui/Button.jsx';
import { Card } from '../ui/Card.jsx';
import { Input } from '../ui/Input.jsx';
import { formatCpf } from '../../utils/formatters.js';

// Campo de busca por nome, e-mail ou CPF (com ou sem pontuação) + botão Buscar.
export function PatientSearch({ initialQuery = '', onSearch }) {
  const [value, setValue] = useState(initialQuery);
  const inputId = useId();
  const helpId = useId();

  return (
    <Card as="section" aria-labelledby={`${inputId}-title`}>
      <h2 id={`${inputId}-title`} className="text-lg font-semibold text-ink">Buscar paciente</h2>
      <form
        role="search"
        className="mt-4"
        onSubmit={(event) => {
          event.preventDefault();
          onSearch(value);
        }}
      >
        <label htmlFor={inputId} className="sr-only">Nome, e-mail ou CPF do paciente</label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" />
            <Input
              id={inputId}
              type="search"
              value={value}
              onChange={(event) => setValue(event.target.value)}
              placeholder="Digite o nome, e-mail ou CPF do paciente"
              aria-describedby={helpId}
              autoComplete="off"
              className="pl-10"
            />
          </div>
          <Button type="submit" className="w-full sm:w-auto sm:min-w-28">Buscar</Button>
        </div>
        <p id={helpId} className="mt-2 text-sm text-muted">Você pode informar o CPF com ou sem pontuação.</p>
      </form>
    </Card>
  );
}

// Cartão de resultado: nome, e-mail, CPF e botão "Acessar paciente".
export function PatientListItem({ patient }) {
  return (
    <li className="flex flex-col gap-4 rounded-card border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <div className="min-w-0">
        <h3 className="font-semibold text-ink">{patient.name}</h3>
        <p className="mt-1 text-sm break-words text-muted">{patient.email}</p>
        <p className="text-sm text-muted">CPF {formatCpf(patient.cpf)}</p>
      </div>
      <ButtonLink to={`/pacientes/${patient.id}`} variant="secondary" className="w-full sm:w-auto">
        Acessar paciente
      </ButtonLink>
    </li>
  );
}
