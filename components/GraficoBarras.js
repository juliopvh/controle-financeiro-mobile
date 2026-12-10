// GRAFICO DE BARRAS
// - modo padrao: receitas x despesas por mes
// - serieUnica: uma barra por item (usado no historico de uma categoria)
import { View } from "react-native";

import { useAppContext } from "../contexts/AppContext";
import { espaco } from "../theme/tokens";
import Texto from "./Texto";

export default function GraficoBarras({
  dados = [],
  altura = 140,
  mostrarLegenda = true,
  serieUnica = false,
  cor,
  larguraBarra = 9,
}) {
  const { tema } = useAppContext();

  const valorDe = (item) =>
    serieUnica ? Number(item.valor) || 0 : Math.max(item.receitas || 0, item.despesas || 0);

  const maximo = Math.max(1, ...dados.map(valorDe));

  const alturaBarra = (valor) => {
    if (!valor) {
      return 2;
    }

    return Math.max(4, (valor / maximo) * altura);
  };

  // Mes sem movimento vira um traco neutro em vez de uma barra colorida.
  const corBarra = (valor, corCheia) => (valor > 0 ? corCheia : tema.progressTrack);

  return (
    <View>
      {mostrarLegenda && !serieUnica && (
        <View
          style={{
            flexDirection: "row",
            gap: espaco.lg,
            justifyContent: "flex-end",
            marginBottom: espaco.md,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: tema.receita }} />
            <Texto variante="micro" cor="subtitle">
              Receitas
            </Texto>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: tema.despesa }} />
            <Texto variante="micro" cor="subtitle">
              Despesas
            </Texto>
          </View>
        </View>
      )}

      <View style={{ flexDirection: "row", alignItems: "flex-end" }}>
        {dados.map((item) => (
          <View key={item.chave || item.rotulo} style={{ flex: 1, alignItems: "center" }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "flex-end",
                justifyContent: "center",
                gap: 3,
                height: altura,
              }}
            >
              {serieUnica ? (
                <View
                  style={{
                    width: larguraBarra + 3,
                    height: alturaBarra(item.valor),
                    borderRadius: 3,
                    backgroundColor: corBarra(item.valor, cor || tema.accent),
                    opacity: item.atual === false ? 0.45 : 1,
                  }}
                />
              ) : (
                <>
                  <View
                    style={{
                      width: larguraBarra,
                      height: alturaBarra(item.receitas),
                      borderRadius: 3,
                      backgroundColor: corBarra(item.receitas, tema.receita),
                    }}
                  />
                  <View
                    style={{
                      width: larguraBarra,
                      height: alturaBarra(item.despesas),
                      borderRadius: 3,
                      backgroundColor: corBarra(item.despesas, tema.despesa),
                    }}
                  />
                </>
              )}
            </View>

            <Texto variante="micro" cor="subtitle" style={{ marginTop: espaco.sm }}>
              {item.rotulo}
            </Texto>
          </View>
        ))}
      </View>
    </View>
  );
}
