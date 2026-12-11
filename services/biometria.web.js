/*
  BIOMETRIA (WEB): indisponivel

  Mantem a mesma interface do modulo nativo para que as telas nao
  precisem de condicionais de plataforma.
*/
export async function estadoBiometria() {
  return { disponivel: false };
}

export async function autenticarBiometria() {
  return false;
}
