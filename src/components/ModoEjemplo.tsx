"use client";

import { useSyncExternalStore, type ReactNode } from "react";

// Modo ejemplo: muestra datos ficticios para ver cómo se verá la app con información.
// Se recuerda en este navegador; si el almacenamiento falla, simplemente vuelve a apagado.

const CLAVE = "nosotros:modo-ejemplo:v1";
const EVENTO = "nosotros:modo-ejemplo";

function leer(): boolean {
  try {
    return window.localStorage.getItem(CLAVE) === "1";
  } catch {
    return false;
  }
}

function suscribir(aviso: () => void) {
  window.addEventListener(EVENTO, aviso);
  window.addEventListener("storage", aviso);
  return () => {
    window.removeEventListener(EVENTO, aviso);
    window.removeEventListener("storage", aviso);
  };
}

export function useModoEjemplo() {
  return useSyncExternalStore(suscribir, leer, () => false);
}

function cambiar(valor: boolean) {
  try {
    window.localStorage.setItem(CLAVE, valor ? "1" : "0");
  } catch {
    // sin almacenamiento: el cambio dura hasta recargar
  }
  window.dispatchEvent(new Event(EVENTO));
}

export function SegunModo({ ejemplo, real }: { ejemplo: ReactNode; real: ReactNode }) {
  return <>{useModoEjemplo() ? ejemplo : real}</>;
}

export function BotonEjemplo({ oscuro = false }: { oscuro?: boolean }) {
  const activo = useModoEjemplo();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={activo}
      onClick={() => cambiar(!activo)}
      className={`flex min-h-10 items-center gap-2.5 rounded-full border px-3 text-[13px] font-semibold transition-colors ${
        oscuro ? "border-noche-linea bg-noche-tarjeta text-marfil" : "border-linea bg-white text-carbon"
      }`}
    >
      <span className="hidden sm:inline">Ver ejemplo</span>
      <span className="sm:hidden">Ejemplo</span>
      <span className={`relative h-[22px] w-9 rounded-full transition-colors ${activo ? "bg-dorado" : oscuro ? "bg-noche-linea" : "bg-[#D7CFBB]"}`}>
        <span className={`absolute top-[3px] h-4 w-4 rounded-full bg-white transition-all ${activo ? "left-[17px]" : "left-[3px]"}`} />
      </span>
    </button>
  );
}

export function AvisoEjemplo() {
  const activo = useModoEjemplo();
  if (!activo) return null;
  return (
    <p className="rounded-xl border border-[#EBD9A3] bg-dorado-claro px-3.5 py-2 text-[12.5px] font-semibold text-dorado-texto">
      Estás viendo datos de ejemplo. Apaga “Ver ejemplo” para volver a tus datos.
    </p>
  );
}
