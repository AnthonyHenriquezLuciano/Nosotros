import type { ReactNode } from "react";
import { Icono, type NombreIcono } from "./Icono";

/** Estado vacío: lo que ve un usuario nuevo antes de tener datos. */
export function Vacio({
  icono,
  titulo,
  texto,
  pasos,
  oscuro = false,
  ilustracion,
  children,
}: {
  icono: NombreIcono;
  titulo: string;
  texto: string;
  pasos?: string[];
  oscuro?: boolean;
  ilustracion?: "hogar" | "crecimiento";
  children?: ReactNode;
}) {
  return (
    <section
      className={`flex flex-col items-center gap-4 rounded-[28px] border px-6 py-12 text-center ${
        oscuro ? "border-noche-linea bg-noche-tarjeta" : "border-linea bg-white jardin-superficie"
      }`}
    >
      {ilustracion ? (
        <span aria-hidden="true" className={`jardin-ilustracion ${ilustracion === "hogar" ? "jardin-hogar" : "jardin-crecimiento"} h-28 w-40 sm:h-32 sm:w-48`} />
      ) : (
        <span
          className={`flex h-14 w-14 items-center justify-center rounded-2xl ${oscuro ? "bg-[#1F3A2C] text-[#F3E3B3]" : "bg-salvia-claro text-bosque"}`}
        >
          <Icono nombre={icono} tamano={26} />
        </span>
      )}
      <h2 className="text-xl font-extrabold tracking-tight">{titulo}</h2>
      <p className={`max-w-md text-[14.5px] leading-relaxed ${oscuro ? "text-[#A9B8AE]" : "text-[#3F4A43]"}`}>{texto}</p>
      {pasos ? (
        <ol className="mt-2 grid w-full max-w-2xl gap-3 text-left sm:grid-cols-3">
          {pasos.map((p, i) => (
            <li
              key={p}
              className={`flex gap-3 rounded-2xl p-4 text-[13.5px] leading-snug ${oscuro ? "bg-[#1A2B22]" : "bg-crema"}`}
            >
              <span className="num flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-bosque text-xs font-extrabold text-white">
                {i + 1}
              </span>
              {p}
            </li>
          ))}
        </ol>
      ) : null}
      {children}
    </section>
  );
}
