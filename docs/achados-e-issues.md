# Relatório de Achados & Templates para GitHub Issues

Este documento consolida todos os achados levantados nas sessões exploratórias (Charters 1, 2 e 3) e nos testes de limite/partição de cadastro, formatados no padrão **ISO-29119-3** e prontos para abertura no **GitHub Issues**.

---

## Tabela Resumida de Achados

| ID | Título | Tipo | Severidade | Prioridade | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **A-001** | Formulário da 2ª dose bloqueado com data `13/07/2026` maior que `APP_TODAY` (`15/06/2026`) | Bug / Investigação | Média | Média | Em verificação |
| **A-002** | Selo "Tutor VIP" não reaparece após regularizar dose atrasada, divergindo da mensagem explicativa da UI | Dúvida de regra / Bug | Média | Média | Aberto |
| **A-003** | Sistema aceita datas de aplicação muito antigas (`01/01/2001`) sem limite mínimo ou validação de nascimento do pet | Dúvida de regra | Média | Média | Aberto |
| **A-004** | Vacina Antirrábica em filhote exibe protocolo de "3 doses, a cada 28 dias" em conflito com descrição de reforço anual | Dúvida de regra | Baixa | Baixa | Aberto |
| **A-005** | Cadastro de tutor aceita senha composta exclusivamente por 6 espaços em branco (`"      "`) | Melhoria / Segurança | Média | Média | Aberto |
| **A-006** | Cadastro de pet aceita nome com apenas 1 caractere (`"A"`), divergindo do mínimo de 2 caracteres exigido para o tutor | Dúvida de regra | Baixa | Baixa | Aberto |
| **A-007** | Cadastro de tutor aceita senha com apenas 1 caractere (`"0"`), contrariando a regra de mínimo de 6 caracteres | Bug | Alta | Alta | Aberto |

---

## Detalhamento Individual (Copiar e Colar no GitHub Issues)

### Issue 1: `[A-001] Formulário da 2ª dose bloqueado: data 13/07/2026 maior que o hoje (15/06/2026)`
* **Labels sugeridas:** `investigacao`, `severidade:media`, `charter-1`
* **Testador:** Leandro Bagatta | **Data:** 24/11/2026
* **Informações sobre o Software:** Vacina Pet `v1.0-baseline` (`0df8c6d`), `localhost:3000`, `APP_TODAY=2026-06-15`, Google Chrome (desktop)
* **Passos para Reproduzir:**
  1. Cadastrar tutor e pet filhote e selecionar a vacina V10.
  2. Registrar a 1ª dose em `15/06/2026` (2ª dose prevista para `13/07/2026`).
  3. Abrir o formulário da 2ª dose e tentar submeter com `13/07/2026`.
* **Resultado Esperado:** O campo de data deve abrir vazio ou com a data atual (`15/06/2026`), permitindo o registro válido sem induzir erro de data futura.
* **Resultado Atual:** O navegador bloqueou o envio com a mensagem *"O valor deve ser 15/06/2026 ou anterior."*
* **Rastreabilidade:** Sessão 1 (Charter 1)

---

### Issue 2: `[A-002] Selo "Tutor VIP" permanece ausente após regularizar dose atrasada, divergindo da mensagem da UI`
* **Labels sugeridas:** `duvida-de-regra`, `severidade:media`, `tutor-vip`, `charter-2`, `charter-3`
* **Testador:** Leandro Bagatta | **Data:** 25/11/2026 (atualizado em 26/11/2026)
* **Informações sobre o Software:** Vacina Pet `v1.0-baseline` (`0df8c6d`), `localhost:3000`, `APP_TODAY=2026-06-15`, Google Chrome (desktop)
* **Passos para Reproduzir:**
  1. Cadastrar pet filhote e registrar 1ª dose da V10 em `15/05/2026` (2ª dose prevista para `12/06/2026`, atrasada há 3 dias em `15/06/2026`).
  2. Observar a mensagem na área bloqueada do VIP: *"Há uma dose atrasada. Vacine e registre a aplicação; o selo Tutor VIP volta quando a próxima dose for registrada dentro do prazo."*
  3. Registrar a 2ª dose em `15/06/2026` (dose marcada como `(fora do prazo)` e 3ª dose recalculada para `13/07/2026`).
  4. Verificar o cabeçalho do tutor para checar se o selo Tutor VIP retornou.
* **Resultado Esperado:** Esclarecer a regra de negócio: se o selo volta após regularizar a pendência atual ou apenas quando uma dose futura é aplicada antes do vencimento (e alinhar o texto explicativo da UI).
* **Resultado Atual:** Mesmo após aplicar a 2ª dose em `15/06/2026` e recalcular a 3ª dose para data futura (`13/07/2026`), o selo Tutor VIP permaneceu oculto.
* **Evidências:** Prints da tela de atraso e da tela de bloqueio do selo Tutor VIP.
* **Rastreabilidade:** Sessão 2 (Charter 2), Sessão 3 (Charter 3), `CT-04`

---

### Issue 3: `[A-003] Sistema aceita data de aplicação muito antiga (01/01/2001) sem limite mínimo ou validação de nascimento do pet`
* **Labels sugeridas:** `duvida-de-regra`, `severidade:media`, `datas`, `charter-2`
* **Testador:** Leandro Bagatta | **Data:** 25/11/2026
* **Informações sobre o Software:** Vacina Pet `v1.0-baseline` (`0df8c6d`), `localhost:3000`, `APP_TODAY=2026-06-15`, Google Chrome (desktop)
* **Passos para Reproduzir:**
  1. Acessar a carteira de vacinação de um pet filhote.
  2. Abrir o registro de aplicação e informar `01/01/2001` no campo *"Data da aplicação"*.
  3. Confirmar o envio do formulário.
* **Resultado Esperado:** Definir e validar uma data mínima plausível (ou vincular à data de nascimento/fase do pet) para evitar registros históricos inconsistentes.
* **Resultado Atual:** O sistema aceitou `01/01/2001` normalmente sem bloqueio ou alerta.
* **Rastreabilidade:** Sessão 2 (Charter 2), `CN-11`

---

### Issue 4: `[A-004] Vacina Antirrábica em filhote exibe protocolo de "3 doses, a cada 28 dias" em conflito com descrição de reforço anual`
* **Labels sugeridas:** `duvida-de-regra`, `severidade:baixa`, `ui-copy`, `charter-2`
* **Testador:** Leandro Bagatta | **Data:** 25/11/2026
* **Informações sobre o Software:** Vacina Pet `v1.0-baseline` (`0df8c6d`), `localhost:3000`, `APP_TODAY=2026-06-15`, Google Chrome (desktop)
* **Passos para Reproduzir:**
  1. Cadastrar um pet na fase **Filhote** e selecionar a vacina **Antirrábica** na carteira.
  2. Observar o texto descritivo e o subtítulo de protocolo no card da vacina.
* **Resultado Esperado:** Coerência entre o texto descritivo (*"Reforço todos os anos"*) e o protocolo exibido para filhotes, conforme o domínio veterinário.
* **Resultado Atual:** O card exibe *"Reforço todos os anos"* na descrição e *"Protocolo de filhote • 3 doses, a cada 28 dias"* imediatamente abaixo, listando 3 doses.
* **Evidências:** Print do card da vacina Antirrábica (*"Aguardando 1ª dose"*).
* **Rastreabilidade:** Sessão 2 (Charter 2)

---

### Issue 5: `[A-005] Cadastro aceita senha composta exclusivamente por 6 espaços em branco ("      ")`
* **Labels sugeridas:** `melhoria`, `seguranca`, `severidade:media`, `cadastro`
* **Testador:** Leandro Bagatta | **Data:** 26/11/2026
* **Informações sobre o Software:** Vacina Pet `v1.0-baseline` (`0df8c6d`), `localhost:3000`, `APP_TODAY=2026-06-15`, Google Chrome (desktop)
* **Passos para Reproduzir:**
  1. Acessar a tela de criação de conta do tutor.
  2. Preencher nome válido (mín. 2 caracteres) e e-mail válido inédito.
  3. No campo **Senha**, inserir exatamente 6 espaços em branco (`"      "`) e submeter.
* **Resultado Esperado:** Rejeitar senhas compostas apenas por espaços em branco (aplicando `trim()` ou validação de caracteres visíveis).
* **Resultado Atual:** O cadastro foi concluído aceitando 6 espaços como senha válida.
* **Rastreabilidade:** Sessão 3 (Checking de Cadastro), `CN-04`

---

### Issue 6: `[A-006] Nome do pet aceita apenas 1 caractere ("A"), divergindo do mínimo de 2 caracteres exigido para o tutor`
* **Labels sugeridas:** `duvida-de-regra`, `severidade:baixa`, `cadastro`
* **Testador:** Leandro Bagatta | **Data:** 26/11/2026
* **Informações sobre o Software:** Vacina Pet `v1.0-baseline` (`0df8c6d`), `localhost:3000`, `APP_TODAY=2026-06-15`, Google Chrome (desktop)
* **Passos para Reproduzir:**
  1. Acessar o cadastro de pet na conta do tutor.
  2. Preencher o campo **Nome do pet** com apenas 1 caractere (`"A"`), selecionar espécie e fase válidas e confirmar.
* **Resultado Esperado:** Padronizar a validação mínima de caracteres entre nome do tutor (2 caracteres) e nome do pet, ou documentar se 1 caractere é permitido.
* **Resultado Atual:** O sistema bloqueia nome de tutor com 1 caractere, mas permite cadastrar o pet com apenas `"A"`.
* **Rastreabilidade:** Sessão 3 (Checking de Cadastro), `CN-03`, `CN-05`

---

### Issue 7: `[A-007] Cadastro aceita senha com apenas 1 caractere ("0"), contrariando a regra de mínimo de 6 caracteres`
* **Labels sugeridas:** `bug`, `severidade:alta`, `prioridade:alta`, `cadastro`, `seguranca`
* **Testador:** Leandro Bagatta | **Data:** 26/11/2026
* **Informações sobre o Software:** Vacina Pet `v1.0-baseline` (`0df8c6d`), `localhost:3000`, `APP_TODAY=2026-06-15`, Google Chrome (desktop)
* **Passos para Reproduzir:**
  1. Acessar a tela de criação de conta do tutor.
  2. Preencher nome válido (mín. 2 caracteres) e e-mail válido inédito.
  3. Informar apenas `"0"` (1 caractere) no campo **Senha** e submeter o formulário.
* **Resultado Esperado:** Bloquear o envio e exigir o comprimento mínimo de 6 caracteres para a senha.
* **Resultado Atual:** O sistema ignorou a restrição mínima de 6 caracteres e concluiu o cadastro com a senha `"0"`.
* **Rastreabilidade:** Sessão 3 (Checking de Cadastro), `CN-04`
