import type { Metadata } from "next";
import { AppShell } from "@/components/AppShell";
import { AvisoEjemplo, SegunModo } from "@/components/ModoEjemplo";
import { Vacio } from "@/components/Vacio";
import { Simulador } from "@/components/Simulador";
import { resumen, valorHora } from "@/lib/datos";

export const metadata: Metadata = { title: "Futuro" };

export default function FuturoPage() {
  return (
    <AppShell activo="futuro" oscuro>
      <div className="flex flex-col gap-5">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[13.5px] text-[#A9B8AE]">Gemelo financiero · Yo del futuro</p>
            <h1 className="mt-0.5 text-3xl font-extrabold tracking-tight lg:text-[32px]">¿Cómo se ve tu futuro?</h1>
          </div>
          <p className="max-w-sm text-[13px] leading-relaxed text-[#A9B8AE]">
            Mueve los controles. Es una simulación: no mueve dinero ni crea compromisos.
          </p>
        </header>
        <AvisoEjemplo />
        <SegunModo
          real={<Vacio oscuro icono="futuro" titulo="Tu gemelo financiero necesita datos" texto="Cuando registres lo que tienes y lo que ahorras cada mes, aquí podrás simular tu futuro a 1, 5, 10 o 20 años y probar decisiones sin arriesgar dinero." />}
          ejemplo={
            <>
            <Simulador inicial={resumen.riquezaNeta} valorHora={valorHora} />
            </>
          }
        />
      </div>
    </AppShell>
  );
}
