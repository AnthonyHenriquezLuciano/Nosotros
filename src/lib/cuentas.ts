// Cuentas del usuario: bancos, efectivo, tarjetas y préstamos.

export const TIPOS = ["corriente", "ahorro", "efectivo", "tarjeta", "inversion", "prestamo"] as const;
export type TipoCuenta = (typeof TIPOS)[number];
export const MONEDAS = ["DOP", "USD"] as const;
export type Moneda = (typeof MONEDAS)[number];

export type Modalidad = "unica" | "independiente" | "compartida";
export type SaldoMoneda = { moneda: Moneda; saldo: number; limite: number | null; saldo_corte?: number | null; pago_mensual?: number | null; tasa_anual?: number | null };
export type Cuenta = {
  id: string;
  nombre: string;
  tipo: TipoCuenta;
  institucion: string | null;
  moneda: Moneda;
  saldo: number;
  limite: number | null;
  ultimos4?: string | null;
  dia_corte?: number | null;
  dia_pago?: number | null;
  pago_mensual?: number | null;
  tasa_anual?: number | null;
  archivada?: boolean;
  saldo_corte?: number | null;
  modalidad?: Modalidad;
  tasa_cambio?: number | null;
  secundario?: SaldoMoneda | null;
};
export type DatosCuenta = Omit<Cuenta, "id">;

export const NOMBRES_TIPO: Record<TipoCuenta, string> = {
  corriente: "Cuenta corriente",
  ahorro: "Cuenta de ahorro",
  efectivo: "Efectivo",
  tarjeta: "Tarjeta de crédito",
  inversion: "Inversión",
  prestamo: "Préstamo",
};

/** Convierte lo que escribe el usuario ("RD$ 52,300.50") en número. */
export function leerMonto(texto: string): number | null {
  const limpio = texto.trim().replace(/^(RD\$|US\$|\$)\s*/, "");
  if (limpio === "") return 0;
  if (!/^-?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(limpio)) return null;
  const n = Number(limpio.replace(/,/g, ""));
  if (!Number.isFinite(n) || Math.abs(n) >= 1e12) return null;
  return Math.round((n + Math.sign(n) * Number.EPSILON) * 100) / 100;
}

export function esDeuda(tipo: TipoCuenta): boolean {
  return tipo === "tarjeta" || tipo === "prestamo";
}

export function validarCuenta(
  entrada: Record<string, string>,
): { ok: true; datos: DatosCuenta } | { ok: false; error: string } {
  const nombre = (entrada.nombre ?? "").trim();
  if (!nombre) return { ok: false, error: "Ponle un nombre a la cuenta." };
  if (nombre.length > 40) return { ok: false, error: "El nombre puede tener hasta 40 caracteres." };

  const tipo = entrada.tipo as TipoCuenta;
  if (!TIPOS.includes(tipo)) return { ok: false, error: "Elige el tipo de cuenta." };

  const moneda = entrada.moneda as Moneda;
  if (!MONEDAS.includes(moneda)) return { ok: false, error: "Elige la moneda." };

  const institucion = (entrada.institucion ?? "").trim().slice(0, 40) || null;

  const saldo = leerMonto(entrada.saldo ?? "");
  if (saldo === null || saldo < 0) return { ok: false, error: "Escribe el saldo solo con números." };

  let limite: number | null = null;
  if (tipo === "tarjeta" && (entrada.limite ?? "").trim() !== "") {
    limite = leerMonto(entrada.limite);
    if (limite === null || limite < 0) return { ok: false, error: "Escribe el límite solo con números." };
  }

  return { ok: true, datos: { nombre, tipo, institucion, moneda, saldo, limite } };
}

type Totales = { tienes: number; debes: number; neto: number };

/** Lo que tienes, lo que debes y el neto, separado por moneda. */
export function resumirCuentas(cuentas: Cuenta[]): Record<Moneda, Totales> {
  const vacio = (): Totales => ({ tienes: 0, debes: 0, neto: 0 });
  const r: Record<Moneda, Totales> = { DOP: vacio(), USD: vacio() };
  for (const c of cuentas) {
    if (c.archivada) continue;
    for (const s of saldosCuenta(c)) {
      if (esDeuda(c.tipo)) r[s.moneda].debes += Math.round(s.saldo*100);
      else r[s.moneda].tienes += Math.round(s.saldo*100);
    }
  }
  for (const m of MONEDAS) {
    r[m].neto = (r[m].tienes-r[m].debes)/100;
    r[m].tienes /= 100;
    r[m].debes /= 100;
  }
  return r;
}

/** Datos opcionales; no se guardan números de cuenta completos. */
export function validarDetalles(entrada: Record<string,string>, tipo: TipoCuenta):
  { ok: true; datos: Pick<Cuenta, "ultimos4" | "dia_corte" | "dia_pago" | "pago_mensual" | "tasa_anual"> } | { ok: false; error: string } {
  const ultimos4 = (entrada.ultimos4 ?? "").trim() || null;
  if (ultimos4 !== null && !/^\d{4}$/.test(ultimos4)) return {ok:false,error:"Escribe exactamente los últimos cuatro dígitos."};
  const dia = (campo: string) => {
    const s = (entrada[campo] ?? "").trim();
    return s === "" ? null : /^\d{1,2}$/.test(s) && Number(s)>=1 && Number(s)<=31 ? Number(s) : NaN;
  };
  const dia_corte = tipo === "tarjeta" ? dia("dia_corte") : null;
  const dia_pago = esDeuda(tipo) ? dia("dia_pago") : null;
  if (Number.isNaN(dia_corte) || Number.isNaN(dia_pago)) return {ok:false,error:"Los días de corte y pago deben estar entre 1 y 31."};
  const pago = (entrada.pago_mensual ?? "").trim();
  const pago_mensual = esDeuda(tipo) && pago ? leerMonto(pago) : null;
  if (esDeuda(tipo) && pago && (pago_mensual === null || pago_mensual < 0)) return {ok:false,error:"Escribe un pago válido."};
  const tasa = (entrada.tasa_anual ?? "").trim();
  const tasa_anual = esDeuda(tipo) && tasa ? (/^\d+(\.\d{1,3})?$/.test(tasa) ? Number(tasa) : NaN) : null;
  if (tasa_anual !== null && (!Number.isFinite(tasa_anual) || tasa_anual > 1000)) return {ok:false,error:"Escribe una tasa anual válida, entre 0 y 1000%."};
  return {ok:true,datos:{ultimos4,dia_corte,dia_pago,pago_mensual,tasa_anual}};
}

export function creditoDisponible(cuenta: Cuenta) {
  if (cuenta.tipo !== "tarjeta" || cuenta.limite === null) return null;
  return Math.max(0, Math.round((cuenta.limite-cuenta.saldo)*100)/100);
}
export function usoCredito(cuenta: Cuenta) {
  return cuenta.tipo === "tarjeta" && cuenta.limite !== null && cuenta.limite > 0
    ? Math.round(cuenta.saldo / cuenta.limite * 100) : null;
}
export function liquidez(cuentas: Cuenta[], moneda: Moneda) {
  return cuentas.filter(c=>!c.archivada && c.moneda === moneda && !esDeuda(c.tipo) && c.tipo !== "inversion")
    .reduce((sum,c)=>sum+Math.round(c.saldo*100),0)/100;
}

export function saldosCuenta(c: Cuenta): SaldoMoneda[] {
  const principal: SaldoMoneda = {moneda:c.moneda,saldo:c.saldo,limite:c.limite,saldo_corte:c.saldo_corte,pago_mensual:c.pago_mensual,tasa_anual:c.tasa_anual};
  return c.tipo==="tarjeta" && c.modalidad && c.modalidad!=="unica" && c.secundario ? [principal,c.secundario] : [principal];
}
export function otraMoneda(m: Moneda): Moneda { return m==="DOP"?"USD":"DOP"; }
export function puedeArchivar(c: Cuenta) {
  return saldosCuenta(c).every(s=>s.saldo===0 && (!c.secundario || s.moneda===c.moneda || ((s.saldo_corte??0)===0 && (s.pago_mensual??0)===0)));
}
export function usoCompartido(c: Cuenta) {
  if(c.modalidad!=="compartida" || !c.secundario || !c.tasa_cambio || !c.limite || c.tasa_cambio<=0) return null;
  const convertido = c.moneda==="DOP"?c.secundario.saldo*c.tasa_cambio:c.secundario.saldo/c.tasa_cambio;
  const consumido = Math.round((c.saldo+convertido)*100)/100;
  return {consumido,disponible:Math.max(0,Math.round((c.limite-consumido)*100)/100),uso:Math.round(consumido/c.limite*100)};
}
export function validarMultimoneda(entrada: Record<string,string>, principal: DatosCuenta):
  {ok:true; datos:{modalidad:Modalidad;saldo_corte:number|null;tasa_cambio:number|null};secundario:SaldoMoneda|null}
  | {ok:false;error:string} {
  const modalidad = principal.tipo==="tarjeta"?(entrada.modalidad||"unica"):"unica";
  if(modalidad!=="unica"&&modalidad!=="independiente"&&modalidad!=="compartida")return {ok:false,error:"Modalidad inválida."};
  const monto=(nombre:string,opcional=true)=>{
    const v=(entrada[nombre]??"").trim();
    return !v&&opcional?null:leerMonto(v)??NaN;
  };
  const saldo_corte=principal.tipo==="tarjeta"?monto("saldo_corte"):null;
  if(saldo_corte!==null&&(!Number.isFinite(saldo_corte)||saldo_corte<0))return {ok:false,error:"El saldo al corte debe ser un monto válido."};
  let tasa_cambio:number|null=null;
  if(modalidad==="compartida"){
    const v=(entrada.tasa_cambio??"").trim();
    tasa_cambio=/^\d+(\.\d{1,6})?$/.test(v)?Number(v):NaN;
    if(!Number.isFinite(tasa_cambio)||tasa_cambio<=0||tasa_cambio>=1e6||!principal.limite)return {ok:false,error:"Indica el límite total y la tasa RD$ por US$ mayor que cero."};
  }
  if(modalidad==="unica")return {ok:true,datos:{modalidad,saldo_corte,tasa_cambio},secundario:null};
  const saldo=monto("saldo_secundario",false)??0, limite=modalidad==="independiente"?monto("limite_secundario"):null;
  const corte=monto("corte_secundario"), pago=monto("pago_secundario");
  const tasaTxt=(entrada.tasa_secundaria??"").trim();
  const tasa=tasaTxt?(/^\d+(\.\d{1,3})?$/.test(tasaTxt)?Number(tasaTxt):NaN):null;
  if([saldo,limite,corte,pago,tasa].some(v=>v!==null&&(!Number.isFinite(v)||v<0))||(tasa!==null&&tasa>1000))return {ok:false,error:"Revisa los importes y la tasa de la segunda moneda."};
  return {ok:true,datos:{modalidad,saldo_corte,tasa_cambio},secundario:{moneda:otraMoneda(principal.moneda),saldo,limite,saldo_corte:corte,pago_mensual:pago,tasa_anual:tasa}};
}
