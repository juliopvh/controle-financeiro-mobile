import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  View,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import Botao from "../components/Botao";
import Cabecalho from "../components/Cabecalho";
import CampoTexto from "../components/CampoTexto";
import Cartao from "../components/Cartao";
import Texto from "../components/Texto";
import { useAppContext } from "../contexts/AppContext";
import { useAuth } from "../contexts/AuthContext";
import { emailValido, SENHA_MINIMA } from "../services/auth";
import { espaco } from "../theme/tokens";

export default function CadastroScreen() {
  const router = useRouter();
  const { tema } = useAppContext();
  const { cadastrar } = useAuth();

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  const criar = async () => {
    if (salvando) {
      return;
    }

    setErro("");

    if (nome.trim().length < 2) {
      setErro("Informe seu nome.");
      return;
    }

    if (!emailValido(email)) {
      setErro("Informe um e-mail válido.");
      return;
    }

    if (senha.length < SENHA_MINIMA) {
      setErro(`A senha precisa ter pelo menos ${SENHA_MINIMA} caracteres.`);
      return;
    }

    if (senha !== confirmacao) {
      setErro("As senhas não são iguais.");
      return;
    }

    setSalvando(true);

    try {
      await cadastrar({ nome, email, senha });
      router.replace("/");
    } catch (falha) {
      setErro(
        falha?.codigo === "email_em_uso"
          ? "Já existe uma conta com este e-mail neste aparelho."
          : "Não foi possível criar a conta. Tente novamente.",
      );
    } finally {
      setSalvando(false);
    }
  };

  const olho = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
      onPress={() => setMostrarSenha((atual) => !atual)}
      hitSlop={10}
    >
      <MaterialCommunityIcons
        name={mostrarSenha ? "eye-off-outline" : "eye-outline"}
        size={20}
        color={tema.textMuted}
      />
    </Pressable>
  );

  return (
    <View style={{ flex: 1, backgroundColor: tema.background }}>
      <Cabecalho voltar titulo="Criar conta" subtitulo="NOVA CONTA" />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={{
            padding: espaco.xl,
            paddingBottom: espaco.xxxl,
            gap: espaco.lg,
          }}
          keyboardShouldPersistTaps="handled"
        >
          <Cartao>
            <Texto variante="secao">Seus dados de acesso</Texto>
            <Texto
              variante="legenda"
              cor="subtitle"
              style={{ marginTop: espaco.xs, marginBottom: espaco.lg }}
            >
              A conta separa os lançamentos de cada pessoa neste aparelho. Nada é
              enviado para a internet.
            </Texto>

            {!!erro && (
              <View
                accessibilityRole="alert"
                style={{
                  backgroundColor: tema.despesaSuave,
                  borderRadius: 10,
                  padding: espaco.md,
                  marginBottom: espaco.md,
                }}
              >
                <Texto variante="legendaForte" cor="despesa">
                  {erro}
                </Texto>
              </View>
            )}

            <CampoTexto
              titulo="Nome"
              valor={nome}
              aoAlterar={setNome}
              placeholder="Como quer ser chamado"
              icone="account-outline"
              autoCapitalize="words"
              autoComplete="name"
              textContentType="name"
              returnKeyType="next"
              maxLength={40}
            />

            <CampoTexto
              titulo="E-mail"
              valor={email}
              aoAlterar={setEmail}
              placeholder="voce@exemplo.com"
              icone="email-outline"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="username"
              returnKeyType="next"
            />

            <CampoTexto
              titulo="Senha"
              valor={senha}
              aoAlterar={setSenha}
              placeholder={`Pelo menos ${SENHA_MINIMA} caracteres`}
              icone="lock-outline"
              secureTextEntry={!mostrarSenha}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
              textContentType="newPassword"
              returnKeyType="next"
              direita={olho}
            />

            <CampoTexto
              titulo="Confirmar senha"
              valor={confirmacao}
              aoAlterar={setConfirmacao}
              placeholder="Repita a senha"
              icone="lock-check-outline"
              secureTextEntry={!mostrarSenha}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
              textContentType="newPassword"
              returnKeyType="done"
              onSubmitEditing={criar}
              style={{ marginBottom: espaco.lg }}
            />

            <Botao
              titulo="Criar conta e entrar"
              icone="account-plus"
              aoPressionar={criar}
              carregando={salvando}
            />
          </Cartao>

          <Cartao semBorda>
            <View
              style={{
                flexDirection: "row",
                gap: espaco.sm,
                alignItems: "flex-start",
              }}
            >
              <MaterialCommunityIcons
                name="information-outline"
                size={18}
                color={tema.textMuted}
              />
              <Texto variante="legenda" cor="subtitle" style={{ flex: 1 }}>
                Se este aparelho já tem lançamentos de uma versão anterior do app,
                eles ficam na primeira conta criada aqui. Contas seguintes começam
                vazias.
              </Texto>
            </View>
          </Cartao>

          <Pressable
            accessibilityRole="button"
            onPress={() =>
              router.canGoBack() ? router.back() : router.replace("/login")
            }
            style={({ pressed }) => ({
              alignItems: "center",
              paddingVertical: espaco.md,
              opacity: pressed ? 0.6 : 1,
            })}
          >
            <Texto variante="legendaForte" cor="accent">
              Ja tenho conta
            </Texto>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
