# 🗺️ ROADMAP - Beauty Studio Pro

Planejamento estratégico de desenvolvimento do **Beauty Studio Pro**, focado no hardware do **Samsung Galaxy S25 (Snapdragon 8 Elite / 12 GB RAM / GPU Adreno)** com arquitetura **100% On-Device** (Zero Custo de Nuvem / Privacidade Total).

---

## 📌 Visão do Produto
* **Público-Alvo Inicial:** Uso pessoal e profissional para a esposa (estúdio de estética / fotos de procedimentos / beleza pessoal).
* **Público Comercial:** Venda na Google Play Store (R$ 19,90/mês, R$ 97/ano, R$ 147 vitalício) e B2B para clínicas de estética.
* **Diferencial Inegociável:** Processamento 100% local no aparelho, fotos nunca enviadas para servidores, sem mensalidade obrigatória, exportação em resolução original (até 50 MP).

---

## 🚀 Fases de Entrega

### ✅ Fase 1: Fundação & MVP Funcional (Concluída)
- [x] Arquitetura base com React 19 + TypeScript + Vite + Tailwind CSS.
- [x] Integração nativa com **Capacitor** para plataforma Android.
- [x] Canvas interativo com suporte a toque, zoom, pan e histórico (Undo/Redo/Reset).
- [x] **Afinar Rosto (V-Line):** Deformação automática e manual (Liquify Push).
- [x] **Pele & Poros:** Filtro bilateral preservador de bordas com controle de Glow.
- [x] **Borracha Inteligente:** Remoção de manchas e espinhas com inpainting local automático.
- [x] **Modelador Corporal:** Pincel de cintura e contorno de silhueta.
- [x] **Brilho Capilar:** Realce de reflexos e mechas de salão.
- [x] **Luz Studio:** Ajustes de temperatura (Golden Hour), contraste e exposição.
- [x] **Maquiagem Virtual:** Batom com paleta de cores (Matte e Gloss).
- [x] **Sorriso & Olhar:** Clareamento dental e anti-olheiras.
- [x] **Post Instagram:** Gerador de cartão Antes x Depois 4:5 para Stories/Feed.
- [x] Governança de Agentes (`AGENTS.md`, `SECURITY_AGENT.md`, `ADR-0001`).

---

### ✅ Fase 2: IA Local com MediaPipe & Visão Computacional (Concluída)
- [x] **MediaPipe Face Mesh (468 pontos):**
  - Detecção automática instantânea dos marcos faciais da usuária ao abrir a foto (`faceMeshEngine.ts`).
  - Alinhamento automático milimétrico do queixo, boca, olhos e nariz sem necessidade de marcação manual (`warpEngine.ts` e `makeupEngine.ts`).
- [x] **OpenMakeupSDK Facial Mapping:**
  - Aplicação de delineador, sombra com esfumado e correção de falhas em sobrancelhas.
  - Lentes de contato virtuais sutis (mel, verde, avelã, azul).
- [x] **Remoção de Fundo / Efeito Bokeh:**
  - Segmentação do sujeito com desfoque de lente fotográfica (85mm f/1.4), fundo estúdio escuro e recorte transparente (`bokehEngine.ts`).
- [x] **Pele Anatômica, Cabelo IA, Nitidez HD & Memória:**
  - Máscara de proteção facial na suavização de pele (`skinEngine.ts`).
  - Segmentação real de cabelo (`hairEngine.ts` + `hair_segmenter.tflite`) com brilho e teste de tonalidade.
  - Nitidez HD adaptativa para fotos comprimidas (`filtersEngine.ts`) e borracha com síntese de textura (`eraserEngine.ts`).
  - Proteção de RAM (resolução máxima de trabalho 2048px e histórico limitado a 10 passos).
  - Governança comercial (`LICENSE`, `THIRD_PARTY_NOTICES.md`, `PRIVACY_POLICY.md`).

---

### ⏳ Fase 3: LaMa ONNX Inpainting (Borracha Mágica Avançada)
- [ ] Integração do modelo LaMa quantizado (`onnxruntime-web` com backend WebGPU).
- [ ] Remoção de pessoas inteiras no fundo e postes/objetos com preenchimento generativo local.
- [ ] Benchmark de consumo de bateria e temperatura térmica no Galaxy S25.

---

### ⏳ Fase 4: Identidade Visual, UX de Estúdio & Painel Admin (Asaas)
- [ ] **Marca, Ícone & Interface Padrão de Mercado:**
  - Criação do ícone oficial do app, logomarca e refinamento visual inspirado nos grandes editores (Facetune/AirBrush), mantendo a experiência limpa, sem paywalls abusivos e sem anúncios.
  - Presets de 1 clique (*Look Natural*, *Make Dia*, *Glamour Noite*, *Foto WhatsApp HD*) e personalização do card Antes x Depois com a marca do estúdio.
- [ ] **Painel Admin & Assinaturas Recorrentes (Asaas — PIX/Cartão):**
  - Integração com **Asaas** para assinatura mensal recorrente (PWA / acesso web direto) com custo fixo zero.
  - **Controle de Acesso em 2 Níveis (RBAC):**
    - **Admin Master (Suporte Técnico / Hugo):** acesso vitalício gratuito, controle total de usuárias, extensão/redução ilimitada de dias de teste, bloqueio/desbloqueio manual e envio de link de pagamento Asaas.
    - **Admin Sócia / Gestora (Esposa):** acesso vitalício gratuito, gestão de convites para amigas/clientes e envio de link de pagamento Asaas, **com trava de segurança permitindo conceder até 7 dias grátis uma única vez por usuária** (sem renovação infinita de trial).
  - Bloqueio automático do acesso Pro ao término do período de teste caso não haja assinatura ativa no Asaas.

---

### ⏳ Fase 5: Otimização Mobile & Publicação (Google Play & Apple App Store)
- [x] Configuração de **PWA Instalável 100% Offline** (`manifest.webmanifest`, `sw.js`) e compartilhamento nativo (`navigator.share`).
- [ ] Geração do projeto nativo **iOS** (`npx cap add ios`) para Apple App Store (iOS 15+).
- [ ] Build do APK/AAB assinado para Android e teste físico em aparelhos intermediários (4–8 GB RAM) e topo de linha.
- [ ] Integração de faturamento nativo nas lojas (Google Play Billing / Apple StoreKit via RevenueCat) para builds publicados na Play Store e App Store.
- [ ] Configuração de exportação direta para o álbum de fotos via `@capacitor/filesystem`.

---

## 💻 Como continuar o desenvolvimento em outro notebook

1. Instale o **Node.js (versão 20+)** e o **Git**.
2. Clone o repositório:
   ```bash
   git clone <URL_DO_REPOSITORIO>
   cd beauty-studio
   ```
3. Instale as dependências:
   ```bash
   npm install
   ```
4. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```
5. Abra o projeto Android no Android Studio:
   ```bash
   npx cap open android
   ```
