# Documentação das páginas — Front-end

Sistema Odontológico (TCC) · versão de demonstração `0.1.0`

Este documento descreve as páginas do front-end que já estão implementadas: rota, perfil de acesso, objetivo,
conteúdo, ações, validações e estados de tela. Back-end e API não fazem parte deste escopo.

---

## 1. Visão geral

| Item | Descrição |
|---|---|
| Tecnologias | React 19, React Router 7, Tailwind CSS 4, ícones Lucide, Vite 6 |
| Dados | Fictícios (`src/data/`), com alterações salvas no `localStorage` do navegador |
| Perfis | **Dentista**, **Cliente** (paciente) e **Administrador** |
| Total de páginas | 19 arquivos em `src/pages/` |
| Carregamento | Todas as páginas são carregadas sob demanda (`lazy`), com estado de carregamento enquanto abrem |

### 1.1 Estrutura comum às páginas autenticadas

Todas as páginas, exceto o Login, são exibidas dentro do `AppLayout`:

- **Cabeçalho escuro fixo** (`AppHeader`): ícone de dente à esquerda (leva ao início do perfil) e menu à direita.
  Em telas pequenas, o menu vira um botão que abre o `MobileMenu` (fecha com Esc ou ao navegar).
- **Conteúdo central** com largura máxima e link de acessibilidade "Ir para o conteúdo".
- **Rodapé**: "Ambiente de demonstração. Todos os dados exibidos são fictícios."
- Ao trocar de página, a tela volta ao topo e o foco vai para o conteúdo (leitores de tela).
- O título da aba do navegador é definido por página (`usePageTitle`).

**Itens de menu por perfil**

| Dentista | Cliente | Administrador |
|---|---|---|
| Início | Início | Painel |
| Pacientes | Meus relatórios | Usuários |
| Configuração | Configuração | Relatórios |
| Sair | Sair | Configuração · Sair |

### 1.2 Proteção de rotas

Definida em `src/app/guards.jsx` e `src/utils/permissions.js`:

- `PublicOnly` — o Login só é acessível sem sessão. Quem já está logado é redirecionado para o início do seu perfil
  (ou para a página que tentou abrir antes do login, se ela for permitida ao seu cargo).
- `RequireAuth` — sem sessão, redireciona para `/login` guardando a rota pretendida.
- `RequireRole` — valida o cargo **na rota** (esconder o link do menu não basta). Cargo sem permissão vê a página
  *Acesso negado*.
- `/` redireciona para o início do perfil: Dentista → `/inicio`, Cliente → `/cliente`, Administrador → `/admin`.
- Além do cargo, cada página de paciente/relatório valida o **vínculo** (clínica, paciente, compartilhamento) antes de
  exibir qualquer dado.

---

## 2. Mapa de rotas

| Rota | Página | Perfil |
|---|---|---|
| `/login` | Login | Visitante |
| `/inicio` | Início do dentista | Dentista |
| `/pacientes` | Pacientes | Dentista |
| `/pacientes/novo` | Adicionar paciente | Dentista |
| `/pacientes/:patientId` | Dados do cliente | Dentista |
| `/pacientes/:patientId/anamnese` | Registrar / atualizar anamnese | Dentista |
| `/pacientes/:patientId/relatorios` | Relatórios do cliente | Dentista |
| `/pacientes/:patientId/relatorios/novo` | Novo relatório | Dentista |
| `/relatorios/:reportId` | Leitura do relatório | Dentista |
| `/relatorios/:reportId/editar` | Editar relatório | Dentista (responsável) |
| `/cliente` | Início do cliente | Cliente |
| `/cliente/relatorios` | Meus relatórios | Cliente |
| `/cliente/relatorios/:reportId` | Leitura do relatório (cliente) | Cliente |
| `/admin` | Painel administrativo | Administrador |
| `/admin/usuarios` | Usuários | Administrador |
| `/admin/relatorios` | Relatórios (administrativo) | Administrador |
| `/configuracoes` | Configurações | Todos os perfis logados |
| `*` (qualquer outra) | Página não encontrada | Todos os perfis logados |
| — | Acesso negado | Exibida pelo `RequireRole` |

---

## 3. Página pública

### 3.1 Login — `/login`

**Arquivo:** `src/pages/LoginPage.jsx` · **Título da aba:** Entrar

**Objetivo:** autenticar o usuário e enviá-lo à área do seu perfil.

**Conteúdo**
- Ícone do sistema, título "Bem-vindo ao seu espaço de cuidado." e subtítulo.
- Formulário com **E-mail** e **Senha** (botão para exibir/ocultar a senha) e botão **Entrar**.
- Link **Esqueci minha senha**, que abre um modal.
- Painel recolhível **Contas de demonstração**: lista as contas fictícias com botão **Usar** (preenche o formulário)
  e o link **Restaurar dados de demonstração** (apaga as alterações locais e a sessão).

**Validações e mensagens**
| Situação | Mensagem |
|---|---|
| E-mail vazio | Informe seu e-mail. |
| E-mail inválido | Informe um e-mail válido. |
| Senha vazia | Informe sua senha. |
| E-mail ou senha errados | E-mail ou senha incorretos. |
| Conta desativada | Esta conta está desativada. Procure o administrador da sua clínica. |

O foco vai para o primeiro campo com erro.

**Modal "Esqueci minha senha"**: pede o e-mail, valida o formato e mostra a confirmação "Solicitação registrada".
É um fluxo demonstrativo: nenhum e-mail é enviado.

**Após o login:** o redirecionamento por cargo é feito automaticamente pela rota pública.

---

## 4. Páginas do Dentista

> Escopo: o dentista só vê pacientes vinculados à **sua clínica** e relatórios **da sua clínica**.

### 4.1 Início — `/inicio`

**Arquivo:** `src/pages/HomePage.jsx` · **Título:** Início

**Objetivo:** ponto de partida do profissional.

**Conteúdo:** cabeçalho "Bem-vindo ao seu espaço de cuidado." e dois cartões de acesso:
- **Pacientes** — "Cuidado começa por aqui." → botão *Acessar pacientes* (`/pacientes`).
- **Configuração** — "Tudo do seu jeito." → botão *Abrir configurações* (`/configuracoes`).

### 4.2 Pacientes — `/pacientes`

**Arquivo:** `src/pages/PatientsPage.jsx` · **Título:** Pacientes

**Objetivo:** encontrar um paciente e acessar seus dados.

**Conteúdo**
- Trilha de navegação (Início › Pacientes), título "Encontre seu paciente" e botão **Adicionar paciente**.
- Cartão **Buscar paciente**: busca por nome, e-mail ou CPF (com ou sem pontuação; sem diferenciar acentos e
  maiúsculas).
- Lista **Pacientes cadastrados** com contador e botão *Limpar busca* quando há busca ativa. Cada item leva aos dados
  do paciente.

**Estados vazios**
- Busca sem resultado: "Nenhum paciente encontrado" + botão *Ver todos os pacientes*.
- Clínica sem pacientes: "Nenhum paciente cadastrado" + botão *Adicionar paciente*.

### 4.3 Adicionar paciente — `/pacientes/novo`

**Arquivo:** `src/pages/CreatePatientPage.jsx` (usa `PatientForm` em modo `create`) · **Título:** Adicionar paciente

**Objetivo:** cadastrar dados pessoais e anamnese para o primeiro atendimento.

**Seções do formulário**
1. **Dados pessoais** — Nome completo, E-mail, CPF, Telefone (opcional), Data de nascimento (opcional).
2. **Anamnese: queixa e histórico de saúde** — queixa principal; está em tratamento médico? (com detalhes);
   condições de saúde (múltipla escolha) e outras condições; usa medicamentos? (com detalhes); tem alergias? (com
   detalhes); gestante ou lactante?; fuma?; cirurgias ou internações anteriores.
3. **Anamnese: histórico odontológico** — última consulta, escovação, fio dental, sintomas ou hábitos relatados e
   observações adicionais.

**Regras**
- As perguntas críticas (tratamento, medicamentos, alergias, gestação, tabagismo) **não têm resposta padrão**: deixar
  em branco não equivale a "não". Quando a resposta é "Sim", o campo de detalhes passa a ser obrigatório.
- CPF: 11 dígitos (apenas formato; os dados são fictícios). Data de nascimento não pode ser futura nem anterior a 1900.
- CPF duplicado na própria clínica gera mensagem específica; em outra clínica, mensagem genérica (não revela o paciente).
- O paciente é vinculado automaticamente à clínica do dentista logado. Não é criado login para ele.
- Erros: alerta "Não foi possível salvar" com a quantidade de campos destacados; foco no primeiro campo com erro.
- **Cancelar** com dados preenchidos abre a confirmação "Descartar as informações?".

**Após salvar:** vai para *Dados do cliente* com o aviso "Paciente cadastrado com sucesso."

### 4.4 Dados do cliente — `/pacientes/:patientId`

**Arquivo:** `src/pages/PatientDetailsPage.jsx` · **Título:** Dados do cliente

**Objetivo:** reunir contato, anamnese e acesso aos relatórios do paciente.

**Conteúdo**
- Trilha (Pacientes › Dados do cliente).
- **Informações pessoais**: nome, e-mail, CPF formatado, telefone e data de nascimento com idade.
- **Anamnese** (somente a registrada pela clínica do dentista):
  - Bloco **Pontos de atenção informados pelo paciente** em destaque (alergias, condições, medicamentos, tratamento,
    gestação).
  - Histórico completo de saúde e odontológico.
  - Sem anamnese na clínica: "Anamnese não registrada", com acesso para registrá-la.
- Cartão **Relatórios deste cliente** → botão *Acessar relatórios*.

**Avisos de retorno:** "Paciente cadastrado com sucesso." ou "Anamnese salva com sucesso.", conforme a origem.

**Sem permissão ou paciente inexistente:** "Paciente não encontrado ou indisponível" + botão *Buscar pacientes*
(a mesma mensagem é usada em todas as páginas de paciente, para não revelar se o registro existe).

### 4.5 Registrar / atualizar anamnese — `/pacientes/:patientId/anamnese`

**Arquivo:** `src/pages/PatientAnamnesisPage.jsx` (usa `PatientForm` em modo `anamnesis`) · **Título:** Anamnese

**Objetivo:** registrar ou atualizar a anamnese **da clínica do dentista** para um paciente já cadastrado.

**Conteúdo:** trilha (Pacientes › Dados do cliente › Anamnese); título *Registrar anamnese* ou *Atualizar anamnese*
(se já existir); cartão de identificação do paciente; as duas seções de anamnese descritas em 4.3, já preenchidas
quando houver registro anterior.

**Regras:** mesmas validações da anamnese em 4.3. A anamnese é dado de saúde e fica restrita aos dentistas da clínica
(administrador e cliente não acessam).

**Após salvar:** volta para *Dados do cliente* com "Anamnese salva com sucesso."

### 4.6 Relatórios do cliente — `/pacientes/:patientId/relatorios`

**Arquivo:** `src/pages/PatientReportsPage.jsx` · **Título:** Relatórios do cliente

**Objetivo:** histórico de relatórios do paciente na clínica.

**Conteúdo**
- Trilha (Dados do cliente › Relatórios), subtítulo "Um histórico de cuidado, sempre organizado."
- Cartão de identificação do paciente e botão **Novo relatório**.
- Lista **Relatórios salvos** com contador, do mais recente ao mais antigo, indicando se cada relatório está
  compartilhado com o paciente. Cada item abre a leitura.

**Estado vazio:** "Nenhum relatório registrado" + botão *Criar primeiro relatório*.

### 4.7 Novo relatório — `/pacientes/:patientId/relatorios/novo`

**Arquivo:** `src/pages/CreateReportPage.jsx` (usa `ReportForm`) · **Título:** Novo relatório

**Objetivo:** registrar as informações de um atendimento.

**Conteúdo**
- Link de volta para *Relatórios do cliente*, título e cartão de identificação do paciente.
- **Dente do relatório** (padrão FDI, 32 dentes):
  - **Odontograma** clicável para selecionar um ou mais dentes, com barra mostrando a seleção atual.
  - **Identificação dos dentes**: seleção pelos quadrantes/identificadores, como alternativa ao desenho.
  - Em telas grandes, o odontograma fica à esquerda (fixo na rolagem) e a identificação à direita.
- **Dados do relatório**: Título (até 120 caracteres), Conteúdo (até 5.000 caracteres) e a caixa
  **Compartilhar com o paciente** (marcada por padrão).

**Validações:** "Informe o título do relatório." e "Descreva o conteúdo do relatório."; foco no primeiro erro.
**Cancelar** com algo preenchido abre "Descartar este relatório?".

**Regras:** o paciente vem da rota já validada; o dentista e a clínica vêm da conta logada. O conteúdo é gravado como
"Avaliação".

**Após salvar:** abre a leitura com "Relatório salvo com sucesso." e a indicação de visibilidade para o paciente.

### 4.8 Leitura do relatório (dentista) — `/relatorios/:reportId`

**Arquivo:** `src/pages/ReportDetailsPage.jsx` (usa `ReportDetails`, público `professional`) · **Título:** título do relatório

**Conteúdo**
- Link de volta para *Relatórios do cliente*.
- Título, data de registro, data de atualização (se houver), categoria (se houver) e selo de compartilhamento
  ("Compartilhado com o paciente" / "Ainda não compartilhado com o paciente").
- Cartão de identificação do paciente.
- Seções **Avaliação**, **Observações e orientações**, **Dentes relacionados** (selos + odontograma somente leitura) e
  **Profissional responsável** (nome, CRO, especialidade, clínica).

**Ações**
- **Dentista responsável:** *Editar relatório* e *Compartilhar com o paciente* / *Deixar de compartilhar com o
  paciente*, com aviso de confirmação.
- **Outro dentista da mesma clínica:** apenas leitura ("Somente o dentista responsável pode editar este relatório.").

**Sem permissão:** "Relatório não encontrado ou indisponível"; nenhum dado do registro é exibido.

### 4.9 Editar relatório — `/relatorios/:reportId/editar`

**Arquivo:** `src/pages/EditReportPage.jsx` (usa `ReportForm` em modo `edit`) · **Título:** Editar: *título*

**Objetivo:** permitir ao dentista responsável corrigir ou complementar um relatório.

**Conteúdo:** mesmo formulário do Novo relatório, já preenchido, com o campo extra opcional
**Observações e orientações**. Botão *Salvar alterações*.

**Regras**
- Editáveis: título, conteúdo, observações, dentes e compartilhamento.
- Preservados: paciente, dentista, clínica, identificador e data de criação. O registro recebe a data de atualização.
- Permissão validada na rota, na interface e na camada de dados.
- **Cancelar** com alterações abre "Descartar as alterações?".

**Estados de acesso**
- Sem acesso ao relatório: "Relatório não encontrado ou indisponível".
- Pode ler mas não é o responsável: "Você não pode editar este relatório" + *Voltar ao relatório*.

**Após salvar:** volta à leitura com "Relatório atualizado com sucesso."

---

## 5. Páginas do Cliente

> Escopo: o cliente só vê relatórios **do próprio paciente** e **compartilhados** com ele, de qualquer clínica.

### 5.1 Início do cliente — `/cliente`

**Arquivo:** `src/pages/ClientDashboardPage.jsx` · **Título:** Início

**Conteúdo**
- Saudação com o primeiro nome ("Olá, Marina.").
- **Resumo da conta**: quantidade de relatórios disponíveis, data do mais recente e e-mail da conta.
- Cartões de atalho: **Relatórios** (*Meus relatórios*) e **Configuração** (*Configurações*).

Não há nenhum dado administrativo ou de outros pacientes.

### 5.2 Meus relatórios — `/cliente/relatorios`

**Arquivo:** `src/pages/ClientReportsPage.jsx` · **Título:** Meus relatórios

**Objetivo:** lista consolidada dos relatórios compartilhados com o paciente, de todos os dentistas e clínicas.

**Conteúdo**
- **Filtros** (aparecem só se houver relatórios): *A partir de*, *Até* e *Dentista* (apenas dentistas com relatórios
  visíveis), com *Limpar filtros*.
- Lista **Relatórios disponíveis** com contador, do mais recente ao mais antigo, mostrando dentista e clínica.

**Estados vazios**
- Nenhum relatório: "Você ainda não tem relatórios disponíveis".
- Filtros sem resultado: "Nenhum relatório com esses filtros" + *Limpar filtros*.

### 5.3 Leitura do relatório (cliente) — `/cliente/relatorios/:reportId`

**Arquivo:** `src/pages/ClientReportDetailsPage.jsx` (usa `ReportDetails`, público `client`) · **Título:** título do relatório

**Conteúdo:** igual à leitura do dentista, **sem** o selo de compartilhamento e **sem** ações de edição.

**Validação em etapas:** localizar o relatório → conferir se pertence ao paciente → conferir se está compartilhado →
só então exibir.

**Sem permissão:** mensagem única "Relatório não encontrado ou indisponível" para os casos "não existe",
"é de outro paciente" e "não compartilhado", sem revelar qual deles ocorreu. Botão *Voltar para Meus relatórios*.

---

## 6. Páginas do Administrador

> Escopo: apenas a **organização do administrador**. Ele vê os **metadados** dos relatórios, nunca o conteúdo clínico,
> e não acessa anamneses.

### 6.1 Painel administrativo — `/admin`

**Arquivo:** `src/pages/AdminDashboardPage.jsx` · **Título:** Painel administrativo

**Conteúdo**
- Subtítulo com o nome da organização.
- Três indicadores: **Dentistas**, **Pacientes** e **Relatórios** da organização.
- **Relatórios recentes**: os 5 mais recentes, com paciente e dentista (levam a `/admin/relatorios`).
- Cartão **Gerenciar**: número de contas ativas na organização e botões *Gerenciar usuários* e *Ver relatórios*.

### 6.2 Usuários — `/admin/usuarios`

**Arquivo:** `src/pages/AdminUsersPage.jsx` (usa `UserFormModal`) · **Título:** Usuários

**Objetivo:** criar, editar, desativar e reativar contas da organização.

**Conteúdo**
- Botão **Novo usuário**.
- **Filtros**: busca por nome ou e-mail, *Cargo* e *Status* (Ativo / Desativado), com *Limpar filtros*.
- Lista com foto/iniciais, nome, e-mail, selo do cargo e selo do status, e os botões *Editar* e *Desativar*/*Reativar*.
  O administrador não pode desativar a própria conta (botão desabilitado).

**Modal Novo / Editar usuário**
- Campos: Cargo (só na criação), Nome completo, E-mail e Senha inicial (só na criação).
- Dentista: Registro profissional (CRO) e Especialidade.
- Cliente: CPF e Telefone (opcional).

**Validações**
| Campo | Regra |
|---|---|
| Nome | obrigatório |
| E-mail | obrigatório, formato válido, não pode estar em uso |
| Senha inicial | mínimo de 8 caracteres, com letras e números |
| CRO e Especialidade | obrigatórios para dentista |
| CPF | 11 dígitos e não pode estar cadastrado (cliente) |

**Desativar / reativar:** modal de confirmação ("Desativar usuário?" / "Reativar usuário?"). Conta desativada não
consegue entrar no sistema. Mensagens de sucesso aparecem no topo da página.

**Estado vazio:** "Nenhum usuário encontrado".

### 6.3 Relatórios (administrativo) — `/admin/relatorios`

**Arquivo:** `src/pages/AdminReportsPage.jsx` · **Título:** Relatórios

**Objetivo:** acompanhar os registros da organização **sem o conteúdo clínico** (minimização de dados — LGPD).

**Conteúdo**
- **Filtros**: Paciente, Dentista, Organização (bloqueada quando o acesso é a uma única organização), *A partir de*,
  *Até* e Status de compartilhamento, com *Limpar filtros*.
- Lista com título, paciente, dentista, data e selo *Compartilhado* / *Não compartilhado*; botão *Ver detalhes*.
- **Modal de detalhes**: paciente, dentista, organização, data de registro, categoria, dentes registrados e
  compartilhamento, com o aviso "O conteúdo clínico é visível apenas ao profissional responsável e ao paciente."

**Estados vazios:** "Nenhum relatório na organização" ou "Nenhum relatório com esses filtros".

---

## 7. Páginas comuns

### 7.1 Configurações — `/configuracoes`

**Arquivo:** `src/pages/SettingsPage.jsx` · **Título:** Configurações · **Perfis:** todos

Quatro seções independentes, cada uma com seu botão e sua mensagem de retorno:

| Seção | Conteúdo | Validações |
|---|---|---|
| **Perfil** | Foto (alterar, remover, prévia antes de salvar), Nome, Cargo e E-mail (somente leitura) | Nome obrigatório; imagem JPG/PNG/WebP de até 5 MB (reduzida para 256×256) |
| **Alterar e-mail** | E-mail atual, Novo e-mail, Senha para confirmar | Formato válido, diferente do atual, senha correta |
| **Alterar senha** | Senha atual, Nova senha, Confirmar nova senha, lista de requisitos atualizada enquanto se digita | Senha atual correta; mínimo de 8 caracteres com letra e número; confirmação igual |
| **Aparência** | Chave **Modo escuro** | Aplicado na hora e lembrado no navegador |

Aviso final: "Alterações ficam salvas apenas neste navegador (demonstração)."

### 7.2 Página não encontrada — rota `*`

**Arquivo:** `src/pages/NotFoundPage.jsx` · **Título:** Página não encontrada

Exibida para qualquer endereço inexistente (usuário logado). Mensagem "O endereço acessado não existe…" e botão
*Voltar ao início*, que leva ao início do perfil.

### 7.3 Acesso negado

**Arquivo:** `src/pages/AccessDeniedPage.jsx` · **Título:** Acesso negado

Exibida quando o cargo não tem permissão para a rota (ex.: cliente abrindo `/admin`). Mensagem "Seu cargo não tem
permissão para acessar esta página." e botão *Voltar ao início*.

---

## 8. Fluxos principais

**Dentista — atendimento completo**
`/login` → `/inicio` → `/pacientes` → *Adicionar paciente* (`/pacientes/novo`) → `/pacientes/:id` →
*Acessar relatórios* → *Novo relatório* → leitura do relatório → (opcional) *Editar* ou alterar compartilhamento.

**Cliente — consulta**
`/login` → `/cliente` → *Meus relatórios* → filtros → leitura do relatório.

**Administrador — gestão**
`/login` → `/admin` → *Gerenciar usuários* (criar/editar/desativar) → *Ver relatórios* (metadados).

---

## 9. Quem vê o quê

| Informação | Dentista | Cliente | Administrador |
|---|---|---|---|
| Lista de pacientes | da sua clínica | — | só contagem |
| Dados pessoais do paciente | da sua clínica | — | via conta de usuário |
| Anamnese | da sua clínica | — | — |
| Conteúdo do relatório | da sua clínica | próprio e compartilhado | — |
| Metadados do relatório | da sua clínica | próprio e compartilhado | da sua organização |
| Editar relatório | só o responsável | — | — |
| Gerenciar usuários | — | — | da sua organização |

---

## 10. Limitações da versão atual

- Login, senhas (em texto puro) e autorização rodam no navegador e **não representam segurança de produção**. No
  back-end, as regras de `src/utils/reportAccess.js` e `src/utils/permissions.js` precisarão ser aplicadas no
  servidor.
- "Esqueci minha senha" é apenas demonstrativo (nenhum e-mail é enviado).
- Os dados ficam no `localStorage` (chaves `odonto.data.v1`, `odonto.session`, `odonto.theme`) e podem ser
  restaurados pelo link na tela de login.
- O validador de CPF confere apenas os 11 dígitos, não o dígito verificador.
