import {
  Inter_300Light,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
  useFonts,
} from "@expo-google-fonts/inter";
import { SQLiteProvider } from "expo-sqlite";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { Platform, UIManager } from "react-native";

import { AppProvider, useAppContext } from "../../contexts/AppContext";
import { AuthProvider, useAuth } from "../../contexts/AuthContext";
import { initializeDatabase } from "../../services/database";

// A splash nativa fica visivel ate o app ter conteudo. Sem isso, o Router
// tenta escondê-la uma unica vez, antes de existir tela, e ela pode ficar
// presa (tela preta com a logo) no Android.
SplashScreen.preventAutoHideAsync().catch(() => {});
SplashScreen.setOptions({ duration: 250, fade: true });

function AppStack() {
  const { tema } = useAppContext();
  const { usuario, carregando } = useAuth();

  // Esconde a splash quando a sessao terminou de carregar (a tela ja tem
  // o que mostrar: login ou inicio).
  useEffect(() => {
    if (!carregando) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [carregando]);

  if (carregando) {
    return null;
  }

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: tema.background },
          animation: "fade",
        }}
      >
        <Stack.Protected guard={!!usuario} redirectTo="login">
          <Stack.Screen name="index" />
          <Stack.Screen name="historico" />
          <Stack.Screen name="analises" />
          <Stack.Screen name="ajustes" />
          <Stack.Screen name="nova-transacao" options={{ animation: "slide_from_bottom" }} />
          <Stack.Screen name="transacao/[id]" options={{ animation: "slide_from_right" }} />
          <Stack.Screen name="categoria/[nome]" options={{ animation: "slide_from_right" }} />
        </Stack.Protected>

        <Stack.Protected guard={!usuario}>
          <Stack.Screen name="login" />
          <Stack.Screen name="cadastro" options={{ animation: "slide_from_right" }} />
        </Stack.Protected>

        {/* Publica: acessivel com ou sem sessao (usada tambem como URL da
            politica de privacidade na Play Store, na versao web). */}
        <Stack.Screen name="privacidade" options={{ presentation: "modal" }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  const [fontesCarregadas, erroFonte] = useFonts({
    Inter_300Light,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
  });

  useEffect(() => {
    if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
      UIManager.setLayoutAnimationEnabledExperimental(true);
    }
  }, []);

  // Rede de seguranca: se fontes ou sessao travarem, a splash sai mesmo
  // assim depois de alguns segundos (nunca fica presa).
  useEffect(() => {
    const limite = setTimeout(() => {
      SplashScreen.hideAsync().catch(() => {});
    }, 5000);

    return () => clearTimeout(limite);
  }, []);

  if (!fontesCarregadas && !erroFonte) {
    return null;
  }

  return (
    <SQLiteProvider
      databaseName="financas.db"
      onInit={initializeDatabase}
      onError={(erro) => console.error("Erro ao inicializar SQLite:", erro)}
    >
      <AuthProvider>
        <AppProvider>
          <AppStack />
        </AppProvider>
      </AuthProvider>
    </SQLiteProvider>
  );
}
