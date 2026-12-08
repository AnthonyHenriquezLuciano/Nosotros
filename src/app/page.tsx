import Link from "next/link";
import { Icono, type NombreIcono } from "@/components/Icono";
import { Logo } from "@/components/Logo";
import { disponible, proximoIngreso } from "@/lib/datos";
import { formatRD, porDia } from "@/lib/finanzas";

const funciones: { icono: NombreIcono; titulo: string; texto: string }[] = [
  { icono: "chispa", titulo: "Dinero realmente disponible", texto: "Cuánto puedes gastar hoy, ya descontadas las facturas y lo que apartaste para tus metas." },
  { icono: "movimientos", titulo: "Se registra solo", texto: "Lee las alertas que ya te envía tu banco, tus mensajes de WhatsApp y tus notas de voz." },
  { icono: "futuro", titulo: "Gemelo financiero", texto: "Prueba decisiones en una copia de tu economía y mira tu futuro a 1, 5, 10 o 20 años." },
  { icono: "decisiones", titulo: "Acuerdos programables", texto: "Lo que acuerdan como pareja se cumple solo, siempre con la firma de los dos." },
  { icono: "candado", titulo: "Cofre de doble llave", texto: "Los ahorros compartidos solo se abren cuando ambos giran su llave." },
  { icono: "lupa", titulo: "Detective de cobros", texto: "Encuentra cobros duplicados, comisiones nuevas y subidas de tarifa, y prepara el reclamo." },
];

export default function Inicio() {
  return (
    <div className="bg-marfil">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Logo />
        <Link href="/panorama" className="flex min-h-11 items-center rounded-xl bg-bosque px-4 text-sm font-bold text-white hover:bg-bosque-oscuro">
          Ver la demo
        </Link>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-16 pt-8 lg:grid-cols-[1.1fr_1fr] lg:pt-16">
          <div className="flex flex-col gap-6">
            <p className="text-sm font-bold uppercase tracking-[0.08em] text-dorado-texto">Finanzas para la vida</p>
            <h1 className="text-4xl font-extrabold leading-[1.05] tracking-tight text-carbon sm:text-6xl">
              Crece por ti.
              <br />
              <span className="text-bosque">Construyan juntos.</span>
            </h1>
            <p className="max-w-xl text-lg leading-relaxed text-[#3F4A43]">
              Organiza tu dinero por tu cuenta y, cuando quieras, vincula a tu pareja para planificar el hogar, decidir
              juntos y cumplir metas compartidas. Sin compartir lo que prefieres guardar.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/panorama" className="flex min-h-12 items-center rounded-2xl bg-bosque px-6 text-base font-bold text-white hover:bg-bosque-oscuro">
                Explorar mi universo
              </Link>
              <Link href="/hogar" className="flex min-h-12 items-center rounded-2xl border border-[#D7CFBB] bg-white px-6 text-base font-bold text-carbon hover:border-bosque">
                Ver el universo en pareja
              </Link>
            </div>
          </div>

          <div className="rounded-[32px] bg-bosque p-6 text-marfil shadow-[0_30px_60px_-30px_rgba(10,90,60,0.55)] sm:p-8">
            <p className="text-sm text-[#CFE3D3]">Dinero realmente disponible</p>
            <p className="num mt-2 text-5xl font-extrabold tracking-tight">{formatRD(disponible)}</p>
            <p className="num mt-2 text-sm text-[#CFE3D3]">
              ≈ {formatRD(porDia(disponible, proximoIngreso.diasRestantes))} por día hasta el {proximoIngreso.dia}
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-2xl bg-white/10 p-4">
                <p className="text-[#CFE3D3]">Tu hora real</p>
                <p className="num mt-1 text-2xl font-extrabold">RD$ 491</p>
              </div>
              <div className="rounded-2xl bg-white/10 p-4">
                <p className="text-[#CFE3D3]">Pulso financiero</p>
                <p className="num mt-1 text-2xl font-extrabold">82/100</p>
              </div>
              <div className="col-span-2 rounded-2xl bg-dorado p-4 text-carbon">
                <p className="font-bold">Vivienda propia · 60%</p>
                <div className="mt-2 h-2 rounded-full bg-carbon/15">
                  <div className="h-2 w-[60%] rounded-full bg-carbon" />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white py-16">
          <div className="mx-auto max-w-6xl px-5">
            <h2 className="max-w-2xl text-3xl font-extrabold tracking-tight">Dos universos, un mismo ecosistema</h2>
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              <div className="rounded-3xl border border-linea bg-crema p-6">
                <p className="text-sm font-bold text-bosque">Mi universo</p>
                <p className="mt-2 text-lg font-bold">Tu independencia financiera</p>
                <p className="mt-2 text-[15px] leading-relaxed text-[#3F4A43]">
                  Cuentas, gastos, presupuestos, inversiones, deudas, metas y patrimonio. Funciona completo aunque estés solo o sola.
                </p>
              </div>
              <div className="rounded-3xl bg-bosque p-6 text-marfil">
                <p className="text-sm font-bold text-[#F3E3B3]">Nuestro universo</p>
                <p className="mt-2 text-lg font-bold">Crecimiento compartido</p>
                <p className="mt-2 text-[15px] leading-relaxed text-[#E6EFE8]">
                  Presupuesto del hogar, aportes justos, metas en pareja, decisiones y acuerdos. Vincularse no comparte tu información privada.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-16">
          <h2 className="text-3xl font-extrabold tracking-tight">Lo que no encontrarás en otra app</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {funciones.map((f) => (
              <article key={f.titulo} className="rounded-3xl border border-linea bg-white p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-salvia-claro text-bosque">
                  <Icono nombre={f.icono} tamano={22} />
                </span>
                <h3 className="mt-4 text-lg font-bold">{f.titulo}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-[#3F4A43]">{f.texto}</p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-linea">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-8 text-sm text-suave">
          <Logo tamano={18} />
          <p>Prototipo con datos ficticios en RD$.</p>
        </div>
      </footer>
    </div>
  );
}
