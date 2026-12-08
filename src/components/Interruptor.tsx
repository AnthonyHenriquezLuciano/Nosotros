"use client";

import { useState } from "react";

export function Interruptor({
  inicial,
  etiqueta,
  oscuro = false,
}: {
  inicial: boolean;
  etiqueta: string;
  oscuro?: boolean;
}) {
  const [activo, setActivo] = useState(inicial);
  const apagado = oscuro ? "bg-noche-linea" : "bg-[#D7CFBB]";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={activo}
      aria-label={etiqueta}
      onClick={() => setActivo((v) => !v)}
      className={`relative h-[26px] w-11 shrink-0 cursor-pointer rounded-full transition-colors ${activo ? "bg-bosque" : apagado}`}
    >
      <span
        className={`absolute top-[3px] h-5 w-5 rounded-full bg-white transition-all ${activo ? "left-[21px]" : "left-[3px]"}`}
      />
    </button>
  );
}
