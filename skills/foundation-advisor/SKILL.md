---
name: foundation-advisor
description: Consultor arquitetural para avaliar novas ideias de aplicativos e produtos digitais, diagnosticando automaticamente se a Foundation-NEXT é indicada, qual versão/tag do Git utilizar (Tier 1 a 3), os comandos de inicialização e a modelagem inicial de banco.
---

# SKILL: FOUNDATION ADVISOR (Versão 1.1.0)

## 🎯 Objetivo da Skill

Orientar o desenvolvedor ou Product Owner quando surgir uma nova ideia de aplicativo, software, SaaS ou site, respondendo instantaneamente:
1. **Este projeto deve usar a FOUNDATION-NEXT ou a FOUNDATION-SITES?**
2. **Qual é o nível exato (Tier) de complexidade e qual comando/tag do Git deve ser clonado?**
3. **Quais tabelas específicas do negócio precisam ser criadas no Supabase (se aplicável)?**
4. **Qual é o roteiro prático de implementação seguindo as 6 Plantas?**

Esta skill elimina a necessidade de abrir e inspecionar o código das Foundations a cada nova ideia: ela codifica todo o conhecimento arquitetural do ecossistema em uma árvore de decisão determinística.

---

## 🌳 A Árvore de Decisão em 3 Níveis (Tiers)

Quando o usuário apresentar uma ideia, classifique-a rigorosamente em um dos três níveis abaixo:

```text
                       [ Nova Ideia de App / Site ]
                                     │
                     ┌───────────────┴───────────────┐
                     ▼                               ▼
             Precisa de Login?               Sem Login / Estático
                     │                               │
             ┌───────┴───────┐                       ▼
             ▼               ▼              TIER 1: FOUNDATION-SITES
    Várias Empresas?    Usuário Único     (Next.js 15 SSG / Custo Zero /
      (Multi-Tenant)      (Pessoal)        WhatsApp / Alta Conversão)
             │               │
             ▼               ▼
          TIER 3          TIER 2
     (FOUNDATION-     (FOUNDATION-
      NEXT main)      NEXT v1.0.1)
```

---

### 🟢 TIER 1: Sites Institucionais, Vitrines e Vendas (FOUNDATION-SITES)
* **Quando se aplica:**
  - Sites institucionais e vitrines corporativas para empresas e negócios locais.
  - Portfólios para profissionais liberais (fotógrafos, videomakers, médicos, advogados, engenheiros).
  - Catálogos de pacotes de passeios, turismo ou serviços com reserva via WhatsApp dinâmico.
  - Páginas de vendas (Landing Pages) de alta conversão com tabela de preços para checkout externo (Hotmart, Kiwify, Stripe, Asaas).
  - Qualquer projeto onde se deseje **Zero Banco de Dados, Custo Zero Vitalício (Vercel Edge/SSG), 100 no Google PageSpeed e Mobile-First**.
* **Diagnóstico:** A Foundation-NEXT seria um "chassi de caminhão pesado" desnecessário com banco e autenticação. A `foundation-sites` é a "irmã gêmea estática", rápida, leve e otimizada para conversão.
* **Comando de Clone Exato:**
  ```bash
  git clone https://github.com/hugovespasiano/foundation-sites.git meu-novo-site
  cd meu-novo-site
  npm install
  ```
* **Como Customizar:**
  - Todo o conteúdo (telefones, textos, fotos, galeria, pacotes, depoimentos e links) está centralizado em um único arquivo: `lib/site-config.ts`. Basta editá-lo para reconfigurar o site inteiro.

---

### 🟡 TIER 2: App Pessoal com Login (Foundation Tag `v1.0.1`)
* **Quando se aplica:**
  - Aplicativo para o professor organizar suas aulas, notas e áudios com IA (uso individual).
  - Diário de treinos ou finanças pessoais acessível pelo celular com login seguro.
  - Painel administrativo simples para uma única pessoa ou time sem separação de empresas.
  - Qualquer app que precise de login confiável (Google ou E-mail), mas **não precise** de conceito de "empresas / filiais".
* **Por que a tag `v1.0.1`?**
  - Contém Next.js App Router, Tailwind CSS, shadcn/ui e Autenticação Supabase SSR com sessão persistente (imune a quedas de F5 na Vercel).
  - Não possui o peso de tabelas de `organizations` ou `audit_logs`. O código fica enxuto e direto.
* **Comando de Clone Exato:**
  ```bash
  git clone --branch v1.0.1 https://github.com/hugovespasiano/FOUNDATION-NEXT.git meu-app-pessoal
  cd meu-app-pessoal
  npm install
  cp .env.example .env.local
  ```
* **O que criar no Supabase:**
  - Apenas as tabelas do negócio (ex: `notes`, `lessons`, `schedules`), relacionando diretamente ao usuário:
    ```sql
    CREATE TABLE lessons (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
      title TEXT NOT NULL,
      content TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
    ALTER TABLE lessons ENABLE ROW LEVEL SECURITY;
    CREATE POLICY "Usuário acessa apenas suas aulas" ON lessons
      FOR ALL USING (auth.uid() = user_id);
    ```

---

### 🔴 TIER 3: SaaS Corporativo / Multi-Empresa Completo (Foundation `v1.5.0` / main)
* **Quando se aplica:**
  - Sistema para Barbearias, Salões de Beleza ou Clínicas (cada barbearia tem seus barbeiros, clientes e relatórios).
  - Plataformas de Turismo, Imobiliárias, Concessionárias, ERPs ou CRMs B2B.
  - Qualquer software que cobre assinatura de empresas e precise de separação rigorosa de dados entre clientes.
  - Softwares que exijam armazenamento de arquivos sensíveis (Storage Privado), rastreabilidade jurídica (Auditoria Imutável) e pagamentos/webhooks.
* **Por que a versão `v1.5.0`?**
  - Entrega os 6 pilares completos: Multi-tenancy nativo (`organizations`, `organization_members`), RBAC, Storage blindado, Auditoria imutável (`audit_logs`) e Pagamentos/Webhooks.
* **Comando de Clone Exato:**
  ```bash
  git clone https://github.com/hugovespasiano/FOUNDATION-NEXT.git meu-novo-saas
  cd meu-novo-saas
  npm install
  cp .env.example .env.local
  ```
* **O que criar no Supabase:**
  - As tabelas de negócio herdando a chave estrangeira da organização e protegidas com a função nativa `is_org_member`:
    ```sql
    CREATE TABLE clients (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE NOT NULL,
      name TEXT NOT NULL,
      phone TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
    ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
    CREATE POLICY "Membros da empresa acessam clientes" ON clients
      FOR ALL USING (is_org_member(organization_id));
    ```

---

## 📋 Estrutura da Resposta do Agente

Ao receber uma proposta de aplicativo do usuário, estruture a devolutiva em 4 seções simples e diretas:

1. **Veredito em Linguagem Simples:**
   - Diga claramente se a ideia é Tier 1, Tier 2 ou Tier 3 com uma metáfora cotidiana (ex: "Para uma agenda pessoal de professor, você não precisa de um prédio comercial inteiro com portaria e catraca, você só precisa de uma casa segura").
2. **Comando de Execução:**
   - Forneça o bloco de código Git exato pronto para o usuário rodar no terminal.
3. **Modelagem de Dados (O que falta fazer):**
   - Apresente o script SQL pronto das tabelas de negócio específicas daquela ideia.
4. **Próximos Passos na Interface:**
   - Liste quais 2 ou 3 telas o desenvolvedor deve criar dentro de `app/(protected)/`.

---

## 5. O PROTOCOLO DAS 6 PLANTAS DE ESPECIFICAÇÃO (MÉTODO ANTI-ALUCINAÇÃO)

Antes de gerar qualquer linha de código em um novo projeto ou funcionalidade, o agente e o desenvolvedor devem validar as **6 Plantas Arquiteturais** para impedir alucinações e explosão de complexidade:

1. **Planta 1 — PRD (Product Requirements Document) com OUT-OF-SCOPE Obrigatório:**
   - Define o problema central e as features essenciais do MVP.
   - **Cláusula Anti-Inchaço (O que fica de fora):** Deve listar explicitamente todas as funcionalidades que NÃO serão feitas na primeira versão (ex: relatórios estatísticos complexos, notificações nativas, automações secundárias, integrações com terceiros), travando o escopo contra suposições da IA.
2. **Planta 2 — TRD (Technical Requirements Document):**
   - Especifica as peças exatas da infraestrutura (*Boring Technology*): Banco de Dados (PostgreSQL / Supabase), Autenticação, Gateways de Pagamento, Hospedagem e APIs externas.
3. **Planta 3 — Fluxo de Navegação do Usuário:**
   - Mapeia o caminho de telas do usuário do início ao fim (telas de entrada, estados de carregamento, feedback de sucesso e recuperação de erro).
4. **Planta 4 — Briefing de Design (UI/UX):**
   - Define a identidade visual: cores contrastantes (Adobe Color), tipografia hierarquizada (3 níveis), raios de curvatura harmoniosos e ritmo espacial em múltiplos de 4px/8px (UI/UX Pro Max).
5. **Planta 5 — Esquema do Back-end & Modelagem Relacional:**
   - Diagrama entidade-relacionamento (ERD) detalhando tabelas, tipos de dados, chaves estrangeiras e políticas de segurança RLS antes da criação de migrations.
6. **Planta 6 — Plano de Execução Fatiado:**
   - Roteiro de passos atômicos, onde cada bloco é implementado, compilado com 0 erros e verificado visualmente antes de avançar para a próxima etapa.
