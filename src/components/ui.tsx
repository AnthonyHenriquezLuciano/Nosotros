import type { ReactNode } from "react";

export function Tarjeta({
  children,
  className = "",
  as: Etiqueta = "section",
}: {
  children: ReactNode;
  className?: string;
  as?: "section" | "article" | "div";
}) {
  return (
    <Etiqueta className={`rounded-3xl border border-linea bg-white p-5 jardin-superficie ${className}`}>{children}</Etiqueta>
  );
}

export function Barra({
  porcentaje,
  color = "bg-bosque",
  fondo = "bg-arena",
  alto = "h-2",
  etiqueta,
}: {
  porcentaje: number;
  color?: string;
  fondo?: string;
  alto?: string;
  etiqueta: string;
}) {
  const valor = Math.max(0, Math.min(100, porcentaje));
  return (
    <div
      className={`${alto} w-full rounded-full ${fondo}`}
      role="progressbar"
      aria-label={etiqueta}
      aria-valuenow={Math.round(valor)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className={`${alto} rounded-full ${color}`} style={{ width: `${valor}%` }} />
    </div>
  );
}

export function Avatar({ iniciales, tono = "salvia", tamano = 36 }: { iniciales: string; tono?: "salvia" | "coral"; tamano?: number }) {
  const estilos = tono === "salvia" ? "bg-salvia text-[#0A3A27]" : "bg-[#FFC7BE] text-[#6E2A22]";
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-extrabold ${estilos}`}
      style={{ width: tamano, height: tamano, fontSize: tamano * 0.34 }}
    >
      {iniciales}
    </span>
  );
}

export function Etiqueta({ children, tono = "arena" }: { children: ReactNode; tono?: "arena" | "dorado" | "salvia" | "coral" }) {
  const estilos = {
    arena: "bg-arena text-[#3F4A43]",
    dorado: "bg-dorado-claro text-dorado-texto",
    salvia: "bg-salvia-claro text-bosque",
    coral: "bg-coral-claro text-coral-texto",
  }[tono];
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11.5px] font-bold ${estilos}`}>{children}</span>;
}
