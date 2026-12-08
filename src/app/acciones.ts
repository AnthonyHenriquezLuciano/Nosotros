"use server";

import { redirect } from "next/navigation";
import { correoInterno, mensajeDeError, normalizarUsuario, validarContrasena, validarUsuario } from "@/lib/cuenta";
import { clienteServidor } from "@/lib/supabase/servidor";

export type EstadoCuenta = { error: string | null; usuario: string };

function leer(form: FormData, campo: string) {
  const v = form.get(campo);
  return typeof v === "string" ? v : "";
}

export async function iniciarSesion(_previo: EstadoCuenta, form: FormData): Promise<EstadoCuenta> {
  const usuario = normalizarUsuario(leer(form, "usuario"));
  const contrasena = leer(form, "contrasena");
  if (!usuario || !contrasena) return { error: "Escribe tu usuario y tu contraseña.", usuario };

  const supabase = await clienteServidor();
  const { error } = await supabase.auth.signInWithPassword({ email: correoInterno(usuario), password: contrasena });
  if (error) return { error: mensajeDeError(error.code ?? "invalid_credentials"), usuario };

  redirect("/panorama");
}

export async function crearCuenta(_previo: EstadoCuenta, form: FormData): Promise<EstadoCuenta> {
  const usuario = normalizarUsuario(leer(form, "usuario"));
  const contrasena = leer(form, "contrasena");
  const confirmacion = leer(form, "confirmacion");

  const errorValidacion = validarUsuario(usuario) ?? validarContrasena(contrasena);
  if (errorValidacion) return { error: errorValidacion, usuario };
  if (contrasena !== confirmacion) return { error: "Las contraseñas no coinciden.", usuario };

  const supabase = await clienteServidor();
  const { data, error } = await supabase.auth.signUp({ email: correoInterno(usuario), password: contrasena });
  if (error) return { error: mensajeDeError(error.code), usuario };

  // Si el proyecto devolviera un usuario sin identidades, el nombre ya existía.
  if (data.user && data.user.identities?.length === 0) {
    return { error: mensajeDeError("user_already_exists"), usuario };
  }
  if (!data.session) {
    const intento = await supabase.auth.signInWithPassword({ email: correoInterno(usuario), password: contrasena });
    if (intento.error) return { error: mensajeDeError(intento.error.code), usuario };
  }

  redirect("/panorama");
}

export async function cerrarSesion() {
  const supabase = await clienteServidor();
  await supabase.auth.signOut();
  redirect("/");
}
