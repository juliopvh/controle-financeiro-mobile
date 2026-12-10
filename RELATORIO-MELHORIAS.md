# Relatório: o que trazer do "Finans" para o "Meu Dinheiro"

Análise dos dois projetos da pasta `controle financeiro`:

- **Meu Dinheiro** (`controle-financeiro-mobile/`) — seu app: Expo SDK 58, React Native 0.88, expo-router, expo-sqlite, JavaScript, 4 temas.
- **Finans** (`app finceiro/finance-app/`) — app de referência: Expo SDK 51, TypeScript, styled-components, Open Finance (Pluggy/Belvo), Firebase, gráficos com Victory.

> Baseado apenas na leitura do código-fonte (não executei os apps). Não copie código sem revisar: o Finans é MIT (pode reutilizar mantendo o aviso de licença), mas as bibliotecas dele exigem versões antigas do Expo — as ideias são reaproveitáveis, a implementação não.

---

## 1. Panorama dos dois projetos

| | **Meu Dinheiro** (seu) | **Finans** (referência) |
|---|---|---|
| Tipo | Controle pessoal manual | Agregador Open Finance |
| Armazenamento | SQLite local (1 tabela) | Firebase Firestore + API Pluggy/Belvo |
| Login | Não tem | Google + biometria |
| Navegação | Stack (5 telas) | Stack + abas + bottom sheets |
| Design system | `colors.js` + `styles.js` (parcial) | Tema + tipografia + 40+ componentes |
| Gráficos | Barras de progresso | Donut/pizza interativo, barras comparativas |
| Escopo | Lançar receita/despesa, ver saldo e categorias | Contas, cartões, investimentos, faturas, histórico mensal, filtros, exportação |
| Pontos fortes | Simplicidade, offline, paleta coerente, 4 temas, web + mobile | Hierarquia visual, densidade de informação bem resolvida, padrões de interação |

---

## 2. Diagnóstico do seu app

### O que já está bom (não mexer na essência)

- **Escopo honesto**: um app pessoal, offline, sem login e sem servidor. Isso é uma vantagem — o Finans precisa de backend, contratos e credenciais para funcionar.
- **Paleta harmonizada e documentada** (`colors.js`): cada cor tem um significado e há quatro temas. Isso é mais do que a maioria dos apps de estudo tem.
- **Modelo simples e legível**: `services/database.js` bem comentado, queries parametrizadas (`?`), nada de SQL concatenado com input do usuário.
- **Acessibilidade básica** presente em vários pontos (`accessibilityRole`, `accessibilityState`, `adjustsFontSizeToFit`).
- **Funciona em web** (inclusive com `vercel.json` e configuração do SQLite WASM).

### O que trava a experiência hoje

**Fluxo e hierarquia**

1. A Home é um cartão de saldo + 3 botões do mesmo peso ("Nova transação", "Histórico", "Categorias") + um link de trocar tema. Falta uma **leitura** antes da **ação**: últimas transações, resumo do mês, categorias.
2. **Não existe o conceito de "mês"**. Tudo é acumulado de todos os tempos. Você não consegue responder "quanto gastei em julho?" — que é a pergunta central de um app financeiro.
3. A troca de tema fica na Home, no meio do conteúdo, competindo com as ações principais. Isso é configuração, não tarefa diária.
4. Não há abas inferiores; cada volta ao início é um `router.back()`.

**Lista de transações**

5. `components/TransacaoCard.js` mostra **dois botões ("Editar" e "Excluir") em cada item**. Isso polui a lista, aumenta a altura de cada linha e coloca uma ação destrutiva sempre visível. O padrão moderno é: tocar no item abre detalhes/edição; excluir fica no menu da tela de detalhe.
6. Cada transação ocupa um cartão inteiro; com 50 lançamentos a rolagem fica longa e o olho não encontra padrão.
7. A busca dispara uma query no SQLite **a cada tecla** (sem debounce), e o `setCarregando(true)` no `useFocusEffect` faz a lista inteira piscar toda vez que você volta para a tela.

**Formulário**

8. Ao editar, o valor aparece cru (`1234.5`) em vez de `1.234,50`; e **a data não é editável** — você não consegue corrigir um lançamento feito no dia errado.
9. Categorias são só texto; não há ícone nem cor, então a lista e os relatórios não têm âncora visual.
10. Não há campo de observação nem forma de marcar um lançamento como "ignorado" (ex.: transferência entre contas próprias que não é receita nem despesa).

**Design e código**

11. Tipografia padrão do sistema, sem escala definida (`fontSize` 12, 13, 14, 15, 16, 17, 22, 38, 42 espalhados).
12. Muitos `style={{...}}` inline criados a cada render; `styles.js` tem estilos mortos (`visor`, `numero`, `linhaMeta`, `barraFundo` de "meta", `botaoMenos`, `botaoMais`, `botaoZerar`, `botaoTema`) — sobras de uma versão anterior.
13. `app.json` define `"userInterfaceStyle": "light"`, mas o app tem temas escuros: o sistema não acompanha e a splash/status bar podem destoar.
14. Não há estados vazios ilustrados, skeleton, nem feedback de erro consistente (só `Alert` e texto vermelho).
15. "Limpar histórico" apaga tudo **sem desfazer**.
16. Sem backup/exportação: desinstalar = perder tudo. Sem TypeScript e sem testes.

---

## 3. O que o Finans faz melhor (e por quê)

| Ideia | Onde está no Finans | Por que funciona |
|---|---|---|
| **Navegação por mês** no título, com seletor de mês/ano | `components/MonthYearPicker`, `pages/Home/index.tsx` | Transforma o app de "extrato infinito" em "visão do mês", que é o modelo mental de finanças |
| **Esconder valores** (👁) em todas as telas | `components/Money`, `HideValuesAction` | Privacidade real: você abre o app no ônibus sem expor salário |
| **Item de lista como linha**, com ícone da categoria à esquerda e valor à direita | `components/TransactionListItem` + `CategoryIcon` | Lê-se em 1 segundo; a lista fica densa sem ficar confusa |
| **Ícone + cor por categoria** (24 despesas, 7 receitas) | `utils/category.ts` | Dá identidade, permite gráficos por cor e reconhecimento imediato |
| **Barras comparativas receita × despesa**, com excedente em vermelho | `components/HorizontalBar`, `SummarySection` | Mostra proporção sem precisar de gráfico complexo |
| **Donut interativo** com legenda e % | `components/TransactionPieChart` | Tocar na fatia filtra; a legenda mostra valores absolutos |
| **Seções com "Ver mais"** | `pages/Home/components/*` | Home informativa, não um menu de botões |
| **FAB com duas ações** (receita / despesa) | `components/ScreenFloatingButton` | Fluxo de criação a um toque, de qualquer lugar |
| **Bottom sheet** para categoria/carteira/filtros | `contexts/BottomSheetContext`, `CategoryPicker` | Evita telas cheias e é o padrão iOS/Android |
| **Filtros com contador no ícone** | `pages/Transactions/TransactionFilterSheet` | O usuário sabe que há filtro ativo sem abrir |
| **Histórico mensal paginado** com barras por mês e anos fixos no topo | `pages/History` | Dá sensação de evolução, não só de extrato |
| **Detalhe** separado da edição, com ações (editar/restaurar/remover) | `pages/TransactionDetail` | Protege contra edição acidental e organiza ações destrutivas |
| **Anotação e "ignorar transação"** | `models/transaction.ts` | Resolve transferências e gastos reembolsados sem distorcer o total |
| **Bloqueio biométrico** | `components/SecurityGuard` | Barreira mínima de privacidade sem criar conta |
| **Exportar transações (.json)** | `pages/Settings` | Backup e portabilidade |
| **Tipografia e espaçamento em tokens** | `theme/common.ts` (Inter, escala 10/12/14/16/24) | Consistência que se percebe mesmo sem saber nomear |

---

## 4. Viabilidade: o que vale trazer, em ordem de custo/benefício

### A. Alto impacto, esforço baixo (fazer primeiro)

| # | Melhoria | Esforço | Observação |
|---|---|---|---|
| A1 | **Filtro por mês** em todas as telas (título "Julho 2026" + seletor) | 1–2 dias | Maior ganho de produto do relatório. Exige queries por intervalo de datas |
| A2 | **Esconder valores** (👁 no header, estado no `AppContext`) | 2–4 h | Trivial e muito valorizado |
| A3 | **Categorias com ícone e cor** (mapa nome → ícone/cor, sem mudar o schema ainda) | 4–6 h | Base para lista e gráficos |
| A4 | **Redesenho da linha de transação**: ícone, descrição, categoria, valor à direita; toque abre detalhe/edição | 4–6 h | Remove os botões "Editar/Excluir" da lista |
| A5 | **Home em seções**: saldo do mês, barras receita × despesa, "Despesas por categoria", "Últimas transações" com "Ver mais" | 1–2 dias | Reaproveita dados que você já tem |
| A6 | **FAB "+" com escolha Receita/Despesa** | 3–4 h | Substitui o botão grande da Home |
| A7 | **Header com cor de marca + ações** (mês, olho, engrenagem) | 4–6 h | Muda a percepção visual do app inteiro |
| A8 | **Estados vazios e skeleton** (ícone + frase + CTA) | 3–4 h | Elimina a sensação de "tela quebrada" |
| A9 | **Pull-to-refresh** e feedback de toque nos botões | 2–3 h | |
| A10 | Mover **troca de tema** para uma tela de Ajustes; `userInterfaceStyle: "automatic"` | 2 h | Corrige incoerência do `app.json` |

### B. Médio impacto / esforço médio (segunda onda)

| # | Melhoria | Esforço | Observação |
|---|---|---|---|
| B1 | **Tela de Análises** com abas Despesas / Receitas / Evolução | 3–5 dias | Donut por categoria + lista ordenada + % |
| B2 | **Gráfico de evolução mensal** (6–12 meses) | 2–3 dias | Pode ser bars em SVG puro, sem Victory |
| B3 | **Filtros avançados** (categorias múltiplas, tipo, faixa de valor, período) em bottom sheet | 2–3 dias | Com contador no ícone |
| B4 | **Detalhe da transação** antes de editar, com ações | 1–2 dias | Inclui "Excluir" com confirmação |
| B5 | **Histórico mensal** agrupado por ano, com barras por mês | 2–3 dias | Tela nova, alto impacto visual |
| B6 | **Histórico por categoria** (evolução mês a mês) | 2 dias | "Quanto gastei com Alimentação em cada mês?" |
| B7 | **Anotação + ignorar transação** (migration no SQLite) | 1 dia | Corrige distorções nos totais |
| B8 | **Exportar .csv/.json** e importar backup | 1–2 dias | `expo-file-system` + `expo-sharing` |
| B9 | **Bloqueio biométrico** | 4–6 h | `expo-local-authentication` |
| B10 | **Undo ao apagar** (snackbar "Desfazer") | 4 h | Melhora muito a segurança percebida |

### C. Viável, mas para depois (mudança estrutural)

- **Contas/carteiras** (banco, dinheiro, cartão de crédito). O Finans é centrado nisso; no seu caso o ganho é separar "saldo em conta" de "fatura do cartão". Exige tabela `contas` + `conta_id` em transações e um seletor no formulário.
- **Transações recorrentes / contas fixas** (aluguel, assinaturas). Nem o Finans faz; seria um diferencial seu.
- **Orçamento por categoria** (meta mensal com barra de progresso). Seu `styles.js` já tem sobras de uma "meta" — a ideia estava no caminho. É o recurso que mais falta em apps pessoais.
- **TypeScript** de forma incremental (começar por `services/` e `constants/`), sem reescrever tudo.
- **Testes** das funções puras (`parseValor`, `formatarMoeda`, agregações).

### D. Não vale a pena copiar

- **Open Finance / Pluggy / Belvo / Firebase Auth**: exigem backend, credenciais, custo e complexidade jurídica. Seu app é local — manter assim.
- **styled-components + TypeScript + Victory** como base: reescreveria o app inteiro para ganhar pouco. Reimplemente os padrões com `StyleSheet`/`View`.
- **Paleta azul-petróleo + teal do Finans**: seu laranja `#EA580C` já é uma identidade. Copie a *estrutura*, não as cores.
- **Header escuro de largura total sobre conteúdo branco**: funciona no Finans porque o app é denso; no seu, mais leve, a barra colorida discreta combina melhor.

---

## 5. Design visual: proposta concreta

### 5.1 Tokens (criar `theme/tokens.js`)

**Tipografia** — Inter (já disponível em `@expo-google-fonts/inter`, como no Finans) ou system com pesos consistentes:

| Token | Tamanho / peso | Uso |
|---|---|---|
| `display` | 34 / 800, tabular-nums | Saldo principal |
| `title` | 22 / 700 | Título de tela |
| `section` | 16 / 700 | "Últimas transações" |
| `body` | 15 / 400 | Texto padrão |
| `bodyStrong` | 15 / 600 | Valores em linha |
| `caption` | 13 / 500 | Categoria, data |
| `micro` | 11 / 600, tracking +0.3 | Rótulos, badges |

**Espaçamento**: 4 / 8 / 12 / 16 / 20 / 24 / 32.
**Raios**: 10 (chip/input), 16 (card), 24 (sheet), 999 (pill).
**Cores** (manter a sua base):
- `accent` `#EA580C`; `accentSoft` `#FFF1E7` (claro) / `#2A1A10` (escuro) para fundos de ícone.
- `income` `#15803D`, `expense` `#DC2626`, `warning` `#B45309`.
- `text` / `textMuted` / `border` / `surface` já existem — só faltam nomes semânticos estáveis.
- **Regra**: cor só em totais, no sinal e no ícone. Em listas, valor em `text` com sinal explícito (`−R$ 84,20`). Vermelho em linha inteira cansa a vista.

### 5.2 Estrutura da nova Home

```
┌─ Header (accent) ──────────────────────────┐
│ Julho 2026 ▾            👁        ⚙        │
│ Saldo do mês                               │
│ R$ 2.430,00                                │
└────────────────────────────────────────────┘
  Receitas  ▇▇▇▇▇▇▇▇▇▇   R$ 6.200,00
  Despesas  ▇▇▇▇▇▇        R$ 3.770,00

  Despesas por categoria          Ver mais >
  (donut)  Alimentação 32% · Casa 24% · ...

  Últimas transações              Ver mais >
  (🛒) Mercado · Alimentação        −R$ 84,20
  (💼) Salário · Salário         +R$ 5.000,00
  (🚗) Uber · Transporte           −R$ 22,90

                                        ( + )
```

### 5.3 Nova linha de transação

- Altura ~64 px, sem borda entre itens (divider de 1 px opcional).
- Ícone 40 px em círculo com `categoria.cor + 12% de opacidade` e ícone na cor cheia.
- Coluna central: descrição (1 linha) + categoria · data (caption).
- Direita: valor alinhado, `tabular-nums`, sinal, cor só quando for total.
- Toque = detalhe; toque longo = menu rápido (editar/excluir).
- Swipe para excluir é opcional — exige `react-native-gesture-handler`.

### 5.4 Microinterações que valem o esforço

- Troca de mês com `LayoutAnimation` (`easeInEaseOut`) — o conteúdo "desliza" em vez de piscar.
- Feedback de `opacity: 0.6` no `press` de cards e chips.
- Skeleton de 3 linhas enquanto carrega, em vez de `ActivityIndicator` central.
- Snackbar de "Transação salva" / "Desfazer exclusão".

### 5.5 O que manter do seu design

- Fundos neutros, cartões com borda de 1 px e pouco/nenhum sombreado (combina com o estilo "flat" que você já tem).
- Os 4 temas: mantenha, mas como **opção em Ajustes** (Claro / Escuro / Automático / Roxo / Terminal). O "Terminal" é um diferencial divertido — só não deve ser o botão mais visível da Home.

---

## 6. Roadmap sugerido

### Fase 0 — Fundação visual (1–2 dias)
- [ ] `theme/tokens.js` (tipografia, espaçamento, raios, cores semânticas)
- [ ] Fonte Inter (ou definir a escala com a fonte do sistema)
- [ ] Componentes base: `Texto` (com `typography`), `Dinheiro` (com `hideValues`), `Cartao`, `Chip`, `Botao`, `TelaBase`
- [ ] Substituir estilos inline dos componentes atuais por esses tokens
- [ ] `app.json`: `userInterfaceStyle: "automatic"`
- [ ] Remover estilos mortos de `styles.js`

### Fase 1 — Navegação e Home (3–5 dias)
- [ ] Abas: Início · Histórico · Análises · Ajustes
- [ ] Estado global de `mesSelecionado` e `esconderValores`
- [ ] Seletor de mês/ano (modal)
- [ ] Header colorido com ações
- [ ] Nova Home em seções
- [ ] FAB com Receita/Despesa
- [ ] Tela de Ajustes (tema, esconder valores padrão, exportar, apagar tudo)

### Fase 2 — Lista e relatórios (4–6 dias)
- [ ] Nova linha de transação + tela de detalhe
- [ ] Categorias com ícone/cor
- [ ] Donut por categoria (Análises)
- [ ] Barras de evolução mensal
- [ ] Filtros em bottom sheet
- [ ] Busca com debounce + índices no SQLite

### Fase 3 — Dados avançados (1–2 semanas)
- [ ] Migration: `anotacao`, `ignorado`, `conta_id` (opcional), `categoria_id`
- [ ] Exportar/importar backup
- [ ] Biométrico
- [ ] Orçamento por categoria
- [ ] Recorrências

---

## 7. Decisões que dependem de você

1. **Categorias**: continuar com texto (`"Alimentação"`) ou migrar para ID + tabela de categorias? A migração habilita ícones, cores e renomear sem quebrar histórico. Recomendo migrar na Fase 3, com fallback por nome.
2. **Temas**: manter os 4 ou reduzir a Claro/Escuro/Automático e deixar Roxo/Terminal como "experimental"? Menos manutenção visual.
3. **Carteiras/contas**: o app é "saldo único" ou você quer separar banco, dinheiro e cartão? Isso muda o schema e a Home.
4. **Nuvem/backup**: continuar 100% local (recomendado) ou sincronizar? Se local, exportação de backup deixa de ser opcional.
5. **Idioma do código**: o projeto mistura português (telas, services) e inglês (tokens). Escolha um padrão para não crescer inconsistente.

---

## 8. Resumo em uma frase

Seu app tem o **produto** certo e a **base técnica** certa; o Finans tem a **camada de apresentação** certa. O caminho mais curto é: **mês + esconder valores + categorias com ícone + home em seções + lista sem botões**. Isso já muda a percepção do app sem tocar em Open Finance, backend ou reescrita.
