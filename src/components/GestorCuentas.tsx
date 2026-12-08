"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  esDeuda,
  MONEDAS,
  NOMBRES_TIPO,
  resumirCuentas,
  TIPOS,
  validarCuenta,
  type Cuenta,
  type Moneda,
  type TipoCuenta,
} from "@/lib/cuentas";
import { clienteNavegador } from "@/lib/supabase/navegador";
import { Icono, type NombreIcono } from "./Icono";
import { useModoEjemplo } from "./ModoEjemplo";
import { Vacio } from "./Vacio";

const miles = new Intl.NumberFormat("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
function dinero(monto: number, moneda: Moneda) {
  return `${moneda === "USD" ? "US$" : "RD$"} ${miles.format(monto)}`;
}

const ICONO_TIPO: Record<TipoCuenta, NombreIcono> = {
  corriente: "banco",
  ahorro: "alcancia",
  efectivo: "billete",
  tarjeta: "tarjeta",
  inversion: "inflacion",
  prestamo: "documento",
};

const EJEMPLO: Cuenta[] = [
  { id: "e1", nombre: "Principal", tipo: "corriente", institucion: "Mi banco", moneda: "DOP", saldo: 25_000, limite: null },
  { id: "e2", nombre: "Ahorro casa", tipo: "ahorro", institucion: "Mi banco", moneda: "DOP", saldo: 320_000, limite: null },
  { id: "e3", nombre: "Cartera", tipo: "efectivo", institucion: null, moneda: "DOP", saldo: 4_300, limite: null },
  { id: "e4", nombre: "Certificado", tipo: "inversion", institucion: "Cooperativa", moneda: "DOP", saldo: 850_000, limite: null },
  { id: "e5", nombre: "Ahorro en dólares", tipo: "ahorro", institucion: "Mi banco", moneda: "USD", saldo: 1_200, limite: null },
  { id: "e6", nombre: "Visa", tipo: "tarjeta", institucion: "Mi banco", moneda: "DOP", saldo: 47_000, limite: 150_000 },
  { id: "e7", nombre: "Préstamo personal", tipo: "prestamo", institucion: "Cooperativa", moneda: "DOP", saldo: 423_000, limite: null },
];

type Edicion = { modo: "nueva" } | { modo: "editar"; cuenta: Cuenta } | null;

function aCuenta(fila: Record<string, unknown>): Cuenta {
  return {
    id: String(fila.id),
    nombre: String(fila.nombre),
    tipo: fila.tipo as TipoCuenta,
    institucion: (fila.institucion as string | null) ?? null,
    moneda: fila.moneda as Moneda,
    saldo: Number(fila.saldo),
    limite: fila.limite === null || fila.limite === undefined ? null : Number(fila.limite),
  };
}

export function GestorCuentas() {
  const ejemplo = useModoEjemplo();
  const [cuentas, setCuentas] = useState<Cuenta[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);
  const [edicion, setEdicion] = useState<Edicion>(null);
  const [borrando, setBorrando] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    const { data, error } = await clienteNavegador()
      .from("cuentas")
      .select("id, nombre, tipo, institucion, moneda, saldo, limite")
      .order("creado_en", { ascending: true });
    if (error) {
      setErrorCarga("No pudimos cargar tus cuentas. Recarga la página.");
    } else {
      setErrorCarga(null);
      setCuentas((data ?? []).map(aCuenta));
    }
    setCargando(false);
  }, []);

  useEffect(() => {
    let activo = true;
    clienteNavegador()
      .from("cuentas")
      .select("id, nombre, tipo, institucion, moneda, saldo, limite")
      .order("creado_en", { ascending: true })
      .then(({ data, error }) => {
        if (!activo) return;
        if (error) setErrorCarga("No pudimos cargar tus cuentas. Recarga la página.");
        else setCuentas((data ?? []).map(aCuenta));
        setCargando(false);
      });
    return () => {
      activo = false;
    };
  }, []);

  const lista = ejemplo ? EJEMPLO : cuentas;
  const resumen = resumirCuentas(lista);
  const hayUSD = lista.some((c) => c.moneda === "USD");

  async function eliminar(id: string) {
    const { error } = await clienteNavegador().from("cuentas").delete().eq("id", id);
    setBorrando(null);
    if (error) setErrorCarga("No pudimos eliminar la cuenta. Inténtalo de nuevo.");
    await cargar();
  }

  const botonAgregar = (
    <button
      type="button"
      disabled={ejemplo}
      onClick={() => setEdicion({ modo: "nueva" })}
      className="flex min-h-11 items-center gap-2 rounded-xl bg-bosque px-4 text-sm font-bold text-white hover:bg-bosque-oscuro disabled:opacity-50"
    >
      <Icono nombre="mas" tamano={18} />
      Agregar cuenta
    </button>
  );

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[13.5px] text-suave">Mi universo</p>
          <h1 className="mt-0.5 text-3xl font-extrabold tracking-tight lg:text-[32px]">Mis cuentas</h1>
        </div>
        {lista.length > 0 ? botonAgregar : null}
      </header>

      {errorCarga ? (
        <p role="alert" className="rounded-xl bg-coral-claro px-4 py-3 text-sm font-semibold text-coral-texto">
          {errorCarga}
        </p>
      ) : null}

      {edicion && !ejemplo ? (
        <FormCuenta
          inicial={edicion.modo === "editar" ? edicion.cuenta : null}
          alCancelar={() => setEdicion(null)}
          alGuardar={async () => {
            setEdicion(null);
            await cargar();
          }}
        />
      ) : null}

      {cargando && !ejemplo ? (
        <p className="py-10 text-center text-sm text-suave">Cargando tus cuentas…</p>
      ) : lista.length === 0 ? (
        edicion ? null : (
          <Vacio
            icono="banco"
            titulo="Agrega tu primera cuenta"
            texto="Registra tus cuentas de banco, tu efectivo, tus tarjetas y tus préstamos con su saldo de hoy. Con eso calculamos lo que tienes, lo que debes y tu dinero realmente disponible."
          >
            {botonAgregar}
          </Vacio>
        )
      ) : (
        <>
          <section className="num grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
            <div className="rounded-[20px] border border-linea bg-white p-4">
              <p className="text-[12.5px] text-suave">Lo que tienes</p>
              <p className="mt-1.5 text-2xl font-extrabold">{dinero(resumen.DOP.tienes, "DOP")}</p>
              {hayUSD ? <p className="mt-0.5 text-xs font-semibold text-suave">+ {dinero(resumen.USD.tienes, "USD")}</p> : null}
            </div>
            <div className="rounded-[20px] border border-linea bg-white p-4">
              <p className="text-[12.5px] text-suave">Lo que debes</p>
              <p className="mt-1.5 text-2xl font-extrabold text-[#A23A31]">{dinero(resumen.DOP.debes, "DOP")}</p>
              {hayUSD && resumen.USD.debes > 0 ? (
                <p className="mt-0.5 text-xs font-semibold text-suave">+ {dinero(resumen.USD.debes, "USD")}</p>
              ) : null}
            </div>
            <div className="rounded-[20px] bg-bosque p-4 text-marfil">
              <p className="text-[12.5px] text-[#CFE3D3]">Neto</p>
              <p className="mt-1.5 text-2xl font-extrabold">
                {resumen.DOP.neto < 0 ? "− " : ""}
                {dinero(Math.abs(resumen.DOP.neto), "DOP")}
              </p>
              {hayUSD ? <p className="mt-0.5 text-xs font-semibold text-[#CFE3D3]">+ {dinero(resumen.USD.neto, "USD")}</p> : null}
            </div>
          </section>

          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {lista.map((c) => {
              const deuda = esDeuda(c.tipo);
              const uso = c.tipo === "tarjeta" && c.limite ? Math.min(100, Math.round((c.saldo / c.limite) * 100)) : null;
              return (
                <li key={c.id} className="flex flex-col gap-3 rounded-[22px] border border-linea bg-white p-4">
                  <div className="flex items-start gap-3">
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${deuda ? "bg-coral-claro text-coral-texto" : "bg-salvia-claro text-bosque"}`}
                    >
                      <Icono nombre={ICONO_TIPO[c.tipo]} tamano={22} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[15px] font-bold">{c.nombre}</p>
                      <p className="truncate text-xs text-suave">
                        {NOMBRES_TIPO[c.tipo]}
                        {c.institucion ? ` · ${c.institucion}` : ""}
                      </p>
                    </div>
                    <div className="num text-right">
                      <p className={`text-[15px] font-extrabold ${deuda ? "text-[#A23A31]" : ""}`}>
                        {deuda ? "− " : ""}
                        {dinero(c.saldo, c.moneda)}
                      </p>
                      <p className="text-[11px] text-suave">{deuda ? "debes" : "disponible"}</p>
                    </div>
                  </div>
                  {uso !== null ? (
                    <div className="num flex flex-col gap-1 text-xs text-suave">
                      <div className="h-1.5 rounded-full bg-arena">
                        <div
                          className={`h-1.5 rounded-full ${uso > 70 ? "bg-coral" : "bg-dorado"}`}
                          style={{ width: `${uso}%` }}
                        />
                      </div>
                      Usas {uso}% de {dinero(c.limite ?? 0, c.moneda)}
                    </div>
                  ) : null}
                  {borrando === c.id ? (
                    <div className="flex items-center gap-2 rounded-xl bg-coral-claro p-2 text-[13px]">
                      <span className="flex-1 font-semibold text-coral-texto">¿Eliminar esta cuenta?</span>
                      <button type="button" onClick={() => setBorrando(null)} className="min-h-9 rounded-lg px-3 font-bold">
                        No
                      </button>
                      <button
                        type="button"
                        onClick={() => eliminar(c.id)}
                        className="min-h-9 rounded-lg bg-[#A23A31] px-3 font-bold text-white"
                      >
                        Sí, eliminar
                      </button>
                    </div>
                  ) : (
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        disabled={ejemplo}
                        onClick={() => setEdicion({ modo: "editar", cuenta: c })}
                        className="min-h-9 rounded-lg px-3 text-[13px] font-bold text-bosque hover:bg-salvia-claro disabled:opacity-40"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        disabled={ejemplo}
                        onClick={() => setBorrando(c.id)}
                        className="min-h-9 rounded-lg px-3 text-[13px] font-bold text-[#A23A31] hover:bg-coral-claro disabled:opacity-40"
                      >
                        Eliminar
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}

function FormCuenta({
  inicial,
  alCancelar,
  alGuardar,
}: {
  inicial: Cuenta | null;
  alCancelar: () => void;
  alGuardar: () => Promise<void>;
}) {
  const [tipo, setTipo] = useState<TipoCuenta>(inicial?.tipo ?? "corriente");
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const deuda = esDeuda(tipo);

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datos = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const r = validarCuenta(datos);
    if (!r.ok) {
      setError(r.error);
      return;
    }
    setGuardando(true);
    const tabla = clienteNavegador().from("cuentas");
    const { error: err } = inicial ? await tabla.update(r.datos).eq("id", inicial.id) : await tabla.insert(r.datos);
    setGuardando(false);
    if (err) {
      setError("No pudimos guardar la cuenta. Inténtalo de nuevo.");
      return;
    }
    await alGuardar();
  }

  const campo =
    "min-h-12 w-full rounded-xl border border-[#D7CFBB] bg-white px-3.5 text-[15px] outline-none focus:border-bosque focus:shadow-[0_0_0_3px_rgba(10,90,60,0.15)]";
  const etiqueta = "flex flex-col gap-1.5 text-[13px] font-semibold text-[#3F4A43]";

  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-4 rounded-[24px] border-2 border-bosque bg-white p-5">
      <h2 className="text-lg font-extrabold">{inicial ? "Editar cuenta" : "Nueva cuenta"}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={etiqueta}>
          Nombre
          <input name="nombre" defaultValue={inicial?.nombre} placeholder="Ej.: Ahorro casa" maxLength={40} className={campo} />
        </label>
        <label className={etiqueta}>
          Tipo
          <select name="tipo" value={tipo} onChange={(e) => setTipo(e.target.value as TipoCuenta)} className={campo}>
            {TIPOS.map((t) => (
              <option key={t} value={t}>
                {NOMBRES_TIPO[t]}
              </option>
            ))}
          </select>
        </label>
        <label className={etiqueta}>
          Banco o institución (opcional)
          <input name="institucion" defaultValue={inicial?.institucion ?? ""} maxLength={40} className={campo} />
        </label>
        <label className={etiqueta}>
          Moneda
          <select name="moneda" defaultValue={inicial?.moneda ?? "DOP"} className={campo}>
            {MONEDAS.map((m) => (
              <option key={m} value={m}>
                {m === "DOP" ? "Pesos dominicanos (RD$)" : "Dólares (US$)"}
              </option>
            ))}
          </select>
        </label>
        <label className={etiqueta}>
          {deuda ? "Lo que debes hoy" : "Saldo de hoy"}
          <input
            name="saldo"
            inputMode="decimal"
            defaultValue={inicial ? String(inicial.saldo) : ""}
            placeholder="0"
            className={`num ${campo}`}
          />
        </label>
        {tipo === "tarjeta" ? (
          <label className={etiqueta}>
            Límite de la tarjeta (opcional)
            <input
              name="limite"
              inputMode="decimal"
              defaultValue={inicial?.limite ? String(inicial.limite) : ""}
              placeholder="0"
              className={`num ${campo}`}
            />
          </label>
        ) : null}
      </div>
      {error ? (
        <p role="alert" className="rounded-xl bg-coral-claro px-3.5 py-2.5 text-[13px] font-semibold text-coral-texto">
          {error}
        </p>
      ) : null}
      <div className="flex flex-wrap justify-end gap-2">
        <button type="button" onClick={alCancelar} className="min-h-11 rounded-xl border border-[#D7CFBB] px-4 text-sm font-bold">
          Cancelar
        </button>
        <button
          type="submit"
          disabled={guardando}
          className="min-h-11 rounded-xl bg-bosque px-5 text-sm font-bold text-white disabled:cursor-wait disabled:opacity-70"
        >
          {guardando ? "Guardando…" : inicial ? "Guardar cambios" : "Agregar cuenta"}
        </button>
      </div>
    </form>
  );
}
