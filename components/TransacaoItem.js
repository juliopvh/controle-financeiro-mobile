// LINHA DE UMA TRANSACAO
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, View } from "react-native";

import { useAppContext } from "../contexts/AppContext";
import { formatarDataCurta } from "../services/formato";
import { espaco, raio } from "../theme/tokens";
import Dinheiro from "./Dinheiro";
import IconeCategoria from "./IconeCategoria";
import Texto from "./Texto";

export default function TransacaoItem({
  transacao,
  aoPressionar,
  aoPressionarLongo,
  mostrarData = true,
}) {
  const { tema } = useAppContext();

  const receita = transacao.tipo === "receita";
  const ignorada = !!transacao.ignorado;

  const valor = receita ? transacao.valor : -transacao.valor;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${transacao.descricao}, ${transacao.categoria}`}
      onPress={aoPressionar}
      onLongPress={aoPressionarLongo}
      delayLongPress={400}
      style={({ pressed }) => [
        {
          flexDirection: "row",
          alignItems: "center",
          gap: espaco.md,
          paddingVertical: espaco.sm + 2,
          paddingHorizontal: espaco.sm,
          borderRadius: raio.sm,
          backgroundColor: pressed ? tema.surfaceAlt : "transparent",
          opacity: ignorada ? 0.55 : 1,
        },
      ]}
    >
      <IconeCategoria categoria={transacao.categoria} tipo={transacao.tipo} tamanho={42} />

      <View style={{ flex: 1, minWidth: 0 }}>
        <Texto
          variante="corpoForte"
          numberOfLines={1}
          style={ignorada ? { textDecorationLine: "line-through" } : undefined}
        >
          {transacao.descricao}
        </Texto>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginTop: 1 }}>
          <Texto variante="legenda" cor="subtitle" numberOfLines={1} style={{ flexShrink: 1 }}>
            {transacao.categoria}
            {mostrarData ? ` · ${formatarDataCurta(transacao.data)}` : ""}
          </Texto>

          {ignorada && (
            <Texto variante="micro" cor="subtitle">
              · ignorada
            </Texto>
          )}

          {!!transacao.anotacao && (
            <MaterialCommunityIcons name="pencil-outline" size={12} color={tema.textMuted} />
          )}
        </View>
      </View>

      <Dinheiro
        valor={valor}
        sinal
        cor={receita && !ignorada ? tema.receita : tema.text}
        variante="corpoForte"
        style={{ marginLeft: espaco.sm }}
      />
    </Pressable>
  );
}
