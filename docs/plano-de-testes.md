# Plano de Testes — Vacina Pet

* **Versão do Documento:** 1.1 (Consolidado pós-execução exploratória)
* **Sistema Sob Teste (SUT):** Vacina Pet (`v1.0-baseline`, commit `0df8c6d`)
* **Ambiente:** `http://localhost:3000` | Banco em memória | `APP_TODAY=2026-06-15`
* **Autor:** Leandro Bagatta
* **Data de Consolidação:** 26/11/2026 (Entrega: 27/11/2026)

---

## 1. Objetivo e Escopo

Validar as regras de negócio, cálculos de calendário vacinal, elegibilidade do selo **Tutor VIP**, validação de entrada (autenticação/cadastro) e consistência entre interface web (UI) e API REST do sistema **Vacina Pet**.

### Em Escopo
* Autenticação (Login) e Cadastro de Tutor e Pet (espécies *Cão* e *Gato*; fases *Filhote* e *Adulto*).
* Seleção de vacinas na carteira e trava de remoção após registro de dose.
* Registro de doses aplicadas (hoje, passado recente, passado distante, futuro e campos vazios).
* Cálculo de intervalos vacinais (+28 dias para filhotes; +365 dias para reforço anual) e recálculo após atraso.
* Regras de ativação, perda, explicabilidade e recuperação do selo **Tutor VIP** e dicas preventivas exclusivas.

### Fora de Escopo
* Testes de carga, estresse e persistência em banco de dados relacional externo (SUT opera em memória).

---

## 2. Abordagem e Heurísticas Utilizadas

* **Gestão Baseada em Sessões (SBTM):** Três sessões exploratórias com charters delimitados, notas de informação `(I)` e risco `(R)`, perguntas em aberto e cobertura.
* **Heurísticas de Teste:**
  * *Tours:* Landmark Tour e Money Tour (fluxo principal do filhote).
  * *SFDIPOT:* Foco em **Data** e **Time** (`APP_TODAY=2026-06-15`, intervalos de 28 e 365 dias).
  * *FEW HICCUPS:* Consistência interna/externa, *Explainability* (clareza das mensagens do selo VIP) e conhecimento de domínio veterinário.
  * *Ataques de Dados e Strings:* Campos em branco, espaços em branco (`"      "`), tamanhos mínimos e datas extremas (`01/01/2001`).
* **Técnicas de Caixa-Preta (ISO-29119-3):** Partição de Equivalência, Análise de Valor Limite e Transição de Estados.

---

## 3. Resumo da Execução e Status dos Charters

| Charter | Foco / Missão | Heurística / Técnica | Status | Achados Vinculados |
| :--- | :--- | :--- | :--- | :--- |
| **Charter 1** | Fluxo feliz do filhote (cadastro, V10 e doses) e consistência Tela vs. API | Landmark & Money Tour | Concluído | `A-001` |
| **Charter 2** | Datas de aplicação (hoje, passado, futuro e inválidas) e regras de data | SFDIPOT (Data & Time) / Valor Limite | Concluído | `A-002`, `A-003`, `A-004` |
| **Charter 3** | Selo Tutor VIP: ativação, perda, recuperação e explicabilidade na tela | FEW HICCUPS (Explainability / Claims) | Concluído | `A-002` (refinado) |
| **Checking UI** | Login, criação de conta (e-mail, senha) e cadastro de pet | Partição de Equivalência / Valor Limite | Concluído | `A-005`, `A-006`, `A-007` |
| **API & E2E** | Testes de bypass na API (Swagger/cURL) e automação E2E (Playwright) | Caixa-Preta / Regressão | Pendente (Etapa Final) | — |

---

## 4. Critérios de Saída (Entrega)

1. Fichas das 3 sessões exploratórias documentadas no padrão SBTM.
2. Condições de teste e casos de teste formalizados conforme ISO-29119-3.
3. Achados (`A-001` a `A-007`) classificados e registrados no **GitHub Issues**.
4. Documentação consolidada publicada no repositório (`docs/`) e no **GitHub Wiki**.
5. Execução dos 3 testes de API e 3 scripts automatizados em Playwright.
