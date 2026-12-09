import { useEffect, useState } from "react";
import { ScrollView, Text, View, Pressable } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { colors } from "../colors";
import { styles } from "../styles";
import { useAppContext } from "../contexts/AppContext";
import { atualizarTransacao, obterTransacao, salvarTransacao } from "../services/database";
import { parseValor } from "../services/formato";
import { categoriasPorTipo } from "../constants/categorias";
import CampoTexto from "./CampoTexto";
import MeuBotao from "./MeuBotao";
import SeletorTipo from "./SeletorTipo";

export default function TransacaoForm({ transacao, modoEdicao = false }) {
  const db = useSQLiteContext();
  const router = useRouter();
  const { tema } = useAppContext();
  const [tipo, setTipo] = useState(transacao?.tipo ?? "despesa");
  const [descricao, setDescricao] = useState(transacao?.descricao ?? "");
  const [valor, setValor] = useState(transacao ? String(transacao.valor) : "");
  const [categoria, setCategoria] = useState(
    transacao?.categoria ?? categoriasPorTipo("despesa")[0],
  );
  const [mensagem, setMensagem] = useState("");
  const [salvando, setSalvando] = useState(false);
  const categorias = categoriasPorTipo(tipo);

  const salvar = async () => {
    setMensagem("");
    const valorNumero = parseValor(valor);
    if (!descricao.trim()) return setMensagem("Informe uma descrição.");
    if (!Number.isFinite(valorNumero) || valorNumero <= 0)
      return setMensagem("Informe um valor maior que zero.");
    if (!categoria) return setMensagem("Escolha uma categoria.");

    setSalvando(true);
    try {
      const dados = {
        descricao: descricao.trim(),
        valor: valorNumero,
        tipo,
        categoria,
        data: transacao?.data ?? new Date().toISOString(),
      };
      if (modoEdicao) await atualizarTransacao(db, transacao.id, dados);
      else await salvarTransacao(db, dados);
      router.back();
    } catch (erro) {
      console.error("Erro ao salvar transação:", erro);
      setMensagem("Não foi possível salvar a transação.");
    } finally {
      setSalvando(false);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={[styles.pagePadding, { backgroundColor: tema.background }]}
      keyboardShouldPersistTaps="handled"
    >
      <View style={[styles.pageContent, styles.cartao, { backgroundColor: tema.surface, borderColor: tema.border }]}>
        <Text style={[styles.subtitulo, { color: tema.subtitle, textAlign: "left", marginBottom: 20 }]}>
          {modoEdicao ? "Atualize os dados da transação." : "Registre uma receita ou despesa."}
        </Text>
        <SeletorTipo
          tipo={tipo}
          tema={tema}
          aoAlterar={(novoTipo) => {
            setTipo(novoTipo);
            const opcoes = categoriasPorTipo(novoTipo);
            if (!opcoes.includes(categoria)) setCategoria(opcoes[0]);
          }}
        />
        <CampoTexto titulo="Valor" valor={valor} aoAlterar={setValor} placeholder="R$ 0,00" keyboardType="decimal-pad" tema={tema} />
        <CampoTexto titulo="Descrição" valor={descricao} aoAlterar={setDescricao} placeholder="Ex.: Mercado, salário" tema={tema} returnKeyType="done" />
        <Text style={[styles.sectionTitle, { color: tema.text }]}>Categoria</Text>
        <View style={styles.chipsLinha}>
          {categorias.map((item) => {
            const ativo = item === categoria;
            const cor = tipo === "receita" ? colors.receita : colors.despesa;
            return (
              <Pressable
                key={item}
                accessibilityRole="button"
                accessibilityState={{ selected: ativo }}
                onPress={() => setCategoria(item)}
                style={[styles.chip, { borderColor: ativo ? cor : tema.border, backgroundColor: ativo ? cor : tema.inputBackground }]}
              >
                <Text style={[styles.chipTexto, { color: ativo ? "#FFFFFF" : tema.text }]}>{item}</Text>
              </Pressable>
            );
          })}
        </View>
        {!!mensagem && <Text accessibilityRole="alert" style={{ color: colors.danger, marginBottom: 14 }}>{mensagem}</Text>}
        <MeuBotao titulo={salvando ? "Salvando..." : modoEdicao ? "Salvar alterações" : "Salvar transação"} cor={tema.accent} corTexto={tema.accentText} onPress={salvar} disabled={salvando} />
      </View>
    </ScrollView>
  );
}

export function EditarTransacaoForm() {
  const { id } = useLocalSearchParams();
  const db = useSQLiteContext();
  const [transacao, setTransacao] = useState(null);
  const [erro, setErro] = useState(false);

  useEffect(() => {
    let ativo = true;
    obterTransacao(db, Number(id))
      .then((registro) => {
        if (ativo) setTransacao(registro);
      })
      .catch(() => {
        if (ativo) setErro(true);
      });
    return () => { ativo = false; };
  }, [db, id]);

  const { tema } = useAppContext();
  if (transacao) return <TransacaoForm transacao={transacao} modoEdicao />;
  return <View style={[styles.container, styles.pagePadding, { backgroundColor: tema.background }]}><Text style={{ color: tema.subtitle }}>{erro ? "Não foi possível carregar a transação." : "Carregando transação..."}</Text></View>;
}
