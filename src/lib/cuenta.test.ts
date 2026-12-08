import { describe, expect, it } from "vitest";
import { correoInterno, mensajeDeError, normalizarUsuario, validarContrasena, validarUsuario } from "./cuenta";

describe("normalizarUsuario", () => {
  it("quita espacios y pasa a minúsculas", () => {
    expect(normalizarUsuario("  Anthony.H ")).toBe("anthony.h");
  });
});

describe("validarUsuario", () => {
  it("acepta letras, números, punto y guion bajo", () => {
    expect(validarUsuario("anthony_h.92")).toBeNull();
  });
  it("pide al menos 3 caracteres", () => {
    expect(validarUsuario("ab")).toBe("El nombre de usuario debe tener entre 3 y 20 caracteres.");
  });
  it("no permite más de 20 caracteres", () => {
    expect(validarUsuario("a".repeat(21))).toBe("El nombre de usuario debe tener entre 3 y 20 caracteres.");
  });
  it("rechaza espacios, tildes y símbolos", () => {
    const msg = "Usa solo letras sin tilde, números, punto o guion bajo.";
    expect(validarUsuario("anthony h")).toBe(msg);
    expect(validarUsuario("andrés")).toBe(msg);
    expect(validarUsuario("ana@x")).toBe(msg);
  });
});

describe("validarContrasena", () => {
  it("pide al menos 8 caracteres", () => {
    expect(validarContrasena("corta1")).toBe("La contraseña debe tener al menos 8 caracteres.");
  });
  it("pide al menos una letra y un número", () => {
    expect(validarContrasena("solotexto")).toBe("La contraseña debe tener al menos una letra y un número.");
    expect(validarContrasena("12345678")).toBe("La contraseña debe tener al menos una letra y un número.");
  });
  it("acepta una contraseña válida", () => {
    expect(validarContrasena("casa2026")).toBeNull();
  });
  it("no permite más de 72 caracteres", () => {
    expect(validarContrasena("a1".repeat(37))).toBe("La contraseña no puede tener más de 72 caracteres.");
  });
});

describe("correoInterno", () => {
  it("convierte el usuario en el correo interno que guarda la base de datos", () => {
    expect(correoInterno("anthony.h")).toBe("anthony.h@usuarios.nosotros-app.com");
  });
});

describe("mensajeDeError", () => {
  it("traduce credenciales inválidas", () => {
    expect(mensajeDeError("invalid_credentials")).toBe("Usuario o contraseña incorrectos.");
  });
  it("traduce usuario repetido", () => {
    expect(mensajeDeError("user_already_exists")).toBe("Ese nombre de usuario ya está en uso.");
  });
  it("traduce el exceso de intentos", () => {
    expect(mensajeDeError("over_request_rate_limit")).toBe("Demasiados intentos. Espera un momento y vuelve a probar.");
  });
  it("usa un mensaje general para lo demás", () => {
    expect(mensajeDeError(undefined)).toBe("No pudimos completar la operación. Inténtalo de nuevo.");
  });
});
