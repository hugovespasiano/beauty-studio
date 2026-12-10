---
name: saas-multi-tenant-guardrails
description: Diretrizes técnicas e operacionais para arquitetura SaaS multi-tenant, isolamento de dados (RLS, UUIDs e IDOR), white-label dinâmico (anti-flash de marca e PWA), integridade de autenticação e paridade responsiva desktop/mobile.
---

# SKILL: SAAS MULTI-TENANT GUARDRAILS (Versão 1.1.0 — Governança e Hardening de Banco de Dados)

## 1. Princípio Fundamental de Arquitetura Multi-Tenant

> **"Em uma aplicação SaaS multi-tenant, cada organização cliente deve experienciar o sistema como se fosse seu próprio software dedicado: dados 100% isolados no backend, identidade visual consistente sem flashes amadores da plataforma-mãe, e paridade funcional irrestrita entre desktop e mobile."**

A arquitetura multi-tenant falha principalmente por três ilusões:
1. **A Ilusão do Filtro de Frontend:** Achar que colocar `.eq('tenant_id', tenantId)` no cliente é segurança. (Segurança real é PostgREST + RLS no PostgreSQL).
2. **A Ilusão da Sobreposição Visual:** Renderizar as cores e logos padrão da plataforma-mãe (ex: laranja/amarelo) e depois aplicar as cores do cliente (ex: verde/dourado) por cima, causando um efeito "pisca-pisca" (Brand FOUC) que destrói a percepção profissional.
3. **A Ilusão da Omissão Responsiva:** Esconder botões de ação críticos (ex: upload de fotos, botões de ação primária) na visualização mobile por negligência de layout responsivo.

---

## 2. Isolamento de Escopo e Blindagem de Dados (Backend-First)

```text
┌────────────────────────────────────────────────────────┐
│ REQUISIÇÃO CLIENTE (Frontend / Mobile PWA)             │
│ • Envia JWT de autenticação + Tenant solicitado        │
└──────────────────────────┬─────────────────────────────┘
                           │
                           ▼
┌────────────────────────────────────────────────────────┐
│ POSTGREST / API GATEWAY                                │
│ • Extrai auth.uid() do token criptograficamente        │
└──────────────────────────┬─────────────────────────────┘
                           │
                           ▼
┌────────────────────────────────────────────────────────┐
│ POSTGRESQL RLS (Row Level Security)                   │
│ • Valida se auth.uid() é membro ATIVO do tenant_id     │
│ • Bloqueia sumariamente qualquer tentativa de IDOR     │
└────────────────────────────────────────────────────────┘
```

### 2.1 — Validação Estrita de Identificadores (UUIDs Reais)
- Todo `tenant_id` ou chave primária deve ser tipado e validado como **UUID v4** válido.
- **PROIBIDO:** Usar strings arbitrárias, slugs de rota ou IDs inventados em chamadas de banco sem validação de tipo. Se o cliente passar um ID inválido, a resposta deve ser erro limpo `400 Bad Request` ou rejeição controlada, nunca crash do runtime ou tentativa de bypass de RLS.

### 2.2 — RLS e Associação de Membro
- Políticas RLS para tabelas vinculadas a tenant **NÃO** devem checar apenas `auth.role() = 'authenticated'` ou `auth.uid() IS NOT NULL`.
- Devem obrigatoriamente validar a associação:
  ```sql
  -- Exemplo de política de isolamento robusta
  CREATE POLICY "tenant_isolation_policy" ON tenant_resources
  FOR ALL
  TO authenticated
  USING (
    tenant_id IN (
      SELECT tm.tenant_id 
      FROM tenant_members tm 
      WHERE tm.user_id = auth.uid() 
        AND tm.is_active = true
    )
  );
  ```

### 2.3 — Proibição Estrita de Fallback Cruzado e Dados Artificiais
- Se um tenant recém-criado não possui dados cadastrados (ex: produtos, serviços, profissionais, agendamentos), o sistema deve retornar **lista vazia `[]`** acompanhada de um **Empty State amigável e limpo**.
- **É TERMINANTEMENTE PROIBIDO:**
  - Carregar dados de outro tenant como "demonstração" ou fallback.
  - Carregar fixtures estáticas de desenvolvimento em produção quando a query vier vazia.
  - Misturar catálogos de diferentes organizações sob a alegação de "evitar tela em branco".

### 2.4 — Identidade Unificada, Idempotência de Trigger e Normalização de E-mail
- **Substrato de Identidade 1:1:** A tabela `public.profiles` tem como Primary Key o `auth.users(id)`. Tabelas específicas de tenant (ex: `professionals`, `customers`, `technicians`) estendem o perfil via chave estrangeira.
- **Idempotência no Trigger de Criação:** A trigger `on_auth_user_created` DEVE conter `ON CONFLICT (id) DO NOTHING` (ou `DO UPDATE SET updated_at = now()`), eliminando falhas de chave duplicada (`23505`) decorrentes de cliques múltiplos ou retries de provedores OAuth.
- **Normalização de E-mails:** Em tabelas de negócio onde e-mails de clientes ou membros são armazenados, a aplicação DEVE normalizar entradas com `LOWER(TRIM(email))` e manter índice funcional único:
  ```sql
  CREATE UNIQUE INDEX IF NOT EXISTS idx_customers_email_normalized 
    ON public.customers (tenant_id, LOWER(TRIM(email))) 
    WHERE email IS NOT NULL;
  ```
- **Supabase Account Linking vs Clerk:** A plataforma utiliza o Supabase Auth com vinculação de identidades (Google OAuth + Senha), tornando desnecessária a adição de ferramentas externas de autenticação (como Clerk).

---

## 3. White-Label Dinâmico e Prevenção do Flash de Marca (Anti-Brand FOUC)

### 3.1 — O Problema do Flash de Marca (Brand FOUC)
Quando uma aplicação multi-tenant carrega a paleta de cores ou logomarca padrão da plataforma e, frações de segundo depois, substitui pelo tema personalizado do cliente, o usuário percebe um salto visual desconfortável. Em PWAs instalados no celular, isso destrói a ilusão de um app nativo e personalizado.

### 3.2 — Padrão de Resolução Neutra e Injeção de CSS Variables
Para eliminar qualquer sobreposição visual de marcas:

```text
┌────────────────────────────────────────────────────────┐
│ ESTADO 1: INICIALIZAÇÃO NEUTRA                         │
│ • Background neutro (dark ou light limpo do sistema)   │
│ • Skeleton minimalista sem cores temáticas saturadas   │
│ • ZERO renderização de logotipo da plataforma-mãe      │
└──────────────────────────┬─────────────────────────────┘
                           │
                           ▼
┌────────────────────────────────────────────────────────┐
│ ESTADO 2: RESOLUÇÃO DE TENANT E CORES                  │
│ • Carrega configuração do tenant (cores, logo, nome)   │
│ • Injeta variáveis no :root (ex: --primary, --accent)  │
│ • Atualiza <meta theme-color> e ícones                 │
└──────────────────────────┬─────────────────────────────┘
                           │
                           ▼
┌────────────────────────────────────────────────────────┐
│ ESTADO 3: RENDERIZAÇÃO DA APLICAÇÃO CUSTOMIZADA        │
│ • Layout surge já com a identidade 100% resolvida      │
│ • Nenhuma transição visual de cores ocorre             │
└────────────────────────────────────────────────────────┘
```

#### Regras de Implementação de Tema:
1. **Injeção Atômica:** Variáveis CSS (`--primary`, `--primary-foreground`, `--sidebar-bg`, `--accent`, etc.) devem ser aplicadas no elemento raiz (`document.documentElement.style.setProperty(...)`) no momento da hidratação do tenant.
2. **Componentes e Variáveis Dinâmicas:** Botões, abas ativas, ícones de navegação e menus laterais **devem consumir as variáveis CSS do tema** (`bg-primary`, `text-primary`, `var(--primary)`), nunca classes de utilitário hardcoded com a cor do SaaS base (ex: `bg-amber-500` ou `text-orange-600` estáticos).
3. **Imagens e Logomarcas:**
   - Enquanto a URL da logomarca do cliente estiver sendo resolvida ou carregada pela rede, exiba um placeholder neutro ou o nome textual do estabelecimento.
   - **NÃO** exiba o logotipo da plataforma-mãe como placeholder dentro da área de trabalho do cliente logado.

### 3.3 — Metadados Dinâmicos, Favicon e PWA Manifest
Em aplicações white-label instaláveis (PWA):
- **Document Title:** Atualizar para `${tenant.trade_name} | Sistema`.
- **Favicon & Apple Touch Icon:** Atualizar dinamicamente os elementos `<link rel="icon">` e `<link rel="apple-touch-icon">` apontando para o ícone customizado do tenant.
- **Theme Color:** O `<meta name="theme-color">` deve refletir a cor primária ou o background do tenant para garantir que a barra de status do navegador/Android/iOS harmonize perfeitamente.
- **PWA Manifest:** Utilizar endpoint dinâmico de manifest (`/api/manifest?tenant_id=...`) ou Blob URL atualizada em runtime para fornecer `name`, `short_name`, `icons` e `theme_color` correspondentes à organização.

### 3.4 — Purga Completa de Estado no Logout
Ao efetuar logout ou alternar entre organizações:
- Limpar imediatamente todo o estado em memória (React Context, Zustand, Redux ou query cache).
- Resetar as variáveis CSS do `:root` para os valores neutros padrão.
- Limpar dados em `localStorage`/`sessionStorage` associados ao tenant anterior.
- Redirecionar para a tela de autenticação neutra, impedindo que o próximo usuário veja a marca do tenant anterior por cache residual.

---

## 4. Paridade Responsiva e Experiência do Usuário (Mobile vs. Desktop)

### 4.1 — O Princípio da Paridade Funcional
Qualquer funcionalidade disponível na interface Desktop de gestão **deve estar disponível** na interface Mobile, adaptada ergonomicamente para telas menores.
- **PROIBIDO:** Esconder elementos de formulário, botões de anexo de arquivo, seletores de imagens ou controles administrativos com classes como `hidden md:block` sem fornecer o equivalente móvel acessível (ex: botão touch, drawer, bottom sheet ou modal full screen).

### 4.2 — Engenharia de Uploads e Arquivos em Mobile
1. **Target Touch Acessível:** Botões de envio de foto de produtos, profissionais ou documentos devem possuir área de toque mínima de **44x44px** (recomendado 48x48px).
2. **Atributos de Câmera/Galeria:**
   - Para permitir seleção flexível tanto da galeria quanto da câmera nativa do smartphone:
     ```html
     <input type="file" accept="image/png, image/jpeg, image/webp" />
     ```
   - Evitar travar com `capture="camera"` obrigatório, a menos que o fluxo exija expressamente foto em tempo real sem upload de arquivo existente.
3. **Feedback Imediato de Progresso:**
   - Uploads de imagem em conexões móveis (3G/4G/5G) podem oscilar. Exibir sempre indicador visual de progresso (spinner, barra de percentual ou skeleton) e preview da imagem local antes de finalizar o envio para o Storage.
   - Em caso de falha de conexão, apresentar toast com mensagem amigável e botão de tentar novamente (`Retry`).

### 4.3 — Navegação e Estados Ativos em Telas Pequenas
- No mobile, o menu inferior (Bottom Navigation) ou menu lateral (Drawer) deve respeitar o tema ativo:
  - O item selecionado deve exibir a cor de destaque do tenant (`var(--primary)`).
  - Evitar que menus mobile mantenham cores residuais da plataforma-mãe enquanto o desktop já exibe a cor correta.

---

## 5. Ciclo de Vida da Sessão e Estabilidade de Hooks

```text
Ordem de Execução Obrigatória na Inicialização:
1. Validação do Token de Sessão (Supabase Auth / Session Cookie)
2. Resolução do Tenant ID (Subdomínio, Header ou Perfil do Usuário)
3. Carregamento dos Parâmetros de Marca do Tenant
4. Injeção de CSS Variables no DOM (:root)
5. Desbloqueio e Renderização da Aplicação
```

### 5.1 — Prevenção de Loops e Múltiplos Re-renders
- Hooks de autenticação (`useAuth`, `useTenant`, `useTheme`) devem ser desacoplados e memorizados para evitar re-renderizações infinitas.
- A aplicação não deve tentar renderizar páginas filhas protegidas enquanto a tríade `(sessionLoaded && tenantResolved && themeInjected)` não for verdadeira. Enquanto isso, apresentar a tela de carregamento neutra.

---

## 6. Matriz de Auditoria e Checklist Pré-Commit

Antes de comitar ou entregar qualquer código em projetos SaaS Multi-Tenant ou White-Label, execute esta checagem:

| Vetor | Questão de Auditoria | Critério de Aprovação |
| :--- | :--- | :---: |
| **RLS & Tenancy** | Todas as queries e mutations no banco filtram por `tenant_id` validado contra a sessão do usuário? | SIM ✅ |
| **Tipagem UUID** | Todos os identificadores de tenant são validados como UUID v4 estrito? | SIM ✅ |
| **Zero Mock/Cross** | Tenants novos ou vazios retornam lista vazia e empty state, sem dados de outras contas? | SIM ✅ |
| **Anti-Brand FOUC** | Ao abrir ou recarregar a página (`F5`), a tela de splash é neutra e o app abre já nas cores do cliente, sem piscar o tema do SaaS? | SIM ✅ |
| **Cores Consistentes** | Todos os menus, botões, modais e abas ativas utilizam variáveis CSS dinâmicas (`var(--primary)`) em vez de cores estáticas hardcoded? | SIM ✅ |
| **Paridade Mobile** | O upload de fotos e botões de ação estão visíveis e funcionais tanto no Chrome Desktop quanto no navegador mobile? | SIM ✅ |
| **Touch Targets** | Botões e inputs no mobile possuem no mínimo 44x44px de área de toque? | SIM ✅ |
| **Purga de Logout** | Ao deslogar, todas as variáveis CSS, títulos, ícones e estados de tenant são zerados? | SIM ✅ |
| **PWA & Metadados** | `<title>`, `<meta theme-color>` e favicons refletem o tenant ativo? | SIM ✅ |

---

## 7. Governança Canônica de Banco de Dados Supabase (Hardening e Imutabilidade)

### 7.1 — Prevenção de Search Path Hijacking em Funções `SECURITY DEFINER`
Funções com privilégios elevados (`SECURITY DEFINER`) executam com as permissões do criador (geralmente `postgres` ou `supabase_admin`). Se o `search_path` for dinâmico ou incluir schemas permissivos, invasores podem criar tabelas ou funções homônimas em schemas temporários para sequestrar a execução.

* **Regra Pétrea Canônica:**
  Toda função `SECURITY DEFINER` DEVE declarar expressamente:
  ```sql
  SET search_path = ''
  ```
* **Resolução Qualificada Obrigatória:**
  Com o `search_path` vazio, referências relativas (ex: `SELECT * FROM profiles`) falham imediatamente. A função DEVE qualificar estritamente todos os schemas em todas as queries e chamadas:
  ```sql
  CREATE OR REPLACE FUNCTION public.provision_tenant_owner(
      p_tenant_id uuid,
      p_user_id uuid,
      p_role text
  )
  RETURNS jsonb
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path = ''
  AS $$
  BEGIN
      -- Qualificação estrita de schema (public., auth., extensions.)
      INSERT INTO public.profiles (id, tenant_id, role, created_at)
      VALUES (p_user_id, p_tenant_id, p_role, timezone('utc'::text, now()))
      ON CONFLICT (id) DO NOTHING;

      RETURN jsonb_build_object('success', true);
  END;
  $$;
  ```

---

### 7.2 — Taxonomia dos 4 Modelos de Isolamento Multi-Tenant
Não existe um modelo único aplicável a todos os SaaS. Cada projeto deve escolher um dos quatro padrões canônicos conforme a jornada de negócio:

| Modelo | Estrutura de Tenancy | Quando Utilizar | Exemplo de Expressão RLS |
| :--- | :--- | :--- | :--- |
| **Modelo A: Claim no JWT** | `app_metadata -> tenant_id` | SaaS com contexto 1:1 estrito por sessão (ex: Field Service). Alta performance, zero joins em queries de RLS. | `tenant_id = (auth.jwt() -> 'app_metadata' ->> 'tenant_id')::uuid` |
| **Modelo B: Perfil / Equipe** | `profiles.tenant_id` + RPCs | Plataformas fechadas com provisionamento por convite (ex: GroomGo). O usuário pertence a um único estabelecimento. | `tenant_id IN (SELECT p.tenant_id FROM public.profiles p WHERE p.id = auth.uid())` |
| **Modelo C: Associação N:N** | `organization_members` | SaaS B2B onde o mesmo usuário acessa múltiplos tenants/workspaces (ex: FOUNDATION-NEXT). | `tenant_id IN (SELECT om.org_id FROM public.organization_members om WHERE om.user_id = auth.uid() AND om.is_active = true)` |
| **Modelo D: SuperAdmin Global** | RPC `is_superadmin()` | Usuários da plataforma-mãe com privilégio de suporte ou auditoria global transversal. | `public.is_superadmin(auth.uid()) OR (tenant_id = ...)` |

---

### 7.3 — Imutabilidade Real da Trilha de Auditoria (`public.audit_logs`)
Políticas de RLS protegem a tabela apenas contra acessos autenticados padrão via PostgREST. No entanto, o papel `service_role` e scripts de backend ignoram RLS por padrão.

* **A Ilusão da Proteção por RLS:**
  Marcar uma tabela como "read-only" no RLS NÃO impede que um script com chave `service_role` execute `UPDATE` ou `DELETE`, apagando rastros de auditoria.
* **O Padrão Canônico de Imutabilidade Forte:**
  A tabela `public.audit_logs` DEVE possuir um trigger PostgreSQL incondicional na engine de banco de dados que aborta qualquer tentativa de mutação, garantindo comportamento **estritamente append-only**:
  ```sql
  -- Função de rejeição incondicional de mutações
  CREATE OR REPLACE FUNCTION public.reject_audit_log_mutation()
  RETURNS TRIGGER
  LANGUAGE plpgsql
  AS $$
  BEGIN
      RAISE EXCEPTION 'VIOLAÇÃO DE GOVERNANÇA: Registros de auditoria (audit_logs) são imutáveis e não podem ser alterados ou excluídos.'
          USING ERRCODE = '55000'; -- Object not in prerequisite state
  END;
  $$;

  -- Trigger acionado antes de qualquer UPDATE ou DELETE
  DROP TRIGGER IF EXISTS trg_enforce_audit_logs_immutability ON public.audit_logs;
  CREATE TRIGGER trg_enforce_audit_logs_immutability
  BEFORE UPDATE OR DELETE ON public.audit_logs
  FOR EACH ROW
  EXECUTE FUNCTION public.reject_audit_log_mutation();
  ```

---

### 7.4 — Idempotência Canônica de Migrações SQL
Toda migration deve ser executável repetidas vezes sem gerar erros de concorrência ou travar deploys de CI/CD:
1. **Tabelas e Índices:** Sempre usar `CREATE TABLE IF NOT EXISTS` e `CREATE INDEX IF NOT EXISTS`.
2. **Constraints Únicas:** Usar blocos idempotentes:
   ```sql
   DO $$
   BEGIN
       IF NOT EXISTS (
           SELECT 1 FROM pg_constraint WHERE conname = 'uq_tenant_client_email'
       ) THEN
           ALTER TABLE public.clients ADD CONSTRAINT uq_tenant_client_email UNIQUE (tenant_id, email);
       END IF;
   END $$;
   ```
3. **Triggers Idempotentes:** Usar bloco `DO $$ BEGIN ... EXCEPTION WHEN duplicate_object THEN NULL; END $$;` ou `DROP TRIGGER IF EXISTS` antes do `CREATE TRIGGER`.

