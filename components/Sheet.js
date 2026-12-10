// PAINEL INFERIOR (BOTTOM SHEET)
import { Modal, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAppContext } from "../contexts/AppContext";
import { espaco, raio } from "../theme/tokens";
import Texto from "./Texto";

export default function Sheet({
  visivel,
  aoFechar,
  titulo,
  children,
  alturaMaxima = "85%",
}) {
  const { tema } = useAppContext();
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visivel}
      transparent
      animationType="slide"
      onRequestClose={aoFechar}
    >
      <View style={{ flex: 1, backgroundColor: tema.overlay, justifyContent: "flex-end" }}>
        <Pressable style={{ flex: 1 }} onPress={aoFechar} accessibilityLabel="Fechar" />

        <View
          style={{
            maxHeight: alturaMaxima,
            backgroundColor: tema.surface,
            borderTopLeftRadius: raio.xl,
            borderTopRightRadius: raio.xl,
            paddingBottom: insets.bottom + espaco.lg,
          }}
        >
          <View
            style={{
              alignSelf: "center",
              width: 42,
              height: 4,
              borderRadius: 2,
              backgroundColor: tema.border,
              marginTop: espaco.md,
              marginBottom: espaco.sm,
            }}
          />

          {titulo && (
            <Texto variante="secao" style={{ paddingHorizontal: espaco.xl, marginBottom: espaco.sm }}>
              {titulo}
            </Texto>
          )}

          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ padding: espaco.xl, paddingTop: espaco.md }}
          >
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
