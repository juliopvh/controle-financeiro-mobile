// BOTAO FLUTUANTE COM ACOES EXPANSAVEIS
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useState } from "react";
import { LayoutAnimation, Pressable, View } from "react-native";

import { useAppContext } from "../contexts/AppContext";
import { espaco, raio, sombra } from "../theme/tokens";
import { corDoTexto } from "../utils/cor";
import Texto from "./Texto";

export default function FAB({ acoes = [], deslocamentoInferior = 92 }) {
  const { tema } = useAppContext();
  const [aberto, setAberto] = useState(false);

  const alternar = (proximo) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setAberto(proximo ?? !aberto);
  };

  const executar = (acao) => {
    alternar(false);
    if (acao.aoPressionar) {
      acao.aoPressionar();
    }
  };

  return (
    <>
      {aberto && (
        <Pressable
          accessibilityLabel="Fechar ações"
          onPress={() => alternar(false)}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: tema.overlay,
            opacity: 0.35,
          }}
        />
      )}

      <View
        style={{
          position: "absolute",
          right: espaco.xl,
          bottom: deslocamentoInferior,
          alignItems: "flex-end",
          gap: espaco.md,
        }}
        pointerEvents="box-none"
      >
        {aberto &&
          acoes.map((acao, indice) => (
            <View
              key={indice}
              style={{ flexDirection: "row", alignItems: "center", gap: espaco.md }}
            >
              <View
                style={{
                  backgroundColor: tema.surface,
                  paddingVertical: espaco.sm,
                  paddingHorizontal: espaco.md,
                  borderRadius: raio.pill,
                  borderWidth: 1,
                  borderColor: tema.border,
                }}
              >
                <Texto variante="legendaForte">{acao.rotulo}</Texto>
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={acao.rotulo}
                onPress={() => executar(acao)}
                style={({ pressed }) => [
                  {
                    width: 48,
                    height: 48,
                    borderRadius: 24,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: acao.cor || tema.accent,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <MaterialCommunityIcons
                  name={acao.icone}
                  size={22}
                  color={corDoTexto(acao.cor || tema.accent)}
                />
              </Pressable>
            </View>
          ))}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={aberto ? "Fechar" : "Nova transação"}
          onPress={() => alternar()}
          style={({ pressed }) => [
            {
              width: 58,
              height: 58,
              borderRadius: 29,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: tema.accent,
              opacity: pressed ? 0.85 : 1,
              ...sombra(tema.sombra, tema.escuro ? 0.45 : 0.2),
            },
          ]}
        >
          <MaterialCommunityIcons
            name={aberto ? "close" : "plus"}
            size={28}
            color={tema.accentText}
          />
        </Pressable>
      </View>
    </>
  );
}
