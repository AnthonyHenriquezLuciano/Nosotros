"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { cerrarSesion } from "@/app/acciones";
import { clienteNavegador } from "@/lib/supabase/navegador";

function useUsuario() {
  const [usuario, setUsuario] = useState<string | null>(null);
  useEffect(() => {
    let activo = true;
    clienteNavegador()
      .auth.getUser()
      .then(({ data }) => {
        const correo = data.user?.email;
        if (activo && correo) setUsuario(correo.split("@")[0]);
      });
    return () => {
      activo = false;
    };
  }, []);
  return usuario;
}

function Inicial({ usuario, tamano }: { usuario: string | null; tamano: number }) {
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-full bg-salvia font-extrabold uppercase text-[#0A3A27]"
      style={{ width: tamano, height: tamano, fontSize: tamano * 0.4 }}
      aria-hidden="true"
    >
      {usuario ? usuario[0] : ""}
    </span>
  );
}

/** Bloque de la cuenta en el menú lateral: usuario y botón para salir. */
export function CuentaActual({ oscuro = false }: { oscuro?: boolean }) {
  const usuario = useUsuario();
  return (
    <div className={`flex items-center gap-2.5 rounded-2xl p-3 ${oscuro ? "bg-[#1A2B22]" : "bg-arena"}`}>
      <Inicial usuario={usuario} tamano={34} />
      <span className="min-w-0 flex-1 truncate text-[13px] font-semibold">{usuario ?? "…"}</span>
      <form action={cerrarSesion}>
        <button
          type="submit"
          className={`min-h-9 rounded-lg px-2.5 text-xs font-bold ${oscuro ? "text-[#F3E3B3] hover:bg-white/10" : "text-bosque hover:bg-white"}`}
        >
          Salir
        </button>
      </form>
    </div>
  );
}

/** Versión compacta para la barra superior del celular. */
export function CuentaMovil() {
  const usuario = useUsuario();
  return (
    <form action={cerrarSesion} className="flex items-center gap-2">
      <span className="hidden max-w-28 truncate text-[13px] font-semibold sm:inline">{usuario ?? ""}</span>
      <button type="submit" aria-label="Cerrar sesión" className="rounded-full">
        <Inicial usuario={usuario} tamano={36} />
      </button>
    </form>
  );
}

export function Saludo() {
  const usuario = useUsuario();
  return <>Hola{usuario ? `, ${usuario}` : ""}</>;
}

const sinSuscripcion = () => () => {};
function fechaDeHoy() {
  const texto = new Date().toLocaleDateString("es-DO", { weekday: "long", day: "numeric", month: "long" });
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/** Fecha de hoy en el navegador del usuario. */
export function FechaHoy() {
  return <>{useSyncExternalStore(sinSuscripcion, fechaDeHoy, () => "")}</>;
}
