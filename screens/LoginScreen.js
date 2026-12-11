import { useEffect, useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  View,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Botao from "../components/Botao";
import CampoTexto from "../components/CampoTexto";
import Texto from "../components/Texto";
import { useAppContext } from "../contexts/AppContext";
import { useAuth } from "../contexts/AuthContext";
import { SENHA_MINIMA } from "../services/auth";
import { espaco, raio } from "../theme/tokens";

function iniciais(nome = "") {
  return nome
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((parte) => parte.charAt(0).toUpperCase())
    .join("");
}

function CaixaErro({ mensagem }) {
  const { tema } = useAppContext();

  if (!mensagem) {
    return null;
  }

  return (
    <View
      style={{
        backgroundColor: tema.despesaSuave,
        borderRadius: raio.sm,
        padding: espaco.md,
        marginBottom: espaco.md,
      }}
      accessibilityRole="alert"
    >
      <Texto variante="legendaForte" cor="despesa">
        {mensagem}
      </Texto>
    </View>
  );
}

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { tema } = useAppContext();
  // Marca em preto no tema claro e em branco nos temas escuros.
  const corLogo = tema.escuro ? "#FFFFFF" : "#000000";
  const {
    entrar,
    entrarComBiometria,
    confirmarRedefinicaoPorBiometria,
    redefinirSenha,
    ultimoUsuario,
    biometria,
  } = useAuth();

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erro, setErro] = useState("");
  const [entrando, setEntrando] = useState(false);

  // REDEFINICAO POR BIOMETRIA ("Esqueci minha senha")
  const [modoRedefinicao, setModoRedefinicao] = useState(false);
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmacaoNova, setConfirmacaoNova] = useState("");
  const [mostrarNova, setMostrarNova] = useState(false);
  const [redefinindo, setRedefinindo] = useState(false);

  useEffect(() => {
    if (ultimoUsuario?.email) {
      setEmail((atual) => atual || ultimoUsuario.email);
    }
  }, [ultimoUsuario]);

  const podeBiometria = !!(
    ultimoUsuario?.biometria_ativa && biometria.disponivel
  );

  const entrarComSenha = async () => {
    if (entrando || redefinindo) {
      return;
    }

    setErro("");

    if (!email.trim() || !senha) {
      setErro("Preencha o e-mail e a senha para entrar.");
      return;
    }

    setEntrando(true);

    try {
      await entrar(email, senha);
      router.replace("/");
    } catch (falha) {
      setErro(
        falha?.codigo === "credenciais"
          ? "E-mail ou senha incorretos."
          : "Não foi possível entrar agora. Tente novamente.",
      );
    } finally {
      setEntrando(false);
    }
  };

  const entrarComDigital = async () => {
    if (entrando || redefinindo || !ultimoUsuario) {
      return;
    }

    setErro("");
    setEntrando(true);

    try {
      await entrarComBiometria(ultimoUsuario.id);
      router.replace("/");
    } catch (falha) {
      setErro(
        falha?.codigo === "biometria"
          ? falha.message
          : "Não foi possível usar a biometria. Entre com sua senha.",
      );
    } finally {
      setEntrando(false);
    }
  };

  // Passo 1: a digital confirma que quem segura o aparelho e o dono da
  // conta; so entao o formulario de nova senha aparece.
  const pedirRedefinicao = async () => {
    if (redefinindo || !ultimoUsuario) {
      return;
    }

    setErro("");

    try {
      await confirmarRedefinicaoPorBiometria(ultimoUsuario.id);
      setNovaSenha("");
      setConfirmacaoNova("");
      setMostrarNova(false);
      setModoRedefinicao(true);
    } catch (falha) {
      setErro(
        falha?.codigo === "biometria"
          ? falha.message
          : "Não foi possível confirmar a biometria.",
      );
    }
  };

  const salvarRedefinicao = async () => {
    if (redefinindo) {
      return;
    }

    setErro("");

    if (novaSenha.length < SENHA_MINIMA) {
      setErro(`A nova senha precisa ter pelo menos ${SENHA_MINIMA} caracteres.`);
      return;
    }

    if (novaSenha !== confirmacaoNova) {
      setErro("As senhas não são iguais.");
      return;
    }

    setRedefinindo(true);

    try {
      await redefinirSenha({ usuarioId: ultimoUsuario?.id, novaSenha });
      router.replace("/");
    } catch (falha) {
      setErro(
        falha?.message || "Não foi possível redefinir a senha. Entre com a atual.",
      );
      setModoRedefinicao(false);
    } finally {
      setRedefinindo(false);
    }
  };

  const ocupado = entrando || redefinindo;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: tema.background }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          paddingHorizontal: espaco.xl,
          paddingTop: insets.top + espaco.xxxl,
          paddingBottom: insets.bottom + espaco.xxxl,
          justifyContent: "center",
        }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ alignItems: "center", marginBottom: espaco.xxxl }}>
          <Image
            source={require("../assets/logo.png")}
            style={{ width: 96, height: 96 }}
            tintColor={corLogo}
            resizeMode="contain"
            accessible={false}
          />

          <Texto variante="display" style={{ marginTop: espaco.lg }}>
            Meu Dinheiro
          </Texto>
          <Texto variante="legenda" cor="subtitle" style={{ marginTop: espaco.xs }}>
            Seu controle financeiro, só seu.
          </Texto>
        </View>

        {!!ultimoUsuario && !modoRedefinicao && (
          <View
            style={{
              backgroundColor: tema.surface,
              borderWidth: 1,
              borderColor: tema.border,
              borderRadius: raio.lg,
              padding: espaco.lg,
              marginBottom: espaco.lg,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: espaco.md,
                marginBottom: podeBiometria ? espaco.lg : 0,
              }}
            >
              <View
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 22,
                  backgroundColor: tema.accentSoft,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Texto variante="legendaForte" cor="accent">
                  {iniciais(ultimoUsuario.nome)}
                </Texto>
              </View>

              <View style={{ flex: 1 }}>
                <Texto variante="micro" cor="subtitle">
                  ÚLTIMA CONTA
                </Texto>
                <Texto variante="corpoForte" numberOfLines={1}>
                  {ultimoUsuario.nome}
                </Texto>
              </View>
            </View>

            {podeBiometria && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Entrar com biometria"
                onPress={entrarComDigital}
                disabled={ocupado}
                style={({ pressed }) => [
                  {
                    flexDirection: "row",
                    alignItems: "center",
                    gap: espaco.md,
                    backgroundColor: tema.accentSoft,
                    borderRadius: raio.md,
                    paddingVertical: espaco.md,
                    paddingHorizontal: espaco.md,
                    opacity: pressed || ocupado ? 0.7 : 1,
                  },
                ]}
              >
                <MaterialCommunityIcons
                  name="fingerprint"
                  size={32}
                  color={tema.accent}
                />
                <View style={{ flex: 1 }}>
                  <Texto variante="corpoForte" cor="accent">
                    Entrar com biometria
                  </Texto>
                  <Texto variante="micro" cor="subtitle">
                    IMPRESSÃO DIGITAL OU RECONHECIMENTO FACIAL
                  </Texto>
                </View>
                <MaterialCommunityIcons
                  name="chevron-right"
                  size={22}
                  color={tema.accent}
                />
              </Pressable>
            )}
          </View>
        )}

        <View
          style={{
            backgroundColor: tema.surface,
            borderWidth: 1,
            borderColor: tema.border,
            borderRadius: raio.lg,
            padding: espaco.lg,
          }}
        >
          <CaixaErro mensagem={erro} />

          {modoRedefinicao ? (
            <>
              <Texto variante="secao" style={{ marginBottom: espaco.xs }}>
                Definir nova senha
              </Texto>
              <Texto
                variante="legenda"
                cor="subtitle"
                style={{ marginBottom: espaco.lg }}
              >
                Biometria confirmada{ultimoUsuario ? ` para ${ultimoUsuario.nome}` : ""}.
                Escolha a nova senha e você já entra com ela.
              </Texto>

              <CampoTexto
                titulo="Nova senha"
                valor={novaSenha}
                aoAlterar={setNovaSenha}
                placeholder={`Pelo menos ${SENHA_MINIMA} caracteres`}
                icone="lock-plus-outline"
                secureTextEntry={!mostrarNova}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="new-password"
                textContentType="newPassword"
                returnKeyType="next"
              />

              <CampoTexto
                titulo="Confirmar nova senha"
                valor={confirmacaoNova}
                aoAlterar={setConfirmacaoNova}
                placeholder="Repita a nova senha"
                icone="lock-check-outline"
                secureTextEntry={!mostrarNova}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="new-password"
                textContentType="newPassword"
                returnKeyType="done"
                onSubmitEditing={salvarRedefinicao}
                style={{ marginBottom: espaco.lg }}
                direita={
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={mostrarNova ? "Ocultar senha" : "Mostrar senha"}
                    onPress={() => setMostrarNova((atual) => !atual)}
                    hitSlop={10}
                  >
                    <MaterialCommunityIcons
                      name={mostrarNova ? "eye-off-outline" : "eye-outline"}
                      size={20}
                      color={tema.textMuted}
                    />
                  </Pressable>
                }
              />

              <Botao
                titulo="Salvar nova senha"
                icone="check"
                aoPressionar={salvarRedefinicao}
                carregando={redefinindo}
              />

              <Botao
                titulo="Cancelar"
                variante="texto"
                tamanho="pequeno"
                aoPressionar={() => setModoRedefinicao(false)}
                style={{ marginTop: espaco.sm }}
              />
            </>
          ) : (
            <>
              <Texto variante="secao" style={{ marginBottom: espaco.lg }}>
                {ultimoUsuario ? "Entrar com senha" : "Entrar"}
              </Texto>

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
                placeholder="Sua senha"
                icone="lock-outline"
                secureTextEntry={!mostrarSenha}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="current-password"
                textContentType="password"
                returnKeyType="done"
                onSubmitEditing={entrarComSenha}
                style={{ marginBottom: espaco.lg }}
                direita={
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={
                      mostrarSenha ? "Ocultar senha" : "Mostrar senha"
                    }
                    onPress={() => setMostrarSenha((atual) => !atual)}
                    hitSlop={10}
                  >
                    <MaterialCommunityIcons
                      name={mostrarSenha ? "eye-off-outline" : "eye-outline"}
                      size={20}
                      color={tema.textMuted}
                    />
                  </Pressable>
                }
              />

              <Botao
                titulo="Entrar"
                icone="login"
                aoPressionar={entrarComSenha}
                carregando={entrando}
              />

              {podeBiometria ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={pedirRedefinicao}
                  disabled={ocupado}
                  style={({ pressed }) => ({
                    alignItems: "center",
                    paddingVertical: espaco.md,
                    opacity: pressed || ocupado ? 0.6 : 1,
                  })}
                >
                  <Texto variante="legendaForte" cor="accent">
                    Esqueci minha senha
                  </Texto>
                </Pressable>
              ) : (
                !!ultimoUsuario && (
                  <Texto
                    variante="micro"
                    cor="subtitle"
                    style={{ textAlign: "center", marginTop: espaco.md }}
                  >
                    Sem a senha, este acesso não pode ser recuperado neste aparelho.
                  </Texto>
                )
              )}
            </>
          )}
        </View>

        {!modoRedefinicao && (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/cadastro")}
            style={({ pressed }) => ({
              marginTop: espaco.xl,
              alignItems: "center",
              paddingVertical: espaco.md,
              opacity: pressed ? 0.6 : 1,
            })}
          >
            <Texto variante="legenda" cor="subtitle">
              Ainda não tem conta?{" "}
              <Texto variante="legendaForte" cor="accent">
                Criar conta
              </Texto>
            </Texto>
          </Pressable>
        )}

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: espaco.xs,
            marginTop: espaco.lg,
          }}
        >
          <MaterialCommunityIcons
            name="shield-lock-outline"
            size={15}
            color={tema.textMuted}
          />
          <Texto variante="micro" cor="subtitle" style={{ textAlign: "center" }}>
            DADOS SALVOS SOMENTE NESTE APARELHO
          </Texto>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
