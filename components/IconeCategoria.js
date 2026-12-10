// ICONE CIRCULAR DE UMA CATEGORIA
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { View } from "react-native";

import { infoCategoria } from "../constants/categorias";
import { useAppContext } from "../contexts/AppContext";
import { comAlfa } from "../utils/cor";

export default function IconeCategoria({
  categoria,
  tipo = "despesa",
  tamanho = 42,
  style,
}) {
  const { tema } = useAppContext();

  // Pode receber o nome ou um objeto ja resolvido pela tela.
  const info =
    typeof categoria === "string"
      ? infoCategoria(categoria, tipo, tema)
      : categoria || infoCategoria(undefined, tipo, tema);

  const raio = tamanho / 2;

  return (
    <View
      style={[
        {
          width: tamanho,
          height: tamanho,
          borderRadius: raio,
          backgroundColor: comAlfa(info.cor, tema.escuro ? 0.2 : 0.14),
          alignItems: "center",
          justifyContent: "center",
        },
        style,
      ]}
    >
      <MaterialCommunityIcons
        name={info.icone}
        size={tamanho * 0.52}
        color={info.cor}
      />
    </View>
  );
}
