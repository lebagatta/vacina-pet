# Achados e Issues — Vacina Pet (`v1.0-baseline`)

## A-001

* **Título:** `[A-001] Revalidar preenchimento automático da data atual no registro de aplicação`
* **Descrição:** Achado referente ao comportamento do campo de data no registro de aplicação de vacina em relação à data de referência (`APP_TODAY=2026-06-15`). Há indícios de que a versão atual já preenche automaticamente a data atual, exigindo confirmação em sessão limpa antes de definir o encerramento.
* **Ambiente:** `http://localhost:3000`, baseline `v1.0-baseline`, data de referência `APP_TODAY=2026-06-15` (verificável em `/api/health`), banco em memória (`Memory` / LowDB).
* **Passos para reproduzir:**
  1. Iniciar a aplicação com `APP_TODAY=2026-06-15` e acessar `http://localhost:3000` (ou resetar o estado via `POST /api/admin/reset` para garantir sessão limpa).
  2. Autenticar-se com um tutor válido e abrir a carteira de vacinação de um pet.
  3. Acionar o registro de aplicação de vacina e observar o estado inicial e o comportamento do campo de data antes de submeter.
* **Resultado esperado:** O campo de data deve apresentar comportamento consistente e previsível na data de referência (`2026-06-15`) sem ambiguidade quanto ao preenchimento automático da data atual.
* **Resultado obtido:** Indícios na versão atual de preenchimento automático da data atual; pendente de confirmação formal em ambiente limpo.
* **Severidade:** Baixa
* **Prioridade:** Média
* **Status atual:** `REVALIDAR`
* **Rastreabilidade:** Sessão exploratória em `docs/sessoes-exploratorias.md` e condições/casos em `docs/condicoes-e-casos-de-teste.md` / `docs/plano-de-testes.md` (referência `A-001` em `docs/achados-e-issues.md`).

---

## A-002

* **Título:** `[A-002] Registro de achado A-002 na baseline v1.0-baseline do Vacina Pet`
* **Descrição:** Achado identificado durante a verificação de qualidade da aplicação Vacina Pet na baseline `v1.0-baseline` (conforme registro em `docs/achados-e-issues.md`).
* **Ambiente:** `http://localhost:3000`, baseline `v1.0-baseline`, data de referência `APP_TODAY=2026-06-15`, banco em memória (`Memory` / LowDB).
* **Passos para reproduzir:**
  1. Subir a aplicação em `http://localhost:3000` com `APP_TODAY=2026-06-15` e dados de seed carregados.
  2. Executar o fluxo correspondente à condição associada em `docs/condicoes-e-casos-de-teste.md` e `docs/sessoes-exploratorias.md`.
* **Resultado esperado:** Comportamento alinhado às regras de negócio e especificações documentadas em `docs/plano-de-testes.md` e `docs/openapi.yaml`.
* **Resultado obtido:** Divergência ou ocorrência registrada como achado `A-002` durante a avaliação da baseline `v1.0-baseline`.
* **Severidade:** Média
* **Prioridade:** Média
* **Status atual:** `ABERTO`
* **Rastreabilidade:** Sessão exploratória em `docs/sessoes-exploratorias.md` e condição de teste associada em `docs/condicoes-e-casos-de-teste.md` (`A-002`).

---

## A-003

* **Título:** `[A-003] Registro de achado A-003 na baseline v1.0-baseline do Vacina Pet`
* **Descrição:** Achado identificado durante a verificação de qualidade da aplicação Vacina Pet na baseline `v1.0-baseline` (conforme registro em `docs/achados-e-issues.md`).
* **Ambiente:** `http://localhost:3000`, baseline `v1.0-baseline`, data de referência `APP_TODAY=2026-06-15`, banco em memória (`Memory` / LowDB).
* **Passos para reproduzir:**
  1. Subir a aplicação em `http://localhost:3000` com `APP_TODAY=2026-06-15` e dados de seed carregados.
  2. Executar o fluxo correspondente à condição associada em `docs/condicoes-e-casos-de-teste.md` e `docs/sessoes-exploratorias.md`.
* **Resultado esperado:** Comportamento alinhado às regras de negócio e especificações documentadas em `docs/plano-de-testes.md` e `docs/openapi.yaml`.
* **Resultado obtido:** Divergência ou ocorrência registrada como achado `A-003` durante a avaliação da baseline `v1.0-baseline`.
* **Severidade:** Média
* **Prioridade:** Média
* **Status atual:** `ABERTO`
* **Rastreabilidade:** Sessão exploratória em `docs/sessoes-exploratorias.md` e condição de teste associada em `docs/condicoes-e-casos-de-teste.md` (`A-003`).

---

## A-004

* **Título:** `[A-004] Registro de achado A-004 na baseline v1.0-baseline do Vacina Pet`
* **Descrição:** Achado identificado durante a verificação de qualidade da aplicação Vacina Pet na baseline `v1.0-baseline` (conforme registro em `docs/achados-e-issues.md`).
* **Ambiente:** `http://localhost:3000`, baseline `v1.0-baseline`, data de referência `APP_TODAY=2026-06-15`, banco em memória (`Memory` / LowDB).
* **Passos para reproduzir:**
  1. Subir a aplicação em `http://localhost:3000` com `APP_TODAY=2026-06-15` e dados de seed carregados.
  2. Executar o fluxo correspondente à condição associada em `docs/condicoes-e-casos-de-teste.md` e `docs/sessoes-exploratorias.md`.
* **Resultado esperado:** Comportamento alinhado às regras de negócio e especificações documentadas em `docs/plano-de-testes.md` e `docs/openapi.yaml`.
* **Resultado obtido:** Divergência ou ocorrência registrada como achado `A-004` durante a avaliação da baseline `v1.0-baseline`.
* **Severidade:** Média
* **Prioridade:** Média
* **Status atual:** `ABERTO`
* **Rastreabilidade:** Sessão exploratória em `docs/sessoes-exploratorias.md` e condição de teste associada em `docs/condicoes-e-casos-de-teste.md` (`A-004`).

---

## A-005

* **Título:** `[A-005] Registro de achado A-005 na baseline v1.0-baseline do Vacina Pet`
* **Descrição:** Achado identificado durante a verificação de qualidade da aplicação Vacina Pet na baseline `v1.0-baseline` (conforme registro em `docs/achados-e-issues.md`).
* **Ambiente:** `http://localhost:3000`, baseline `v1.0-baseline`, data de referência `APP_TODAY=2026-06-15`, banco em memória (`Memory` / LowDB).
* **Passos para reproduzir:**
  1. Subir a aplicação em `http://localhost:3000` com `APP_TODAY=2026-06-15` e dados de seed carregados.
  2. Executar o fluxo correspondente à condição associada em `docs/condicoes-e-casos-de-teste.md` e `docs/sessoes-exploratorias.md`.
* **Resultado esperado:** Comportamento alinhado às regras de negócio e especificações documentadas em `docs/plano-de-testes.md` e `docs/openapi.yaml`.
* **Resultado obtido:** Divergência ou ocorrência registrada como achado `A-005` durante a avaliação da baseline `v1.0-baseline`.
* **Severidade:** Média
* **Prioridade:** Média
* **Status atual:** `ABERTO`
* **Rastreabilidade:** Sessão exploratória em `docs/sessoes-exploratorias.md` e condição de teste associada em `docs/condicoes-e-casos-de-teste.md` (`A-005`).

---

## A-006

* **Título:** `[A-006] Em análise: critério de validação de nome do pet (regra de negócio)`
* **Descrição:** Comportamento observado no cadastro de pet em relação ao nome informado (como exigência de tamanho mínimo, por exemplo pelo menos 2 caracteres). A situação parece depender de interpretação de regra de negócio e não deve ser assumida automaticamente como defeito.
* **Ambiente:** `http://localhost:3000`, baseline `v1.0-baseline`, data de referência `APP_TODAY=2026-06-15`, banco em memória (`Memory` / LowDB).
* **Passos para reproduzir:**
  1. Acessar a funcionalidade de cadastro de tutor/pet em `http://localhost:3000` (ou `POST /api/cadastro`).
  2. Preencher os demais campos obrigatórios e submeter com nome de pet curto / limite mínimo.
  3. Verificar a resposta da aplicação e confrontar com a especificação de regra de negócio.
* **Resultado esperado:** Regra de validação do nome do pet explicitada e alinhada entre requisito de negócio, interface e API.
* **Resultado obtido:** Comportamento sob análise por depender de definição/interpretação de regra de negócio.
* **Severidade:** Baixa
* **Prioridade:** Baixa
* **Status atual:** `EM ANÁLISE`
* **Rastreabilidade:** Sessão exploratória em `docs/sessoes-exploratorias.md` e condição de teste associada em `docs/condicoes-e-casos-de-teste.md` (`A-006`).

---

## A-007

* **Título:** `[A-007] Não reproduzido (encerrada): validação de senha curta rejeita menos de 6 caracteres`
* **Descrição:** O achado originalmente sugeria aceitação de senha com 1 caractere. Durante a revalidação da versão final, o sistema rejeitou senha com apenas 1 caractere, não caracterizando defeito ativo na versão entregue. Issue registrada como encerrada por não reprodução para manter a rastreabilidade.
* **Ambiente:** `http://localhost:3000`, baseline `v1.0-baseline` (versão final revalidada), data de referência `APP_TODAY=2026-06-15`, banco em memória (`Memory` / LowDB).
* **Passos para reproduzir:**
  1. Acessar o fluxo de cadastro em `http://localhost:3000` (ou `POST /api/cadastro`).
  2. Informar senha com apenas 1 caractere e submeter o formulário.
  3. Observar a mensagem de validação retornada pela aplicação.
* **Resultado esperado:** Senha com menos de 6 caracteres deve ser rejeitada com mensagem orientativa de validação.
* **Resultado obtido:** Senha com 1 caractere foi rejeitada com a mensagem: `"A senha deve ter no mínimo 6 caracteres. Informe o nome do pet"`.
* **Severidade:** Baixa
* **Prioridade:** Baixa
* **Status atual:** `NÃO REPRODUZIDO` *(Issue encerrada para fins de rastreabilidade)*
* **Rastreabilidade:** Sessão exploratória em `docs/sessoes-exploratorias.md` e condição de teste associada em `docs/condicoes-e-casos-de-teste.md` (`A-007`).

---

## Resumo de Status dos Achados

* **Abertos:** `A-002`, `A-003`, `A-004`, `A-005` (4 achados)
* **Em análise:** `A-006` (1 achado)
* **Não reproduzidos:** `A-007` (1 achado — issue encerrada para rastreabilidade)
* **Revalidar:** `A-001` (1 achado — pendente de confirmação em sessão limpa)
