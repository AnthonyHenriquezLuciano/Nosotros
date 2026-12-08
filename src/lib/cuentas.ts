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
  const limpio = texto.replace(/RD\$|US\$|\$|\s|,/g, "");
  if (limpio === "") return 0;
  if (!/^-?\d+(\.\d+)?$/.test(limpio)) return null;
  return Math.round(Number(limpio) * 100) / 100;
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
    if (esDeuda(c.tipo)) r[c.moneda].debes += c.saldo;
    else r[c.moneda].tienes += c.saldo;
  }
  for (const m of MONEDAS) r[m].neto = r[m].tienes - r[m].debes;
  return r;
}
