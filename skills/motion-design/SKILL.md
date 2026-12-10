---
name: motion-design
description: Diretrizes universais de animação funcional, transições de interface, contenção de movimento, performance e acessibilidade (prefers-reduced-motion) para aplicações web e móveis.
---

# MOTION DESIGN — PROTOCOLO DE ANIMAÇÃO FUNCIONAL E GOVERNANÇA (v1.1)

Este documento estabelece as diretrizes para uso consciente de movimento, transições e micro-interações no ecossistema Antigravity.

---

## 1. A REGRA DA ANIMAÇÃO FUNCIONAL

1.1. **Função sobre Decoração:** Toda animação deve possuir uma justificativa funcional de UX. Animações puramente cosméticas, dispersivas ou que atrasem a produtividade do usuário são desaconselhadas.

1.2. O movimento em interfaces digitais destina-se a:

- **Confirmar ações:** Fornecer feedback claro de que uma ação foi computada (ex: clique, envio, sucesso).
- **Continuidade espacial:** Esclarecer de onde um elemento surgiu e para onde foi (ex: abrir modal, expandir gaveta, alternar abas).
- **Suavizar transições:** Evitar cortes visuais bruscos na mudança de contexto de tela.

1.3. **Contenção em Sistemas Operacionais:** Em dashboards, painéis financeiros e telas de atendimento de alta frequência, a velocidade e a agilidade prevalecem. Animações devem ser curtas e discretas, ou instantâneas.

---

## 2. A ÁRVORE DE DECISÃO: CSS PRIMEIRO vs. BIBLIOTECA DE ANIMAÇÃO

Diante de uma necessidade de movimento, siga esta hierarquia técnica:

```text
A INTERAÇÃO É SIMPLES E ESTÁVEL NO DOM?
(Hover, foco, clique/press, fade-in básico, spinners de carregamento, transição simples de cor ou opacidade)
   │
   ├── SIM ➔ PRIORIZAR CSS NATIVO (ou utilitários do framework CSS do projeto).
   │         Zero custo de runtime de JavaScript. Máxima eficiência.
   │
   └── NÃO ➔ A INTERAÇÃO ENVOLVE:
             • Remoção física de elementos do DOM com animação de saída (Exit Animations);
             • Transição entre etapas com presença alternada (ex: fluxos multi-passos);
             • Animações orquestradas complexas ou transições de layout dinâmicas;
             • Gestos físicos avançados (ex: arrasto com física elástica);
                ↓
             AUTORIZADA A UTILIZAÇÃO DE UMA SOLUÇÃO DE ANIMAÇÃO APROPRIADA.
             (Utilizar a biblioteca declarativa/imperativa adotada pela stack do projeto).
```

---

## 3. PERFORMANCE E EFICIÊNCIA DE RENDERIZAÇÃO

3.1. **Propriedades Otimizadas:** Priorize propriedades de baixo custo de renderização compostas via GPU, como `transform` e `opacity`.

3.2. **Evitar Reflow Desnecessário:** Evite animar propriedades que provoquem recalculo frequente de layout e repintura (`width`, `height`, `top`, `left`, `margin`, `padding`), salvo quando houver clara necessidade funcional e o impacto no desempenho for aceitável.

3.3. **Durações Contextuais:**
- Micro-interações (hover, clique, toggle): **100ms a 200ms**.
- Entradas e saídas de modais e painéis: **200ms a 300ms**.
- Para interfaces operacionais de alta frequência, priorize durações curtas. Durações superiores a aproximadamente **400ms** devem possuir justificativa funcional ou contextual explícita (ex: onboarding ou transições de página inteira).

---

3.4. **Física Natural e Curvas Suaves (Princípio Emil Kowalski):**
- O movimento em interfaces de alto padrão nunca deve ser linear ou robótico. Priorize curvas de desaceleração suave (*smooth ease-out*, ex: `cubic-bezier(0.16, 1, 0.3, 1)`) ou física de mola sem oscilação excessiva (*low bounce spring*). O elemento deve chegar ao repouso com suavidade orgânica.
- Para micro-animações vetoriais (ícones de confirmação, sinos, toggles interativos), priorize formatos leves (CSS puro ou Lottie vetorial em `.json`), evitando processamento pesado em JavaScript.

---

## 4. ACESSIBILIDADE E SENSIBILIDADE VESTIBULAR (PREFERS-REDUCED-MOTION)

4.1. **Respeito Obrigatório:** Toda animação deve respeitar a configuração do sistema do usuário para redução de movimento (`prefers-reduced-motion: reduce`).

4.2. **Adaptação:** Quando o modo reduzido estiver ativo, movimentos espaciais amplos e deslocamentos devem ser desativados ou substituídos por transições instantâneas ou simples desvanecimento (*opacity* suave).

---

## 5. SUBORDINAÇÃO AO PROJETO E MENOR AÇÃO NECESSÁRIA

5.1. As curvas de aceleração (*easings*) e durações devem seguir, sempre que disponíveis, os tokens de animação definidos no Design System do projeto.

5.2. Esta Skill **não autoriza a adição de bibliotecas de animação** a projetos que não as utilizem, nem a substituição de animações CSS funcionais existentes por soluções em JavaScript sem justificativa técnica verificável.
