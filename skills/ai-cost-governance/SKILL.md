---
name: ai-cost-governance
description: Protocolo transversal de segurança, arquitetura backend-only, limites de consumo (rate limiting, quotas por usuário e tenant) e blindagem orçamentária contra explosão de custos em APIs de Inteligência Artificial (OpenAI, Gemini, Anthropic).
---

# SKILL: AI CONSUMPTION & COST GOVERNANCE (Versão 1.0.0 FINAL)
> **Vespasiano Labs & Ecossistema Hugo Vespasiano**  
> *Padrão Canônico de Segurança e Blindagem Financeira para Integrações de IA*

---

## 1. O Princípio Fundamental: Backend-Only & Chave Cega

> **"Chaves de API de modelos de inteligência artificial (OpenAI, Gemini, Anthropic) são dinheiro vivo em forma de texto. NUNCA devem tocar o navegador do usuário e NUNCA devem ser invocadas sem autenticação, quota e teto orçamentário prévios."**

Em aplicações geradas por inteligência artificial (*vibe coding*), o vetor número 1 de falência ou prejuízo imediato é a **exposição de chaves de IA no frontend** ou a criação de **endpoints públicos desprotegidos que chamam LLMs**.

```text
┌────────────────────────────────────────────────────────┐
│ NAVEGADOR DO USUÁRIO (Frontend)                        │
│ • Envia JWT de usuário logado + payload sanitizado     │
│ • ZERO posse de chaves de API de IA                    │
└──────────────────────────┬─────────────────────────────┘
                           │ POST /api/ai/generate (Autenticado)
                           ▼
┌────────────────────────────────────────────────────────┐
│ BACKEND / EDGE FUNCTION INTERMEDIÁRIO                   │
│ 1. Valida autenticação (auth.uid)                      │
│ 2. Checa Rate Limit (ex: máx 5 req/min por usuário)     │
│ 3. Checa Quota do Plano (ex: consumiu 8/10 créditos)   │
│ 4. Checa Teto Global de Gastos (Circuit Breaker)       │
│ 5. Sanitiza tamanho do prompt (max_characters)         │
└──────────────────────────┬─────────────────────────────┘
                           │ Despacha via HTTPS seguro
                           ▼
┌────────────────────────────────────────────────────────┐
│ PROVEDOR DE IA (OpenAI / Gemini / Anthropic)           │
│ • Chave privada reside exclusivamente nas variáveis    │
│   de ambiente do servidor (sem prefixo NEXT_PUBLIC_)   │
└────────────────────────────────────────────────────────┘
```

---

## 2. A Tríade de Blindagem Contra Explosão de Custos

Toda funcionalidade que consome modelos de linguagem deve implementar **obrigatoriamente** três barreiras concêntricas de proteção financeira:

### Barreira 1: Limites Estritos de Operação (Micro-Controle)
- **`max_tokens` Obrigatório:** Toda requisição à API de IA deve declarar explicitamente o teto de tokens de saída (ex: `max_tokens: 500` para resumos, `max_tokens: 1500` para relatórios). É expressamente proibido disparar chamadas com `max_tokens` ilimitado ou padrão default da API.
- **Teto de Tamanho de Entrada (*Input Cap*):** Validação estrita via Zod no backend limitando o tamanho do texto enviado pelo usuário (ex: `z.string().max(4000)`). Isso impede que um invasor envie um livro em PDF de 500 páginas para forçar consumo astronômico de contexto.
- **Timeouts Agressivos:** Requisições a LLMs devem ter timeout configurado no servidor (máximo de 15 a 30 segundos). Conexões travadas devem ser abortadas (`AbortController`) para não consumir recursos ociosos.
- **Trava Anti-Clique Duplo (Debounce & Idempotência):** Desabilitar botão no frontend durante o carregamento e manter trava de requisição ativa no backend para evitar que múltiplos cliques gerem 5 chamadas idênticas em paralelo.

### Barreira 2: Quotas de Usuário e Rate Limiting (Meso-Controle)
- **Rate Limit por Minuto:** Cada usuário ou IP pode realizar no máximo $N$ chamadas por minuto (ex: 3 a 5 requisições/minuto), prevenindo automações e scripts maliciosos.
- **Quotas por Plano de Assinatura:**
  - **Plano Gratuito / Trial:** Cota fixa e não renovável (ex: 5 gerações no total ou 3 por dia).
  - **Plano Pro / Mensal:** Cota renovável mapeada na tabela do tenant (ex: 200 créditos/mês).
- **Verificação Prévia de Saldo:** Antes de disparar a chamada à OpenAI/Gemini, o backend consulta se o usuário possui saldo de créditos disponível. Se o saldo for $\le 0$, a API retorna imediatamente `402 Payment Required` ou `429 Too Many Requests` **sem chamar o provedor de IA**.

### Barreira 3: Teto Global da Aplicação / Disjuntor Geral (*Circuit Breaker*)
- **Orçamento Mensal Definido:** Todo projeto deve ter uma variável de teto orçamentário configurada no `.env` do servidor (ex: `AI_MONTHLY_BUDGET_USD=50.00`).
- **Disjuntor Automático (*Circuit Breaker*):** Quando o consumo agregado de todos os usuários atingir 100% do orçamento teto do mês:
  1. A aplicação desliga automaticamente as chamadas externas de IA.
  2. Retorna mensagem amigável: *"O serviço de inteligência artificial atingiu a capacidade máxima deste mês e será renovado no próximo ciclo."*
  3. Notifica o administrador via e-mail transacional (Resend) ou webhook de alerta.

---

## 3. Registro e Telemetria de Custos (`ai_usage_logs`)

Toda chamada bem-sucedida deve registrar atomicamente o consumo em banco de dados:

```sql
CREATE TABLE IF NOT EXISTS public.ai_usage_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES public.tenants(id) ON DELETE RESTRICT,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    provider TEXT NOT NULL,          -- 'openai', 'gemini', 'anthropic'
    model TEXT NOT NULL,             -- 'gpt-4o-mini', 'gemini-1.5-flash'
    prompt_tokens INTEGER NOT NULL,
    completion_tokens INTEGER NOT NULL,
    total_tokens INTEGER NOT NULL,
    estimated_cost_usd NUMERIC(10, 6) NOT NULL,
    feature_name TEXT NOT NULL,      -- 'contract_analysis', 'smart_summary'
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.ai_usage_logs ENABLE ROW LEVEL SECURITY;
```

---

## 4. Checklist do Auditor de Segurança (PoCs Céticas)

O Security Auditor deve reprovar qualquer aplicação que contenha:
1. [ ] Variáveis como `NEXT_PUBLIC_OPENAI_API_KEY` ou `NEXT_PUBLIC_GEMINI_API_KEY` no bundle do cliente.
2. [ ] Endpoints de IA que respondam com `200 OK` para requisições sem header de autorização (`Authorization: Bearer <token>`).
3. [ ] Ausência de parâmetro `max_tokens` na chamada SDK do modelo.
4. [ ] Ausência de schema Zod com limite máximo de caracteres no corpo da requisição.
5. [ ] Ausência de tabela ou mecanismo de controle de quota por tenant/usuário.
