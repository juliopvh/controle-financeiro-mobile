// ESTADO VAZIO
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { View } from "react-native";

import { useAppContext } from "../contexts/AppContext";
import { comAlfa } from "../utils/cor";
import { espaco, raio } from "../theme/tokens";
import Botao from "./Botao";
import Texto from "./Texto";

export default function EstadoVazio({
  icone = "inbox-outline",
  titulo,
  descricao,
  acaoTitulo,
  acaoIcone,
  aoAcao,
}) {
  const { tema } = useAppContext();

  return (
    <View style={{ alignItems: "center", paddingVertical: espaco.xxxl, paddingHorizontal: espaco.xl }}>
      <View
        style={{
          width: 64,
          height: 64,
          borderRadius: 32,
          backgroundColor: comAlfa(tema.accent, 0.12),
          alignItems: "center",
          justifyContent: "center",
          marginBottom: espaco.lg,
        }}
      >
        <MaterialCommunityIcons name={icone} size={30} color={tema.accent} />
      </View>

      <Texto variante="secao" style={{ textAlign: "center" }}>
        {titulo}
      </Texto>

      {!!descricao && (
        <Texto
          variante="legenda"
          cor="subtitle"
          style={{ textAlign: "center", marginTop: espaco.xs, maxWidth: 280 }}
        >
          {descricao}
        </Texto>
      )}

      {!!acaoTitulo && (
        <Botao
          titulo={acaoTitulo}
          icone={acaoIcone}
          variante="suave"
          tamanho="pequeno"
          aoPressionar={aoAcao}
          style={{ marginTop: espaco.lg, borderRadius: raio.pill, paddingHorizontal: espaco.xl }}
        />
      )}
    </View>
  );
}
