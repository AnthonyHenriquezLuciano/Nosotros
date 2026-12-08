import Link from "next/link";
import type { ReactNode } from "react";
import { Icono, type NombreIcono } from "./Icono";
import { Logo } from "./Logo";
import { Avatar } from "./ui";
import { pareja, usuario } from "@/lib/datos";

export type Seccion = "panorama" | "movimientos" | "futuro" | "hogar";

type Enlace = { seccion: Seccion | null; href: string; texto: string; icono: NombreIcono; insignia?: string };

const grupos: { titulo: string; enlaces: Enlace[] }[] = [
  {
    titulo: "Mi universo",
    enlaces: [
      { seccion: "panorama", href: "/panorama", texto: "Panorama", icono: "panorama" },
      { seccion: "movimientos", href: "/movimientos", texto: "Movimientos", icono: "movimientos" },
      { seccion: null, href: "/panorama#metas", texto: "Mis sueños", icono: "metas" },
      { seccion: "futuro", href: "/futuro", texto: "Futuro", icono: "futuro" },
    ],
  },
  {
    titulo: "Nuestro universo",
    enlaces: [
      { seccion: "hogar", href: "/hogar", texto: "Hogar", icono: "hogar" },
      { seccion: null, href: "/hogar#pendientes", texto: "Decisiones", icono: "decisiones", insignia: "3" },
    ],
  },
  {
    titulo: "Inteligencia",
    enlaces: [
      { seccion: null, href: "/movimientos#detective", texto: "Detective", icono: "lupa", insignia: "4" },
      { seccion: null, href: "/movimientos#inflacion", texto: "Mi inflación", icono: "inflacion" },
    ],
  },
];

const navMovil: { seccion: Seccion; href: string; texto: string; icono: NombreIcono }[] = [
  { seccion: "panorama", href: "/panorama", texto: "Inicio", icono: "panorama" },
  { seccion: "movimientos", href: "/movimientos", texto: "Movimientos", icono: "movimientos" },
  { seccion: "futuro", href: "/futuro", texto: "Futuro", icono: "futuro" },
  { seccion: "hogar", href: "/hogar", texto: "Hogar", icono: "hogar" },
];

export function AppShell({
  activo,
  oscuro = false,
  children,
}: {
  activo: Seccion;
  oscuro?: boolean;
  children: ReactNode;
}) {
  const nuestro = activo === "hogar";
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
        lateral: "bg-[#FFFDF8] border-linea",
        enlace: "text-[#3F4A43] hover:bg-arena hover:text-carbon",
        activo: "bg-salvia-claro text-bosque",
        grupo: "text-[#6B756E]",
        selector: "bg-arena",
        selectorActivo: "bg-bosque text-white",
        selectorEnlace: "text-[#3F4A43] hover:text-carbon",
        barraMovil: "bg-white border-linea",
      };

  return (
    <div className={`flex min-h-screen ${t.fondo}`}>
      <aside
        className={`sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-5 overflow-y-auto border-r px-4 py-6 lg:flex ${t.lateral}`}
      >
        <Link href="/" className="px-2" aria-label="nosotros., ir al inicio">
          <Logo claro={oscuro} />
        </Link>

        <div className={`flex gap-1 rounded-2xl p-1 ${t.selector}`}>
          {nuestro ? (
            <Link
              href="/panorama"
              className={`flex min-h-10 flex-1 items-center justify-center rounded-xl text-[13px] font-semibold ${t.selectorEnlace}`}
            >
              Mi universo
            </Link>
          ) : (
            <span
              className={`flex min-h-10 flex-1 items-center justify-center rounded-xl text-[13px] font-bold ${t.selectorActivo}`}
            >
              Mi universo
            </span>
          )}
          {nuestro ? (
            <span
              className={`flex min-h-10 flex-1 items-center justify-center rounded-xl text-[13px] font-bold ${t.selectorActivo}`}
            >
              Nuestro
            </span>
          ) : (
            <Link
              href="/hogar"
              className={`flex min-h-10 flex-1 items-center justify-center rounded-xl text-[13px] font-semibold ${t.selectorEnlace}`}
            >
              Nuestro
            </Link>
          )}
        </div>

        <nav aria-label="Secciones" className="flex flex-col gap-0.5">
          {grupos.map((g) => (
            <div key={g.titulo} className="flex flex-col gap-0.5">
              <p className={`mx-3 mb-1 mt-3 text-[11px] font-bold uppercase tracking-[0.08em] ${t.grupo}`}>{g.titulo}</p>
              {g.enlaces.map((e) => {
                const esActivo = e.seccion === activo;
                return (
                  <Link
                    key={e.texto}
                    href={e.href}
                    aria-current={esActivo ? "page" : undefined}
                    className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold ${esActivo ? t.activo : t.enlace}`}
                  >
                    <Icono nombre={e.icono} />
                    {e.texto}
                    {e.insignia ? (
                      <span className="ml-auto rounded-full bg-coral px-2 text-[11px] font-extrabold text-carbon">
                        {e.insignia}
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className={`mt-auto flex items-center gap-2.5 rounded-2xl p-3 ${t.selector}`}>
          <Avatar iniciales={usuario.iniciales} tamano={32} />
          <Avatar iniciales={pareja.iniciales} tono="coral" tamano={32} />
          <span className="text-[13px] font-semibold">
            {usuario.nombre} y {pareja.nombre}
          </span>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header
          className={`sticky top-0 z-10 flex items-center justify-between border-b px-5 py-3 lg:hidden ${t.barraMovil}`}
        >
          <Link href="/" aria-label="nosotros., ir al inicio">
            <Logo claro={oscuro} tamano={20} />
          </Link>
          <Avatar iniciales={usuario.iniciales} tamano={36} />
        </header>

        <main className="mx-auto w-full max-w-[1400px] flex-1 px-5 pb-28 pt-6 lg:px-8 lg:pb-10">{children}</main>

        <nav
          aria-label="Navegación principal"
          className={`fixed inset-x-0 bottom-0 z-10 flex justify-around border-t px-2 pb-3 pt-1 lg:hidden ${t.barraMovil}`}
        >
          {navMovil.map((e) => {
            const esActivo = e.seccion === activo;
            return (
              <Link
                key={e.seccion}
                href={e.href}
                aria-current={esActivo ? "page" : undefined}
                className={`flex min-h-12 min-w-16 flex-col items-center justify-center gap-0.5 text-[11px] ${
                  esActivo ? (oscuro ? "font-bold text-salvia" : "font-bold text-bosque") : oscuro ? "font-semibold text-[#A9B8AE]" : "font-semibold text-suave"
                }`}
              >
                <Icono nombre={e.icono} tamano={22} />
                {e.texto}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
