import { DarkTheme, NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

// IMPORTANDO SQLITE
import * as SQLite from "expo-sqlite";
import { SQLiteProvider } from "expo-sqlite";

// IMPORTANDO INICIALIZAÇÃO DO BANCO
import { initializeDatabase } from "./services/database";

// IMPORTANDO AS TELAS
import HomeScreen from "./screens/HomeScreen";
import NovaTransacaoScreen from "./screens/NovaTransacaoScreen";
import ResumoScreen from "./screens/ResumoScreen";
import HistoricoScreen from "./screens/HistoricoScreen";
import EditarTransacaoScreen from "./screens/EditarTransacaoScreen";

// IMPORTANDO O CONTEXTO GLOBAL (TEMA E NOME)
import { AppProvider } from "./contexts/AppContext";

// CONFIGURAÇÃO DO SQLITE PARA WEB
// Executa antes de abrir o banco no navegador.
if (process.env.EXPO_OS === "web") {
  SQLite.configureWeb({});
}

// CRIANDO O NAVEGADOR
const Stack = createNativeStackNavigator();

// TEMA VISUAL DO NAVEGADOR
// Evita o flash claro (fundo padrão cinza-claro) entre a troca de telas.
const temaNavegador = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: "#0A0A0A",
    card: "#0A0A0A",
    text: "#FAFAFA",
    border: "#2E2E33",
    primary: "#EA580C",
    notification: "#DC2626",
  },
};

export default function App() {
  return (
    <SQLiteProvider
      databaseName="financas.db"
      onInit={initializeDatabase}
      onError={(erro) => {
        console.error("ERRO AO INICIALIZAR SQLITE:", erro);
      }}
    >
      <AppProvider>
        <NavigationContainer theme={temaNavegador}>
          <Stack.Navigator
            initialRouteName="Inicio"
            detachInactiveScreens={false}
            screenOptions={{
              headerStyle: {
                backgroundColor: "#0A0A0A",
              },

              headerTintColor: "#FAFAFA",

              headerTitleStyle: {
                fontWeight: "bold",
              },

              animation: "none",
              predictiveBackGestureEnabled: false,
            }}
          >
            {/* TELA INICIAL / DASHBOARD */}
            <Stack.Screen
              name="Inicio"
              component={HomeScreen}
              options={{
                title: "Meu Dinheiro",
              }}
            />

            {/* TELA DE NOVA TRANSAÇÃO */}
            <Stack.Screen
              name="NovaTransacao"
              component={NovaTransacaoScreen}
              options={{
                title: "Nova Transação",
              }}
            />

            {/* TELA DE HISTÓRICO */}
            <Stack.Screen
              name="Historico"
              component={HistoricoScreen}
              options={{
                title: "Histórico",
              }}
            />

            {/* TELA DE EDITAR */}
            <Stack.Screen
              name="EditarTransacao"
              component={EditarTransacaoScreen}
              options={{
                title: "Editar Transação",
              }}
            />

            {/* TELA DE RESUMO POR CATEGORIA */}
            <Stack.Screen
              name="Resumo"
              component={ResumoScreen}
              options={{
                title: "Resumo por Categoria",
              }}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </AppProvider>
    </SQLiteProvider>
  );
}
