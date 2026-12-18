# 💄 Beauty Studio Pro

Aplicativo de edição estética facial e corporal de alta precisão com processamento **100% On-Device** (executado localmente no dispositivo, sem envio de fotos para servidores externos e com custo operacional zero). Compatível com **Android (7.0+ / recomendado 10+ com 4–8 GB RAM)**, **iOS (15+ via PWA ou Capacitor)** e **Web Desktop**.

---

## ✨ Recursos Já Implementados

1. **🧠 IA Visual Local (MediaPipe Tasks Vision — Apache 2.0):**
   - **Face Mesh (468+ pontos e íris):** detecção automática dos marcos faciais ao abrir a foto (`src/engine/faceMeshEngine.ts`).
   - **Auto V-Line:** afinamento de rosto e mandíbula ancorado nos pontos anatômicos (`src/engine/warpEngine.ts`) + pincel manual *Liquify*.
2. **✨ Pele com Máscara Anatômica:**
   - Suavização preservadora de bordas com proteção automática de olhos, sobrancelhas e lábios + controle de *Skin Glow* (`src/engine/skinEngine.ts`).
3. **💋 Maquiagem Virtual & Olhar:**
   - Batom (Matte e Gloss) com recorte interno para não pintar os dentes, clareamento dental, anti-olheiras, delineador, sombra esfumada, preenchimento de sobrancelhas e lentes de contato virtuais (*Mel, Verde, Avelã, Azul*) (`src/engine/makeupEngine.ts`).
4. **💇‍♀️ Cabelo IA (Hair Segmenter):**
   - Segmentação capilar local (`src/engine/hairEngine.ts`) para brilho seletivo de salão e teste de 5 tonalidades capilares.
5. **📷 Bokeh 85mm f/1.4 & Remoção de Fundo:**
   - Segmentação de retrato local (`src/engine/bokehEngine.ts`) com desfoque fotográfico, fundo estúdio escuro e recorte transparente.
6. **🪄 Borracha Inteligente & Nitidez HD:**
   - Inpainting local com síntese de textura da pele ao redor (`src/engine/eraserEngine.ts`).
   - **Nitidez HD** (`FiltersEngine.applySmartHD`) com *Contrast-Adaptive Sharpening* e redução de blocos JPEG para fotos vindas do WhatsApp/Instagram.
7. **📱 PWA Offline, Memória Otimizada & Exportação:**
   - Resolução de trabalho adaptativa (`2048px`) e histórico limitado (`10` passos) para rodar com fluidez em celulares intermediários (`src/components/CanvasEditor.tsx`).
   - PWA instalável 100% offline (`public/manifest.webmanifest`, `public/sw.js`), compartilhamento nativo (`navigator.share`) e gerador de card **Antes x Depois 4:5** para Instagram.
   - Governança comercial completa: [LICENSE](LICENSE), [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) e [PRIVACY_POLICY.md](PRIVACY_POLICY.md).

---

## 🗺️ Próximos Passos Planejados ([ROADMAP.md](ROADMAP.md))

- **Identidade Visual & UX de Estúdio:** criação de ícone oficial, logomarca, presets de 1 clique e personalização do card Antes x Depois.
- **Painel Admin & Assinaturas (Asaas — PIX/Cartão):**
  - **Admin Master (Suporte):** acesso gratuito vitalício, controle total de usuárias, extensão/redução de dias de teste, bloqueio/desbloqueio e envio de link de pagamento.
  - **Admin Sócia / Gestora (Esposa):** acesso gratuito vitalício, gestão de convites e envio de link de pagamento Asaas, com trava permitindo conceder **até 7 dias grátis uma única vez por usuária**.
- **Publicação nas Lojas & Fase 3:** projeto `ios/` (`npx cap add ios`), faturamento nativo nas lojas (Play Store / App Store) e avaliação de inpainting avançado (`LaMa ONNX`); para recorte de fundo, manter processamento gratuito *on-device* (`@mediapipe/tasks-vision` / `Transformers.js`), evitando bibliotecas AGPL-3.0 (`IMG.LY`) e reservando `BiRefNet` / `transparent-background` (MIT, Python) apenas se um dia houver API opcional em servidor.

---

## 🚀 Como Rodar o Projeto

### Modo Web / PWA Local
```bash
npm install
npm run dev
```

### Build, Lint e Sincronização Android (Capacitor)
```bash
npm run build
npm run lint
npx cap sync android
npx cap open android
```
