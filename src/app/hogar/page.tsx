import type { Metadata } from "next";
import { AppShell } from "@/components/AppShell";
import { AvisoEjemplo, SegunModo } from "@/components/ModoEjemplo";
import { Vacio } from "@/components/Vacio";
import { Icono } from "@/components/Icono";
import { Interruptor } from "@/components/Interruptor";
import { Avatar, Barra, Etiqueta, Tarjeta } from "@/components/ui";
import {
  acuerdos,
  agendaCita,
  aportadoMes,
  hogar,
  metaHogar,
  pareja,
  pendientesDeAmbos,
  reparto,
  usuario,
} from "@/lib/datos";
import { formatRD } from "@/lib/finanzas";

export const metadata: Metadata = { title: "Nuestro hogar" };

export default function HogarPage() {
  const aportado = aportadoMes.a + aportadoMes.b;
  const faltaB = reparto.montoB - aportadoMes.b;
  const usoHogar = Math.round((hogar.gastadoHogar / metaHogar) * 100);

  return (
    <AppShell activo="hogar">
      <div className="flex flex-col gap-5">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="tipo-etiqueta text-suave">Nuestro universo · Diciembre 2026</p>
            <h1 className="mt-0.5 tipo-pagina">Nuestro hogar</h1>
          </div>
          <p className="flex items-center gap-2 rounded-full border border-linea bg-white px-3.5 py-2 text-[12.5px]">
            <Icono nombre="candado" tamano={15} className="shrink-0 text-bosque" />
            <span>
              Comparten hogar, metas y patrimonio. <strong>Las cuentas personales siguen privadas.</strong>
            </span>
          </p>
        </header>
        <AvisoEjemplo />
        <SegunModo
          real={<Vacio icono="hogar" ilustracion="hogar" titulo="Aún no has vinculado a tu pareja" texto="Cuando se vinculen, aquí verán el presupuesto del hogar, sus aportes, los acuerdos y las decisiones que necesitan a los dos. Vincularse no comparte tus cuentas personales." pasos={["Invita a tu pareja con su nombre de usuario.", "Elijan qué comparten y qué queda privado.", "Definan cómo aporta cada uno al hogar."]} />}
          ejemplo={
            <>

            <section className="num grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
              <div className="rounded-[20px] bg-bosque p-4 text-marfil">
                <p className="text-[12.5px] text-[#CFE3D3]">Patrimonio conjunto</p>
                <p className="mt-1.5 text-xl font-extrabold sm:text-2xl">{formatRD(hogar.patrimonio)}</p>
                <p className="mt-0.5 text-xs font-bold text-[#F3E3B3]">▲ {hogar.variacion}% en 12 meses</p>
              </div>
              <Tarjeta as="div" className="!rounded-[20px] !p-4 !bg-jardin-oliva">
                <p className="text-[12.5px] text-suave">Presupuesto del hogar</p>
                <p className="mt-1.5 text-xl font-extrabold sm:text-2xl">{usoHogar}%</p>
                <p className="mt-0.5 text-xs text-suave">
                  {formatRD(hogar.gastadoHogar)} de {formatRD(metaHogar).replace("RD$ ", "")}
                </p>
              </Tarjeta>
              <Tarjeta as="div" className="!rounded-[20px] !p-4 !bg-jardin-menta">
                <p className="text-[12.5px] text-suave">Aportes del mes</p>
                <p className="mt-1.5 text-xl font-extrabold sm:text-2xl">{formatRD(aportado)}</p>
                <p className="mt-0.5 text-xs font-semibold text-[#A23A31]">faltan {formatRD(metaHogar - aportado)} · 15 dic</p>
              </Tarjeta>
              <Tarjeta as="div" className="!rounded-[20px] !p-4">
                <p className="text-[12.5px] text-suave">Plan de contingencia</p>
                <p className="mt-1.5 text-xl font-extrabold sm:text-2xl">{hogar.contingenciaMeses} meses</p>
                <p className="mt-0.5 text-xs font-bold text-bosque">meta: 6 meses</p>
              </Tarjeta>
            </section>

            <div className="flex flex-wrap items-start gap-5">
              <div className="flex min-w-0 flex-[999_1_600px] flex-col gap-5">
                <section id="pendientes" className="flex scroll-mt-6 flex-col gap-3">
                  <h2 className="text-base font-bold">Necesita a los dos</h2>
                  <div className="grid grid-cols-[repeat(auto-fit,minmax(230px,1fr))] gap-3.5">
                    {pendientesDeAmbos.map((p) => (
                      <article
                        key={p.titulo}
                        className={`flex flex-col gap-2 rounded-[20px] bg-white p-4 ${p.destacado ? "border-2 border-dorado" : "border border-linea"}`}
                      >
                        <span className="self-start">
                          <Etiqueta tono={p.destacado ? "dorado" : "salvia"}>{p.etiqueta}</Etiqueta>
                        </span>
                        <h3 className="text-[15px] font-bold">{p.titulo}</h3>
                        <p className="text-[12.5px] leading-snug text-suave">{p.detalle}</p>
                        <p className="text-xs font-semibold">{p.estado}</p>
                        <button
                          type="button"
                          className={`mt-auto min-h-10 rounded-xl text-[13px] font-bold ${
                            p.destacado ? "bg-bosque text-white" : "border border-[#D7CFBB] bg-white"
                          }`}
                        >
                          {p.accion}
                        </button>
                      </article>
                    ))}
                  </div>
                </section>

                <Tarjeta className="flex flex-col">
                  <div className="mb-1.5 flex items-center justify-between">
                    <h2 className="text-base font-bold">Acuerdos programables</h2>
                    <button type="button" className="text-[13px] font-bold text-bosque">+ Nuevo acuerdo</button>
                  </div>
                  <ul>
                    {acuerdos.map((a, i) => (
                      <li key={a.si} className={`flex items-center gap-3.5 py-3 ${i < acuerdos.length - 1 ? "border-b border-[#F1ECE0]" : ""}`}>
                        <p className="flex-1 tipo-etiqueta leading-snug">
                          <strong>Si</strong> {a.si}, <strong>entonces</strong> {a.entonces}.
                        </p>
                        <span className="num hidden whitespace-nowrap text-xs text-suave sm:inline">{a.ultima}</span>
                        <Interruptor inicial etiqueta={`Acuerdo: si ${a.si}`} />
                      </li>
                    ))}
                  </ul>
                </Tarjeta>

                <Tarjeta className="flex flex-wrap gap-6">
                  <div className="flex flex-[2_1_320px] flex-col gap-3.5">
                    <div className="flex items-center justify-between">
                      <h2 className="text-base font-bold">Aportes al hogar</h2>
                      <Etiqueta tono="salvia">
                        Proporcional {reparto.porcentajeA} / {reparto.porcentajeB}
                      </Etiqueta>
                    </div>
                    {[
                      { p: usuario, tono: "salvia" as const, hecho: aportadoMes.a, meta: reparto.montoA, color: "bg-bosque" },
                      { p: pareja, tono: "coral" as const, hecho: aportadoMes.b, meta: reparto.montoB, color: "bg-coral" },
                    ].map((x) => (
                      <div key={x.p.nombre} className="num flex items-center gap-3 tipo-etiqueta">
                        <Avatar iniciales={x.p.iniciales} tono={x.tono} />
                        <div className="flex-1">
                          <div className="mb-1.5 flex justify-between">
                            <strong>{x.p.nombre}</strong>
                            <span>
                              {formatRD(x.hecho)} de {formatRD(x.meta).replace("RD$ ", "")}
                            </span>
                          </div>
                          <Barra porcentaje={(x.hecho / x.meta) * 100} color={x.color} alto="h-2.5" etiqueta={`Aporte de ${x.p.nombre}`} />
                        </div>
                      </div>
                    ))}
                    {faltaB > 0 ? (
                      <p className="num text-xs font-semibold text-[#A23A31]">
                        A {pareja.nombre} le faltan {formatRD(faltaB)}, programados para el 15 dic.
                      </p>
                    ) : null}
                  </div>
                  <div className="flex flex-[1_1_220px] flex-col gap-2.5 rounded-[18px] bg-crema p-4">
                    <h3 className="text-sm font-bold">Mi bolsillo</h3>
                    <p className="text-[12.5px] leading-snug text-suave">Monto libre de cada uno. El otro ve el total, no el detalle.</p>
                    <p className="num flex justify-between text-[13px]">
                      <span>{usuario.nombre}</span>
                      <strong>
                        {formatRD(hogar.bolsillo.a.usado)} de {formatRD(hogar.bolsillo.a.total).replace("RD$ ", "")}
                      </strong>
                    </p>
                    <p className="num flex justify-between text-[13px]">
                      <span>{pareja.nombre}</span>
                      <strong>
                        {formatRD(hogar.bolsillo.b.usado)} de {formatRD(hogar.bolsillo.b.total).replace("RD$ ", "")}
                      </strong>
                    </p>
                  </div>
                </Tarjeta>
              </div>

              <aside className="flex min-w-0 flex-[1_1_300px] flex-col gap-4">
                <section className="flex flex-col gap-2.5 rounded-3xl bg-bosque p-5 text-marfil">
                  <p className="text-xs font-bold uppercase tracking-[0.06em] text-[#F3E3B3]">Cita financiera</p>
                  <h2 className="text-[19px] font-extrabold">Domingo 13 · 8:00 p. m.</h2>
                  <ol className="list-decimal pl-5 text-[13px] leading-7 text-[#E6EFE8]">
                    {agendaCita.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ol>
                  <button type="button" className="min-h-[42px] rounded-xl bg-dorado tipo-etiqueta font-extrabold text-carbon">
                    Preparar la cita
                  </button>
                </section>

                <Tarjeta className="flex flex-col gap-2.5">
                  <h2 className="text-[15px] font-bold">Gracias por…</h2>
                  <div className="flex items-start gap-2.5 text-[13px] leading-snug">
                    <Avatar iniciales={pareja.iniciales} tono="coral" tamano={30} />
                    <p>
                      {pareja.nombre} te agradeció <strong>pagar la luz</strong> este mes. <span className="text-suave">ayer</span>
                    </p>
                  </div>
                  <div className="flex items-start gap-2.5 text-[13px] leading-snug">
                    <Avatar iniciales={usuario.iniciales} tamano={30} />
                    <p>
                      Le agradeciste a {pareja.nombre} <strong>cancelar las suscripciones repetidas</strong>.{" "}
                      <span className="text-suave">5 dic</span>
                    </p>
                  </div>
                  <button type="button" className="min-h-10 rounded-xl border border-[#D7CFBB] bg-white text-[13px] font-bold">
                    Agradecer algo
                  </button>
                </Tarjeta>

                <section className="flex items-start gap-3 rounded-3xl border border-[#EBD9A3] bg-dorado-claro p-5">
                  <Icono nombre="regalo" tamano={24} className="shrink-0 text-[#9A7414]" />
                  <div>
                    <h2 className="text-sm font-bold text-dorado-texto">Modo sorpresa</h2>
                    <p className="mt-1 text-[12.5px] leading-relaxed">
                      Hay 1 compra oculta para ti hasta el 14 de febrero. Solo ves que existe.
                    </p>
                  </div>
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
