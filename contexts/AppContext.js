import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import AsyncStorage from "@react-native-async-storage/async-storage";

import { colors } from "../colors";

// CHAVE USADA PARA GUARDAR O TEMA ESCOLHIDO
const CHAVE_TEMA = "tema";

// TEMAS DISPONÍVEIS NO APP
export const TEMAS = ["light", "dark", "purpleTheme", "terminal"];

// NOME AMIGÁVEL DE CADA TEMA
export const NOMES_TEMAS = {
  light: "Claro",
  dark: "Escuro",
  purpleTheme: "Roxo",
  terminal: "Terminal",
};

// CRIANDO O CONTEXTO
const AppContext = createContext(null);

// PROVIDER DO APLICATIVO
export function AppProvider({ children }) {
  // ESTADO GLOBAL DO TEMA
  const [temaAtual, setTemaAtual] = useState("light");

  // ESTADO GLOBAL DO NOME
  const [nomeUsuario, setNomeUsuario] = useState("");

  // CARREGAR O TEMA SALVO AO ABRIR O APP
  useEffect(() => {
    const carregarTema = async () => {
      try {
        const salvo = await AsyncStorage.getItem(CHAVE_TEMA);

        if (salvo && TEMAS.includes(salvo)) {
          setTemaAtual(salvo);
        }
      } catch (erro) {
        console.error("Erro ao carregar o tema:", erro);
      }
    };

    carregarTema();
  }, []);

  // PALETA ATUAL
  const tema = colors[temaAtual] || colors.light;

  // PRÓXIMO TEMA DA SEQUÊNCIA (claro → escuro → roxo → terminal)
  const proximoTema = TEMAS[(TEMAS.indexOf(temaAtual) + 1) % TEMAS.length];

  // FUNÇÃO PARA TROCAR O TEMA E PERSISTIR A ESCOLHA
  const trocarTema = useCallback(() => {
    const proximo = TEMAS[(TEMAS.indexOf(temaAtual) + 1) % TEMAS.length];

    setTemaAtual(proximo);

    AsyncStorage.setItem(CHAVE_TEMA, proximo).catch((erro) =>
      console.error("Erro ao salvar o tema:", erro),
    );
  }, [temaAtual]);

  return (
    <AppContext.Provider
      value={{
        temaAtual,
        tema,
        proximoTema,
        trocarTema,
        nomeUsuario,
        setNomeUsuario,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

// FUNÇÃO PARA ACESSAR O CONTEXTO
export function useAppContext() {
  const contexto = useContext(AppContext);

  if (!contexto) {
    throw new Error("useAppContext precisa estar dentro de AppProvider");
  }

  return contexto;
}
