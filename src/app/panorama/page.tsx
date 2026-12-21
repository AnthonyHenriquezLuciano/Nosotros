import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { AvisoEjemplo, SegunModo } from "@/components/ModoEjemplo";
import { Vacio } from "@/components/Vacio";
import { Icono } from "@/components/Icono";
import { FechaHoy, Saludo } from "@/components/CuentaActual";
import { Barra, Tarjeta } from "@/components/ui";
import {
  aportesPlanificados,
  diasSemana,
  disponible,
  facturasPendientes,
  fechaHoy,
  flujoProximo,
  metas,
  pareja,
  proximoIngreso,
  resumen,
  saldoEnCuentas,
  valorHora,
  valorHoraNominal,
} from "@/lib/datos";
import { climaDelDia, formatRD, formatRDCompacto, porDia, saldoProyectado, type Clima } from "@/lib/finanzas";

export const metadata: Metadata = { title: "Panorama" };

const DIAS = 14;
const saldoPasado = [61_200, 58_400, 57_100, 56_300, 54_900, 53_600, 52_300]; // 2 al 8 de dic

function IconoClima({ clima }: { clima: Clima }) {
  if (clima === "despejado") {
    return (
      <svg viewBox="0 0 24 24" width="24" height="24" role="img" aria-label="Despejado">
        <circle cx="12" cy="12" r="4.5" fill="#D4A72C" />
        <path
          d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"
          stroke="#D4A72C"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" role="img" aria-label={clima === "tormenta" ? "Tormenta" : "Nublado"}>
      <path d="M7 16h10a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 7.1 7.1 4.5 4.5 0 0 0 7 16z" fill="#A9BBAE" />
      {clima === "tormenta" ? (
        <path d="M9 19l-1 3M13 19l-1 3M17 19l-1 3" stroke="#BC6658" strokeWidth="2" strokeLinecap="round" />
      ) : null}
    </svg>
  );
}

function rutaLinea(valores: number[], ancho: number, alto: number, min: number, max: number, desde = 0, total = valores.length) {
  return valores
    .map((v, i) => {
      const x = ((desde + i) / (total - 1)) * ancho;
      const y = alto - ((v - min) / (max - min)) * (alto - 16) - 8;
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
}

export default function PanoramaPage() {
  const saldos = saldoProyectado(saldoEnCuentas, flujoProximo, DIAS);
  const dias = saldos.map((saldo, i) => ({
    dia: fechaHoy.dia + i,
    semana: diasSemana[i % 7],
    saldo,
    clima: climaDelDia(flujoProximo, i + 1),
  }));
  const tormenta = dias.find((d, i) => i > 0 && d.clima === "tormenta" && d.saldo < 50_000 && d.dia > proximoIngreso.dia);

  const serie = [...saldoPasado, ...saldos.slice(1)];
  const min = Math.min(...serie) * 0.9;
  const max = Math.max(...serie) * 1.05;
  const total = serie.length;
  const real = rutaLinea(saldoPasado, 620, 170, min, max, 0, total);
  const proyectado = rutaLinea(saldos, 620, 170, min, max, saldoPasado.length - 1, total);

  return (
    <AppShell activo="panorama">
      <div className="flex flex-col gap-5">
        <header className="jardin-bienvenida flex min-w-0 items-center justify-between gap-2 rounded-[24px] border px-4 py-3 sm:gap-5 sm:px-6">
          <div className="min-w-0 flex-1">
            <p className="min-h-5 tipo-etiqueta text-suave"><FechaHoy /></p>
            <h1 className="mt-0.5 tipo-pagina break-words text-bosque"><Saludo /></h1>
            <SegunModo
              real={<p className="mt-1.5 max-w-lg text-sm leading-relaxed text-[#3F4A43]">Organiza tus cuentas para empezar a ver tu panorama financiero.</p>}
              ejemplo={
                <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-[#3F4A43]">
                  Vas bien: con tu ritmo actual cierras diciembre con{" "}
                  <strong className="text-bosque">RD$ 26,400 ahorrados</strong>, 10% más que noviembre.
                </p>
              }
            />
          </div>
          <span aria-hidden="true" className="jardin-ilustracion jardin-crecimiento h-24 w-24 sm:h-28 sm:w-40 lg:h-32 lg:w-48" />
        </header>
        <AvisoEjemplo />
        <SegunModo
          real={<Vacio icono="panorama" titulo="Tu panorama está listo para empezar" texto="Cuando registres tus cuentas, ingresos y gastos, aquí verás tu dinero realmente disponible, el clima financiero de los próximos días y el avance de tus metas." pasos={["Agrega tus cuentas y su saldo de hoy.", "Registra tus ingresos y tus facturas fijas.", "Crea tu primera meta de ahorro."]}><Link href="/cuentas" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-bosque px-5 text-sm font-semibold text-white hover:bg-bosque-oscuro"><Icono nombre="mas" tamano={17} /> Agregar mis cuentas</Link></Vacio>}
          ejemplo={
            <>

            <div className="flex flex-wrap items-start gap-5">
              <div className="flex min-w-0 flex-[999_1_620px] flex-col gap-5">
                <section className="flex flex-wrap gap-5 rounded-[24px] border border-[#DCE7D8] bg-[#EDF3E9] p-4 text-carbon sm:p-5">
                  <div className="flex min-w-0 flex-[1_1_240px] flex-col gap-2.5">
                    <p className="tipo-etiqueta font-semibold text-bosque">Dinero realmente disponible</p>
                    <p className="num text-[clamp(27px,3vw,40px)] [overflow-wrap:anywhere] font-extrabold leading-tight tracking-tight text-bosque">{formatRD(disponible)}</p>
                    <p className="num text-[13px] text-suave">
                      ≈ {formatRD(porDia(disponible, proximoIngreso.diasRestantes))} por día hasta tu ingreso del{" "}
                      {proximoIngreso.dia}
                    </p>
                    <dl className="num mt-1.5 flex flex-col gap-1.5 rounded-2xl border border-[#DDE7D8] bg-white/75 px-3.5 py-3 text-[13px]">
                      <div className="flex justify-between">
                        <dt className="text-suave">Saldo en cuentas</dt>
                        <dd className="font-bold">{formatRD(saldoEnCuentas)}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-suave">Facturas antes del {proximoIngreso.dia}</dt>
                        <dd className="font-bold">{formatRD(-facturasPendientes.reduce((t, f) => t + f.monto, 0))}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-suave">Aportes a metas</dt>
                        <dd className="font-bold">{formatRD(-aportesPlanificados)}</dd>
                      </div>
                    </dl>
                  </div>

                  <div className="flex min-w-0 flex-[2_1_380px] flex-col gap-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                      <h2 className="text-[15px] font-bold">Clima financiero · próximos 14 días</h2>
                      <span className="text-xs text-suave">saldo proyectado</span>
                    </div>
                    <ol className="grid grid-cols-7 gap-1 sm:gap-2">
                      {dias.map((d, i) => (
                        <li
                          key={d.dia}
                          className={`flex min-w-0 flex-col items-center gap-1 rounded-xl px-0.5 py-2.5 text-center sm:rounded-2xl sm:px-1 ${
                            i === 0 ? "bg-[#D7E6D3] ring-1 ring-[#9BB59B]" : d.clima === "tormenta" ? "bg-jardin-terracota" : "bg-white/75"
                          }`}
                        >
                          <span className="text-[11px] font-bold text-suave">{d.semana}</span>
                          <span className="num text-xs font-bold">{d.dia}</span>
                          <IconoClima clima={d.clima} />
                          <span className={`num text-[11.5px] font-bold ${d.clima === "tormenta" ? "text-coral-texto" : ""}`}>
                            {Math.round(d.saldo / 1000)}K
                          </span>
                        </li>
                      ))}
                    </ol>
                    {tormenta ? (
                      <p className="flex items-center gap-1.5 text-[12.5px] text-coral-texto">
                        <Icono nombre="alerta" tamano={16} className="text-coral-texto" />
                        Tormenta el día {tormenta.dia}: el alquiler cae con tu saldo más bajo después de cobrar.
                      </p>
                    ) : null}
                  </div>
                </section>

                <section className="num grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
                  <Tarjeta as="div" className="!rounded-[20px] !p-4 !bg-jardin-menta">
                    <p className="flex items-center gap-1.5 text-[12.5px] text-suave"><Icono nombre="inflacion" tamano={15} className="text-bosque" />Riqueza neta</p>
                    <p className="mt-1.5 text-xl font-extrabold sm:text-[23px]">{formatRDCompacto(resumen.riquezaNeta)}</p>
                    <p className="mt-0.5 text-xs font-bold text-bosque">▲ {resumen.variacionRiqueza}% en 6 meses</p>
                  </Tarjeta>
                  <Tarjeta as="div" className="!rounded-[20px] !p-4">
                    <p className="flex items-center gap-1.5 text-[12.5px] text-suave"><Icono nombre="presupuestos" tamano={15} className="text-bosque" />Pulso financiero</p>
                    <p className="mt-1.5 text-xl font-extrabold sm:text-[23px]">
                      {resumen.pulso} <span className="text-[13px] font-semibold text-suave">/ 100</span>
                    </p>
                    <p className="mt-0.5 text-xs font-bold text-bosque">Estable · +4 pts</p>
                  </Tarjeta>
                  <Tarjeta as="div" className="!rounded-[20px] !p-4 !bg-jardin-oliva">
                    <p className="flex items-center gap-1.5 text-[12.5px] text-suave"><Icono nombre="alcancia" tamano={15} className="text-bosque" />Ahorro del mes</p>
                    <p className="mt-1.5 text-xl font-extrabold sm:text-[23px]">{formatRD(resumen.ahorroMes)}</p>
                    <p className="mt-0.5 text-xs font-bold text-bosque">20% de tu ingreso</p>
                  </Tarjeta>
                  <div className="rounded-[20px] border border-[#EBD9A3] bg-dorado-claro p-4">
                    <p className="flex items-center gap-1.5 text-[12.5px] text-dorado-texto"><Icono nombre="futuro" tamano={15} />Tu hora real</p>
                    <p className="mt-1.5 text-xl font-extrabold sm:text-[23px]">{formatRD(valorHora)}</p>
                    <p className="mt-0.5 text-xs font-semibold text-[#6B5B33]">
                      no {formatRD(valorHoraNominal)}: cuenta traslado y almuerzo
                    </p>
                  </div>
                </section>

                <Tarjeta className="flex flex-col gap-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <h2 className="text-base font-bold">Flujo de diciembre</h2>
                    <div className="flex gap-4 text-xs text-suave">
                      <span className="flex items-center gap-1.5">
                        <i className="h-[3px] w-4 bg-bosque" />
                        Real
                      </span>
                      <span className="flex items-center gap-1.5">
                        <i className="w-4 border-t-[3px] border-dashed border-salvia" />
                        Proyectado
                      </span>
                    </div>
                  </div>
                  <svg
                    viewBox="0 0 620 170"
                    width="100%"
                    height="170"
                    preserveAspectRatio="none"
                    role="img"
                    aria-label="Saldo diario: baja hasta el 14, sube con la nómina del 15 y cae con el alquiler del 18"
                  >
                    <path d="M0 42H620M0 85H620M0 128H620" stroke="#F1ECE0" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                    <path d={real} fill="none" stroke="#0A5A3C" strokeWidth="3" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                    <path
                      d={proyectado}
                      fill="none"
                      stroke="#86B087"
                      strokeWidth="3"
                      strokeDasharray="7 6"
                      strokeLinejoin="round"
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>
                  <div className="num flex justify-between text-[11.5px] text-suave">
                    <span>2 dic</span>
                    <span>8 · hoy</span>
                    <span>15</span>
                    <span>21</span>
                  </div>
                </Tarjeta>

                <section id="metas" className="grid scroll-mt-6 grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
                  {metas.map((m) => {
                    const pct = Math.round((m.ahorrado / m.meta) * 100);
                    return (
                      <Tarjeta as="article" key={m.nombre} className="flex flex-col gap-2 !rounded-[20px] !p-4">
                        <div className="flex items-center justify-between">
                          <h3 className="text-[14.5px] font-bold">{m.nombre}</h3>
                          <span className={`num text-[13px] font-extrabold ${m.color === "dorado" ? "text-dorado-texto" : "text-bosque"}`}>
                            {pct}%
                          </span>
                        </div>
                        <Barra porcentaje={pct} color={m.color === "dorado" ? "bg-dorado" : "bg-bosque"} etiqueta={`Progreso de ${m.nombre}`} />
                        <p className="num text-[12.5px] text-suave">
                          {formatRD(m.ahorrado)} de {formatRD(m.meta).replace("RD$ ", "")} · {m.llegada}
                        </p>
                      </Tarjeta>
                    );
                  })}
                </section>
              </div>

              <aside className="flex min-w-0 flex-[1_1_300px] flex-col gap-4">
                <Tarjeta className="flex flex-col gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-bosque text-dorado">
                      <Icono nombre="chispa" />
                    </span>
                    <h2 className="text-[15px] font-bold">Copiloto</h2>
                  </div>
                  <p className="rounded-2xl rounded-bl-sm bg-crema p-3 tipo-etiqueta leading-relaxed">
                    Tu café diario suma <strong>RD$ 36,000 al año</strong>. Si lo bajas a 3 días por semana, el Viaje a Japón
                    llega <strong>5 semanas antes</strong>.
                  </p>
                  <label className="sr-only" htmlFor="pregunta-copiloto">
                    Pregúntale al copiloto
                  </label>
                  <input
                    id="pregunta-copiloto"
                    placeholder="Pregúntale algo…"
                    className="min-h-11 rounded-xl border border-[#D7CFBB] bg-white px-3.5 tipo-etiqueta"
                  />
                </Tarjeta>

                <Tarjeta className="flex flex-col gap-2.5">
                  <h2 className="text-[15px] font-bold">Esta semana</h2>
                  <ul className="num flex flex-col gap-2.5 tipo-etiqueta">
                    {facturasPendientes.map((f) => (
                      <li key={f.nombre} className="flex items-center gap-3">
                        <span className="w-12 rounded-lg bg-arena py-1 text-center text-[11.5px] font-extrabold">{f.dia} dic</span>
                        <span className="flex-1">{f.nombre}</span>
                        <strong>{formatRD(f.monto).replace("RD$ ", "")}</strong>
                      </li>
                    ))}
                    <li className="flex items-center gap-3">
                      <span className="w-12 rounded-lg bg-salvia-claro py-1 text-center text-[11.5px] font-extrabold text-bosque">
                        {proximoIngreso.dia} dic
                      </span>
                      <span className="flex-1">Nómina</span>
                      <strong className="text-bosque">+{formatRD(proximoIngreso.monto).replace("RD$ ", "")}</strong>
                    </li>
                  </ul>
                </Tarjeta>

                <section className="flex flex-col gap-2.5 rounded-3xl bg-carbon p-5 text-marfil">
                  <div className="flex items-center justify-between">
                    <h2 className="text-[15px] font-bold">Reto con {pareja.nombre}</h2>
                    <span className="num text-xs text-[#C9C4B8]">Día 8 de 31</span>
                  </div>
                  <p className="text-sm font-bold">Diciembre sin delivery</p>
                  <div className="num flex gap-2.5 text-[13px]">
                    <div className="flex-1 rounded-xl bg-white/10 p-2.5">
                      Tú
                      <br />
                      <strong className="text-lg">2</strong> pedidos
                    </div>
                    <div className="flex-1 rounded-xl bg-dorado/25 p-2.5">
                      {pareja.nombre}
                      <br />
                      <strong className="text-lg">1</strong> pedido
                    </div>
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
