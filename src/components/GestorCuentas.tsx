"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  esDeuda,
  creditoDisponible, usoCredito, liquidez, validarDetalles,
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
  return `${monto < 0 ? "− " : ""}${moneda === "USD" ? "US$" : "RD$"} ${miles.format(Math.abs(monto))}`;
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
    limite: fila.limite == null ? null : Number(fila.limite),
    ultimos4: fila.ultimos4 == null ? null : String(fila.ultimos4),
    dia_corte: fila.dia_corte == null ? null : Number(fila.dia_corte),
    dia_pago: fila.dia_pago == null ? null : Number(fila.dia_pago),
    pago_mensual: fila.pago_mensual == null ? null : Number(fila.pago_mensual),
    tasa_anual: fila.tasa_anual == null ? null : Number(fila.tasa_anual),
    archivada: Boolean(fila.archivada),
  };
}

export function GestorCuentas() {
  const ejemplo = useModoEjemplo();
  const [cuentas, setCuentas] = useState<Cuenta[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);
  const [edicion, setEdicion] = useState<Edicion>(null);
  const [borrando, setBorrando] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const [filtroMoneda, setFiltroMoneda] = useState("todas");
  const [filtroTipo, setFiltroTipo] = useState("todos");
  const [archivo, setArchivo] = useState(false);
  const [procesando, setProcesando] = useState(false);

  const cargar = useCallback(async () => {
    const { data, error } = await clienteNavegador()
      .from("cuentas")
      .select("id, nombre, tipo, institucion, moneda, saldo, limite, ultimos4, dia_corte, dia_pago, pago_mensual, tasa_anual, archivada")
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
      .select("id, nombre, tipo, institucion, moneda, saldo, limite, ultimos4, dia_corte, dia_pago, pago_mensual, tasa_anual, archivada")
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
  const activas = lista.filter(c=>!c.archivada);
  const resumen = resumirCuentas(activas);
  const visibles = lista.filter(c => Boolean(c.archivada) === archivo
    && (filtroMoneda === "todas" || c.moneda === filtroMoneda)
    && (filtroTipo === "todos" || c.tipo === filtroTipo)
    && [c.nombre,c.institucion,c.ultimos4].some(v=>(v??"").toLowerCase().includes(busqueda.trim().toLowerCase())));
  const monedas = MONEDAS.filter(m=>activas.some(c=>c.moneda===m));
  async function archivar(cuenta: Cuenta) {
    if (procesando || ejemplo) return;
    setProcesando(true);
    const {data,error} = await clienteNavegador().from("cuentas").update({archivada:!cuenta.archivada}).eq("id",cuenta.id).select("id").maybeSingle();
    setProcesando(false);
    setBorrando(null);
    if (error || !data) {
      setErrorCarga("No pudimos cambiar el estado de la cuenta. Verifica que su saldo sea cero.");
      return;
    }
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
          key={edicion.modo === "editar" ? edicion.cuenta.id : "nueva"}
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
          <section className="flex flex-col gap-3" aria-label="Resumen de cuentas activas">
            {monedas.map(m=>(
              <div key={m} className="rounded-[24px] border border-linea bg-white p-4 sm:p-5">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-extrabold">{m === "DOP" ? "Pesos dominicanos" : "Dólares estadounidenses"}</h2>
                  <span className="rounded-full bg-salvia-claro px-3 py-1 text-xs font-bold text-bosque">{m}</span>
                </div>
                <div className="num grid grid-cols-2 gap-3 xl:grid-cols-4">
                  {[
                    ["Liquidez estimada",liquidez(activas,m),"bg-salvia-claro text-bosque"],
                    ["Activos",resumen[m].tienes,"bg-crema"],
                    ["Deudas",resumen[m].debes,"bg-coral-claro text-coral-texto"],
                    ["Patrimonio neto",resumen[m].neto,"bg-bosque text-white"],
                  ].map(([label,valor,estilo])=>(
                    <div key={String(label)} className={`rounded-2xl p-3.5 ${estilo}`}>
                      <p className="text-xs font-semibold">{label}</p>
                      <p className="mt-1 break-words text-lg font-extrabold sm:text-xl">{dinero(Number(valor),m)}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-xs text-suave">Liquidez = efectivo + cuentas corrientes y de ahorro. No incluye crédito ni inversiones. Saldos registrados manualmente.</p>
              </div>
            ))}
          </section>
          <section className="rounded-[22px] border border-linea bg-white p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-2">
                <button type="button" aria-pressed={!archivo} onClick={()=>setArchivo(false)} className={`rounded-full px-4 py-2 text-sm font-bold ${!archivo?"bg-bosque text-white":"bg-crema"}`}>Activas ({activas.length})</button>
                <button type="button" aria-pressed={archivo} onClick={()=>setArchivo(true)} className={`rounded-full px-4 py-2 text-sm font-bold ${archivo?"bg-bosque text-white":"bg-crema"}`}>Archivadas ({lista.length-activas.length})</button>
              </div>
              <span className="text-xs text-suave">{visibles.length} cuentas</span>
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              <input aria-label="Buscar cuentas" placeholder="Buscar cuenta o banco…" value={busqueda} onChange={e=>setBusqueda(e.target.value)} className="min-h-11 rounded-xl border border-linea px-3 text-sm"/>
              <select aria-label="Filtrar moneda" value={filtroMoneda} onChange={e=>setFiltroMoneda(e.target.value)} className="min-h-11 rounded-xl border border-linea px-3 text-sm"><option value="todas">Todas las monedas</option>{MONEDAS.map(m=><option key={m} value={m}>{m}</option>)}</select>
              <select aria-label="Filtrar tipo" value={filtroTipo} onChange={e=>setFiltroTipo(e.target.value)} className="min-h-11 rounded-xl border border-linea px-3 text-sm"><option value="todos">Todos los tipos</option>{TIPOS.map(t=><option key={t} value={t}>{NOMBRES_TIPO[t]}</option>)}</select>
            </div>
          </section>
          {visibles.length===0?<p className="rounded-2xl bg-white p-5 text-center text-sm text-suave">No hay cuentas que coincidan con estos filtros.</p>:null}

          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {visibles.map((c) => {
              const deuda = esDeuda(c.tipo);
              const uso = usoCredito(c);
              const credito = creditoDisponible(c);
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
                        {c.institucion ? ` · ${c.institucion}` : ""}{c.ultimos4 ? ` · •••• ${c.ultimos4}` : ""}
                      </p>
                    </div>
                    <div className="num text-right">
                      <p className={`text-[15px] font-extrabold ${deuda ? "text-[#A23A31]" : ""}`}>
                        {deuda ? "− " : ""}
                        {dinero(c.saldo, c.moneda)}
                      </p>
                      <p className="text-[11px] text-suave">{deuda ? "saldo adeudado" : c.tipo==="inversion" ? "valor registrado" : "saldo registrado"}</p>
                    </div>
                  </div>
                  {uso !== null ? (
                    <div className="num flex flex-col gap-1 text-xs text-suave">
                      <div className="h-1.5 rounded-full bg-arena">
                        <div
                          className={`h-1.5 rounded-full ${uso > 70 ? "bg-coral" : "bg-dorado"}`}
                          style={{ width: `${Math.min(100,uso)}%` }}
                        />
                      </div>
                      Usas {uso}% de {dinero(c.limite ?? 0, c.moneda)}{uso>100?" · Sobregiro":""}
                    </div>
                  ) : null}
                  {credito!==null?<div className="flex justify-between rounded-xl bg-crema px-3 py-2 text-xs"><span>Crédito disponible estimado</span><strong>{dinero(credito,c.moneda)}</strong></div>:null}
                  {esDeuda(c.tipo)?<div className="grid grid-cols-2 gap-2 rounded-xl bg-crema p-3 text-xs">
                    {c.dia_corte!=null?<span>Corte <strong>día {c.dia_corte}</strong></span>:null}
                    {c.dia_pago!=null?<span>Pago <strong>día {c.dia_pago}</strong></span>:null}
                    {c.pago_mensual!=null?<span>{c.tipo==="tarjeta"?"Mínimo":"Cuota"} <strong>{dinero(c.pago_mensual,c.moneda)}</strong></span>:null}
                    {c.tasa_anual!=null?<span>Tasa anual <strong>{c.tasa_anual}%</strong></span>:null}
                    {c.dia_corte==null&&c.dia_pago==null&&c.pago_mensual==null&&c.tasa_anual==null?<span className="col-span-2 text-suave">Añade los datos de pago al editar.</span>:null}
                  </div>:null}
                  {borrando === c.id ? (
                    <div className="flex items-center gap-2 rounded-xl bg-coral-claro p-2 text-[13px]">
                      <span className="flex-1 font-semibold text-coral-texto">¿Archivar esta cuenta?</span>
                      <button type="button" onClick={() => setBorrando(null)} className="min-h-9 rounded-lg px-3 font-bold">
                        No
                      </button>
                      <button
                        type="button"
                        disabled={procesando}
                        onClick={() => archivar(c)}
                        className="min-h-9 rounded-lg bg-[#A23A31] px-3 font-bold text-white"
                      >
                        Sí, archivar
                      </button>
                    </div>
                  ) : (
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        disabled={ejemplo || Boolean(c.archivada)}
                        onClick={() => setEdicion({ modo: "editar", cuenta: c })}
                        className="min-h-9 rounded-lg px-3 text-[13px] font-bold text-bosque hover:bg-salvia-claro disabled:opacity-40"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        disabled={ejemplo || procesando || (!c.archivada && c.saldo!==0)}
                        title={!c.archivada&&c.saldo!==0?"Solo se archivan cuentas con saldo cero":undefined}
                        onClick={() => c.archivada ? archivar(c) : setBorrando(c.id)}
                        className="min-h-9 rounded-lg px-3 text-[13px] font-bold text-[#A23A31] hover:bg-coral-claro disabled:opacity-40"
                      >
                        {c.archivada?"Restaurar":"Archivar"}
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
    const detalles = validarDetalles(datos, tipo);
    if (!detalles.ok) {setError(detalles.error);return;}
    setError(null);
    setGuardando(true);
    const tabla = clienteNavegador().from("cuentas");
    const payload = {...r.datos,...detalles.datos};
    const {error:err,data:guardada} = await (inicial ? tabla.update(payload).eq("id", inicial.id) : tabla.insert(payload)).select("id").maybeSingle();
    setGuardando(false);
    if (err || !guardada) {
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
        <label className={etiqueta}>Últimos 4 dígitos (opcional)<input name="ultimos4" inputMode="numeric" maxLength={4} defaultValue={inicial?.ultimos4??""} placeholder="0000" className={campo}/><span className="text-xs font-normal text-suave">Nunca introduzcas el número completo ni el CVV.</span></label>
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
        {tipo==="tarjeta"?<label className={etiqueta}>Día de corte (opcional)<input name="dia_corte" type="number" min={1} max={31} defaultValue={inicial?.dia_corte??""} className={campo}/></label>:null}
        {deuda?<><label className={etiqueta}>Día de pago (opcional)<input name="dia_pago" type="number" min={1} max={31} defaultValue={inicial?.dia_pago??""} className={campo}/></label>
          <label className={etiqueta}>{tipo==="tarjeta"?"Pago mínimo":"Cuota mensual"} (opcional)<input name="pago_mensual" inputMode="decimal" defaultValue={inicial?.pago_mensual??""} className={campo}/></label>
          <label className={etiqueta}>Tasa anual % (opcional)<input name="tasa_anual" inputMode="decimal" defaultValue={inicial?.tasa_anual??""} className={campo}/></label></>:null}
      </div>
      <p className="text-xs text-suave">Cada cuenta pertenece a una sola moneda. Registra los saldos en RD$ y US$ por separado; no dupliques un límite compartido.</p>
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
