// ESTRUTURA DAS TELAS COM ABAS
import { View } from "react-native";

import { useAppContext } from "../contexts/AppContext";
import BarraAbas from "./BarraAbas";

export const ESPACO_ABAS = 84;

export default function TelaComAbas({ children, style }) {
  const { tema } = useAppContext();

  return (
    <View style={[{ flex: 1, backgroundColor: tema.background }, style]}>
      {children}
      <BarraAbas />
    </View>
  );
}
