---
name: access-control-testing
description: Metodologia e procedimentos práticos para teste de controle de acesso, autenticação, autorização (RBAC), isolamento multi-tenant, proteção contra IDOR/BOLA, Mass Assignment, Excessive Data Exposure e validação de provas de conceito (PoC cURL) com pares de identidades.
---

# SKILL: ACCESS CONTROL & API SECURITY TESTING (Versão 2.0.0 FINAL)

## 1. Princípio Fundamental de Auditoria

> **"Se um recurso que deveria ser protegido puder ser obtido ou modificado diretamente pela API sem os controles de autenticação, autorização e escopo esperados, a proteção está comprometida."**

- Recursos *intencionalmente públicos por design* (ex: catálogo público de produtos/serviços, página inicial institucional, links de compartilhamento público) NÃO constituem vulnerabilidade por responderem a chamadas anônimas.
- A auditoria consiste em confrontar o **comportamento esperado da regra de negócio** com o **comportamento real da API/Backend**.
- **A Regra do Conteúdo Efetivo:** Um retorno HTTP `200 OK` isolado não comprova vazamento de dados. Para haver falha confirmada, a resposta deve conter efetivamente o payload sensível ou o banco de dados deve refletir a alteração indevida.

---

## 2. Separação de Modalidades: Auditoria Estática vs. Teste Ativo Controlado

```text
┌────────────────────────────────────────────────────────┐
│ MODALIDADE 1: AUDITORIA ESTÁTICA (Read-Only)           │
│ • Inspeção de código, roteadores, schemas e policies.  │
│ • Executável a qualquer momento pelo Auditor.          │
│ • Zero risco de alteração de estado ou dados.          │
└────────────────────────────────────────────────────────┘
                           │
                           ▼ complementada por
┌────────────────────────────────────────────────────────┐
│ MODALIDADE 2: TESTES ATIVOS CONTROLADOS (Dinâmico)     │
│ • Chamadas diretas de rede via cURL reproduzível.      │
│ • SOMENTE em ambiente de desenvolvimento local/staging.│
│ • PROIBIDO contra produção por padrão.                 │
│ • Exige autorização explícita do Product Owner.        │
│ • Uso de Pares de Identidades (Cross-Tenant / RBAC).   │
└────────────────────────────────────────────────────────┘
```

---

## 3. Catálogo de Procedimentos de Auditoria

| ID | Procedimento | Modalidade | Foco Principal |
| :--- | :--- | :--- | :--- |
| **T01** | Mapeamento de Rotas no Router | Estática (Read-Only) | **Indicador de UX e superfície de ataque.** Verifica se rotas privadas possuem guardas visuais de navegação. |
| **T02** | Auditoria de GRANTs e RLS | Estática (Read-Only) | Inspeciona no PostgreSQL se tabelas possuem RLS ativo e se `anon` possui apenas privilégios mínimos. |
| **T03** | Auditoria de IDOR em Mutations | Estática (Read-Only) | Inspeciona se queries SQL/RPCs validam `:id` contra o `tenant_id` e identidade da sessão. |
| **T04** | Auditoria Profunda de `SECURITY DEFINER` | Estática (Read-Only) | Avalia os 8 vetores de segurança em funções PostgreSQL privilegiadas. |
| **T05** | Inspeção de Exposição de Secrets | Estática (Read-Only) | Busca chaves privadas (`service_role`, senhas, tokens) em arquivos de frontend ou Git. |
| **T06** | Teste Ativo de API Anônima (Controlado) | Ativa (Requer Dev + PO) | Disparo controlado de requisição HTTP sem token contra endpoint privado em ambiente local para checar retorno (401/403 vs 200). |
| **T07** | Teste Ativo de Bypass de Tenant (Controlado) | Ativa (Requer Dev + PO) | Disparo de mutation com token do Tenant A tentando alterar recurso do Tenant B em ambiente local. |
| **T08** | Checklist de Navegação Humana | Manual (Product Owner) | Verificação de aba anônima, histórico de cache e comportamento de logout no navegador real. |
| **T09** | Auditoria de *Mass Assignment* (Injeção de Campos) | Estática + Ativa | Inspeciona se APIs filtram campos recebidos ou se aceitam injeção de `role`, `is_admin`, `tenant_id` ou `price`. |
| **T10** | Auditoria de *Excessive Data Exposure* | Estática + Ativa | Verifica se consultas `SELECT *` vazam colunas desnecessárias (hashes, tokens, custos internos) no JSON de resposta. |
| **T11** | Protocolo PoC cURL & Ciclo de Re-teste | Metodologia | Formatação de prova de conceito e validação obrigatória pós-correção com teste negativo e caminho legítimo. |

---

## 4. Detalhamento dos Procedimentos Críticos

### Procedimento T01 — Mapeamento de Rotas e Superfície de Ataque
- **Natureza:** Indicador de UX e mapeamento preliminar.
- **Regra de Interpretação:** A presença de `<ProtectedRoute>` ou redirect no cliente impede que o usuário comum veja a tela por acidente, mas **NÃO prova segurança de backend**. O auditor deve usar o T01 para listar todas as rotas privadas e inspecionar quais endpoints de API alimentam essas páginas.

### Procedimento T04 — Auditoria Profunda de `SECURITY DEFINER` (Os 8 Vetores)
Funções que rodam com privilégios de superusuário/owner no PostgreSQL devem ser auditadas sob 8 critérios obrigatórios:
1. **`search_path` fixo:** Possui declaração explícita `SET search_path = public` para impedir injeção por substituição de schema.
2. **Qualificação explícita:** Todas as tabelas e funções internas são chamadas com schema explícito (ex: `public.tenants`).
3. **Privilégios de Execução (`GRANT EXECUTE`):** Verificar se a função foi concedida a `anon` ou `authenticated` indevidamente.
4. **Validação de Identidade:** A função verifica explicitamente se `auth.uid()` é válido quando a operação for restrita a usuários logados.
5. **Validação de Escopo / Tenant:** A função revalida se o recurso manipulado pertence ao `tenant_id` do chamador.
6. **Parâmetros Manipuláveis:** Inspecionar se parâmetros passados pelo cliente são aceitos cegamente ou sanitizados/validados.
7. **Operações Executadas:** A função executa apenas a lógica necessária, sem conter queries dinâmicas montadas com concatenação de strings (`EXECUTE format(...)`).
8. **Potencial de Escalada de Privilégios:** Avaliar se um usuário sem privilégios pode invocar a função para alterar seu próprio papel (`role = 'admin'`).

### Procedimento T09 — Auditoria de *Mass Assignment* (Broken Property Level Authorization)
- **O Risco:** Em rotas de cadastro ou atualização (ex: `UPDATE users`, `UPDATE orders`, `UPDATE documents`), o desenvolvedor espera apenas campos inofensivos (`name`, `phone`, `description`). Se o backend aceitar o payload bruto (`req.body` ou `...input`), o invasor pode injetar:
  - `role: 'admin'` ou `role: 'owner'` (escalação de privilégio).
  - `tenant_id: '<outro-uuid>'` (migração forçada de tenant).
  - `is_active: true` ou `status: 'paid'` (bypass financeiro).
  - `price: 0.01` (adulteração de valor).
- **Inspeção Estática:**
  - Checar se schemas Zod usam whitelist explícita e rejeitam propriedades extras (`.strict()`).
  - Verificar se mutations SQL atualizam colunas explícitas em vez de confiar no objeto completo enviado pelo cliente.
- **Teste Ativo:** Disparar requisição enviando propriedades adicionais restritas e verificar se o banco persistiu a alteração ou a descartou.

### Procedimento T10 — Auditoria de *Excessive Data Exposure*
- **O Risco:** O endpoint executa `SELECT * FROM table` para alimentar uma listagem simples na tela, mas o JSON trafega para o cliente contendo colunas confidenciais:
  - Hashes de senha, tokens de integração de terceiros (Stripe, WhatsApp, Asaas).
  - Anotações administrativas secretas, percentuais de comissão de outros profissionais.
  - Dados pessoais excessivos (LGPD) desnecessários para a visualização.
- **Inspeção Estática:**
  - Analisar se consultas selecionam apenas colunas estritamente necessárias (`SELECT id, name, avatar_url`).
  - Verificar se DTOs/serializers no backend removem campos sensíveis antes de emitir a resposta.

---

## 5. Protocolo de Provas de Conceito (PoC cURL) & Pares de Identidades

Toda vulnerabilidade de API apontada deve ser validada por uma **Prova de Conceito (PoC) operacional via cURL**, utilizando identidades específicas conforme o tipo de ameaça:

### 5.1 — Os Dois Pares de Identidades Obrigatórios

```mermaid
flowchart LR
    subgraph Par1["🏢 PAR CROSS-TENANT (Isolamento Multi-Tenant)"]
        A1["Token A: Usuário da Organização Alfa (Tenant A)"]
        A2["Token B: Usuário da Organização Beta (Tenant B)"]
        TestA["Objetivo: Provar se o Tenant B consegue ler/alterar dados do Tenant A"]
    end

    subgraph Par2["🔑 PAR HIERÁRQUICO (RBAC / Privilégios)"]
        B1["Token 1: Membro / Usuário de Privilégio Comum"]
        B2["Token 2: Administrador / Proprietário (Owner)"]
        TestB["Objetivo: Provar se o Usuário Comum consegue executar ações restritas ao Admin"]
    end
```

1. **Par Cross-Tenant (Isolamento Multi-Tenant):**
   - Requisição disparada com o Token do **Tenant B** tentando acessar recurso pertencente ao **Tenant A**:
   ```bash
   curl -i -X GET http://localhost:54321/api/recursos/<ID_DO_TENANT_A> \
     -H "Authorization: Bearer <JWT_DO_TENANT_B>"
   ```
   - **Resultado Seguro:** HTTP `403 Forbidden` ou `404 Not Found`.
   - **Falha Comprovada:** HTTP `200 OK` retornando dados do Tenant A.

2. **Par Hierárquico (Escalação de Privilégio):**
   - Requisição disparada com o Token de **Perfil Baixo** contra endpoint administrativo:
   ```bash
   curl -i -X PATCH http://localhost:54321/api/users/<MEU_USER_ID> \
     -H "Authorization: Bearer <JWT_USUARIO_COMUM>" \
     -H "Content-Type: application/json" \
     -d '{"role": "admin"}'
   ```
   - **Resultado Seguro:** O campo `role` é ignorado ou a requisição retorna `400/403`.
   - **Falha Comprovada:** O banco reflete a alteração do usuário para `admin`.

---

## 6. O Ciclo Obrigatório de Re-teste pós-Correção

Nenhuma correção é considerada concluída com base apenas na leitura do novo código. Ela deve percorrer o ciclo:

```text
1. REPRODUZIR
   └── Executar o comando cURL da PoC e confirmar a existência da falha em ambiente local.

2. CORRIGIR (Guardião)
   └── Implementar a correção na causa-raiz (Policy RLS, schema Zod ou restrição SQL).

3. RE-TESTAR (Auditor - Teste Negativo)
   └── Executar EXATAMENTE o mesmo comando cURL anterior.
       Critério: A requisição agora DEVE falhar (403/404 ou campo ignorado).

4. VALIDAR CAMINHO LEGÍTIMO (Teste Positivo de Não-Regressão)
   └── Executar a operação normal com credencial autorizada para garantir que o fluxo de negócio legítimo continua funcionando 100%.
```

---

## 7. Matriz Contextual de Severidade (Rubrica de Avaliação)

| Critério | Peso Alto / Agravante | Peso Baixo / Atenuante |
| :--- | :--- | :--- |
| **Impacto** | Destruição de dados, exfiltração em massa, alteração financeira ou de papel (`role`). | Leitura de metadados não sensíveis, pequenas inconsistências visuais. |
| **Explorabilidade** | Requisição trivial via cURL sem parâmetros ocultos. | Requer condições complexas de concorrência ou engenharia social. |
| **Escopo** | Afeta múltiplos tenants (Cross-tenant leak). | Afeta apenas um registro não sensível do próprio chamador. |
| **Sensibilidade** | Dados pessoais (LGPD), senhas, transações financeiras. | Configurações públicas de interface (cores, logos, temas). |
| **Privilégio Necessário** | Acessível por atacante anônimo (`anon`) ou usuário de nível mais baixo. | Exige credencial prévia de administrador comprometida. |

---

## 8. FERRAMENTAS HOMOLOGADAS PARA PENTEST AUTORIZADO (STRIX)

8.1. Quando o Product Owner autorizar a realização de testes ativos dinâmicos de penetração em ambiente de desenvolvimento local/staging:
- **`Strix` (`usestrix/strix`):** Framework open-source de agentes de IA para pentests autorizados. Ele opera como um scanner autônomo que localiza falhas de configuração de rotas, injeções e vazamentos de controle de acesso, gerando relatórios com prova de conceito reproduzível.
- **Restrição Absoluta:** O uso de scanners ativos é TERMINANTEMENTE PROIBIDO contra ambientes de produção ou sistemas de terceiros. A execução é restrita a contêineres locais ou instâncias de staging sob controle do laboratório.
