// BARRA DE ABAS INFERIOR
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { usePathname, useRouter } from "expo-router";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAppContext } from "../contexts/AppContext";
import { espaco } from "../theme/tokens";
import Texto from "./Texto";

const ABAS = [
  { rota: "/", rotulo: "Início", icone: "home-variant-outline", iconeAtivo: "home-variant" },
  { rota: "/historico", rotulo: "Histórico", icone: "text-box-outline", iconeAtivo: "text-box" },
  { rota: "/analises", rotulo: "Análises", icone: "chart-donut", iconeAtivo: "chart-donut" },
  { rota: "/ajustes", rotulo: "Ajustes", icone: "cog-outline", iconeAtivo: "cog" },
];

export const ALTURA_ABAS = 64;

export default function BarraAbas() {
  const { tema } = useAppContext();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const caminho = usePathname();

  return (
    <View
      style={{
        flexDirection: "row",
        backgroundColor: tema.surface,
        borderTopWidth: 1,
        borderTopColor: tema.border,
        paddingTop: espaco.sm,
        paddingBottom: Math.max(insets.bottom, espaco.sm),
      }}
    >
      {ABAS.map((aba) => {
        const ativo = caminho === aba.rota || (aba.rota === "/" && caminho === "");

        return (
          <Pressable
            key={aba.rota}
            accessibilityRole="tab"
            aria-selected={ativo}
            accessibilityState={{ selected: ativo }}
            onPress={() => router.replace(aba.rota)}
            style={({ pressed }) => [
              {
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                gap: 3,
                paddingVertical: 4,
                opacity: pressed ? 0.6 : 1,
              },
            ]}
          >
            <MaterialCommunityIcons
              name={ativo ? aba.iconeAtivo : aba.icone}
              size={24}
              color={ativo ? tema.accent : tema.subtitle}
            />
            <Texto
              variante="micro"
              style={{ color: ativo ? tema.accent : tema.subtitle, fontSize: 10 }}
            >
              {aba.rotulo}
            </Texto>
          </Pressable>
        );
      })}
    </View>
  );
}
