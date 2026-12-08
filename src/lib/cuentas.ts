// Cuentas del usuario: bancos, efectivo, tarjetas y préstamos.

export const TIPOS = ["corriente", "ahorro", "efectivo", "tarjeta", "inversion", "prestamo"] as const;
export type TipoCuenta = (typeof TIPOS)[number];
export const MONEDAS = ["DOP", "USD"] as const;
export type Moneda = (typeof MONEDAS)[number];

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
    if (esDeuda(c.tipo)) r[c.moneda].debes += c.saldo;
    else r[c.moneda].tienes += c.saldo;
  }
  for (const m of MONEDAS) r[m].neto = r[m].tienes - r[m].debes;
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
