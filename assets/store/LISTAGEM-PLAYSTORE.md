# Material da Play Store — Meu Dinheiro

> Este arquivo cobre os pontos de listagem e o preenchimento do Play Console.
> O gráfico de destaque pronto está em `assets/store/feature-graphic-1024x500.png`.
> O ícone 512×512 (base) está em `assets/store/icon-512.png` (cópia do ícone atual;
> confirme a qualidade antes do upload).

---

## 1) Textos da listagem (pt-BR)

**Título (≤30)**
Meu Dinheiro: gastos e metas

**Descrição curta (≤80)**
Controle gastos e receitas offline, com biometria, orçamento e backup.

**Descrição completa (≤4000)**
Meu Dinheiro é um controle financeiro pessoal simples, privado e 100% offline.

Organize suas receitas e despesas, acompanhe o saldo do mês e saiba para onde seu dinheiro está indo — sem criar conta em servidor, sem anúncios e sem depender de internet.

O que você pode fazer:
• Lançar receitas e despesas com categoria, data, anotação e opção de ignorar lançamentos.
• Ver o saldo do mês, receitas x despesas e o progresso do seu orçamento mensal.
• Analisar seus gastos por categoria e por evolução mensal.
• Filtrar por tipo, categoria, período e busca.
• Esconder valores na tela (privacidade ao usar em público).
• Proteger o acesso com conta local + senha e desbloqueio por biometria (digital/rosto), quando o aparelho suportar.
• Exportar e importar backup (.json) para não perder seus dados ao trocar de celular.
• Usar em 4 temas (claro, escuro, roxo e terminal) com modo automático.

Privacidade em primeiro lugar:
• Seus dados ficam apenas neste aparelho (armazenamento local). Nada é enviado para servidores.
• Sem anúncios e sem rastreamento.
• Você pode excluir sua conta e todos os lançamentos a qualquer momento em Ajustes → Conta → Excluir conta.

Observação: por ser offline, a exportação de backup é a forma recomendada de guardar seu histórico.

**Categoria:** Finanças  
**E-mail de contato:** (preencha com o e-mail real antes de publicar)  
**Política de privacidade (URL):** https://SEU-DOMINIO/privacidade  
  (publique a versão web do app — a rota `/privacidade` já existe — ou hospede a mesma página)

---

## 2) Imagens necessárias

- [x] Gráfico de destaque 1024×500: `assets/store/feature-graphic-1024x500.png` (gerado).
- [x] Ícone 512×512: `assets/store/icon-512.png` (base gerada; revisar).
- [ ] **Screenshots de celular (obrigatório, mínimo 2; recomendado 4–8), 16:9 vertical.**

### Como capturar os screenshots (faça no emulador/celular)
1. Rode o app com dados de exemplo (alguns lançamentos, orçamento definido).
2. Capture estas 4 telas (tema escuro fica ótimo com o gráfico de destaque):
   - Início (saldo do mês + orçamento + últimas transações)
   - Histórico (lista com filtros)
   - Análises (gráfico de rosca/barras por categoria)
   - Ajustes (mostrando "Esconder valores" e "Exportar/Excluir conta")
3. Tamanho recomendado: 1080×1920 (PNG). Sem barra de status poluída se possível.
4. Salve em `assets/store/screenshots/`.

---

## 3) Play Console — preenchimento (ponto a ponto)

### Configuração do app (Crescimento → Configuração do app)

**Política de privacidade**
- URL: a da rota `/privacidade` publicada (veja seção 1).

**Acesso ao app**
- "Todos ou algumas funcionalidades são restritas?" → **Sim** (exige login).
- Instrução para o avaliador (colar):  
  "O app usa contas locais, sem servidor. Na tela inicial toque em 'Criar conta', informe um nome, um e-mail qualquer (ex.: teste@exemplo.com) e uma senha com 6+ caracteres. Após criar, todos os recursos ficam acessíveis (lançamentos, análises, backup, biometria, exclusão de conta em Ajustes). Não há credencial externa."

**Anúncios**
- "O app contém anúncios?" → **Não**.

**Classificação de conteúdo (IARC)**
- Preencher o questionário com "Não" para violência, conteúdo sexual, linguagem imprópria, drogas, apostas, conteúdo gerado por usuários com interação, compartilhamento de localização etc.
- Categoria: app de utilidade/finanças pessoais. Resultado esperado: Livre.

**Público-alvo e conteúdo**
- Faixa etária: **13 anos ou mais** (não direcionado a crianças).
- "O app pode atrair crianças sem querer?" → **Não** (não é direcionado a crianças).

**Notícias**
- Não é app de notícias.

**Segurança de dados (Data Safety)**
- O app coleta ou compartilha dados exigidos? → **Não** coleta dados (dados ficam só no dispositivo).
- Dados criptografados em trânsito? → **N/A** (nenhum dado sai do aparelho). Marque de acordo com o formulário.
- Os usuários podem solicitar exclusão de dados? → **Sim**.
  - Método: dentro do app (Ajustes → Conta → Excluir conta) e pelo link da política.
  - URL de exclusão de dados: a mesma da política (`/privacidade`, seção "Como excluir seus dados").
- Sem anúncios, sem rastreamento.

**Recursos financeiros**
- O app oferece produtos/serviços financeiros? É controle pessoal (não empréstimo, não investimento, não carteira digital, não transferência de dinheiro). Responda **Não** às categorias reguladas (empréstimos pessoais, banco, cripto, trading). É uma ferramenta de registro/planejamento pessoal.

**Apps governamentais / saúde**: Não se aplica.

### Observações importantes
- Troque `EMAIL_CONTATO` em `src/app/privacidade.js` pelo seu e-mail real antes do build de produção.
- A URL de privacidade precisa estar pública no momento da análise (deploy da versão web no Vercel já publica `/privacidade`).
- Se a conta de desenvolvedor for pessoal e criada após 13/11/2023: será exigido teste fechado com **12 testadores por 14 dias contínuos** antes de pedir acesso à produção. Recrute 15–20 pessoas para ter folga.
