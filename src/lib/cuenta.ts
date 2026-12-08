// Reglas de las cuentas. Supabase pide un correo, así que cada nombre de usuario
// se guarda como un correo interno que nunca recibe mensajes.

const DOMINIO_INTERNO = "usuarios.nosotros-app.com";

export function normalizarUsuario(texto: string): string {
  return texto.trim().toLowerCase();
}

export function validarUsuario(usuario: string): string | null {
  if (usuario.length < 3 || usuario.length > 20) {
    return "El nombre de usuario debe tener entre 3 y 20 caracteres.";
  }
  if (!/^[a-z0-9_.]+$/.test(usuario)) {
    return "Usa solo letras sin tilde, números, punto o guion bajo.";
  }
  return null;
}

export function validarContrasena(contrasena: string): string | null {
  if (contrasena.length < 8) return "La contraseña debe tener al menos 8 caracteres.";
  if (contrasena.length > 72) return "La contraseña no puede tener más de 72 caracteres.";
  if (!/[a-zA-Z]/.test(contrasena) || !/[0-9]/.test(contrasena)) {
    return "La contraseña debe tener al menos una letra y un número.";
  }
  return null;
}

export function correoInterno(usuario: string): string {
  return `${usuario}@${DOMINIO_INTERNO}`;
}

const mensajes: Record<string, string> = {
  invalid_credentials: "Usuario o contraseña incorrectos.",
  user_already_exists: "Ese nombre de usuario ya está en uso.",
  email_exists: "Ese nombre de usuario ya está en uso.",
  over_request_rate_limit: "Demasiados intentos. Espera un momento y vuelve a probar.",
  weak_password: "Esa contraseña es muy fácil de adivinar. Prueba con otra.",
  email_not_confirmed: "Tu cuenta aún no está activa. Inténtalo de nuevo en unos minutos.",
};

export function mensajeDeError(codigo: string | undefined): string {
  return (codigo && mensajes[codigo]) || "No pudimos completar la operación. Inténtalo de nuevo.";
}
