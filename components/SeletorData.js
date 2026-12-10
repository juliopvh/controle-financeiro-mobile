// SELETOR DE DATA (CALENDARIO)
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useState } from "react";
import { Modal, Pressable, View } from "react-native";

import { useAppContext } from "../contexts/AppContext";
import {
  capitalizar,
  diasNoMes,
  formatarData,
  formatarMesAno,
  inicioDoDia,
  inicioDoMes,
  paraData,
} from "../services/formato";
import { espaco, raio } from "../theme/tokens";
import Botao from "./Botao";
import Texto from "./Texto";

const DIAS_SEMANA = ["D", "S", "T", "Q", "Q", "S", "S"];

export default function SeletorData({ data, aoFechar, aoSelecionar }) {
  const { tema } = useAppContext();

  const hoje = new Date();
  const selecionada = paraData(data);

  const [mesVisivel, setMesVisivel] = useState(inicioDoMes(selecionada || hoje));

  const ano = mesVisivel.getFullYear();
  const mes = mesVisivel.getMonth();

  const primeiroDiaSemana = new Date(ano, mes, 1).getDay();
  const totalDias = diasNoMes(ano, mes);

  const podeAvancar =
    ano < hoje.getFullYear() || (ano === hoje.getFullYear() && mes < hoje.getMonth());

  const escolherDia = (dia) => {
    aoSelecionar(new Date(ano, mes, dia, 12, 0, 0));
    aoFechar();
  };

  const escolherRapido = (diasAtras) => {
    const destino = new Date();
    destino.setDate(destino.getDate() - diasAtras);
    destino.setHours(12, 0, 0, 0);

    aoSelecionar(destino);
    aoFechar();
  };

  const celulas = [];

  for (let i = 0; i < primeiroDiaSemana; i += 1) {
    celulas.push(null);
  }

  for (let dia = 1; dia <= totalDias; dia += 1) {
    celulas.push(dia);
  }

  return (
    <Modal visible transparent animationType="fade" onRequestClose={aoFechar}>
      <Pressable
        onPress={aoFechar}
        style={{
          flex: 1,
          backgroundColor: tema.overlay,
          justifyContent: "center",
          alignItems: "center",
          padding: espaco.lg,
        }}
      >
        <Pressable
          onPress={(evento) => evento.stopPropagation && evento.stopPropagation()}
          style={{
            width: "100%",
            maxWidth: 360,
            backgroundColor: tema.surface,
            borderRadius: raio.xl,
            padding: espaco.lg,
            borderWidth: 1,
            borderColor: tema.border,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: espaco.sm }}>
            <Pressable
              accessibilityLabel="Mês anterior"
              onPress={() =>
                setMesVisivel(new Date(ano, mes - 1, 1, 12, 0, 0))
              }
              hitSlop={8}
              style={{ width: 40, height: 40, alignItems: "center", justifyContent: "center" }}
            >
              <MaterialCommunityIcons name="chevron-left" size={26} color={tema.text} />
            </Pressable>

            <View style={{ flex: 1, alignItems: "center" }}>
              <Texto variante="corpoForte">
                {capitalizar(formatarMesAno(mesVisivel))}
              </Texto>
              {!!selecionada && (
                <Texto variante="micro" cor="subtitle" style={{ marginTop: 2 }}>
                  {formatarData(selecionada)}
                </Texto>
              )}
            </View>

            <Pressable
              accessibilityLabel="Próximo mês"
              disabled={!podeAvancar}
              onPress={() => setMesVisivel(new Date(ano, mes + 1, 1, 12, 0, 0))}
              hitSlop={8}
              style={{
                width: 40,
                height: 40,
                alignItems: "center",
                justifyContent: "center",
                opacity: podeAvancar ? 1 : 0.25,
              }}
            >
              <MaterialCommunityIcons name="chevron-right" size={26} color={tema.text} />
            </Pressable>
          </View>

          <View style={{ flexDirection: "row", marginBottom: 4 }}>
            {DIAS_SEMANA.map((rotulo, indice) => (
              <View key={indice} style={{ width: "14.2857%", alignItems: "center" }}>
                <Texto variante="micro" cor="subtitle">
                  {rotulo}
                </Texto>
              </View>
            ))}
          </View>

          <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
            {celulas.map((dia, indice) => {
              if (!dia) {
                return <View key={`vazio-${indice}`} style={{ width: "14.2857%", height: 42 }} />;
              }

              const dataCelula = new Date(ano, mes, dia, 12, 0, 0);
              const futuro = inicioDoDia(dataCelula) > inicioDoDia(hoje);
              const ativo =
                !!selecionada &&
                selecionada.getDate() === dia &&
                selecionada.getMonth() === mes &&
                selecionada.getFullYear() === ano;

              const ehHoje =
                hoje.getDate() === dia &&
                hoje.getMonth() === mes &&
                hoje.getFullYear() === ano;

              return (
                <View key={dia} style={{ width: "14.2857%", height: 42, padding: 2 }}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: ativo, disabled: futuro }}
                    disabled={futuro}
                    onPress={() => escolherDia(dia)}
                    style={({ pressed }) => [
                      {
                        flex: 1,
                        alignItems: "center",
                        justifyContent: "center",
                        borderRadius: 21,
                        backgroundColor: ativo ? tema.accent : "transparent",
                        borderWidth: ehHoje && !ativo ? 1 : 0,
                        borderColor: tema.accent,
                        opacity: futuro ? 0.2 : pressed ? 0.6 : 1,
                      },
                    ]}
                  >
                    <Texto
                      variante="legendaForte"
                      style={{ color: ativo ? tema.accentText : tema.text }}
                    >
                      {dia}
                    </Texto>
                  </Pressable>
                </View>
              );
            })}
          </View>

          <View style={{ flexDirection: "row", gap: espaco.sm, marginTop: espaco.md }}>
            <Botao
              titulo="Hoje"
              variante="neutro"
              tamanho="pequeno"
              style={{ flex: 1 }}
              aoPressionar={() => escolherRapido(0)}
            />
            <Botao
              titulo="Ontem"
              variante="neutro"
              tamanho="pequeno"
              style={{ flex: 1 }}
              aoPressionar={() => escolherRapido(1)}
            />
            <Botao
              titulo="Cancelar"
              variante="texto"
              tamanho="pequeno"
              style={{ flex: 1 }}
              aoPressionar={aoFechar}
            />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
