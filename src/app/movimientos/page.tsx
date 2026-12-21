import type { Metadata } from "next";
import { AppShell } from "@/components/AppShell";
import { AvisoEjemplo, SegunModo } from "@/components/ModoEjemplo";
import { Vacio } from "@/components/Vacio";
import { Icono } from "@/components/Icono";
import { Barra, Etiqueta, Tarjeta } from "@/components/ui";
import {
  gastosHormiga,
  hallazgosDetective,
  inflacionPersonal,
  ingresoMensual,
  movimientos,
  pareja,
  reparto,
  resumen,
  valorHora,
} from "@/lib/datos";
import { formatRD, horasDeTrabajo } from "@/lib/finanzas";

export const metadata: Metadata = { title: "Movimientos" };

export default function MovimientosPage() {
  const porConfirmar = movimientos.filter((m) => m.porConfirmar).length;
  const ahorroDetective = hallazgosDetective.reduce((t, h) => t + h.mensual * 12, 0);
  const maxHormiga = Math.max(...gastosHormiga.map((g) => g.anual));

  return (
    <AppShell activo="movimientos">
      <div className="flex flex-col gap-5">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="tipo-etiqueta text-suave">Diciembre 2026</p>
            <h1 className="mt-0.5 tipo-pagina">Movimientos</h1>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button type="button" className="min-h-11 rounded-xl border border-[#D7CFBB] bg-white px-4 text-sm font-bold">
              Exportar a Excel
            </button>
            <button type="button" className="min-h-11 rounded-xl bg-bosque px-4 text-sm font-bold text-white">
              + Registrar
            </button>
          </div>
        </header>
        <AvisoEjemplo />
        <SegunModo
          real={<Vacio icono="movimientos" titulo="Todavía no hay movimientos" texto="Aquí aparecerán tus ingresos y gastos, con su categoría y cuántas horas de trabajo te costó cada uno. El detective de cobros y tu inflación personal se activan cuando haya movimientos para analizar." />}
          ejemplo={
            <>

            <section className="num grid grid-cols-2 gap-3 sm:gap-3.5 xl:grid-cols-4">
              <Tarjeta as="div" className="!rounded-[18px] !p-4 !bg-jardin-menta">
                <p className="flex items-center gap-1.5 text-[12.5px] text-suave"><Icono nombre="billete" tamano={15} className="text-bosque" />Ingresos</p>
                <p className="mt-1 text-lg font-extrabold sm:text-[22px] text-bosque">{formatRD(ingresoMensual)}</p>
              </Tarjeta>
              <Tarjeta as="div" className="!rounded-[18px] !p-4 !bg-jardin-terracota">
                <p className="flex items-center gap-1.5 text-[12.5px] text-suave"><Icono nombre="tarjeta" tamano={15} className="text-coral-texto" />Gastos al día 8</p>
                <p className="mt-1 text-lg font-extrabold sm:text-[22px] text-[#A23A31]">{formatRD(resumen.gastosMes)}</p>
              </Tarjeta>
              <Tarjeta as="div" className="!rounded-[18px] !p-4">
                <p className="text-[12.5px] text-suave">Se registraron solos</p>
                <p className="mt-1 text-lg font-extrabold sm:text-[22px]">94%</p>
              </Tarjeta>
              <div className="rounded-[18px] border border-[#EBD9A3] bg-dorado-claro p-4">
                <p className="text-[12.5px] text-dorado-texto">Por confirmar</p>
                <p className="mt-1 text-lg font-extrabold sm:text-[22px]">{porConfirmar}</p>
              </div>
            </section>

            <div className="flex flex-wrap items-start gap-5">
              <Tarjeta className="flex min-w-0 flex-[999_1_620px] flex-col gap-3 !px-2 !pb-2">
                <div className="flex flex-wrap items-center gap-2 px-3">
                  <button type="button" aria-pressed="true" className="min-h-9 rounded-full bg-carbon px-3.5 text-[13px] font-semibold text-white">
                    Todos
                  </button>
                  {["Por confirmar", "Compartidos", "Recurrentes"].map((f) => (
                    <button
                      key={f}
                      type="button"
                      aria-pressed="false"
                      className="min-h-9 rounded-full border border-[#E1DAC8] bg-white px-3.5 text-[13px] font-semibold"
                    >
                      {f}
                    </button>
                  ))}
                  <span className="ml-auto text-[12.5px] text-suave">Horas calculadas con tu hora real ({formatRD(valorHora)})</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[680px] border-collapse tipo-etiqueta">
                    <caption className="sr-only">Movimientos de diciembre</caption>
                    <thead>
                      <tr className="border-b border-linea text-left text-[11.5px] uppercase tracking-[0.06em] text-suave">
                        <th scope="col" className="px-3 py-2.5 font-bold">Fecha</th>
                        <th scope="col" className="px-3 py-2.5 font-bold">Descripción</th>
                        <th scope="col" className="px-3 py-2.5 font-bold">Categoría</th>
                        <th scope="col" className="px-3 py-2.5 font-bold">Llegó por</th>
                        <th scope="col" className="px-3 py-2.5 text-right font-bold">Horas</th>
                        <th scope="col" className="px-3 py-2.5 text-right font-bold">Monto</th>
                      </tr>
                    </thead>
                    <tbody>
                      {movimientos.map((m, i) => (
                        <tr key={i} className={`border-b border-[#F1ECE0] ${m.porConfirmar ? "bg-[#FFFBEF]" : ""}`}>
                          <td className="num whitespace-nowrap px-3 py-3 text-suave">{m.fecha}</td>
                          <td className="px-3 py-3">
                            <span className="flex flex-wrap items-center gap-1.5">
                              <strong className="font-bold">{m.nombre}</strong>
                              {m.compartido ? (
                                <Etiqueta tono="coral">
                                  {reparto.porcentajeA}/{reparto.porcentajeB} con {pareja.nombre}
                                </Etiqueta>
                              ) : null}
                              {m.porConfirmar ? <Etiqueta tono="dorado">Confirmar</Etiqueta> : null}
                            </span>
                          </td>
                          <td className="px-3 py-3 text-[#3F4A43]">{m.categoria}</td>
                          <td className="px-3 py-3">
                            <span className="whitespace-nowrap rounded-lg bg-arena px-2 py-1 text-xs font-bold text-[#3F4A43]">{m.origen}</span>
                          </td>
                          <td className="num px-3 py-3 text-right font-semibold text-[#7A5A0E]">
                            {m.monto < 0 ? `${horasDeTrabajo(m.monto, valorHora)} h` : ""}
                          </td>
                          <td className={`num whitespace-nowrap px-3 py-3 text-right font-extrabold ${m.monto > 0 ? "text-bosque" : ""}`}>
                            {m.monto > 0 ? `+ ${formatRD(m.monto)}` : formatRD(m.monto)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Tarjeta>

              <aside className="flex min-w-0 flex-[1_1_300px] flex-col gap-4">
                <section id="detective" className="flex scroll-mt-6 flex-col gap-2.5 rounded-3xl bg-carbon p-5 text-marfil">
                  <div className="flex items-center gap-2.5">
                    <Icono nombre="lupa" tamano={22} className="text-dorado" />
                    <h2 className="text-[15px] font-bold">Detective de cobros</h2>
                  </div>
                  <p className="num text-[26px] font-extrabold text-[#F3E3B3]">
                    {formatRD(ahorroDetective)} <span className="text-[13px] font-semibold text-marfil">al año</span>
                  </p>
                  <ul className="flex flex-col gap-1.5 text-[13px] text-[#C9C4B8]">
                    {hallazgosDetective.map((h) => (
                      <li key={h.titulo} className="flex justify-between gap-3">
                        <span>{h.titulo}</span>
                        <span className="num whitespace-nowrap text-marfil">{formatRD(h.mensual)}/mes</span>
                      </li>
                    ))}
                  </ul>
                  <button type="button" className="mt-1 min-h-[42px] rounded-xl bg-dorado tipo-etiqueta font-extrabold text-carbon">
                    Ver y reclamar
                  </button>
                </section>

                <Tarjeta className="flex flex-col gap-3">
                  <h2 className="text-[15px] font-bold">Radar de gastos hormiga</h2>
                  <ul className="num flex flex-col gap-2.5 text-[13px]">
                    {gastosHormiga.map((g) => (
                      <li key={g.nombre}>
                        <div className="mb-1 flex justify-between">
                          <span>{g.nombre}</span>
                          <strong>{formatRD(g.anual)}/año</strong>
                        </div>
                        <Barra
                          porcentaje={(g.anual / maxHormiga) * 100}
                          color={g.anual > 20_000 ? "bg-coral" : "bg-dorado"}
                          alto="h-1.5"
                          etiqueta={`${g.nombre} frente al mayor gasto hormiga`}
                        />
                      </li>
                    ))}
                  </ul>
                </Tarjeta>

                <Tarjeta className="flex items-center gap-3.5" as="section">
                  <div id="inflacion" className="num shrink-0 scroll-mt-6 rounded-2xl bg-coral-claro px-3.5 py-2.5 text-center">
                    <p className="text-2xl font-extrabold text-coral-texto">{inflacionPersonal.tuya}%</p>
                    <p className="text-[11px] font-bold text-coral-texto">tu inflación</p>
                  </div>
                  <p className="text-[13px] leading-relaxed">
                    {inflacionPersonal.categoriaPrincipal} sube <strong>{inflacionPersonal.subida}%</strong> y empuja todo. El
                    promedio general es {inflacionPersonal.referencia}%*.
                  </p>
                </Tarjeta>

                <section className="flex flex-col gap-2 rounded-3xl bg-salvia-claro p-5">
                  <h2 className="text-sm font-bold text-bosque">Cómo llegan tus movimientos</h2>
                  <p className="text-[12.5px] leading-relaxed text-[#2F4A3B]">
                    SMS y correos del banco, WhatsApp, notas de voz y fotos de factura. Sin claves del banco: solo los
                    remitentes que elegiste.
                  </p>
                  <p className="text-[11px] text-[#4E6356]">*Dato de referencia ficticio.</p>
                </section>
              </aside>
            </div>
            </>
          }
        />
      </div>
    </AppShell>
  );
}
