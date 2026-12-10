---
name: apple-hig-designer
description: Diretrizes de design e padrões oficiais da Apple (Human Interface Guidelines - HIG) para criação de aplicativos e jogos iOS, iPadOS e macOS em conformidade com as regras de aprovação da App Store.
---

# Apple HIG Designer (Padrões Oficiais Apple)
> **Módulo de Design e Aprovação na Apple Store — Vespasiano Labs**  
> *Compatível com Antigravity, Codex e ChatGPT*

---

## 🎯 1. OBJETIVO DA SKILL
Garantir que qualquer aplicativo ou jogo mobile criado no ecossistema da Vespasiano Labs siga com rigor estético e técnico as **Human Interface Guidelines (HIG)** da Apple, assegurando aprovação imediata no processo de revisão da App Store (*App Store Review*).

---

## 📱 2. REGRAS INEGOCIÁVEIS DE INTERFACE (HIG)

### 1. Zonas de Segurança e Recortes (Safe Areas)
- **Dynamic Island & Notch:** Nunca posicionar botões ou textos colados no topo da tela. Respeitar as margens de safe area do iOS.
- **Home Indicator (Barra Inferior):** Deixar respiro mínimo de 34pt na parte inferior para evitar toques acidentais na barra de navegação do iPhone.

### 2. Ergonomia de Toque (Touch Targets)
- Qualquer botão, ícone interativo ou elemento clicável deve ter área de toque mínima de **44 x 44 pontos (pt)**. Elementos menores são reprovados pela Apple por prejudicarem a usabilidade.

### 3. Navegação Nativa
- Usar **Tab Bar inferior** para as 3 a 5 seções principais do app.
- Usar **Navigation Bar superior** com botão de retorno padrão ("Voltar" ou "<").
- Telas de criação/configuração rápida devem abrir como **Modais deslizantes (Sheets)** com opção clara de fechar no canto superior.

### 4. Tipografia e Cores
- Fonte nativa: **San Francisco (SF Pro)** para interfaces e **SF Pro Rounded** para jogos casuais e infantis.
- Suporte obrigatório a **Modo Claro (Light Mode)** e **Modo Escuro (Dark Mode)** com contraste mínimo acessível (WCAG AA).

---

## 🛡️ 3. CHECKLIST PRÉ-SUBMISSÃO NA APPLE STORE

Toda tela antes de ser homologada deve passar pelo crivo:
1. [ ] A tela respeita os limites da Safe Area superior e inferior?
2. [ ] Todos os botões possuem área mínima de toque de 44x44pt?
3. [ ] A navegação é óbvia e não deixa o usuário "preso" em nenhuma tela?
4. [ ] O app funciona perfeitamente no Modo Escuro sem textos ilegíveis?
5. [ ] Não há telas brancas ou travamentos sem feedback visual de carregamento?
