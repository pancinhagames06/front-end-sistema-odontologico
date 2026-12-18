# Sistema Odontológico — front-end (demonstração)

React + Tailwind CSS v4 + React Router + Lucide, com dados fictícios e persistência local.
Implementa `especificacao-projeto-odontologico-atualizada.md`. Páginas documentadas em [`docs/paginas-front-end.md`](docs/paginas-front-end.md).

## Como rodar

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # gera dist/
```

> Em produção (deploy estático), configure o servidor para devolver `index.html` em qualquer rota (SPA).

## Cadastro de clínica

Na tela de login, **Cadastre sua clínica** abre `/cadastro-clinica`: dados da clínica com CNPJ (numérico ou o novo
alfanumérico) e o primeiro administrador. Exemplos de CNPJ válidos para teste: `12.ABC.345/01DE-35` e
`90.381.726/0001-04` (fictícios). `47.382.915/0001-72` já é da clínica de exemplo, bom para ver o aviso de CNPJ duplicado. O backend correspondente está em `../odonto-backend` (`POST /api/v1/companies`).

## Contas de demonstração

| Cargo         | E-mail                          | Senha        |
|---------------|---------------------------------|--------------|
| Administrador | admin@odontosystem.test         | admin123     |
| Dentista      | dra.mariana@odontosystem.test   | dentista123  |
| Dentista      | dr.rafael@odontosystem.test     | dentista456  |
| Cliente       | marina.oliveira@example.com     | cliente123   |
| Cliente       | joao.silva@email.test           | cliente456   |

A tela de login tem um painel "Contas de demonstração" que preenche o formulário e o botão
"Restaurar dados de demonstração" (útil se uma senha for alterada em Configurações).

## Estrutura

```
src/
  app/          App, router (rotas lazy), guards (autenticação/cargo), providers (Theme, Data, Auth)
  components/   ui/ (base), layout/ (cabeçalho, menu mobile), patients/, reports/ (odontograma), procedures/,
                contracts/ (bloco de assinatura), admin/
  pages/        uma por rota
  data/         mocks (users, patients, dentists+organizations, reports, procedures) e tabela FDI (teeth.js)
  hooks/        useAuth, useData, useTheme, usePageTitle
  utils/        permissions, reportAccess (regras de privacidade), procedures, contractStore (PDF no IndexedDB),
                pdf (impressão), validators, formatters, storage, image
```

## Decisões e premissas

- **Escopo do dentista:** vê pacientes vinculados à sua organização (`patient.organizationIds`) e
  relatórios da própria organização. Por isso Dr. Rafael (clinic-02) não enxerga João nem o relatório
  de outra clínica.
- **Administrador:** escopo da própria organização. Vê **metadados** dos relatórios, não o texto clínico.
- **Relatório novo:** o paciente vem da rota já validada; dentista e organização vêm da conta autenticada.
  O conteúdo do formulário é gravado em "Avaliação"; "Observações e orientações" fica vazio para novos relatórios
  (o formulário do Figma tem um único campo de conteúdo).
- **Edição de relatórios:** rota `/relatorios/:reportId/editar`, exclusiva do **dentista responsável** pelo registro
  (e dentro da sua organização). Cliente e administrador nunca editam; outro dentista da mesma clínica pode ler,
  mas não editar nem alterar o compartilhamento. Editam-se título, conteúdo, observações, dentes e compartilhamento;
  paciente, dentista, organização, id e data de criação são preservados e o registro ganha `updatedAt`
  (exibido como "Atualizado em"). A permissão é validada na rota, na interface e na camada de dados
  (`canDentistEditReport` em `utils/reportAccess.js`).
- **Cadastro de paciente e anamnese:** botão "Adicionar paciente" em `/pacientes` → `/pacientes/novo` (dados pessoais +
  anamnese: queixa, saúde, medicamentos, alergias, gestação, tabagismo e histórico odontológico). Perguntas críticas
  (tratamento, medicamentos, alergias, gestação, tabagismo) **não têm resposta padrão**: "em branco" não vira "não tem".
  O paciente nasce vinculado à clínica do dentista logado. Não cria login (contas de cliente são criadas pelo administrador).
- **Anamnese na tela de dados do paciente:** "Pontos de atenção" (alergias, condições, medicamentos, tratamento, gestação)
  em destaque, seguidos do histórico completo. É dado de saúde: fica **por clínica** (como os relatórios), só o dentista
  da clínica vê e o administrador e o cliente não acessam. Quem não tem anamnese na sua clínica vê "Anamnese não registrada"
  e pode registrá-la/atualizá-la em `/pacientes/:id/anamnese`.
- **CPF duplicado:** na própria clínica, mensagem específica; em outra clínica, mensagem genérica (não revela o paciente).
- **Compartilhar com o paciente:** caixa marcada por padrão no formulário; pode ser alterada depois na leitura.
- **Contraste:** `muted`/`success` levemente escurecidos e borda de campos reforçada (3:1) em relação aos tokens
  iniciais da spec, para atender WCAG AA.
- **Procedimentos:** agrupam os relatórios de um tratamento com vários acompanhamentos (`/procedimentos`). O relatório
  pode pertencer a um procedimento **em andamento** do mesmo paciente/clínica ou ser **consulta avulsa** (padrão).
  Qualquer dentista da clínica registra relatórios no procedimento; editar, concluir e reabrir é do dentista responsável.
  Procedimento concluído não aceita novos relatórios.
- **Contrato assinado pelo paciente:** o dentista envia o PDF do contrato padrão em Configurações (guardado no
  `IndexedDB`, por dentista) e pode imprimi-lo nos formulários. Criar procedimento e criar relatório exigem a caixa
  "O contrato foi assinado pelo paciente?" (validada também na camada de dados). O procedimento é assinado na criação;
  cada relatório tem a sua assinatura. A edição preserva a assinatura original. Dados salvos de versões anteriores são
  migrados (relatórios antigos ficam como consulta avulsa com "Contrato não registrado").
- **Tema:** classe `dark` no `<html>` + variáveis CSS (`src/index.css`); persistido em `localStorage`.

## Limites (demonstração)

Login, senhas em texto puro e autorização rodam no navegador e **não representam segurança de produção**.
Em produção, autenticação e todas as regras de `utils/reportAccess.js` precisam ser impostas no servidor.
