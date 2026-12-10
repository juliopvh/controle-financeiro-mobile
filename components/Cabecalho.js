// CABECALHO DAS TELAS
// Fundo na cor de marca, titulo grande, acoes e area extra (children).
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAppContext } from "../contexts/AppContext";
import { espaco, raio } from "../theme/tokens";
import { corDoTexto } from "../utils/cor";
import Texto from "./Texto";

function Acao({ acao, cor }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={acao.rotulo}
      onPress={acao.aoPressionar}
      hitSlop={8}
      style={({ pressed }) => [
        {
          width: 40,
          height: 40,
          borderRadius: 20,
          alignItems: "center",
          justifyContent: "center",
          opacity: pressed ? 0.6 : 1,
        },
      ]}
    >
      <MaterialCommunityIcons name={acao.icone} size={23} color={cor} />
      {!!acao.badge && (
        <View
          style={{
            position: "absolute",
            top: 3,
            right: 2,
            minWidth: 16,
            height: 16,
            paddingHorizontal: 4,
            borderRadius: 8,
            backgroundColor: cor,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Texto variante="micro" style={{ color: corDoTexto(cor), fontSize: 9 }}>
            {acao.badge}
          </Texto>
        </View>
      )}
    </Pressable>
  );
}

export default function Cabecalho({
  titulo,
  subtitulo,
  aoTituloPressionar,
  iconeTitulo,
  voltar = false,
  aoVoltar,
  acoes = [],
  children,
  style,
}) {
  const { tema } = useAppContext();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const corTexto = tema.accentText;

  const voltarAcao = () => {
    if (aoVoltar) {
      aoVoltar();
      return;
    }

    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  };

  const conteudoTitulo = (
    <>
      <Texto variante="titulo" style={{ color: corTexto }} numberOfLines={1}>
        {titulo}
      </Texto>
      {iconeTitulo && (
        <MaterialCommunityIcons name={iconeTitulo} size={22} color={corTexto} />
      )}
    </>
  );

  return (
    <View
      style={[
        {
          backgroundColor: tema.accent,
          paddingTop: insets.top + espaco.sm,
          paddingBottom: espaco.xl,
          paddingHorizontal: espaco.xl,
          borderBottomLeftRadius: raio.xl,
          borderBottomRightRadius: raio.xl,
        },
        style,
      ]}
    >
      <View style={{ flexDirection: "row", alignItems: "center", minHeight: 40 }}>
        {voltar && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Voltar"
            onPress={voltarAcao}
            hitSlop={8}
            style={({ pressed }) => [
              {
                width: 36,
                height: 36,
                marginRight: espaco.sm,
                marginLeft: -espaco.sm,
                alignItems: "center",
                justifyContent: "center",
                opacity: pressed ? 0.6 : 1,
              },
            ]}
          >
            <MaterialCommunityIcons name="chevron-left" size={28} color={corTexto} />
          </Pressable>
        )}

        <View style={{ flex: 1 }}>
          {subtitulo && (
            <Texto
              variante="micro"
              style={{ color: corTexto, opacity: 0.75, marginBottom: 2 }}
            >
              {subtitulo}
            </Texto>
          )}

          {aoTituloPressionar ? (
            <Pressable
              accessibilityRole="button"
              onPress={aoTituloPressionar}
              style={({ pressed }) => [
                {
                  flexDirection: "row",
                  alignItems: "center",
                  gap: espaco.xs,
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
            >
              {conteudoTitulo}
            </Pressable>
          ) : (
            <View style={{ flexDirection: "row", alignItems: "center", gap: espaco.xs }}>
              {conteudoTitulo}
            </View>
          )}
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", gap: espaco.xs }}>
          {acoes.filter((acao) => !acao.oculto).map((acao, indice) => (
            <Acao key={indice} acao={acao} cor={corTexto} />
          ))}
        </View>
      </View>

      {children && <View style={{ marginTop: espaco.md }}>{children}</View>}
    </View>
  );
}
