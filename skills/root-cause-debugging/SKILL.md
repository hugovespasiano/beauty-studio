---
name: root-cause-debugging
description: Protocolo universal de depuração sistemática, investigação de falhas, análise de causa-raiz e eliminação de chutes para agentes de IA no ecossistema Antigravity, Codex e Claude.
---

# ROOT CAUSE DEBUGGING — PROTOCOLO DE DEPURAÇÃO SISTEMÁTICA E ANÁLISE DE CAUSA-RAIZ (v1.0)

Este documento estabelece o protocolo técnico obrigatório para investigação de bugs, falhas em tempo de execução, exceções e comportamentos anômalos em qualquer aplicação do ecossistema.

---

## 1. NATUREZA DA SKILL E REGRA DE OURO DA DEPURAÇÃO

> **"É expressamente proibido tentar correções por adivinhação ('chutes plausíveis'), aplicar soluções cosméticas ou alterar arquivos de código antes de isolar, reproduzir e comprovar a causa-raiz com evidências objetivas."**

### 1.1. O Problema da Adivinhação por IA
Modelos de linguagem possuem viés natural de propor soluções rápidas e plausíveis que atacam o **sintoma visível** (onde o erro explode) em vez da **causa-raiz** (onde o dado incorreto foi gerado). Esse comportamento gera:
- Correções que mascaram erros estruturais com `try/catch` vazios ou checagens nulas superficiais;
- Efeitos colaterais silenciosos em outras partes da aplicação (regressões);
- Perda de tempo em loops de tentativa e erro.

### 1.2. Subordinação Hierárquica
Esta Skill é transversal e subordinada ao `AGENTS.md` (Guardião) e ao `SECURITY_AGENT.md` (Auditor). Ela governa a metodologia de diagnóstico e correção.

---

## 2. O CICLO METODOLÓGICO EM 4 ETAPAS OBRIGATÓRIAS

Nenhuma edição de arquivo é permitida antes do cumprimento sequencial das Etapas 1, 2 e 3:

```text
┌────────────────────────────────────────────────────────┐
│ ETAPA 1: REPRODUÇÃO & EVIDÊNCIA                        │
│ • Capturar o erro real (log, console, rede ou banco)   │
│ • Determinar as condições exatas em que a falha ocorre │
└───────────────────────────┬────────────────────────────┘
                            │
                            ▼
┌────────────────────────────────────────────────────────┐
│ ETAPA 2: HIPÓTESE FACTUAL                              │
│ • Formular explicitamente o motivo mecânico do erro    │
│ • Proibido "talvez seja isso"; formular tese testável │
└───────────────────────────┬────────────────────────────┘
                            │
                            ▼
┌────────────────────────────────────────────────────────┐
│ ETAPA 3: ISOLAMENTO DA CAUSA-RAIZ                      │
│ • Rastrear o dado da tela até a origem do defeito     │
│ • Separar onde o erro aparece de onde ele nasceu      │
└───────────────────────────┬────────────────────────────┘
                            │
                            ▼
┌────────────────────────────────────────────────────────┐
│ ETAPA 4: ALTERAÇÃO MÍNIMA CIRÚRGICA                    │
│ • Consertar na raiz com o menor diff possível          │
│ • Preservar contratos de API, tipos e regras existentes│
└────────────────────────────────────────────────────────┘
```

---

## 3. DETALHAMENTO DAS ETAPAS

### Etapa 1 — Reprodução e Coleta de Evidências
1. **Entrada e Gatilho:** Qual rota, payload, clique ou ação desencadeia o defeito?
2. **Log Real:** Capturar o erro no console do navegador, terminal do servidor ou resposta da API (ex: `HTTP 409`, `TypeError: cannot read properties of undefined`, `Postgres constraint violation`).
3. **Determinismo:** A falha ocorre 100% das vezes ou depende de condições de corrida (concorrência, timing, latência)?

### Etapa 2 — Formulação da Hipótese Factual
Antes de abrir qualquer arquivo para edição, o agente deve registrar no relatório ou na resposta:
- **Hipótese:** *"O componente X falha com TypeError porque a prop Y é entregue como indefinida quando o hook Z ainda está em estado loading."*
- Se a hipótese não puder ser explicada em termos determinísticos de fluxo de dados, ela ainda não é uma hipótese válida.

### Etapa 3 — Rastreamento e Isolamento (Origem vs. Sintoma)
1. **Onde explodiu (Sintoma):** A linha de código que disparou a exceção.
2. **Onde nasceu (Causa-Raiz):** A consulta ao banco, a mutação, o cálculo ou a prop que gerou o estado corrompido ou inesperado.
3. **A regra de ouro:** A correção deve ser aplicada **onde o dado nasceu**, nunca onde ele explodiu como sintoma, salvo quando a responsabilidade arquitetural do componente receptor for expressamente tratar o caso vazio.

### Etapa 4 — Alteração Mínima Cirúrgica
- Aplicar o conserto exclusivamente na causa-raiz identificada.
- **Princípio da Menor Alteração Possível (Minimal Diff):** Alterar apenas as linhas estritamente necessárias para sanar o defeito. Não aproveitar a oportunidade para "refatorar" componentes adjacentes ou reescrever funções que estavam funcionando.

---

## 4. CRITÉRIOS DE NÃO-REGRESSÃO E ACEITE

Toda resolução de bug deve ser finalizada com três verificações objetivas:

1. **Validação Estática e Compilação:**
   - Executar `npm run typecheck` (zero erros de TypeScript).
   - Executar `npm run build` (compilação limpa de produção).
2. **Teste do Cenário Negativo (O Erro Sumiu?):**
   - Repetir exatamente o fluxo que disparava a falha na Etapa 1 e comprovar que ela não ocorre mais.
3. **Teste do Cenário Positivo (O Resto Continua Funcionando?):**
   - Testar o fluxo padrão bem-sucedido para garantir que a correção não gerou efeitos colaterais em regras adjacentes.

---

## 5. PROTOCOLO DE PARADA (CIRCUIT BREAKER)

Se uma tentativa de correção falhar por **2 vezes consecutivas** na mesma causa-raiz:
1. **PARAR imediatamente:** Não tentar uma terceira alteração.
2. **Revisar a premissa:** A hipótese formulada na Etapa 2 está incorreta.
3. **Voltar ao log:** Rastrear novas evidências e consultar a documentação oficial ou o Product Owner antes de qualquer nova tentativa.
