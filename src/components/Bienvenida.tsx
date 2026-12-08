"use client";

import { useActionState, useEffect, useState } from "react";
import { crearCuenta, iniciarSesion, type EstadoCuenta } from "@/app/acciones";

type Fase = "inicio" | "logo" | "arriba";
type Modo = "entrar" | "crear";

const estadoInicial: EstadoCuenta = { error: null, usuario: "" };

export function Bienvenida() {
  const [fase, setFase] = useState<Fase>("inicio");
  const [modo, setModo] = useState<Modo>("entrar");

  useEffect(() => {
    const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t1 = window.setTimeout(() => setFase("logo"), sinMovimiento ? 0 : 60);
    const t2 = window.setTimeout(() => setFase("arriba"), sinMovimiento ? 0 : 1700);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  const arriba = fase === "arriba";

  return (
    <main className="relative min-h-dvh overflow-hidden bg-marfil">
      <div
        className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-salvia/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-dorado/15 blur-3xl"
        aria-hidden="true"
      />

      {/* Logo: aparece en el centro y luego sube */}
      <div
        className="absolute left-1/2 z-10 flex flex-col items-center gap-3 transition-all duration-[900ms] ease-[cubic-bezier(0.2,0.8,0.2,1)]"
        style={{
          top: arriba ? "7dvh" : "50dvh",
          transform: `translate(-50%, ${arriba ? "0" : "-50%"}) scale(${fase === "inicio" ? 0.85 : arriba ? 0.78 : 1})`,
          opacity: fase === "inicio" ? 0 : 1,
        }}
      >
        <svg viewBox="0 0 32 32" width="88" height="88" aria-hidden="true">
          <path
            d="M16 28S4 20.5 4 11.5A6.5 6.5 0 0 1 16 8a6.5 6.5 0 0 1 12 3.5C28 20.5 16 28 16 28z"
            fill="#0A5A3C"
          />
          <circle cx="16" cy="14.5" r="4.6" fill="#D4A72C" />
          <path d="M16 12.4v4.2" stroke="#0A5A3C" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        <h1 className="whitespace-nowrap text-5xl font-extrabold tracking-tight text-bosque">
          nosotros<span className="text-dorado">.</span>
        </h1>
        <p
          className={`whitespace-nowrap text-center text-[15px] font-medium text-suave transition-opacity duration-700 ${fase === "logo" || arriba ? "opacity-100" : "opacity-0"}`}
        >
          Crece por ti. Construyan juntos.
        </p>
      </div>

      {/* Formulario: aparece cuando el logo ya subió */}
      <div
        className={`relative mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-start px-5 pb-10 pt-[calc(7dvh+215px)] transition-all delay-300 duration-700 ease-out ${
          arriba ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
        }`}
        aria-hidden={!arriba}
        inert={!arriba}
      >
        <div className="rounded-[28px] border border-linea bg-white p-6 shadow-[0_24px_60px_-30px_rgba(10,90,60,0.35)]">
          <div className="mb-5 flex gap-1 rounded-2xl bg-arena p-1" role="tablist" aria-label="Acceso">
            {(
              [
                ["entrar", "Iniciar sesión"],
                ["crear", "Crear cuenta"],
              ] as const
            ).map(([valor, texto]) => (
              <button
                key={valor}
                type="button"
                role="tab"
                aria-selected={modo === valor}
                onClick={() => setModo(valor)}
                className={`min-h-11 flex-1 rounded-xl text-sm font-bold transition-colors ${
                  modo === valor ? "bg-bosque text-white" : "text-[#3F4A43] hover:text-carbon"
                }`}
              >
                {texto}
              </button>
            ))}
          </div>

          {modo === "entrar" ? <FormEntrar key="entrar" /> : <FormCrear key="crear" />}
        </div>
        <p className="mt-6 text-center text-xs text-suave">Tus datos son privados. Tu pareja solo ve lo que tú decidas compartir.</p>
      </div>
    </main>
  );
}

function Campo({
  id,
  etiqueta,
  tipo = "text",
  valorInicial,
  autoComplete,
  ayuda,
}: {
  id: string;
  etiqueta: string;
  tipo?: "text" | "password";
  valorInicial?: string;
  autoComplete: string;
  ayuda?: string;
}) {
  const [visible, setVisible] = useState(false);
  const esClave = tipo === "password";
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-semibold text-[#3F4A43]">
        {etiqueta}
      </label>
      <div className="relative">
        <input
          id={id}
          name={id}
          type={esClave && !visible ? "password" : "text"}
          defaultValue={valorInicial}
          autoComplete={autoComplete}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          required
          aria-describedby={ayuda ? `${id}-ayuda` : undefined}
          className="min-h-12 w-full rounded-xl border border-[#D7CFBB] bg-white px-3.5 text-[15px] text-carbon outline-none transition-shadow focus:border-bosque focus:shadow-[0_0_0_3px_rgba(10,90,60,0.15)]"
          style={esClave ? { paddingRight: 76 } : undefined}
        />
        {esClave ? (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
            className="absolute right-1.5 top-1/2 min-h-9 -translate-y-1/2 rounded-lg px-2.5 text-xs font-bold text-bosque hover:bg-salvia-claro"
          >
            {visible ? "Ocultar" : "Mostrar"}
          </button>
        ) : null}
      </div>
      {ayuda ? (
        <p id={`${id}-ayuda`} className="text-xs text-suave">
          {ayuda}
        </p>
      ) : null}
    </div>
  );
}

function AvisoError({ mensaje }: { mensaje: string | null }) {
  return (
    <p role="alert" className={mensaje ? "rounded-xl bg-coral-claro px-3.5 py-2.5 text-[13px] font-semibold text-coral-texto" : "sr-only"}>
      {mensaje ?? ""}
    </p>
  );
}

function Boton({ pendiente, texto, textoPendiente }: { pendiente: boolean; texto: string; textoPendiente: string }) {
  return (
    <button
      type="submit"
      disabled={pendiente}
      className="mt-1 min-h-12 rounded-xl bg-bosque text-[15px] font-bold text-white transition-colors hover:bg-bosque-oscuro disabled:cursor-wait disabled:opacity-70"
    >
      {pendiente ? textoPendiente : texto}
    </button>
  );
}

function FormEntrar() {
  const [estado, accion, pendiente] = useActionState(iniciarSesion, estadoInicial);
  return (
    <form action={accion} className="flex flex-col gap-4" noValidate>
      <Campo id="usuario" etiqueta="Nombre de usuario" valorInicial={estado.usuario} autoComplete="username" />
      <Campo id="contrasena" etiqueta="Contraseña" tipo="password" autoComplete="current-password" />
      <AvisoError mensaje={estado.error} />
      <Boton pendiente={pendiente} texto="Entrar" textoPendiente="Entrando…" />
    </form>
  );
}

function FormCrear() {
  const [estado, accion, pendiente] = useActionState(crearCuenta, estadoInicial);
  return (
    <form action={accion} className="flex flex-col gap-4" noValidate>
      <Campo
        id="usuario"
        etiqueta="Nombre de usuario"
        valorInicial={estado.usuario}
        autoComplete="username"
        ayuda="De 3 a 20 caracteres: letras, números, punto o guion bajo."
      />
      <Campo
        id="contrasena"
        etiqueta="Contraseña"
        tipo="password"
        autoComplete="new-password"
        ayuda="Mínimo 8 caracteres, con al menos una letra y un número."
      />
      <Campo id="confirmacion" etiqueta="Repite la contraseña" tipo="password" autoComplete="new-password" />
      <AvisoError mensaje={estado.error} />
      <Boton pendiente={pendiente} texto="Crear mi cuenta" textoPendiente="Creando tu cuenta…" />
    </form>
  );
}
