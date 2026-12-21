import Link from "next/link";
import type { ReactNode } from "react";
import { Icono, type NombreIcono } from "./Icono";
import { Logo } from "./Logo";
import { CuentaActual, CuentaMovil } from "./CuentaActual";
import { BotonEjemplo } from "./ModoEjemplo";

export type Seccion = "panorama" | "cuentas" | "movimientos" | "futuro" | "hogar";

type Enlace = { seccion: Seccion; href: string; texto: string; icono: NombreIcono };

type Universo = "mi" | "nuestro";

const universos: Record<Universo, { titulo: string; inicio: string; enlaces: Enlace[] }> = {
  mi: {
    titulo: "Mi universo",
    inicio: "/panorama",
    enlaces: [
      { seccion: "panorama", href: "/panorama", texto: "Panorama", icono: "panorama" },
      { seccion: "cuentas", href: "/cuentas", texto: "Cuentas", icono: "banco" },
      { seccion: "movimientos", href: "/movimientos", texto: "Movimientos", icono: "movimientos" },
      { seccion: "futuro", href: "/futuro", texto: "Futuro", icono: "futuro" },
    ],
  },
  nuestro: {
    titulo: "Nuestro universo",
    inicio: "/hogar",
    enlaces: [{ seccion: "hogar", href: "/hogar", texto: "Hogar", icono: "hogar" }],
  },
};

const universoDe = (s: Seccion): Universo => (s === "hogar" ? "nuestro" : "mi");

export function AppShell({
  activo,
  oscuro = false,
  children,
}: {
  activo: Seccion;
  oscuro?: boolean;
  children: ReactNode;
}) {
  const universo = universoDe(activo);
  const actual = universos[universo];
  const otro = universos[universo === "mi" ? "nuestro" : "mi"];
  const t = oscuro
    ? {
        fondo: "bg-noche text-marfil",
        lateral: "bg-[#111F19] border-noche-linea",
        enlace: "text-[#C3D0C7] hover:bg-[#1C2E24] hover:text-white",
        activo: "bg-[#1F3A2C] text-[#F3E3B3]",
        grupo: "text-[#8FA197]",
        selector: "bg-[#1A2B22]",
        selectorActivo: "bg-salvia text-[#0A2A1D]",
        selectorEnlace: "text-[#C3D0C7] hover:text-white",
        barraMovil: "bg-[#111F19] border-noche-linea",
      }
    : {
        fondo: "bg-crema text-carbon",
        lateral: "bg-[#104B38] text-marfil border-[#104B38]",
        enlace: "text-[#D8E7DA] hover:bg-white/10 hover:text-white",
        activo: "bg-[#DFEAD8] text-[#174B35]",
        grupo: "text-[#B2CDBD]",
        selector: "bg-white/10",
        selectorActivo: "bg-[#DFEAD8] text-[#174B35]",
        selectorEnlace: "text-[#E1EADF] hover:text-white",
        barraMovil: "bg-marfil border-linea",
      };

  return (
    <div className={`flex min-h-screen ${t.fondo}`}>
      <aside
        className={`sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-5 overflow-y-auto border-r px-4 py-6 lg:flex ${t.lateral}`}
      >
        <Link href="/panorama" className="px-2" aria-label="nosotros., ir al panorama">
          <Logo claro />
        </Link>

        <div className={`flex gap-1 rounded-2xl p-1 ${t.selector}`} aria-label="Universo">
          {(["mi", "nuestro"] as const).map((u) =>
            u === universo ? (
              <span
                key={u}
                aria-current="true"
                className={`flex min-h-10 flex-1 items-center justify-center rounded-xl text-sm font-bold ${t.selectorActivo}`}
              >
                {u === "mi" ? "Mi universo" : "Nuestro"}
              </span>
            ) : (
              <Link
                key={u}
                href={universos[u].inicio}
                className={`flex min-h-10 flex-1 items-center justify-center rounded-xl text-sm font-semibold ${t.selectorEnlace}`}
              >
                {u === "mi" ? "Mi universo" : "Nuestro"}
              </Link>
            ),
          )}
        </div>

        <nav aria-label={actual.titulo} className="flex flex-col gap-0.5">
          <p className={`mx-3 mb-1 mt-2 text-xs font-bold uppercase tracking-[0.08em] ${t.grupo}`}>{actual.titulo}</p>
          {actual.enlaces.map((e) => {
            const esActivo = e.seccion === activo;
            return (
              <Link
                key={e.texto}
                href={e.href}
                aria-current={esActivo ? "page" : undefined}
                className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-salvia ${esActivo ? t.activo : t.enlace}`}
              >
                <Icono nombre={e.icono} />
                {e.texto}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto">
          <CuentaActual oscuro />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header
          className={`sticky top-0 z-10 flex items-center justify-between border-b px-5 py-3 lg:hidden ${t.barraMovil}`}
        >
          <Link href="/panorama" aria-label="nosotros., ir al panorama">
            <Logo claro={oscuro} tamano={20} />
          </Link>
          <div className="flex items-center gap-2">
            <BotonEjemplo oscuro={oscuro} />
            <CuentaMovil />
          </div>
        </header>

        <div className="mx-auto hidden w-full max-w-[1400px] justify-end px-8 pt-5 lg:flex">
          <BotonEjemplo oscuro={oscuro} />
        </div>
        <main className="mx-auto w-full max-w-[1400px] flex-1 px-5 pb-28 pt-5 lg:px-8 lg:pb-10 lg:pt-2">{children}</main>

        <nav
          aria-label="Navegación principal"
          className={`fixed inset-x-0 bottom-0 z-10 flex justify-around border-t px-2 pb-3 pt-1 lg:hidden ${t.barraMovil}`}
        >
          {actual.enlaces.map((e) => {
            const esActivo = e.seccion === activo;
            return (
              <Link
                key={e.seccion}
                href={e.href}
                aria-current={esActivo ? "page" : undefined}
                className={`flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] sm:text-xs ${
                  esActivo ? (oscuro ? "font-bold text-salvia" : "font-bold text-bosque") : oscuro ? "font-semibold text-[#A9B8AE]" : "font-semibold text-suave"
                }`}
              >
                <Icono nombre={e.icono} tamano={22} />
                {e.texto}
              </Link>
            );
          })}
          <Link
            href={otro.inicio}
            className={`flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] sm:text-xs font-semibold ${oscuro ? "text-[#F3E3B3]" : "text-dorado-texto"}`}
          >
            <Icono nombre={universo === "mi" ? "hogar" : "panorama"} tamano={22} />
            {universo === "mi" ? "Nuestro" : "Mi universo"}
          </Link>
        </nav>
      </div>
    </div>
  );
}
