// SELETOR DE MES/ANO
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useState } from "react";
import { Modal, Pressable, View } from "react-native";

import { useAppContext } from "../contexts/AppContext";
import { formatarMesAno, inicioDoMes, paraData } from "../services/formato";
import { espaco, raio } from "../theme/tokens";
import Texto from "./Texto";

const MESES_CURTOS = [
  "Jan",
  "Fev",
  "Mar",
  "Abr",
  "Mai",
  "Jun",
  "Jul",
  "Ago",
  "Set",
  "Out",
  "Nov",
  "Dez",
];

export default function SeletorMes({ aoFechar, aoSelecionar }) {
  const { tema, mes } = useAppContext();
  const hoje = new Date();

  const mesSelecionado = paraData(mes) || new Date();

  const [anoExibido, setAnoExibido] = useState(mesSelecionado.getFullYear());

  const escolher = (indice) => {
    aoSelecionar(inicioDoMes(new Date(anoExibido, indice, 1, 12)));
    aoFechar();
  };

  return (
    <Modal visible transparent animationType="fade" onRequestClose={aoFechar}>
      <Pressable
        onPress={aoFechar}
        style={{
          flex: 1,
          backgroundColor: tema.overlay,
          justifyContent: "center",
          alignItems: "center",
          padding: espaco.xl,
        }}
      >
        <Pressable
          onPress={(evento) => evento.stopPropagation && evento.stopPropagation()}
          style={{
            width: "100%",
            maxWidth: 340,
            backgroundColor: tema.surface,
            borderRadius: raio.xl,
            padding: espaco.xl,
            borderWidth: 1,
            borderColor: tema.border,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: espaco.lg }}>
            <Pressable
              accessibilityLabel="Ano anterior"
              onPress={() => setAnoExibido((ano) => ano - 1)}
              hitSlop={8}
              style={{ width: 40, height: 40, alignItems: "center", justifyContent: "center" }}
            >
              <MaterialCommunityIcons name="chevron-left" size={26} color={tema.text} />
            </Pressable>

            <Texto variante="secao" style={{ flex: 1, textAlign: "center" }}>
              {anoExibido}
            </Texto>

            <Pressable
              accessibilityLabel="Próximo ano"
              disabled={anoExibido >= hoje.getFullYear()}
              onPress={() => setAnoExibido((ano) => ano + 1)}
              hitSlop={8}
              style={{
                width: 40,
                height: 40,
                alignItems: "center",
                justifyContent: "center",
                opacity: anoExibido >= hoje.getFullYear() ? 0.25 : 1,
              }}
            >
              <MaterialCommunityIcons name="chevron-right" size={26} color={tema.text} />
            </Pressable>
          </View>

          <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
            {MESES_CURTOS.map((rotulo, indice) => {
              const futuro =
                anoExibido > hoje.getFullYear() ||
                (anoExibido === hoje.getFullYear() && indice > hoje.getMonth());

              const selecionado =
                mesSelecionado.getFullYear() === anoExibido &&
                mesSelecionado.getMonth() === indice;

              return (
                <View key={rotulo} style={{ width: "33.33%", padding: 4 }}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: selecionado, disabled: futuro }}
                    disabled={futuro}
                    onPress={() => escolher(indice)}
                    style={({ pressed }) => [
                      {
                        paddingVertical: espaco.md,
                        borderRadius: raio.sm,
                        alignItems: "center",
                        backgroundColor: selecionado ? tema.accent : tema.surfaceAlt,
                        borderWidth: 1,
                        borderColor: selecionado ? tema.accent : tema.border,
                        opacity: futuro ? 0.25 : pressed ? 0.7 : 1,
                      },
                    ]}
                  >
                    <Texto
                      variante="legendaForte"
                      style={{ color: selecionado ? tema.accentText : tema.text }}
                    >
                      {rotulo}
                    </Texto>
                  </Pressable>
                </View>
              );
            })}
          </View>

          <Texto
            variante="legenda"
            cor="subtitle"
            style={{ textAlign: "center", marginTop: espaco.md }}
          >
            {formatarMesAno(mesSelecionado)}
          </Texto>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
