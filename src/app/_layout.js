import { SQLiteProvider } from "expo-sqlite";
import { Stack } from "expo-router";
import { AppProvider, useAppContext } from "../../contexts/AppContext";
import { initializeDatabase } from "../../services/database";

function AppStack() {
  const { tema } = useAppContext();

  return (
    <Stack
      screenOptions={{
        contentStyle: { backgroundColor: tema.background },
        headerStyle: { backgroundColor: tema.background },
        headerTintColor: tema.text,
        headerTitleStyle: { fontWeight: "700" },
        headerShadowVisible: false,
        animation: "fade",
      }}
    >
      <Stack.Screen name="index" options={{ title: "Meu Dinheiro" }} />
      <Stack.Screen name="nova-transacao" options={{ title: "Nova transação" }} />
      <Stack.Screen name="historico" options={{ title: "Histórico" }} />
      <Stack.Screen name="resumo" options={{ title: "Categorias" }} />
      <Stack.Screen name="transacao/[id]" options={{ title: "Editar transação" }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SQLiteProvider
      databaseName="financas.db"
      onInit={initializeDatabase}
      onError={(erro) => console.error("Erro ao inicializar SQLite:", erro)}
    >
      <AppProvider>
        <AppStack />
      </AppProvider>
    </SQLiteProvider>
  );
}
