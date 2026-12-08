"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  esDeuda,
  liquidez, validarDetalles, saldosCuenta, otraMoneda, puedeArchivar, usoCompartido, validarMultimoneda,
  type Modalidad, type SaldoMoneda,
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
import { Modal } from "./Modal";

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
  { id: "e6", nombre: "Visa", tipo: "tarjeta", institucion: "Mi banco", moneda: "DOP", saldo: 47_000, limite: 150_000, modalidad:"independiente",saldo_corte:42000,pago_mensual:2100,secundario:{moneda:"USD",saldo:350,limite:1000,saldo_corte:300,pago_mensual:25} },
  { id: "e7", nombre: "Préstamo personal", tipo: "prestamo", institucion: "Cooperativa", moneda: "DOP", saldo: 423_000, limite: null },
];

type Edicion = { modo: "nueva" } | { modo: "editar"; cuenta: Cuenta } | null;

function aCuenta(fila: Record<string, unknown>): Cuenta {
  const moneda = fila.moneda as Moneda;
  const sub = (Array.isArray(fila.cuentas_saldos)?fila.cuentas_saldos:[]) as Record<string,unknown>[];
  const otra = sub.find(s=>s.moneda!==moneda);
  const secundario: SaldoMoneda | null = otra ? {moneda:otra.moneda as Moneda,saldo:Number(otra.saldo),limite:otra.limite==null?null:Number(otra.limite),saldo_corte:otra.saldo_corte==null?null:Number(otra.saldo_corte),pago_mensual:otra.pago_mensual==null?null:Number(otra.pago_mensual),tasa_anual:otra.tasa_anual==null?null:Number(otra.tasa_anual)}:null;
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
    modalidad: fila.modalidad as Modalidad,
    saldo_corte: fila.saldo_corte==null?null:Number(fila.saldo_corte),
    tasa_cambio: fila.tasa_cambio==null?null:Number(fila.tasa_cambio),
    secundario,
  };
}

export function GestorCuentas() {
  const ejemplo = useModoEjemplo();
  const [cuentas, setCuentas] = useState<Cuenta[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);
  const [edicion, setEdicion] = useState<Edicion>(null);
  const [detalleId,setDetalleId] = useState<string|null>(null);
  const [borrando, setBorrando] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const [filtroMoneda, setFiltroMoneda] = useState("todas");
  const [filtroTipo, setFiltroTipo] = useState("todos");
  const [archivo, setArchivo] = useState(false);
  const [procesando, setProcesando] = useState(false);

  const cargar = useCallback(async () => {
    const { data, error } = await clienteNavegador()
      .from("cuentas")
      .select("id, nombre, tipo, institucion, moneda, saldo, limite, ultimos4, dia_corte, dia_pago, pago_mensual, tasa_anual, archivada, modalidad, saldo_corte, tasa_cambio, cuentas_saldos(moneda,saldo,limite,saldo_corte,pago_mensual,tasa_anual)")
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
      .select("id, nombre, tipo, institucion, moneda, saldo, limite, ultimos4, dia_corte, dia_pago, pago_mensual, tasa_anual, archivada, modalidad, saldo_corte, tasa_cambio, cuentas_saldos(moneda,saldo,limite,saldo_corte,pago_mensual,tasa_anual)")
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
  const detalle = lista.find(c=>c.id===detalleId);
  const activas = lista.filter(c=>!c.archivada);
  const resumen = resumirCuentas(activas);
  const visibles = lista.filter(c => Boolean(c.archivada) === archivo
    && (filtroMoneda === "todas" || saldosCuenta(c).some(s=>s.moneda===filtroMoneda))
    && (filtroTipo === "todos" || c.tipo === filtroTipo)
    && [c.nombre,c.institucion,c.ultimos4].some(v=>(v??"").toLowerCase().includes(busqueda.trim().toLowerCase())));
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
    setDetalleId(null);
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

      {detalle && !edicion ? (()=>{
        const c=detalle;
        const deuda=esDeuda(c.tipo);
        const compartido=usoCompartido(c);
        return <Modal titulo={c.nombre} subtitulo={`${NOMBRES_TIPO[c.tipo]}${c.institucion?" · "+c.institucion:""}${c.ultimos4?" · •••• "+c.ultimos4:""}`} icono={<Icono nombre={ICONO_TIPO[c.tipo]} tamano={25}/>} alCerrar={()=>{setDetalleId(null);setBorrando(null);}} bloqueado={procesando}>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><p className="text-xs font-bold uppercase tracking-wider text-suave">Información financiera</p>{c.tipo==="tarjeta"?<span className="rounded-full bg-salvia-claro px-3 py-1.5 text-xs font-bold text-bosque">{c.modalidad==="compartida"?"Límite compartido":c.modalidad==="independiente"?"Límites independientes":"Moneda única"}</span>:null}</div>
            <div className={`grid gap-3 ${saldosCuenta(c).length>1?"sm:grid-cols-2":""}`}>
                  {saldosCuenta(c).map(s=>{
                    const limite=c.tipo==="tarjeta"&&c.modalidad!=="compartida"?s.limite:null;
                    const uso=limite!==null&&limite>0?Math.round(s.saldo/limite*100):null;
                    return <div key={s.moneda} className="num rounded-2xl border border-linea bg-crema p-3">
                      <div className="flex justify-between gap-2"><span className="text-xs font-bold text-suave">{s.moneda} · {deuda?"Balance actual":"Saldo"}</span><strong className={deuda?"text-[#A23A31]":""}>{dinero(s.saldo,s.moneda)}</strong></div>
                      {s.saldo_corte!=null?<div className="mt-1 flex justify-between text-xs"><span>Balance al corte</span><strong>{dinero(s.saldo_corte,s.moneda)}</strong></div>:null}
                      {s.pago_mensual!=null?<div className="mt-1 flex justify-between text-xs"><span>{c.tipo==="tarjeta"?"Pago mínimo":"Cuota"}</span><strong>{dinero(s.pago_mensual,s.moneda)}</strong></div>:null}
                      {s.tasa_anual!=null?<div className="mt-1 flex justify-between text-xs"><span>Tasa anual</span><strong>{s.tasa_anual}%</strong></div>:null}
                      {limite!==null?<><div className="mt-2 flex justify-between text-xs"><span>Límite</span><strong>{dinero(limite,s.moneda)}</strong></div><div className="mt-1 flex justify-between text-xs"><span>Crédito disponible estimado</span><strong>{dinero(Math.max(0,limite-s.saldo),s.moneda)}</strong></div></>:null}
                      {uso!==null?<><div className="mt-2 h-1.5 rounded-full bg-arena"><div className={`h-1.5 rounded-full ${uso>70?"bg-coral":"bg-dorado"}`} style={{width:`${Math.min(100,uso)}%`}}/></div><p className="mt-1 text-xs text-suave">Uso {uso}% {uso>100?"· Sobregiro":""}</p></>:null}
                    </div>
                  })}

            </div>
            <div className="mt-4 flex flex-col gap-3">
                  {compartido?<div className="num rounded-xl bg-salvia-claro p-3 text-xs text-bosque">
                    <p className="mb-2 font-bold">Límite compartido · {c.moneda}</p>
                    <div className="flex justify-between"><span>Límite total</span><strong>{dinero(c.limite??0,c.moneda)}</strong></div>
                    <div className="flex justify-between"><span>Consumo equivalente</span><strong>{dinero(compartido.consumido,c.moneda)}</strong></div>
                    <div className="flex justify-between"><span>Crédito disponible estimado</span><strong>{dinero(compartido.disponible,c.moneda)}</strong></div>
                    <div className="mt-2 h-1.5 rounded-full bg-white"><div className="h-1.5 rounded-full bg-bosque" style={{width:`${Math.min(100,compartido.uso)}%`}}/></div>
                    <p className="mt-1">Uso {compartido.uso}% · Tasa manual RD$ {c.tasa_cambio} / US$ 1 {compartido.uso>100?"· Sobregiro":""}</p>
                  </div>:null}
                  {esDeuda(c.tipo)?<div className="flex flex-wrap gap-3 text-xs text-suave">
                    {c.dia_corte!=null?<span>Corte <strong>día {c.dia_corte}</strong></span>:null}
                    {c.dia_pago!=null?<span>Pago <strong>día {c.dia_pago}</strong></span>:null}
                  </div>:null}

            </div>
            <p className="mt-4 text-xs leading-relaxed text-suave">Los saldos son registrados manualmente. El crédito disponible es una estimación.</p>
            {errorCarga?<p role="alert" className="mt-3 rounded-xl bg-coral-claro p-3 text-xs text-coral-texto">{errorCarga}</p>:null}
          </div>
          <footer className="shrink-0 border-t border-linea bg-white px-5 py-4 sm:px-7">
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
                    <div className="flex flex-wrap justify-end gap-2">
                      <button
                        type="button"
                        disabled={ejemplo || Boolean(c.archivada)}
                        onClick={() => {setDetalleId(null);setEdicion({ modo: "editar", cuenta: c });}}
                        className="min-h-11 rounded-xl bg-bosque px-4 text-sm font-bold text-white hover:bg-bosque-oscuro disabled:opacity-40"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        disabled={ejemplo || procesando || (!c.archivada && !puedeArchivar(c))}
                        title={!c.archivada&&!puedeArchivar(c)?"Solo se archivan cuentas con saldo cero":undefined}
                        onClick={() => c.archivada ? archivar(c) : setBorrando(c.id)}
                        className="min-h-9 rounded-lg px-3 text-[13px] font-bold text-[#A23A31] hover:bg-coral-claro disabled:opacity-40"
                      >
                        {c.archivada?"Restaurar":"Archivar"}
                      </button>
                    </div>
                  )}

          </footer>
        </Modal>;
      })():null}

      {cargando && !ejemplo ? (
        <p className="py-10 text-center text-sm text-suave">Cargando tus cuentas…</p>
      ) : lista.length === 0 ? (
        (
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
          <section aria-label="Resumen de cuentas activas" className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-extrabold text-carbon">Resumen financiero</h2>
                <p className="mt-0.5 text-xs text-suave">Tus cuentas activas, en un solo lugar.</p>
              </div>
              <span className="flex items-center gap-1.5 rounded-full border border-linea bg-white px-3 py-1.5 text-[11px] font-semibold text-suave"><span className="size-1.5 rounded-full bg-salvia" aria-hidden="true"/> {activas.length} {activas.length===1?"cuenta activa":"cuentas activas"}</span>
            </div>
            <div className="num grid grid-cols-2 gap-2.5 xl:grid-cols-4 xl:gap-3">
              {([
                {titulo:"Liquidez",icono:"billete",dop:liquidez(activas,"DOP"),usd:liquidez(activas,"USD"),estilo:"normal",ayuda:"Efectivo y cuentas bancarias, sin inversiones ni crédito."},
                {titulo:"Activos",icono:"banco",dop:resumen.DOP.tienes,usd:resumen.USD.tienes,estilo:"normal",ayuda:"Saldos de efectivo, bancos e inversiones."},
                {titulo:"Deudas",icono:"tarjeta",dop:resumen.DOP.debes,usd:resumen.USD.debes,estilo:"deuda",ayuda:"Balances actuales de tarjetas y préstamos."},
                {titulo:"Patrimonio neto",icono:"inflacion",dop:resumen.DOP.neto,usd:resumen.USD.neto,estilo:"neto",ayuda:"Activos menos deudas, por moneda."}
              ] as const).map(k=>{
                const neto=k.estilo==="neto",deuda=k.estilo==="deuda";
                return <article key={k.titulo} title={k.ayuda} className={`min-w-0 rounded-[20px] border p-3.5 sm:p-4 ${neto?"border-bosque bg-bosque text-white shadow-[0_6px_20px_rgba(10,90,60,.13)]":"border-linea bg-white shadow-[0_3px_12px_rgba(30,48,38,.035)]"}`}>
                  <div className="mb-3 flex min-w-0 items-center justify-between gap-1.5">
                    <h3 className={`text-[11px] font-bold leading-tight sm:text-xs ${neto?"text-white/90":"text-suave"}`}>{k.titulo}</h3>
                    <span className={`flex size-8 shrink-0 items-center justify-center rounded-[10px] ${neto?"bg-white/15 text-white":deuda?"bg-coral-claro text-coral-texto":"bg-salvia-claro text-bosque"}`}><Icono nombre={k.icono} tamano={17}/></span>
                  </div>
                  <div className="flex flex-col gap-2">
                    <div>
                      <p className={`text-[10px] font-semibold uppercase tracking-wide ${neto?"text-white/65":"text-suave"}`}>DOP</p>
                      <p className={`mt-0.5 break-words text-[clamp(0.86rem,1.4vw,1.2rem)] font-extrabold tracking-tight ${neto?"text-white":deuda?"text-coral-texto":"text-carbon"}`}>{dinero(k.dop,"DOP")}</p>
                    </div>
                    <div className={`border-t pt-2 ${neto?"border-white/20":"border-linea"}`}>
                      <p className={`text-[10px] font-semibold uppercase tracking-wide ${neto?"text-white/65":"text-suave"}`}>USD</p>
                      <p className={`mt-0.5 break-words text-[clamp(0.83rem,1.25vw,1.05rem)] font-bold tracking-tight ${neto?"text-white":deuda?"text-coral-texto":"text-carbon"}`}>{dinero(k.usd,"USD")}</p>
                    </div>
                  </div>
                </article>;
              })}
            </div>
            <p className="px-1 text-[11px] leading-relaxed text-suave">Saldos por moneda, sin conversión. La liquidez no incluye inversiones ni líneas de crédito.</p>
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
              return (
                <li key={c.id} className="flex min-w-0 flex-col gap-3 rounded-[22px] border border-linea bg-white p-4 shadow-[0_4px_18px_rgba(30,48,38,0.035)] transition hover:shadow-[0_8px_24px_rgba(30,48,38,0.07)]">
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
                    {c.tipo==="tarjeta"&&c.modalidad&&c.modalidad!=="unica"?<span className="rounded-full bg-salvia-claro px-2 py-1 text-[10px] font-bold text-bosque">DOP + USD</span>:null}
                  </div>
                  <div className={`grid gap-2 ${saldosCuenta(c).length>1?"grid-cols-2":"grid-cols-1"}`}>
                    {saldosCuenta(c).map(s=><div key={s.moneda} className="min-w-0 rounded-2xl bg-crema px-3 py-3">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-suave">{s.moneda} · {deuda?"Balance":"Saldo"}</p>
                      <p className={`num mt-1 break-words text-[clamp(0.9rem,1.3vw,1.2rem)] font-extrabold ${deuda?"text-coral-texto":"text-carbon"}`}>{dinero(s.saldo,s.moneda)}</p>
                    </div>)}
                  </div>
                  <button type="button" onClick={()=>{setBorrando(null);setDetalleId(c.id);}} className="mt-auto flex min-h-11 items-center justify-between gap-2 rounded-xl border border-linea px-3 text-xs font-bold text-bosque transition hover:border-bosque/30 hover:bg-salvia-claro focus-visible:outline-2 focus-visible:outline-bosque">
                    Ver detalles <Icono nombre="flecha" tamano={16}/>
                  </button>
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
  const [modalidad,setModalidad] = useState<Modalidad>(inicial?.modalidad??"unica");
  const [moneda,setMoneda] = useState<Moneda>(inicial?.moneda??"DOP");
  const modo = tipo==="tarjeta"?modalidad:"unica";
  const secundaria = otraMoneda(moneda);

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
    const multi=validarMultimoneda(datos,r.datos);
    if(!multi.ok){setError(multi.error);return;}
    if(inicial?.secundario&&multi.datos.modalidad==="unica"&&!puedeArchivar({...inicial,saldo:0})){setError("Actualiza a cero el saldo, corte y pago mínimo de la segunda moneda antes de quitarla.");return;}
    setError(null);
    setGuardando(true);
    const payload = {...r.datos,...detalles.datos,...multi.datos};
    const {error:err,data:guardada}=await clienteNavegador().rpc("guardar_cuenta_multimoneda",{p_id:inicial?.id??null,p_datos:payload,p_secundario:multi.secundario});
    setGuardando(false);
    if (err || !guardada) {
      setError("No pudimos guardar la cuenta. Inténtalo de nuevo.");
      return;
    }
    await alGuardar();
  }

  const campo =
    "min-h-11 w-full min-w-0 rounded-xl border border-linea bg-[#FAF9F5] px-3.5 text-[15px] font-medium text-carbon outline-none transition placeholder:text-suave/60 focus:border-bosque focus:bg-white focus:ring-3 focus:ring-bosque/10 disabled:opacity-60";
  const etiqueta = "flex flex-col gap-1.5 text-[13px] font-semibold text-[#3F4A43]";

  return (
    <Modal titulo={inicial?"Editar cuenta":"Agregar cuenta"} subtitulo={inicial?"Actualiza la información de tu cuenta.":"Organiza tu dinero en un solo lugar."} icono={<Icono nombre={ICONO_TIPO[tipo]} tamano={26}/>} ancho="amplio" alCerrar={alCancelar} bloqueado={guardando}>
    <form onSubmit={enviar} noValidate className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-7">
      <fieldset className="mb-5">
        <legend className="mb-3 text-xs font-bold uppercase tracking-wider text-suave">Tipo de cuenta</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {TIPOS.map(t=><button type="button" key={t} aria-pressed={tipo===t} onClick={()=>setTipo(t)} className={`flex min-h-14 items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-bold transition focus-visible:outline-2 focus-visible:outline-bosque ${tipo===t?"border-bosque bg-salvia-claro text-bosque":"border-linea bg-white text-suave hover:bg-crema"}`}><Icono nombre={ICONO_TIPO[t]} tamano={20} className="shrink-0"/><span>{NOMBRES_TIPO[t]}</span></button>)}
        </div>
        <input type="hidden" name="tipo" value={tipo}/>
      </fieldset>
      <p className="mb-3 text-xs font-bold uppercase tracking-wider text-suave">Información general</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className={etiqueta}>
          Nombre
          <input name="nombre" defaultValue={inicial?.nombre} placeholder="Ej.: Ahorro casa" maxLength={40} className={campo} />
        </label>
        <label className={etiqueta}>
          Banco o institución (opcional)
          <input name="institucion" defaultValue={inicial?.institucion ?? ""} maxLength={40} className={campo} />
        </label>
        <label className={etiqueta}>
          {modo==="compartida"?"Moneda del límite compartido":"Moneda principal"}
          <select name="moneda" value={moneda} onChange={e=>setMoneda(e.target.value as Moneda)} disabled={Boolean(inicial)} className={campo}>
            {MONEDAS.map((m) => (
              <option key={m} value={m}>
                {m === "DOP" ? "Pesos dominicanos (RD$)" : "Dólares (US$)"}
              </option>
            ))}
          </select>
        </label>
        {inicial?<input type="hidden" name="moneda" value={moneda}/>:null}
        {tipo==="tarjeta"?<label className={etiqueta}>Modalidad de crédito<select name="modalidad" value={modalidad} onChange={e=>setModalidad(e.target.value as Modalidad)} className={campo}><option value="unica">Una moneda</option><option value="independiente">Doble moneda · límites independientes</option><option value="compartida">Doble moneda · límite compartido</option></select></label>:null}
        <label className={etiqueta}>
          {deuda ? "Balance actual" : "Saldo de hoy"} ({moneda})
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
            {modo==="compartida"?"Límite total compartido":"Límite de la tarjeta (opcional)"} ({moneda})
            <input
              name="limite"
              inputMode="decimal"
              defaultValue={inicial?.limite ? String(inicial.limite) : ""}
              placeholder="0"
              className={`num ${campo}`}
            />
          </label>
        ) : null}
        {tipo==="tarjeta"?<label className={etiqueta}>Balance al corte ({moneda}, opcional)<input name="saldo_corte" inputMode="decimal" defaultValue={inicial?.saldo_corte??""} className={campo}/></label>:null}
        {tipo==="tarjeta"?<label className={etiqueta}>Día de corte (opcional)<input name="dia_corte" type="number" min={1} max={31} defaultValue={inicial?.dia_corte??""} className={campo}/></label>:null}
        {deuda?<><label className={etiqueta}>Día de pago (opcional)<input name="dia_pago" type="number" min={1} max={31} defaultValue={inicial?.dia_pago??""} className={campo}/></label>
          <label className={etiqueta}>{tipo==="tarjeta"?"Pago mínimo":"Cuota mensual"} ({moneda}, opcional)<input name="pago_mensual" inputMode="decimal" defaultValue={inicial?.pago_mensual??""} className={campo}/></label>
          <label className={etiqueta}>Tasa anual % (opcional)<input name="tasa_anual" inputMode="decimal" defaultValue={inicial?.tasa_anual??""} className={campo}/></label></>:null}
      </div>
      {modo!=="unica"?<section className="mt-5 rounded-2xl border border-linea bg-crema p-4">
        <h3 className="mb-3 font-extrabold">Segunda moneda · {secundaria}</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className={etiqueta}>Balance actual<input name="saldo_secundario" inputMode="decimal" defaultValue={inicial?.secundario?.saldo??""} placeholder="0" className={campo}/></label>
          <label className={etiqueta}>Balance al corte (opcional)<input name="corte_secundario" inputMode="decimal" defaultValue={inicial?.secundario?.saldo_corte??""} className={campo}/></label>
          <label className={etiqueta}>Pago mínimo (opcional)<input name="pago_secundario" inputMode="decimal" defaultValue={inicial?.secundario?.pago_mensual??""} className={campo}/></label>
          <label className={etiqueta}>Tasa anual % (opcional)<input name="tasa_secundaria" inputMode="decimal" defaultValue={inicial?.secundario?.tasa_anual??""} className={campo}/></label>
          {modo==="independiente"?<label className={etiqueta}>Límite independiente (opcional)<input name="limite_secundario" inputMode="decimal" defaultValue={inicial?.secundario?.limite??""} className={campo}/></label>:<label className={etiqueta}>Tasa de cambio manual (RD$ por US$ 1)<input name="tasa_cambio" inputMode="decimal" defaultValue={inicial?.tasa_cambio??""} placeholder="Ej.: 62.50" className={campo}/></label>}
        </div>
        <p className="mt-3 text-xs text-suave">{modo==="compartida"?"El límite se registra una sola vez en la moneda principal. El crédito disponible es una estimación con tu tasa manual; puede diferir del banco.":"Cada moneda tiene su propio límite. Los saldos no se convierten ni se suman entre monedas."}</p>
      </section>:null}
      <p className="mt-4 flex items-start gap-2 rounded-xl bg-salvia-claro px-3 py-2.5 text-xs leading-relaxed text-bosque"><Icono nombre="candado" tamano={15} className="mt-0.5 shrink-0"/><span>Tu información es privada. {tipo==="tarjeta"?"Registra una sola cuenta por tarjeta física.":"Solo registra los datos que necesites."}</span></p>
      {error ? (
        <p role="alert" className="rounded-xl bg-coral-claro px-3.5 py-2.5 text-[13px] font-semibold text-coral-texto">
          {error}
        </p>
      ) : null}
      </div>
      <div className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-linea bg-white px-5 py-4 sm:px-7">
        <button type="button" disabled={guardando} onClick={alCancelar} className="min-h-11 rounded-xl border border-[#D7CFBB] px-4 text-sm font-bold">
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
    </Modal>
  );
}
