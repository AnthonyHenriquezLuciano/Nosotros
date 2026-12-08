"use client";

import { useId, useState } from "react";
import { formatRD, formatRDCompacto, primerAnoQueAlcanza, proyectar, type EventoDeVida } from "@/lib/finanzas";

const ANO_ACTUAL = 2026;
const BASE = { aporteMensual: 24_000, tasaAnual: 6 };
const GASTO_MENSUAL = 78_450;

export function Simulador({ inicial, valorHora }: { inicial: number; valorHora: number }) {
  const [aporte, setAporte] = useState(30_000);
  const [tasa, setTasa] = useState(7);
  const [anos, setAnos] = useState(10);
  const [carro, setCarro] = useState(false);
  const [aumento, setAumento] = useState(false);
  const id = useId();

  const eventos: EventoDeVida[] = [];
  if (carro) eventos.push({ tipo: "gasto", ano: 1, monto: 136_000 });
  if (aumento) eventos.push({ tipo: "aumento", ano: 2, porcentaje: 15 });

  const escenario = proyectar({ inicial, aporteMensual: aporte, tasaAnual: tasa, anos, eventos });
  const base = proyectar({ inicial, aporteMensual: BASE.aporteMensual, tasaAnual: BASE.tasaAnual, anos });
  const final = escenario[anos];
  const finalBase = base[anos];
  const diferencia = final - finalBase;
  const anoFinal = ANO_ACTUAL + anos;
  const pasivo = (final * 0.04) / 12;
  const extra = aporte - BASE.aporteMensual;
  const horasExtra = extra > 0 ? extra / valorHora : 0;
  const hito = primerAnoQueAlcanza(escenario, 5_000_000, ANO_ACTUAL);
  const hitoBase = primerAnoQueAlcanza(base, 5_000_000, ANO_ACTUAL);

  const W = 640;
  const H = 230;
  const max = Math.max(final, finalBase) * 1.08;
  const linea = (serie: number[]) =>
    serie
      .map((v, i) => `${i === 0 ? "M" : "L"}${((i / anos) * W).toFixed(1)} ${(H - (v / max) * (H - 10)).toFixed(1)}`)
      .join(" ");
  const rutaEscenario = linea(escenario);

  const evento = (activo: boolean) =>
    `min-h-[42px] rounded-xl border px-3 text-left text-[13px] font-semibold transition-colors ${
      activo ? "border-dorado bg-dorado/15" : "border-[#2E4639] hover:border-[#4E6B3A]"
    }`;

  return (
    <div className="flex flex-wrap items-start gap-5">
      <section className="flex min-w-0 flex-[1_1_300px] flex-col gap-5 rounded-3xl border border-noche-linea bg-noche-tarjeta p-5">
        <h2 className="text-[15px] font-bold">Tu gemelo</h2>

        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between text-[13px]">
            <label htmlFor={`${id}-aporte`} className="text-[#C3D0C7]">Ahorro mensual</label>
            <strong className="num text-[#F3E3B3]">{formatRD(aporte)}</strong>
          </div>
          <input id={`${id}-aporte`} type="range" min={5_000} max={60_000} step={1_000} value={aporte}
            onChange={(e) => setAporte(Number(e.target.value))} className="h-7 w-full" />
          <span className="num text-[11.5px] text-[#8FA197]">Hoy ahorras {formatRD(BASE.aporteMensual)}</span>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between text-[13px]">
            <label htmlFor={`${id}-tasa`} className="text-[#C3D0C7]">Rendimiento anual</label>
            <strong className="num text-[#F3E3B3]">{tasa}%</strong>
          </div>
          <input id={`${id}-tasa`} type="range" min={2} max={12} step={0.5} value={tasa}
            onChange={(e) => setTasa(Number(e.target.value))} className="h-7 w-full" />
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between text-[13px]">
            <label htmlFor={`${id}-anos`} className="text-[#C3D0C7]">Horizonte</label>
            <strong className="num text-[#F3E3B3]">{anos} {anos === 1 ? "año" : "años"}</strong>
          </div>
          <input id={`${id}-anos`} type="range" min={1} max={30} step={1} value={anos}
            onChange={(e) => setAnos(Number(e.target.value))} className="h-7 w-full" />
        </div>

        <div className="flex flex-col gap-2.5 border-t border-noche-linea pt-4">
          <p className="text-xs font-bold uppercase tracking-[0.06em] text-[#8FA197]">Eventos de vida</p>
          <button type="button" aria-pressed={carro} onClick={() => setCarro((v) => !v)} className={evento(carro)}>
            Comprar vehículo usado en 2027 (− RD$ 136,000)
          </button>
          <button type="button" aria-pressed={aumento} onClick={() => setAumento((v) => !v)} className={evento(aumento)}>
            Aumento de 15% en 2028
          </button>
        </div>
      </section>

      <div className="flex min-w-0 flex-[3_1_560px] flex-col gap-5">
        <section className="flex flex-col gap-3 rounded-3xl border border-noche-linea bg-noche-tarjeta p-5 lg:p-6">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="text-[13px] text-[#A9B8AE]">Tu riqueza neta en {anoFinal}</p>
              <p className="num mt-1 text-[44px] font-extrabold leading-none tracking-tight text-[#F3E3B3]" aria-live="polite">
                {formatRDCompacto(final)}
              </p>
            </div>
            <div className="num text-right">
              <p className="text-[13px] text-[#A9B8AE]">Si sigues igual</p>
              <p className="mt-1 text-[22px] font-extrabold text-salvia">{formatRDCompacto(finalBase)}</p>
            </div>
            <div className="num text-right">
              <p className="text-[13px] text-[#A9B8AE]">Diferencia</p>
              <p className="mt-1 text-[22px] font-extrabold">
                {diferencia >= 0 ? "+ " : ""}
                {formatRDCompacto(diferencia)}
              </p>
            </div>
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} preserveAspectRatio="none" role="img"
            aria-label={`Proyección a ${anos} años: ${formatRDCompacto(final)} con tu gemelo y ${formatRDCompacto(finalBase)} si sigues igual`}>
            <path d="M0 57H640M0 115H640M0 172H640" stroke="#23372D" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            <path d={`${rutaEscenario} L${W} ${H} L0 ${H} Z`} fill="#D4A72C" fillOpacity="0.12" />
            <path d={linea(base)} fill="none" stroke="#86B087" strokeWidth="2.5" strokeDasharray="7 6" vectorEffect="non-scaling-stroke" />
            <path d={rutaEscenario} fill="none" stroke="#D4A72C" strokeWidth="3" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="num flex justify-between text-[11.5px] text-[#8FA197]">
            <span>{ANO_ACTUAL}</span>
            <span>{ANO_ACTUAL + Math.round(anos / 2)}</span>
            <span>{anoFinal}</span>
          </div>
          <div className="flex gap-4 text-xs text-[#A9B8AE]">
            <span className="flex items-center gap-1.5"><i className="h-[3px] w-4 bg-dorado" />Tu gemelo</span>
            <span className="flex items-center gap-1.5"><i className="w-4 border-t-[3px] border-dashed border-salvia" />Si sigues igual</span>
          </div>
        </section>

        <section className="num grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
          <div className="rounded-[20px] border border-noche-linea bg-noche-tarjeta p-4">
            <p className="text-[12.5px] text-[#A9B8AE]">Ingreso pasivo al mes</p>
            <p className="mt-1.5 text-[22px] font-extrabold">{formatRD(pasivo)}</p>
            <p className="mt-0.5 text-xs font-semibold text-salvia">cubre {Math.round((pasivo / GASTO_MENSUAL) * 100)}% de tus gastos</p>
          </div>
          <div className="rounded-[20px] border border-noche-linea bg-noche-tarjeta p-4">
            <p className="text-[12.5px] text-[#A9B8AE]">Llegas a RD$ 5 M</p>
            <p className="mt-1.5 text-[22px] font-extrabold">{hito ?? `después de ${anoFinal}`}</p>
            <p className="mt-0.5 text-xs font-semibold text-salvia">si sigues igual: {hitoBase ?? `después de ${anoFinal}`}</p>
          </div>
          <div className="rounded-[20px] border border-noche-linea bg-noche-tarjeta p-4">
            <p className="text-[12.5px] text-[#A9B8AE]">Esfuerzo extra</p>
            <p className="mt-1.5 text-[22px] font-extrabold">{horasExtra.toFixed(1)} h</p>
            <p className="mt-0.5 text-xs font-semibold text-salvia">de tu hora real al mes</p>
          </div>
        </section>

        <section className="flex items-start gap-3.5 rounded-[22px] border border-[#4E6B3A] bg-[#1C2E22] p-5">
          <svg viewBox="0 0 24 24" width="26" height="26" fill="#D4A72C" aria-hidden="true" className="shrink-0">
            <path d="M12 2l2.2 6.3L20.5 10.5l-6.3 2.2L12 19l-2.2-6.3L3.5 10.5l6.3-2.2z" />
          </svg>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.06em] text-[#F3E3B3]">Mensaje de tu yo de {anoFinal}</p>
            <p className="mt-1.5 text-[15px] italic leading-relaxed">
              {diferencia >= 0
                ? `“Ese ahorro de más que hoy te cuesta ${horasExtra > 0 ? `${Math.round(horasExtra)} horas al mes` : "tan poco"} es lo que hoy me deja elegir en qué trabajar.”`
                : "“Vamos más lento de lo que podríamos. Todavía estás a tiempo de ajustar el rumbo.”"}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
