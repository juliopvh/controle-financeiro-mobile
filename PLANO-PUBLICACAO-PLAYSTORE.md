# Plano de Ação — Publicação do "Meu Dinheiro" na Play Store

> Gerado em 14/12/2026 a partir de análise do código-fonte, `app.json`, `eas.json`,
> `expo-doctor` (19/20), `expo lint` (limpo) e das exigências vigentes da Play Console.

---

## 0. Diagnóstico atual (o que já está pronto)

| Item | Status |
|---|---|
| Target API 36 (Android 16) — exigido pela Play a partir de 31/08/2026 | ✅ Expo SDK 58 já compila com `targetSdkVersion` 36 |
| `eas.json` com perfil `production` (AAB + `autoIncrement`) e `projectId` | ✅ |
| Assinatura: EAS gera e guarda o keystore no primeiro build | ✅ (fazer backup depois) |
| Contas locais: hash SHA-256 com salt + pepper no SecureStore, biometria, troca de senha | ✅ |
| SQLite: migrations aditivas, isolamento por `usuario_id`, índices | ✅ |
| Backup exportar/importar (.json) | ✅ |
| 4 temas, esconder valores, orçamento mensal, `userInterfaceStyle: automatic` | ✅ |
| `expo lint` sem erros; git limpo em `main` | ✅ |

### Lacunas encontradas (o plano abaixo resolve todas)

1. **Sem política de privacidade** — obrigatória para todo app na Play.
2. **Sem exclusão de conta** — o app permite criar conta (local), então a Play exige
   exclusão de conta dentro do app + link web para solicitação de exclusão de dados.
   Hoje existe só "Apagar meus dados" (transações) e "Sair da conta" (logout).
3. **4 pacotes desatualizados** (`expo-doctor`): `expo`, `expo-router`, `expo-file-system`, `expo-sqlite`.
4. **Sem material de listagem**: gráfico de destaque 1024×500 e screenshots ainda não existem como artefatos.
5. **Play Console não configurado** (formulários de conteúdo, classificação, acesso ao app, testes).

---

## Fase 1 — Ajustes no código (2–3 dias)

### 1.1 Alinhar dependências com o SDK
```bash
npx expo install --fix
npx expo-doctor          # deve passar 20/20
```
*(No Windows com política de execução restrita: usar `cmd /c npx expo install --fix`.)*

### 1.2 Exclusão de conta dentro do app [BLOQUEIO DE POLÍTICA]
- Em `screens/AjustesScreen.js`, no cartão "Conta", adicionar **"Excluir conta"** (variante `texto`, vermelha):
  - Confirmação com senha (reaproveitar `verificarSenha` de `services/auth.js`).
  - Fluxo: `limparTransacoes(db, usuarioId)` → `DELETE FROM usuarios WHERE id = ?` →
    `apagarChave("md_biometria_<id>")` → `sair()`.
  - Adicionar função `excluirUsuario(db, id)` em `services/database.js`
    (ou ampliar `limparTransacoes` num novo `excluirConta`).
  - Mensagem clara: "Esta ação apaga sua conta e todos os lançamentos deste aparelho."
- O fluxo "esqueci minha senha + sem biometria" continua coberto porque a conta é local:
  basta criar outra. Documentar isso na mensagem de confirmação.

### 1.3 Página web de privacidade + exclusão de dados [BLOQUEIO DE POLÍTICA]
- Criar `privacidade.html` (ou rota na versão web que já existe no Vercel) com:
  - Quais dados o app armazena: nome, e-mail, hash da senha e lançamentos — **apenas no aparelho** (SQLite + SecureStore).
  - Nenhum dado é enviado a servidores; sem anúncios; sem rastreamento.
  - Como excluir: Ajustes → "Excluir conta" (apaga tudo) ou desinstalar o app.
  - E-mail de contato.
- A URL dessa página será usada em: Política de privacidade, Formulário de segurança de dados
  e Link de exclusão de dados no Play Console.

### 1.4 Limpezas finais
- [ ] Remover o `console.error` dos caminhos de erro que possam vazar dados sensíveis em logs de release (manter os de fluxo esperado é aceitável).
- [ ] Testar o app com a bateria de casos abaixo (Fase 4) e corrigir o que aparecer.

---

## Fase 2 — Material da listagem da loja (1–2 dias, paralelo à Fase 1)

### Textos (pt-BR como idioma padrão)
- [ ] **Título** (≤30): `Meu Dinheiro: gastos e orçamento`
- [ ] **Descrição curta** (≤80): ex. "Controle seus gastos e receitas offline, com biometria e backup."
- [ ] **Descrição completa** (≤4000): recursos (contas locais, biometria, esconder valores, orçamento,
      gráficos, backup .json, 4 temas), reforçando que funciona 100% offline.

### Imagens
- [ ] **Ícone 512×512 PNG** (gerar a partir de `assets/icon.png`).
- [ ] **Gráfico de destaque 1024×500** (JPG/PNG, sem transparência) — não existe hoje; criar em Canva/Figma.
- [ ] **≥2 screenshots de celular** (recomendado 4–8), 1080×1920 ou superior, 9:16.
      Sugeridos: Início com saldo/orçamento, Histórico, Análises (gráfico de rosca), Ajustes.
- [ ] **Screenshots de tablet 7" e 10"** (recomendados — `supportsTablet: true`).

---

## Fase 3 — Build de produção (1 dia)

```bash
eas build --profile production --platform android
```
- [ ] No primeiro build, o EAS cria o keystore. Depois, **fazer backup das credenciais**:
      `eas credentials` → baixar/certificar-se de ter o .keystore e senhas guardados
      (perder isso impede atualizações futuras do app).
- [ ] O `versionCode` é incrementado automaticamente (`autoIncrement: true`, já em 5).
- [ ] Confirmar que a saída é `.aab` (padrão do perfil production).
- [ ] Fazer o download do AAB.

Opcional (recomendado): testar o AAB localmente via `bundletool` ou instalar direto em
um aparelho antes de subir para a Play.

---

## Fase 4 — Testes antes de subir (1–2 dias)

- [ ] Cadastro, login com senha, login por biometria, "esqueci minha senha" por biometria.
- [ ] Troca de senha (via senha e via biometria).
- [ ] Excluir conta (novo fluxo da 1.2) e verificar que nada sobra no banco.
- [ ] CRUD de transações; ignorar transação; busca; filtros; seletor de mês.
- [ ] Exportar → limpar dados → importar (backup íntegro).
- [ ] Modo escuro, os 4 temas, esconder valores.
- [ ] **Edge-to-edge** em Android 15/16 (barra de status e navegação não sobrepõem conteúdo).
- [ ] Rotação/bloqueio de orientação, telas pequenas e grandes.
- [ ] Sem rede: tudo continua funcionando (app é offline).
- [ ] Desinstalar e reinstalar: cadastro novo limpo, sem resíduos.

---

## Fase 5 — Play Console (1–2 dias de formulários)

> Pré-requisito: conta de desenvolvedor (taxa única de US$ 25) + verificação de identidade/dispositivo.

Criar o app (pacote `com.juliopvh.meudinheiro`) e completar **Crescimento → Configuração do app**:

- [ ] **Política de privacidade**: URL da página da Fase 1.3.
- [ ] **Acesso ao app**: instrução para o avaliador — "O app usa contas locais. Toque em 'Criar conta',
      preencha nome/e-mail/senha (mín. 6 caracteres) e todos os recursos ficam acessíveis."
      *(Não há servidor; nenhuma credencial real pode ser entregue — a instrução de criação basta.)*
- [ ] **Anúncios**: sem anúncios.
- [ ] **Classificação de conteúdo (IARC)**: questionário — nada de violência, conteúdo adulto, apostas etc.
- [ ] **Público-alvo**: 13+ (ou 18+), **não** direcionado a crianças → não ativa requisitos extras.
- [ ] **Recursos financeiros**: declarar **nenhum** (o app não empresta, não transfere, não negocia —
      é controle pessoal; não cai nas declarações de empréstimos/carteira).
- [ ] **Segurança de dados (Data Safety)**: 
      - Nenhum dado coletado/compartilhado fora do aparelho;
      - sem criptografia em trânsito a declarar (nada trafega);
      - link de exclusão de dados = página da Fase 1.3.
- [ ] **Exclusão de conta**: preencher com o link web + marcar que a exclusão existe no app.
- [ ] **Países**: Brasil (e outros que quiser). **Idioma padrão**: pt-BR.

### Listagem da loja
- [ ] Subir textos e imagens da Fase 2; categoria **Finanças**; e-mail de contato obrigatório.

---

## Fase 6 — Testes na Play [bloqueio se a conta for pessoal e nova]

**Se a conta de desenvolvedor foi criada depois de 13/11/2023**, é obrigatório:

1. [ ] Subir o AAB em **Teste interno** (grupo de até 100 e-mails) e validar o app de verdade da Play.
2. [ ] Criar **Teste fechado** com e-mail por lista/Google Groups e recrutar **no mínimo 12 testadores**.
3. [ ] Manter os 12+ testadores **com participação contínua por 14 dias** (opt-in sem interrupção).
4. [ ] Coletar feedback (canal definido: e-mail/WhatsApp/grupo) e corrigir problemas.
5. [ ] **Solicitar acesso à produção** no Painel respondendo: sobre o teste fechado (engajamento,
       feedback), sobre o app (público, proposta de valor, faixa de instalações) e prontidão.
       A revisão leva ~7 dias.

**Se a conta for antiga (antes de 13/11/2023)**, a Fase 6 se resume ao teste interno (boa prática) —
o requisito de 12×14 dias não se aplica.

---

## Fase 7 — Publicação (1 dia)

- [ ] Subir o AAB (final da closed test ou produção) com notas de versão.
- [ ] Primeiro rollout: usar **liberação em fases** (ex.: 20%) é opcional; para app novo,
      publicar 100% é comum. Monitorar **Android Vitals** (crashes/ANRs) e o **relatório de pré-lançamento**.
- [ ] Responder avaliações e feedbacks dos primeiros dias.

---

## Pós-lançamento (não bloqueia, mas planejar)

- **OTA updates**: `eas update` para correções JS sem nova versão (configurar canais).
- **Crash reporting**: `@sentry/react-native` ou similar (o app hoje só tem `console.error`).
- **Testes automatizados** das funções puras (`services/formato.js`, `services/backupFormato.js`).
- **expo-sharing**: trocar o compartilhamento de backup por texto (`Share.share`) pelo
  compartilhamento de arquivo real (.json) — melhora a experiência no Android.
- **Revisar README.md** (está com codificação binária/UTF-16, não abre como texto).

---

## Cronograma resumido

| Semana | O que acontece |
|---|---|
| 1 | Fases 1–3: código (exclusão de conta), página de privacidade, materiais, build AAB, Fase 4 de testes |
| 2 | Fase 5: Play Console + listagem; subir para teste interno → teste fechado com 12+ testadores |
| 2–3 | 14 dias de teste fechado contínuo (pode fazer o teste interno/feedback em paralelo) |
| 4 | Solicitar acesso à produção → revisão (~7 dias) → publicar |

**Prazo total estimado: ~4–5 semanas** (o gargalo é o requisito de 12 testadores × 14 dias da Play, que é lei se a conta for nova).

---

## Riscos e mitigação

| Risco | Impacto | Mitigação |
|---|---|---|
| Recrutar 12 testadores reais que fiquem 14 dias | Bloqueia produção | Recrutar 15–20 para folga; grupo de WhatsApp; instruções claras de como testar |
| Recusa na política de exclusão de conta | Bloqueia produção | Implementar a 1.2 exatamente como descrito + link web; a exclusão no app é o que a política pede |
| Perder o keystore | Permanente (impossibilita atualizar) | Backup das credenciais EAS logo após o primeiro build |
| Rejeição por "acesso ao app" | Atraso de dias | Instrução de criação de conta local no formulário de acesso |
| Bug de edge-to-edge em Android 15/16 | Rejeição por qualidade | Teste dedicado na Fase 4 em aparelho com Android 15+ |
