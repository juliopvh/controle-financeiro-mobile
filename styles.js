//Style.js
import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  // TELA PRINCIPAL
  container: {
    flex: 1,
  },

  // CONTEÚDO
  conteudo: {
    flexGrow: 1,
    alignItems: "center",
    padding: 20,
    paddingTop: 24,
    paddingBottom: 32,
  },

  // CARTÃO
  cartao: {
    width: "100%",
    maxWidth: 560,
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
  },

  // TÍTULO
  titulo: {
    fontSize: 22,
    fontWeight: "700",
    textAlign: "left",
    letterSpacing: -0.3,
  },

  // SUBTÍTULO
  subtitulo: {
    fontSize: 15,
    textAlign: "center",
    marginTop: 6,
    marginBottom: 18,
  },

  // CAMPO DE NOME
  input: {
    width: "100%",
    borderWidth: 1,
    borderRadius: 12,
    padding: 13,
    fontSize: 14,
  },

  // SAUDAÇÃO
  boasVindas: {
    fontSize: 17,
    fontWeight: "600",
    textAlign: "center",
    marginVertical: 15,
  },

  // VISOR
  visor: {
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    marginBottom: 12,
  },

  rotulo: {
    fontSize: 12,
    fontWeight: "700",
  },

  numero: {
    fontSize: 42,
    fontWeight: "800",
    letterSpacing: -1.5,
  },

  // META
  linhaMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },

  barraFundo: {
    height: 10,
    borderRadius: 20,
    overflow: "hidden",
  },

  barraProgresso: {
    height: 10,
    borderRadius: 20,
  },

  textoProgresso: {
    textAlign: "center",
    marginTop: 8,
    marginBottom: 10,
  },

  // MENSAGENS
  mensagem: {
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 14,
  },

  dica: {
    textAlign: "center",
    marginBottom: 14,
  },

  // BOTÕES
  linhaBotoes: {
    width: "100%",
    flexDirection: "row",
    marginBottom: 10,
  },

  botao: {
    flex: 1,
    minHeight: 48,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  botaoMenos: {
    marginRight: 6,
  },

  botaoMais: {
    marginLeft: 6,
  },

  botaoZerar: {
    marginRight: 6,
  },

  botaoTema: {
    marginLeft: 6,
  },

  botaoDesabilitado: {
    opacity: 0.45,
  },

  textoBotao: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.2,
    textAlign: "center",
  },

  // DASHBOARD - SALDO
  saldoCartao: {
    width: "100%",
    maxWidth: 560,
    borderRadius: 20,
    padding: 22,
    marginBottom: 15,
    alignItems: "center",
    borderWidth: 1,
  },

  saldoRotulo: {
    fontSize: 14,
    marginBottom: 6,
  },

  saldoValor: {
    fontSize: 38,
    fontWeight: "800",
    letterSpacing: -1,
  },

  // RECEITAS x DESPESAS
  resumoLinha: {
    flexDirection: "row",
    width: "100%",
    maxWidth: 430,
    marginBottom: 15,
  },

  resumoCaixa: {
    flex: 1,
    borderRadius: 14,
    padding: 12,
    minWidth: 0,
  },

  resumoRotulo: {
    fontSize: 13,
    marginBottom: 4,
  },

  resumoValor: {
    fontSize: 17,
    fontWeight: "700",
  },

  // CHIPS (categorias e filtros)
  chipsLinha: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 15,
  },

  chip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
  },

  chipTexto: {
    fontWeight: "600",
  },

  // BUSCA
  busca: {
    width: "100%",
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },

  // TEXTO DE ESTADO VAZIO
  vazio: {
    textAlign: "center",
    marginTop: 40,
    marginBottom: 20,
  },

  // RODAPÉ
  rodape: {
    marginTop: 18,
    fontSize: 12,
    textAlign: "center",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 12,
  },
  pageContent: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
  },
  pagePadding: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 32,
  },
});
