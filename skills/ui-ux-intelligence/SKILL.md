---
name: ui-ux-intelligence
description: Diretrizes universais de engenharia de UI/UX, usabilidade, acessibilidade, hierarquia visual, design de formulários, estados de interface, responsividade e governança de referências externas para aplicações web e móveis.
---

# UI/UX INTELLIGENCE — PROTOCOLO DE USABILIDADE E ENGENHARIA DE INTERFACE (v2.2)

Este documento define os princípios universais de User Interface (UI) e User Experience (UX) que orientam a construção de produtos no ecossistema Antigravity.

---

## 1. NATUREZA DA SKILL E SUBORDINAÇÃO ARQUITETURAL

1.1. Esta Skill governa **COMO a interface deve funcionar** (usabilidade, ergonomia, acessibilidade, feedback e consistência funcional).

1.2. O **Design System do projeto** (tokens, paletas de cores, tipografia, bordas, sombras e temas) é **SOBERANO**. Esta Skill não prescreve estética, estilos visuais fixos nem paletas prontas.

1.3. **Orientação, Não Autoridade:** Esta Skill orienta decisões de usabilidade; ela **NÃO concede autoridade** para modificar arquitetura, alterar o Design System ou executar refatorações visuais amplas sem necessidade comprovada.

1.4. **Proporcionalidade:** Qualquer recomendação de ajuste de interface deve ser estritamente proporcional ao problema observado, respeitando o princípio da menor alteração necessária.

---

## 2. REUTILIZAÇÃO, EXTENSÃO E ANTI-DUPLICAÇÃO

2.1. **Verificação Obrigatória:** Antes de propor ou criar um novo componente ou padrão de interface, o agente DEVE verificar se o projeto já possui um componente equivalente compartilhado.

2.2. **Extensão sobre Criação:** Prefira estender ou reutilizar os componentes existentes do projeto a criar novas abstrações paralelas. É proibido duplicar componentes apenas para adotar um detalhe visual externo.

2.3. **Investigação Antes da Criação:** Antes de propor um novo padrão, componente ou fluxo de interação, o agente DEVE inspecionar a estrutura existente do projeto e identificar tokens, componentes, padrões e convenções relacionados. Não deve presumir que determinada solução inexiste.

---

## 3. HIERARQUIA VISUAL E AÇÕES

3.1. **Hierarquia Clara de Ações:** Toda tela deve possuir uma hierarquia visual nítida quando houver múltiplas ações. Quando existir uma ação primária clara para o contexto, ela deve ser visualmente distinguida das ações secundárias e de suporte.

3.2. **Proximidade e Agrupamento (Gestalt):** Elementos relacionados devem estar visualmente conectados. O espaçamento entre blocos conceituais distintos deve ser maior do que o espaçamento interno entre os itens de um mesmo bloco.

3.3. **Diferenciação Tipográfica Proporcional:** A distinção entre títulos, subtítulos, texto de leitura e rótulos deve ser perceptível por peso e escala, respeitando os tokens do projeto.

3.4. **Adaptação ao Contexto:** Dashboards operacionais e ferramentas de gestão podem privilegiar densidade e escaneabilidade rápida; fluxos de autosserviço (agendamento, cadastro, checkout) devem privilegiar clareza de etapas e foco na tarefa.

3.5. **Estrutura em Escala de Cinza Primeiro & Profundidade (Refactoring UI):** Ao desenhar ou corrigir telas operacionais, valide primeiro contraste, espaçamento (escala consistente, com respiro generoso) e hierarquia em tons neutros antes de aplicar cor de destaque. Use elevação (sombras sutis + borda fina) com parcimônia para separar camadas sem poluição visual.

3.6. **Legibilidade Tipográfica Objetiva (Web Typography):** Para blocos de texto corrido, mantenha largura de leitura confortável (~`55–75ch`), `line-height` proporcional (`1.4–1.6` no corpo; `1.1–1.25` em títulos) e contraste claro entre peso/tamanho de títulos e texto de apoio.

---

## 4. ESTADOS DE INTERFACE EM DADOS

Toda interface que consulta, lista, filtra ou manipula dados deve considerar, quando aplicável ao componente, os seguintes estados:

1. **Populado (Loaded):** Exibição correta e estável dos registros persistidos.
2. **Carregando (Loading):** Feedback visual suave (skeletons contextuais ou indicadores de progresso). A tela não deve piscar nem desmontar abruptamente durante o carregamento.
3. **Vazio Real (Empty State):** Quando não há registros no banco de dados. Deve conter mensagem contextual clara e, quando cabível, uma ação orientadora (ex: "Cadastrar primeiro item"). **Nunca mascarar ausência de dados com registros fictícios.**
4. **Erro Tratado (Error State):** Quando uma requisição falhar. Deve apresentar mensagem compreensível ao usuário e opção direta de recuperação (ex: "Tentar novamente"), sem expor logs brutos na tela.
5. **Sem Resultados (No Results):** Quando uma busca ou filtro ativo não retornar itens. Deve informar que o filtro atual está vazio e oferecer ação rápida para limpar os filtros.

---

## 5. ENGENHARIA DE FORMULÁRIOS E ENTRADA DE DADOS

5.1. **Rótulos Explícitos (Labels):** Campos de entrada devem possuir rótulos visíveis e acessíveis. O atributo *placeholder* serve como exemplo de preenchimento, nunca como substituto do rótulo.

5.2. **Prevenção de Duplo Envio:** Controles de envio crítico devem fornecer feedback imediato de processamento e impedir cliques repetidos enquanto a operação estiver em curso.

5.3. **Validação Adjacente:** Mensagens de erro devem ser exibidas próximas ao campo correspondente, explicando objetivamente o que precisa ser corrigido sem apagar os dados válidos já preenchidos.

5.4. **Ergonomia de Teclados:** Em dispositivos móveis, os campos devem solicitar o tipo de teclado correto via atributos semânticos adequados (ex: numérico, e-mail, telefone).

---

## 6. ACESSIBILIDADE (A11Y) E ERGONOMIA

6.1. **Navegação por Teclado e Foco:** Todos os elementos interativos devem ser navegáveis via teclado com indicador de foco visual identificável.

6.2. **Fechamento Previsível de Modais:** Janelas sobrepostas, modais e gavetas devem permitir fechamento seguro via tecla `Esc` e clique no fundo (*backdrop*).

6.3. **Áreas de Toque em Telas Móveis:** Elementos interativos em dispositivos móveis devem priorizar áreas de toque ergonômicas e acessíveis, respeitando as normas aplicáveis e os tokens do projeto.

6.4. **Legibilidade e Contraste:** O contraste entre texto e fundo deve assegurar leitura confortável em todos os temas suportados pela aplicação.

---

## 7. RESPONSIVIDADE E ADAPTAÇÃO DE CONTEXTO

7.1. A interface deve adaptar layout, densidade, navegação e interação ao espaço disponível e ao contexto de uso.

7.2. Não reduzir simplesmente uma interface desktop para uma tela móvel. Quando necessário, reorganizar hierarquia, agrupamento e fluxo de interação.

7.3. O agente DEVE verificar os padrões responsivos já existentes no projeto antes de introduzir novos breakpoints ou comportamentos.

7.4. Não criar breakpoints arbitrários quando os padrões existentes do projeto forem suficientes.

---

## 8. REFERÊNCIAS EXTERNAS (EX: 21st.dev)

8.1. Referências visuais externas podem ser utilizadas exclusivamente para inspiração, comparação e exploração de soluções.

8.2. Uma referência externa **NÃO substitui** o Design System, os componentes ou as convenções existentes no projeto.

8.3. Componentes externos devem ser analisados e adaptados ao sistema existente antes de serem incorporados.

8.4. Não introduzir dependências, bibliotecas ou padrões externos apenas porque uma referência visual os utiliza.

8.5. A aparência de uma referência externa não constitui evidência de que sua implementação seja adequada ao projeto.

8.6. **Fontes Canônicas de Inspiração e Benchmark:**
- **UI Mobile Real:** Utilize acervos de aplicativos em produção (como **AppShot Gallery**) para validar fluxos de agendamento, autenticação e checkout em dispositivos móveis sem inventar padrões arbitrários.
- **Design Systems e Componentes Consolidados:** Consulte **Component Gallery** (catálogo de design systems globais) e ecossistemas abertos modernos (**shadcn/ui**, **21st.dev**) como referência de anatomia, acessibilidade e estados de botões, modais, tabelas e cards.
- **Harmonia Cromática e Acessibilidade:** Utilize **Adobe Color** (`color.adobe.com`) para geração e validação de contraste (WCAG AAA/AA), rodas cromáticas complementares e paletas harmoniosas para temas claros e escuros.
- **Pares Tipográficos Inteligentes:** Utilize **Fontjoy** (`fontjoy.com`) para encontrar combinações harmônicas e contrastantes de fontes para títulos (Headings) e corpo de texto (Body), evitando tipografia genérica ou desalinhada.
- **Curadoria Editorial e Visual:** Utilize **Cosmos** (`cosmos.so`) como museu de referências para design editorial, capas e posters de alto impacto visual.
- **Inspeção Estrutural via Chrome DevTools MCP (`chrome-devtools-mcp`):** Para analisar referências de alto padrão e páginas de referência com taxa de conversão comprovada, o agente deve inspecionar a árvore DOM e CSS real via DevTools em vez de tentar adivinhar a partir de prints estáticos.

8.7. **A Regra de Ouro da Referência Visual (Princípio Tilli — "Estrutura se Copia, Marca Não"):**
- O esqueleto estrutural (ordem lógica das seções, ritmo de rolagem, posicionamento estratégico de provas sociais e localização dos botões de ação) pode ser tomado como referência e adaptado.
- **A Marca Nunca se Copia:** Textos, fotografias, proposta de valor e promessas de terceiros pertencem ao cliente do terceiro. Toda a camada de identidade (paleta de cores, tipografia, voz do texto, fotos reais e oferta) deve nascer 100% autoral do projeto, prevenindo interfaces plagiadas ou que convertem para a mensagem do concorrente.
- **Ciclo de Ajuste Fino em 5 Passos:**
  1. *Captura da Estrutura:* Extrair o esqueleto com DevTools.
  2. *Checagem Imediata em Localhost:* Se carregar com distorção, corrigir a estrutura antes de avançar qualquer prompt.
  3. *Injeção da Identidade Autoral:* Substituir por dados, fotos e oferta reais do Hugo/cliente.
  4. *Ajuste Fino de Polimento:* Revisão em 5 prompts direcionados (seções, contrastes, micro-cópia e CTAs).
  5. *Homologação com Zero Erros de Console.*

---

## 9. WHITE-LABEL & TEMATIZAÇÃO DINÂMICA (MULTI-TENANT)

9.1. Em arquiteturas SaaS multi-tenant ou soluções white-label (onde clientes personalizam as cores da aplicação, como barbearias, escolas ou clínicas):
- **Variáveis CSS Nativas:** Todas as cores da marca devem ser injetadas exclusivamente via CSS Variables (ex: `--primary`, `--primary-foreground`, `--accent`, `--ring`) consumidas pelo Tailwind CSS / shadcn/ui.
- **Proibição de Hardcoded Colors:** É terminantemente proibido utilizar classes com cores estáticas fixas (ex: `bg-blue-600`, `text-amber-500`) em componentes que devem herdar a identidade do tenant. Utilize `bg-primary`, `text-primary-foreground`, etc.
- **Garantia Determinística de Contraste (WCAG AA):** Ao receber uma cor primária do cliente, o sistema deve computar a luminância relativa. Se a cor for clara, o texto sobreposto (`foreground`) deve ser forçado para escuro (`#0f172a`); se a cor for escura, o texto deve ser forçado para claro (`#ffffff`), garantindo proporção de contraste mínima de 4.5:1 para textos e 3:1 para elementos de ação (botões e inputs).

---

## 10. HIERARQUIA DE FOCO EM APRESENTAÇÕES & PITCH DECKS (REGRA DO FOCO)

10.1. Na criação de telas promocionais, slides didáticos ou pitch decks de vendas:
- **Base Neutra e Sofisticada:** 90% da composição visual deve ser composta por tons neutros, fundo limpo e tipografia editorial bem hierarquizada.
- **A Cor de Acento Exclusiva:** A cor vibrante de destaque (accent color) NUNCA deve ser espalhada aleatoriamente pelo slide. Ela deve ser reservada **exclusivamente** para a métrica que fecha a venda, o dado pedagógico principal ou o botão de chamada para ação (Call to Action — CTA).
- **Sem Competição Visual:** Se tudo brilha, nada se destaca. Cada lâmina ou tela deve conduzir o olhar do espectador para um único ponto de conversão.

---

## 11. ENGENHARIA DE DETALHES DE INTERFACE (UI/UX PRO MAX)

11.1. **Ritmo Espacial e Grid Modular (Escala de 4px/8px):**
- Margens, preenchimentos (*padding*), espaçamentos de grade (*gap*) e respiros visuais devem seguir estritamente múltiplos de 4px ou 8px (ex: `p-2` / 8px, `p-4` / 16px, `p-6` / 24px, `gap-4` / 16px).
- Evitar valores arbitrários soltos (ex: `p-[13px]`, `gap-[7px]`) que quebram o ritmo ótico e geram sensação de desleixo ou amadorismo.

11.2. **Micro-cópia e Rótulos Específicos de Ação:**
- Botões e gatilhos interativos devem carregar verbos precisos do contexto operacional humano (ex: *"Salvar Aula"*, *"Exportar Carrossel"*, *"Confirmar Agendamento"*), eliminando rótulos genéricos e desorientadores como *"OK"*, *"Enviar"* ou *"Submeter"*.
- Mensagens de confirmação e alerta devem ser acolhedoras, objetivas e fáceis de entender por usuários leigos, evitando jargões técnicos ou códigos de erro crus.

11.3. **Anatomia de Superfícies, Cards e Raios Proporcionais:**
- Contêineres, cartões e painéis devem priorizar bordas sutis com transparência controlada (ex: `border-border/40` a `border-border/60`), mantendo distinção elegante de planos sem poluir a visão com linhas pesadas.
- **Harmonia de Raios de Borda:** Elementos aninhados dentro de um contêiner (como botões, badges e inputs) devem possuir raio de curvatura (*border-radius*) menor ou igual ao raio do contêiner pai, evitando a quebra geométrica onde os cantos internos colidem com as bordas externas.

---

## 12. PROTOCOLO ANTI-SLOP (DESINTOXICAÇÃO DE INTERFACES GERADAS POR IA)

Para impedir que os produtos do ecossistema sofram da "síndrome da tela genérica de IA" (interfaces vibecoded sem caráter, vazias e artificiais):

12.1. **Auditoria de Sintomas de Slop (Slop Audit):**
- **Eliminação de Fundo Roxo e Gradientes Mágicos:** É terminantemente proibido utilizar fundos roxo-escuros genéricos com gradientes violeta/rosa neon, a menos que o projeto seja expressamente do tema Cyberpunk.
- **Proibição de Botões Incandescentes:** Botões com sombras brilhantes (*glow*) exageradas e bordas pulsantes devem ser substituídos por botões sólidos com contraste limpo e foco ergonômico.
- **Fim da Inflação de Cards Idênticos:** Não preencha telas com dezenas de cartões retangulares idênticos contendo ícones repetitivos apenas para "ocupar espaço". A informação deve ser apresentada na estrutura mais simples e legível (tabelas densas, listas simples ou painéis de métricas).
- **Expurgo de Emojis Descontextualizados:** Proibido salpicar emojis infantis (🚀, 💡, 🤖, ✨) como marcadores de lista em interfaces administrativas ou educacionais sérias. Utilize ícones vetoriais semânticos e consistentes (`lucide-react`).

12.2. **As 6 Etapas de Desintoxicação Visual (`unslop`):**
1. **Audit:** Mapear e remover qualquer elemento puramente decorativo que não transmita dados.
2. **Direction:** Ancorar a interface no universo visual autoral do produto (ex: *Lousa/Editorial* para educação, *Classic Clean* para barbearia, *Arcade/Pixel* para games).
3. **Spacing:** Travar o ritmo espacial na grade estrita de múltiplos de 4px/8px.
4. **Color:** Substituir gradientes difusos por superfícies sólidas e neutras com uma única cor de acento funcional.
5. **Icons + Copy:** Trocar micro-cópias genéricas de robô por linguagem profissional, direta e humana.
6. **Hierarchy:** Estabelecer uma ordem de leitura clara: o olho do usuário deve saber exatamente onde pousar primeiro.

---

## 13. AUDITORIA DE REFINAMENTO VISUAL (DESIGN POLISH & ACCESSIBILITY CHECKLIST)

Inspirado nos princípios de inspeção contínua de interface do *Impeccable* (`pbakaus/impeccable`), todo componente ou tela entregue deve passar pelo crivo dos seguintes testes determinísticos antes de ser homologado:

13.1. **Auditoria de Acessibilidade & Contraste (WCAG AA/AAA):**
- O contraste entre o texto do corpo e seu fundo deve ser de no mínimo **4.5:1** (nível AA) e preferencialmente **7:1** (nível AAA).
- Textos secundários ou legendas nunca devem usar tons de cinza desbotados ou ilegíveis (ex: proibido `text-slate-400` em fundo branco; preferir `text-slate-600` ou superior).

13.2. **Área Ergonômica de Toque Móvel (*Touch Targets*):**
- Todo elemento acionável por toque (botão, link, ícone de fechar modal, item de lista) em interfaces móveis deve ter área de clique mínima de **44 × 44 pixels** (`min-h-[44px] min-w-[44px]` ou compensado via espaçamento/padding), prevenindo cliques falsos ou frustração do usuário.

13.3. **Regra dos Três Níveis Tipográficos:**
- Não misture dezenas de tamanhos de fonte em uma única visualização. Cada página deve ter no máximo 3 níveis ativos de hierarquia tipográfica:
  1. *Nível 1 (Display/Título):* Define o objetivo da tela (ex: `text-2xl font-bold`).
  2. *Nível 2 (Subtítulo/Seção/Label):* Organiza blocos e categorias (ex: `text-sm font-semibold text-muted-foreground uppercase tracking-wider`).
  3. *Nível 3 (Corpo/Metadados):* Entrega o conteúdo e os dados de leitura (ex: `text-base text-foreground` ou `text-xs text-muted-foreground`).

13.4. **Alinhamento Ótico de Ícones e Rótulos:**
- Ícones que acompanham textos de botões ou itens de navegação devem ser alinhados pelo centro ótico da caixa de texto (`inline-flex items-center gap-2`), evitando desníveis geométricos causados pela linha de base (*baseline*) da tipografia.

13.5. **Quádruplo Estado Interativo Obrigatório:**
- Nenhum botão ou link pode ser estático. Todo gatilho deve declarar seus 4 estados fundamentais de uso:
  - *Default (Repouso):* Estado inicial nítido.
  - *Hover:* Resposta sutil ao passar o cursor (ex: transição de fundo ou elevação leve).
  - *Focus-Visible:* Anel de foco nítido e acessível via teclado (`focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2`).
  - *Disabled:* Indicador visual incontestável de inatividade (`disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none`).

---

## 14. A PIRÂMIDE DAS 6 CAMADAS DE DESIGN & AUDITORIA VISUAL (CATÁLOGO TILLI / 42 SKILLS)

Para assegurar interfaces de alto calibre estético e usabilidade sem vícios genéricos de IA, o desenvolvimento visual é estruturado em 6 camadas funcionais auditadas:

14.1. **Camada 1 — Construção Visual & Frontend:**
- **Direção com Intenção:** Todo layout deve expressar personalidade forte e autoral (`frontend-design`, `taste-skill`), banindo cartões cinzas genéricos.
- **Harmonia Cromática OKLCH:** Uso de espaços de cor perceptualmente uniformes (`color-expert`) garantindo contraste matematicamente perfeito em temas claro e escuro.
- **Tokens Escaláveis:** Definição rigorosa de variáveis para espaçamentos, raios e tipografia (`design-tokens-skill`, `design-system-governance`).

14.2. **Camada 2 — Criação Visual, Gráficos & Mídia:**
- **Vetores e Código Vivo:** Produção de elementos gráficos dinâmicos via código vetorial (`canvas-design`, p5.js e SVG nativo) em vez de imagens estáticas pesadas.
- **Movimento com Propósito:** Animações puras e performáticas em CSS (`css-animation-skill`) e microinterações vetoriais (`wiggle-claude-skill` para Lottie/GIF/MP4).
- **Vídeo em React:** Utilização das melhores práticas de edição programática headless (`remotion-best-practices`).

14.3. **Camadas 3 & 4 — Experiência, Produto & Interação:**
- **Reutilização Sistêmica:** Prioridade absoluta a componentes compartilhados existentes antes de criar novos blocos (`work-with-design-systems`).
- **Navegação & Redução de Fricção:** Mapeamento explícito da jornada do usuário (`neo-user-journey`) para erradicar passos redundantes e arquitetar fluxos óbvios de busca (`search-ux`).

14.4. **Camada 5 — Direção, Contexto & Conteúdo:**
- **Clareza de Briefing:** Eliminação total de ambiguidades conceituais antes de prototipar (`design-brief`).
- **Microcopy Funcional:** Mensagens de erro, botões e descrições diretas e humanas (`ux-writing-skill`, `copywriting-skill`), comunicando empatia e instrução clara.

14.5. **Camada 6 — Confiança, Qualidade & Avaliação Anti-Slop:**
- **Detecção Mecânica de AI Slop (`plan-design-review`):** Auditoria obrigatória para reprovar layouts de plástico, gradientes fluorescentes caóticos e excesso decorativo inútil.
- **Crítica Prévia de Interface (`design-review-garrytan`):** Crivo de usabilidade e viabilidade de negócio antes de aprovar a codificação.
- **Auditoria de Dívida de Design (`design-debt-audit`):** Identificação e saneamento contínuo de inconsistências de espaçamento e tipografia acumuladas.
- **Auditoria Anti-Dark Patterns (`dark-pattern-audit`):** Proibição categórica de armadilhas manipulativas de conversão, opt-outs ocultos ou escassez artificial falsa.
- **Performance Real de Borda (`cloudflare-web-perf`):** Validação dos Core Web Vitals (LCP < 1.2s, CLS zero) em rede real.

---

## 15. A SUÍTE DE 5 DASHBOARDS EXECUTIVOS DO CLAUDE (PADRÃO DE DECISÃO VISUAL EM UMA TELA)

Para eliminar o caos de dashboards inchados que ninguém consulta, todo painel administrativo ou de gestão no ecossistema (SaaS, PRESERVA, Foundation Next) deve seguir a anatomia de **"Decisão em Uma Tela Só"** (Catálogo Tilli / Prints 194 a 198):

15.1. **Estrutura Anatômica Obrigatória:**
1. **Topo (Barra de KPIs Principais):** 4 cartões objetivos com números consolidados, variação percentual vs. período anterior e indicador visual de tendência (setas verdes/vermelhas discretas).
2. **Miolo Superior (Gráficos Primários de Fluxo e Distribuição):**
   - *Lado Esquerdo (60% da largura):* Gráfico de série temporal (linhas ou barras) mostrando evolução contínua.
   - *Lado Direito (40% da largura):* Gráfico de pizza/donut (ou barras empilhadas) mostrando a divisão proporcional por categoria.
3. **Miolo Inferior (Tabelas de Ação e Detalhamento):**
   - Listas ranqueadas objetivas (Top 5 Clientes, Maiores Custos, Desempenho por Responsável) com barras de progresso lineares sutis.

15.2. **Os 5 Gabaritos Homologados de Interface:**
1. **Painel Executivo (A Visão Geral do Dono):**
   - *KPIs de Topo:* Faturamento Bruto, Lucro Líquido, Margem Líquida (%) e Clientes Ativos.
   - *Gráficos:* Faturamento x Lucro ao longo do tempo + Receita por Categoria (Produtos, Serviços, Assinaturas).
   - *Detalhamento:* Margem líquida mês a mês + Ranking dos Top 5 Clientes.
2. **Painel de Vendas (Comercial e Conversão):**
   - *KPIs de Topo:* Receita Realizada, Meta do Mês, Ticket Médio e Volume de Pedidos.
   - *Gráficos:* Vendas diárias acumuladas vs. linha da meta + Distribuição de vendas por canal de aquisição.
   - *Detalhamento:* Tabela de produtividade do time comercial (% da meta atingida) + Ranking de produtos campeões.
3. **Painel Financeiro (Modelo Canônico para o PRESERVA):**
   - *KPIs de Topo:* Receita Total, Despesas Totais, Resultado Líquido e Saldo em Caixa Livre.
   - *Gráficos:* Barras comparativas de Receitas vs. Despesas por mês + Curva ascendente de Fluxo de Caixa.
   - *Detalhamento:* Donut de distribuição de despesas (Pessoal, Marketing, Operacional, Tecnologia, Administrativo) + Tabela de variação de custos com alerta de anomalias.
4. **Painel de Equipe & Operação (RH e Produtividade):**
   - *KPIs de Topo:* Colaboradores Ativos, Taxa de Rotatividade (*Turnover*), Taxa de Faltas (%) e Custo Médio por Contratação.
   - *Gráficos:* Distribuição de avaliação de desempenho + Curva de rotatividade mensal.
   - *Detalhamento:* Faltas por departamento + Custo de admissão mês a mês.
5. **Painel de Metas & Projeção Futura:**
   - *KPIs de Topo:* Receita Acumulada, Novos Clientes, Entregas Concluídas e Margem de Lucro.
   - *Gráficos:* Evolução mensal real vs. meta + Projeção preditiva de fechamento de ano.
   - *Detalhamento:* Metas por departamento com status visual claro (*Em dia*, *Atenção*, *Atrasado*).
   - *Máxima de Operação:* *"Meta sem acompanhamento é só desejo escrito numa planilha."*

---

## 16. A SUÍTE DE 5 SKILLS CANÔNICAS DE DESIGN & ESPECIFICAÇÃO VISUAL (PRINTS 313 AO 317)

Para assegurar que o agente atue com olhar de diretor de arte e nunca gere telas com aparência genérica de IA (*AI Slop*), o ecossistema homologa 5 ferramentas abertas de design:

16.1. **`Leonxlnx/taste-skill` (107k stars — MIT / Print 313):**
- **Objetivo:** Olho de diretor de arte. Elimina o visual genérico de IA (gradientes saturados roxos/azuis, botões com excesso de brilho, falta de hierarquia).
- **Padrão:** Converte telas caóticas em tipografia editorial sóbria, contrastes limpos e respiro visual elegante.

16.2. **`pbakaus/impeccable` (98k stars — Apache-2.0 / Print 314):**
- **Objetivo:** Auditor visual mecânico. Executa a varredura contra 14 vícios de IA:
  - `[ai-color-palette]`: Paletas roxas/neon não intencionais.
  - `[gradient-text]`: Textos em degradê que prejudicam legibilidade.
  - `[overused-font]`: Fontes excessivamente repetidas sem personalidade.
  - `[low-contrast]`: Contraste inferior a 4.5:1 (WCAG AA).

16.3. **`nextlevelbuilder/ui-ux-pro-max-skill` (143k stars — MIT / Print 315):**
- **Objetivo:** Catálogo determinístico de estilos e paletas por nicho comercial.
- **Operação:** O agente consulta o catálogo antes de criar CSS (`search.py "<segmento>" --domain color`), obtendo combinações cromáticas harmoniosas (`primary`, `secondary`, `background`, `foreground`, `border`) em vez de inventar cores aleatórias.

16.4. **`VoltAgent/awesome-design-md` (125k stars — MIT / Print 316):**
- **Objetivo:** Acervo curado de arquivos de design tokens de produtos consagrados (Claude, Mistral, Cohere, ElevenLabs).
- **Aplicação:** Permite importar padrões consolidados de interface de software de elite para acelerar a estilização de novos produtos.

16.5. **`google-labs-code/design.md` (29k stars — Apache-2.0 / Print 317):**
- **Objetivo:** A especificação canônica oficial do Google Labs para arquivos `DESIGN.md`.
- **Padrão:** Estruturação de tokens em Markdown/YAML contendo nome da marca, paleta de cores (Hex/HSL), tipografia (família e escalas) e espaçamentos. O agente deve ler este arquivo antes de escrever ou refatorar componentes visuais.

16.6. **Padrão de Diagramação Arquitetural Limpa (`Diagram Design` — Print 303):**
- Geração de diagramas de arquitetura, fluxo de dados e jornadas com hierarquia nítida de caixas, conexões rotuladas e ausência de sobrecarga gráfica, documentando claramente entradas, navegadores, APIs, serviços em segundo plano e bancos de dados.

---

## 17. AS 5 TENDÊNCIAS ESTÉTICAS DE DESIGN REAL PARA 2026 (PRINTS 396 AO 400 — @RTERA.TECHLAB)

Para erradicar a estética genérica de modelos gerados por IA (*AI Slop*) e conferir autenticidade de alto nível aos produtos do ecossistema (*Groom Go*, *Foundation Field Service*, *Foundation Sites*):

17.1. **Bento UI (A Marmita Japonesa — Print 396):**
- **Conceito:** A interface é organizada em caixas modulares assimétricas de tamanhos complementares (como uma marmita bento tradicional).
- **Aplicação no Ecossistema:** Cada caixa representa um serviço, diferencial ou módulo funcional isolado, combinando fotografia autêntica, métrica real e preço transparente. Elimina layouts monótonos de colunas idênticas.

17.2. **Só o Essencial / Ultra-Minimalismo de Ação (Print 397):**
- **Conceito:** Inspirado na clareza radical da página inicial do Google. Espaço negativo abundante, tipografia precisa e foco absoluto no fluxo de conversão.
- **Aplicação no Ecossistema:** Um título cristalino que declara a dor resolvida e o botão primário de ação (ex: botão de agendamento no Groom Go ou link de WhatsApp no Field Service). Todo texto institucional redundante é sumariamente cortado.

17.3. **Neu-Brutalismo com Personalidade Humana (Print 398):**
- **Conceito:** Inspirado no Gumroad. Bordas pretas sólidas e bem definidas (`border: 2px solid #000`), sombras duras sem desfoque gaussiano (`box-shadow: 4px 4px 0px #000`) e paleta de cores chapadas sem degradês cafonas.
- **Aplicação no Ecossistema:** Transmite acabamento artesanal, tangível e autêntico, destacando componentes de botões, tags de status e cards promocionais.

17.4. **Vidro Fosco Equilibrado (Apple Frosted Glass — Print 399):**
- **Conceito:** Cartões translúcidos com efeito de desfoque de fundo (`backdrop-blur-md` ou `backdrop-blur-lg`) sobrepostos a imagens ricas de produtos ou cenários reais.
- **Aplicação no Ecossistema:** Utilizado com moderação em menus flutuantes, cabeçalhos fixos e cartões de preços sobre fotografias de serviços executados, sem poluição visual.

17.5. **Tipografia de Impacto em Linguagem Natural (Print 400):**
- **Conceito:** Inspirado na comunicação direta do Nubank. Títulos com escala tipográfica massiva que ocupam a primeira dobra antes mesmo da rolagem da página.
- **Regra Constitucional de Copy:** O título deve estampar a frase literal que o cliente fala no cotidiano (*"Cansado de barbeiro que atrasa e perde seu horário?"*). É expressamente proibido o uso de chavões corporativos desprovidos de significado (*"Soluções inovadoras para o seu negócio"*).

17.6. **Gradiente Dinâmico Suave (Moving Gradient — Print 401):**
- **Conceito:** Transições cromáticas fluidas e lentas nas cores da marca (CSS `@keyframes` ou canvas leve, consagrado pela Stripe).
- **Aplicação no Ecossistema:** Adiciona sensação de vitalidade e refinamento técnico a heros e cartões de destaque sem sobrecarregar a GPU mobile ou comprometer o First Contentful Paint (FCP).

17.7. **Cores de Alta Identidade e Mascote/Símbolo Autêntico (Print 402):**
- **Conceito:** Uso de uma cor sólida saturada exclusiva combinada a um símbolo ou mascote marcante (inspirado no Duolingo com a coruja verde).
- **Aplicação no Ecossistema:** Constrói lembrança de marca instantânea, afastando o produto da paleta cinza/azul monótona típica de SaaS genéricos. Exemplo: paleta preta/âmbar e lâmina/tesoura estilizada no Groom Go; tons terrosos coloniais no Traço & Memória.

17.8. **Modo Escuro Nativo com Cautela de Nicho (Dark Mode — Print 403):**
- **Conceito:** Interface estruturada em pretos profundos e grafites chumbo (`#0D0D11`, `#16161E`) com tipografia luminosa e acentos em LED/neon (inspirado no Linear).
- **Regra Operacional de Nicho:** O modo escuro é encorajado para ferramentas de tecnologia, dashboards operacionais e barbearias de estética moderna (*Groom Go*). É expressamente desaconselhado em nichos de alimentação diurna (padarias, hortifrútis, confeitarias) ou saúde humanizada, onde paletas claras e solares transmitem higiene, transparência e acolhimento.

17.9. **Prompt Mestre de Auditoria Visual Anti-AI Slop (Print 404):**
- Submeter telas e códigos de interface ao `pbakaus/impeccable` com a seguinte instrução:
  > *"Atue como um Diretor de Arte e Auditor Sênior de UI/UX. Audite esta tela/código identificando vícios de IA (cores saturadas sem propósito, gradientes artificiais, falta de respiro, botões genéricos). Recomende qual das 8 tendências reais de design (Bento UI, Minimalismo Essencial, Neu-Brutalismo, Vidro Fosco, Tipografia de Impacto, Gradiente Suave, Mascote/Cor de Alta Identidade, Dark Mode Nativo) deve ser aplicada para transformar esta interface em um produto autêntico e de alto padrão estético."*

---

## 18. AS LEIS CIENTÍFICAS DE PSICOLOGIA DE UX & CONVERSÃO (PRINTS 446 AO 452 — @DANDESIGNUX)

Para eliminar a barreira de entrada e maximizar a taxa de retenção nos produtos do ecossistema (*Groom Go*, *Foundation Field Service*, *Foundation Sites*), todo design e fluxo de checkout deve respeitar rigorosamente 7 princípios empíricos comprovados:

18.1. **A Lei dos 50 Milissegundos (Julgamento Instantâneo de Vitrine — Lindgaard et al., 2006 / Print 446):**
- O usuário decide se confia e se gosta da interface em apenas **0,05 segundos**, antes de processar qualquer texto escrito.
- **Padrão Obrigatório:** A dobra inicial do hero deve ser limpa e direta: uma frase concisa de valor e um botão primário de ação (CTA) destacado. Eliminar cabeçalhos sobrecarregados e carrosséis giratórios confusos.

18.2. **A Lei dos 3 Segundos de Tolerância de Carga (Google, 2016 / Print 447):**
- Mais de 53% dos usuários em redes móveis (4G/5G) abandonam a página se o tempo de carregamento ultrapassar 3 segundos. Com 1s a retenção é máxima; em 5s a perda é total.
- **Padrão Obrigatório:** Compressão prévia de imagens para formato WebP (inferior a 150 KB), zero importação de bibliotecas desnecessárias no bundle inicial e hospedagem no **Cloudflare Pages** para entrega via CDN global de borda.

18.3. **A Regra dos 57% da Primeira Dobra (Nielsen Norman Group, 2018 / Print 448):**
- Os usuários passam **57% do tempo de navegação concentrados acima da dobra** (primeira tela sem rolagem).
- **Padrão Obrigatório:** A proposta de valor e a chamada para ação (ex: agendamento de horário no Groom Go ou solicitação de orçamento no Field Service) devem estar 100% visíveis sem exigir rolagem na tela do celular.

18.4. **A Lei da Leitura em "F" (20% de Absorção Textual — Nielsen Norman Group, 2008 / Print 449):**
- Visitantes na web não leem blocos densos de texto corrido; eles escaneiam a página em padrão visual em formato de "F", lendo no máximo 20% das palavras.
- **Padrão Obrigatório:** Fragmentação de conteúdo em títulos curtos de impacto, listas com marcadores (*bullet points*) e tags visuais coloridas de status, banindo parágrafos institucionais longos.

18.5. **O Princípio Expedia do Formulário de Fricção Zero (Prints 450):**
- **O Fato Empírico:** A remoção de apenas **um único campo opcional** no formulário de reserva da Expedia aumentou a receita anual da empresa em **US$ 12 milhões**. Formulários extensos são o maior causador de evasão em SaaS locais.
- **Padrão Obrigatório no Groom Go:** O fluxo de agendamento deve exigir exclusivamente o mínimo viável: **Nome e WhatsApp**. É expressamente proibido exigir cadastro prévio complexo, confirmação obrigatória de e-mail ou CPF para permitir que um cliente reserve um serviço. A barreira de entrada deve ser zero.

18.6. **O Efeito Multiplicador 4x da Prova Social (Spiegel Research Center, 2017 / Print 451):**
- A presença de **pelo menos 5 avaliações reais com estrelas** posicionadas imediatamente próximas ao botão de conversão eleva a probabilidade de compra em quase **4 vezes (380%)**.
- **Padrão Obrigatório:** Posicionar cards compactos de depoimentos reais ou nota média de satisfação (ex: *"4.9 estrelas de 120 clientes"*) imediatamente adjacentes aos botões principais de agendamento e contratação.

18.7. **A Equação da Confiança Visual (75% da Decisão — Stanford, 2002 / Print 452):**
- Três quartos dos clientes decidem se uma empresa é séria e confiável com base estritamente na credibilidade estética do seu site.
- **Padrão Obrigatório:** Alinhamento milimétrico em grid de 4px/8px, ausência absoluta de erros ortográficos, contraste adequado (WCAG AA) e canais diretos de contato (WhatsApp / Telefone) visíveis em todas as páginas.

---

## 19. A TRÍADE CROMÁTICA NÁUTICA E A REGRA 60-30-10 (PRINTS 498 AO 500 — @PIERREDELCOURR)

Para produtos que exigem sensação simultânea de sobriedade corporativa e alta conversão sem cair no cinza genérico de SaaS:

- **60% Base Neutra Dominante — Midnight Navy (`#002941`):** Transmite estabilidade, autoridade técnica e solidez institucional. Utilizada em fundos principais, cabeçalhos e superfícies de ancoragem.
- **30% Estrutura e Leitura Suave — Soft Blue (`#B6DFED`):** Garante respiro visual, conforto óptico em telas densas e contraste sem ofuscamento. Utilizada em cartões secundários, bordas sutis e chips informativos.
- **10% Ação Imediata (CTA de Alto Impacto) — Coral Orange (`#FD6E6E`):** Cria ruptura cromática instantânea na visão periférica. Utilizada **exclusivamente** nos botões primários de ação ("Agendar Atendimento", "Emitir Orçamento", "Comprar Agora").
- **Aplicações no Ecossistema:** Paleta recomendada para o *Foundation Field Service* (climatização e refrigeração corporativa) e para o *AeroFolga* (radar de tarifas promocionais).

---

## 20. O ÂNGULO ÁUREO DE CORES ($137.5^\circ$) E O PADRÃO NOIR 80/20 (PRINTS 506 AO 520 — @THIAGOR.DESIGNER)

### 20.1. A Fórmula do Ângulo Áureo para Harmonia Cromática Infalível
Em vez de utilizar contrastes opostos secos de $180^\circ$ (que geram aberrações cromáticas e estridência visual para o olho humano), o chassi adota a **Proporção Áurea ($\phi = 1.618$) aplicada ao círculo trigonométrico de cores de $360^\circ$**:

$$\frac{360^\circ}{1.618} \approx 222.5^\circ \implies 360^\circ - 222.5^\circ = \mathbf{137.5^\circ}$$

- **Regra Operacional:** A partir do valor de Matiz (*Hue*) da cor primária da marca no espaço HSL, desloca-se exatamente **$+137.5^\circ$** (ou $-137.5^\circ$) para encontrar a cor de contraste técnico perfeita que nunca conflita.
- **Cor de Fundo / Superfície Suave:** Mantém-se o matiz da cor primária, reduzindo a saturação para **$40\% \sim 45\%$** e elevando a luminosidade (*Lightness/Brightness*) para **$90\%$**.

### 20.2. O Padrão Noir 80/20 de Retenção Visual (Contraste Extremo)
Especialmente desenhado para criativos, landing pages de barbearias (*Groom Go*) e capas de autoridade (*Traço & Memória*):

- **80% Preto e Branco Texturizado:** Toda a estrutura de cena, fotografias de modelos/ambientes, tipografias secundárias e fundos são mantidos em tons de cinza profundos com granulação analógica suave.
- **20% Cor de Acento Única Saturada (Accent Color):** Apenas o elemento crítico de conversão (botão de CTA, palavra-chave do título, caixa delimitadora do olhar ou ferramenta de corte) recebe uma cor hiper-saturada (ex: amarelo neon `#FFE500`, dourado `#D4AF37`, ou vermelho elétrico `#FF1E27`).
- **Efeito Psicológico:** Anula o ruído visual periférico e força o foco biológico instantâneo do visitante exatamente no ponto de conversão.

---

## 21. CATÁLOGO EXPANDIDO DE PALETAS DE ALTO IMPACTO (PRINTS 502 AO 505 — @PIERREDELCOURR)

1. **Paleta Retro Diner / Alimentação (Prints 502-503):**
   - **Base Clara:** `Pale Pine` (`#FDEFD6`) — Fundo amanteigado acolhedor.
   - **Estrutura Nobre:** `Deep Burgundy` (`#731328`) — Bordô clássico para textos e cartões.
   - **Acento de Apetite:** `Butter Yellow` (`#FEC40B`) — Amarelo vivo para botões de pedido e ofertas.
   - *Aplicação:* Cardápios digitais, confeitarias, hamburguerias e delivery.

2. **Paleta Cyber Tech / Dashboard (Prints 504-505):**
   - **Base Escura:** `Raven Black` (`#0F0F12`) — Preto profundo de alto contraste.
   - **Estrutura Suave:** `Powder Blue` (`#B8DCED`) — Azul pastel para dados e divisórias.
   - **Acento de Alerta:** `Poppy Red` (`#FF1E27`) — Vermelho vibrante para telemetria, erros e botões críticos.
   - *Aplicação:* Dashboards de monitoramento industrial, NOCs e ferramentas de engenharia de software.

---

## 22. ESCALA MONUMENTAL E A MATRIZ SANDUÍCHE DE PROFUNDIDADE (PRINTS 525 AO 540 — @THIAGOR.DESIGNER)

### 22.1. Escala Monumental (Fim da Timidez Tipográfica — Prints 525-526)
- **Princípio:** O título de gancho (*hook*) não deve pedir licença nem se esconder no canto da tela. Ele ocupa de **50% a 70% da área da primeira dobra/cartaz**, configurado em caixa alta com peso Black/Heavy (ex: Inter Black, Bebas Neue, Montserrat ExtraBold).
- **Hierarquia Extrema:** Enquanto o título é monumental, o texto explicativo secundário é reduzido para um bloco compacto e cirúrgico no rodapé ou lateral. O cérebro processa o gancho em 50ms e só depois lê os detalhes.

### 22.2. A Matriz Sanduíche de Profundidade em 3 Camadas (Prints 527-540)
Elimina o layout amador de *"foto em cima, texto embaixo em caixas separadas"*. Transforma composições estáticas 2D em cenas com volume tridimensional percebido:

```
[ Camada 3: SUJEITO / PRIMEIRO PLANO ] -> Recorte de pessoa, produto ou objeto passando NA FRENTE
[ Camada 2: TIPOGRAFIA MONUMENTAL     ] -> Título principal gigante posicionado NO MEIO
[ Camada 1: FUNDO / AMBIENTE          ] -> Textura, gradiente suave ou cor sólida NA BASE
```

- **Regra de Oclusão Sutil:** O sujeito em primeiro plano cobre apenas uma porção sutil da letra (curva de um "O", perna de um "R", ombro cortando a base da palavra), mantendo a palavra 100% legível por fechamento gestalt no cérebro do observador.
- **Projeção de Sombra Física:** Uma leve sombra direcional projetada pelo sujeito sobre a tipografia (Layer 3 sobre Layer 2) ancora os elementos e materializa a sensação de espaço físico real.
- **Aplicações no Ecossistema:** Capas de carrosséis e criativos de alta conversão no *Groom Go* (barbeiro cortando o logo), banners de monumentos no *Traço & Memória* (arquitetura colonial entrelaçada com a caligrafia histórica) e slides de impacto no *Sapiens Presentation Engine*.

---

## 23. ENGENHARIA DO VIDRO EM INTERFACES & CRIATIVOS (PRINTS 546 AO 560 — @THIAGOR.DESIGNER)

### 23.1. Os 4 Elementos Canônicos do Glassmorphism de Alta Fidelidade (Prints 553-556)
Para garantir que caixas e modais translúcidos tenham legibilidade máxima sem comprometer a foto de fundo:

1. **Painel Translúcido:** Superfície com opacidade sutil (`rgba(255, 255, 255, 0.08)` para Light Mode; `rgba(13, 13, 17, 0.65)` para Dark Mode).
2. **Desfoque de Fundo (*Backdrop Blur*):** Aplicação de desfoque de `12px` a `20px` sobre o conteúdo subjacente. Anula a poluição visual e garante contraste adequado para o texto em primeiro plano.
3. **Borda Fininha Lapidada:** Contorno de exatamente `1px` com transparência (`rgba(255, 255, 255, 0.15)` a `0.25`), simulando o chanfro óptico bisotado de uma chapa de vidro temperado.
4. **Sensação de Espessura:** Gradiente linear vertical sutil na opacidade do fundo, materializando sensação de massa física.

### 23.2. As 3 Variações do Vidro no Ecossistema
- **Vidro Fosco / Difuso (*Frosted Glass* — Prints 548-550):** Cria áreas de respiro sobre fotos densas para acomodação de tipografia e formulários de conversão.
- **Vidro Canelado / Fractal (*Fluted / Reeded Glass* — Prints 546, 559-560):** Listras de refração paralela que distorcem o fundo, conferindo mistério e elegância arquitetônica em criativos do *Beauty Studio Pro* e *Traço & Memória*.
- **Vidro Líquido (*Liquid Glass* — Prints 557-558):** Efeito de refração dinâmica e brilho especular inspirado no Apple visionOS para elementos de alta tecnologia.

### 23.3. Snippet Canônico em Tailwind CSS para Modais e Cards
```html
<!-- Card de Vidro Dark Premium para o Groom Go e Dashboards -->
<div class="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0D0D11]/70 p-6 shadow-2xl backdrop-blur-xl">
  <!-- Borda de luz lapidada no topo -->
  <div class="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
  <h3 class="text-xl font-bold text-white">Agendamento Confirmado</h3>
  <p class="mt-2 text-sm text-neutral-300">Seu horário na Groom Go está reservado.</p>
</div>
```


---

## 24. A MATRIZ DOS 6 EIXOS DE CONTRASTE VISUAL (PRINT 565 — @THIAGOR.DESIGNER)

O contraste profissional não se limita a colocar texto claro sobre fundo escuro. Um sistema visual coeso e de alto impacto articula **6 eixos combinatórios de contraste**, permitindo estabelecer hierarquia de leitura mesmo em paletas monocromáticas ou austeras:

1. **Contraste de Escala (*Scale*):** Oposição monumental vs. microscópico. Títulos principais de impacto (ex: `48px` a `72px`, `text-5xl` a `text-7xl`) contra metadados, chips e legendas utilitárias (`11px` a `13px`, `text-xs`). O olho reconhece instantaneamente a ordem de prioridade da informação sem esforço cognitivo.
2. **Contraste de Cor (*Color / Hue*):** Polaridade de matizes harmônicos ou temperaturas opostas (ex: azul marinho profundo `#002941` como base estável ancorado pelo coral náutico radiante `#FD6E6E` no elemento de ação/CTA).
3. **Contraste de Forma (*Shape / Style*):** Confronto deliberado entre superfícies ortogonais/rígidas (grades de tabelas, cartões retangulares, botões chanfrados) e elementos curvos/orgânicos (avatares circulares, badges em pílula, tipografia itálica expressiva).
4. **Contraste de Peso (*Weight*):** Diferenciação de massa física tipográfica e linearidade de traços. Títulos e números de KPI em `font-black` (peso 900) ou `font-extrabold` (peso 800) combinados com textos descritivos em `font-light` (peso 300) ou `font-normal` (peso 400).
5. **Contraste de Textura (*Texture*):** Coexistência entre áreas lisas e vetoriais e painéis com ruído tátil (*subtle grain noise*), vidro canelado (*fluted glass*) ou papel linho analógico, materializando profundidade háptica.
6. **Contraste de Luz (*Light / Value*):** Iluminação dramatizada, gradientes de oclusão de ambiente e sombras projetadas direcionais (`shadow-2xl` com dispersão física), separando o que está iluminado em primeiro plano do que repousa na penumbra do fundo.

> **Regra Áurea de Composição:** Toda tela ou cartão de conversão deve ativar pelo menos **3 dos 6 eixos de contraste simultaneamente** (ex: Escala + Peso + Luz) para garantir hierarquia instantânea e eliminar qualquer risco de visual plano ou monótono.

---

## 25. ATLAS CANÔNICO DOS MOVIMENTOS DE DESIGN PARA UI/UX & INTERFACES DIGITAIS (PRINTS 566 AO 580 — @THIAGOR.DESIGNER)

Para erradicar designs genéricos (*AI slop*) gerados sem identidade arquitetural, este atlas homologa os movimentos históricos universais de design, mapeando suas regras de grade, paleta, tipografia e diretrizes de implementação em software e dashboards:

### 25.1. Os 6 Movimentos Primários para Interfaces e Produtos Digitais
1. **Design Suíço / Swiss Style (*International Typographic Style* — Print 578):**
   - *Filosofia:* Clareza matemática absoluta, neutralidade objetiva e racionalismo sem adornos supérfluos.
   - *Grade & Layout:* Grid modular rígido (12 colunas matemáticas), alinhamento assimétrico à esquerda, margens generosas e ritmo vertical implacável.
   - *Tipografia:* Sem serifa pura com desenho grotesco ou neo-grotesco (Inter, Helvetica Now, Akzidenz-Grotesk).
   - *Paleta:* Preto (#0D0D11), Branco Puro (#FFFFFF), Cinzas de Arquitetura (#E5E7EB, #374151) e apenas 1 cor primária de destaque (ex: Vermelho Suíço `#E53E3E` ou Amarelo Ouro `#ECC94B`).
   - *Uso no Ecossistema:* Padrão mestre para dashboards corporativos do PRESERVA, interfaces SaaS B2B e documentação técnica.

2. **Bauhaus (Print 579):**
   - *Filosofia:* *"A forma segue a função"* (*Form follows function*). Eliminação de ornamentos que não possuam utilidade mecânica ou informacional.
   - *Grade & Layout:* Composição modular ancorada em formas geométricas puras (círculo, quadrado e triângulo).
   - *Paleta:* Cores primárias pigmentares puras (Vermelho `#DE3831`, Amarelo `#F3C012`, Azul `#1E40AF`) combinadas com fundo creme mineral (#F4F2EC) e preto industrial (#111111).
   - *Uso no Ecossistema:* Painéis executivos, blocos de navegação e infográficos analíticos.

3. **Brutalismo Digital (Print 580):**
   - *Filosofia:* Concreto aparente no software. Honestidade dos materiais digitais, rejeição a gradientes cosméticos "confortáveis" e celebração da estrutura crua.
   - *Grade & Layout:* Bordas duras e espessas (`border-2` ou `border-4` pretas ou de alto contraste), caixas sem arredondamento (`rounded-none`), layouts compactos e funcionais.
   - *Tipografia:* Monolítica, condensada e pesada (*Ultra Condensed Black* ou fontes monoespaçadas de terminal como JetBrains Mono).
   - *Paleta:* Amarelo de fita de isolamento/canteiro (`#FFD600`), Preto Puro (`#000000`), Cinza Concreto (`#808080`).
   - *Uso no Ecossistema:* Linhas de comando (CLI), interfaces de desenvolvedores, logs de auditoria e ferramentas operacionais de campo (*Field Service*).

4. **Minimalismo Racional (Print 576):**
   - *Filosofia:* *"Menos, porém melhor"* (Dieter Rams). Acomodação visual com 70% a 80% de espaço em branco (vácuo útil de respiro).
   - *Grade & Layout:* Elementos centrais flutuantes, ausência de divisores visíveis pesados, separação criada exclusivamente por espaçamento vertical (`py-16`, `gap-8`).
   - *Paleta:* Quase monocromática com microvariações de cinzas quentes e contrastes de texto elegantes.
   - *Uso no Ecossistema:* Landing pages de luxo, telas de boas-vindas do Groom Go e apresentações executivas do Sapiens.

5. **Material Design Dinâmico (Print 572):**
   - *Filosofia:* A metáfora do papel inteligente com propriedades físicas, massa e elevação geométrica no espaço tridimensional.
   - *Grade & Layout:* Camadas z-index estritas, sombras com dispersão difusa realista simulando luz superior, cards com cantos suavizados (`rounded-xl` a `rounded-2xl`).
   - *Uso no Ecossistema:* Aplicações móveis PWA/React Native (Groom Go App e Beauty Studio App).

6. **Cyberpunk & Y2K Aesthetic (Prints 568 e 575):**
   - *Filosofia:* *"High tech, low life"* e futurismo do milênio. Fusão de interfaces analógicas, HUDs táticos, cromo líquido e estéticas rave/synthwave.
   - *Grade & Layout:* Sobreposição de camadas técnicas com miras de precisão, cruzetas de canto (`+`), carimbos de data/hora ISO, linhas de escaneamento (*scanlines*) e códigos de barras.
   - *Paleta:* Fundo carvão fosco (`#0A0A0C`) cortado por neons elétricos de alta voltagem (Verde Ácido `#00FF66`, Ciano Cyber `#00F0FF`, Magenta Elétrico `#FF0055`).
   - *Uso no Ecossistema:* Dashboards de monitoramento de agentes autônomos, interfaces de inteligência artificial da Vespasiano Labs e capas de alta conversão.

### 25.2. Movimentos Gráficos de Apoio para Identidade e Capas
- **Construtivismo Russo (Print 566):** Diagonais cortantes em 45°, recortes fotomecânicos e paleta vermelho/preto/marfim para criativos de debate e história.
- **Pós-Modernismo & Grunge (Prints 567 e 573):** Tipografia rasgada, quebra deliberada da grade, texturas de fita adesiva e estética fanzine dos anos 90.
- **Vintage & Retrô (Prints 569 e 570):** Tipografia serigráfica gasta, retícula de jornal (*halftone*) e paletas terrosas para o projeto autoral *Traço & Memória*.
- **Psicodélico (Print 574):** Deformação tipográfica fluida em ondas e cores de saturação extrema para cartazes artísticos.
- **Flat Design (Print 571):** Vetorismo estrito bidimensional sem gradientes para sinalização universal de ícones.
- **Maximalismo (Print 577):** Densidade composicional orquestrada com múltiplos pontos de interesse para pôsteres cinematográficos.
