// Cálculos financieros de nosotros. Son funciones puras: no leen la fecha ni la red.

const miles = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

/** "RD$ 17,550" · los negativos llevan "− " delante. */
export function formatRD(monto: number): string {
  const texto = `RD$ ${miles.format(Math.round(Math.abs(monto)))}`;
  return monto < 0 ? `− ${texto}` : texto;
}

/** Montos grandes en millones: "RD$ 1.68 M", "RD$ 22.6 M". */
export function formatRDCompacto(monto: number): string {
  const abs = Math.abs(monto);
  if (abs < 1_000_000) return formatRD(monto);
  const millones = abs / 1_000_000;
  const decimales = millones < 10 ? 2 : 1;
  const texto = `RD$ ${Number(millones.toFixed(decimales))} M`;
  return monto < 0 ? `− ${texto}` : texto;
}

/** Lo que de verdad se puede gastar: saldo menos facturas pendientes y aportes ya planificados. */
export function dineroDisponible(e: { saldo: number; facturas: number[]; aportes: number }): number {
  const facturas = e.facturas.reduce((total, f) => total + f, 0);
  return e.saldo - facturas - e.aportes;
}

/** Disponible por día hasta el próximo ingreso, redondeado a decenas. */
export function porDia(disponible: number, dias: number): number {
  if (dias <= 1) return disponible;
  return Math.round(disponible / dias / 10) * 10;
}

/** Valor real de una hora: ingreso menos costos de trabajar, entre horas de trabajo más traslado. */
export function horaReal(e: {
  ingresoMensual: number;
  horasTrabajo: number;
  horasTraslado: number;
  costosTrabajo: number;
}): number {
  return Math.round((e.ingresoMensual - e.costosTrabajo) / (e.horasTrabajo + e.horasTraslado));
}

/** Cuántas horas de trabajo cuesta un monto, con un decimal. */
export function horasDeTrabajo(monto: number, valorHora: number): number {
  return Math.round((Math.abs(monto) / valorHora) * 10) / 10;
}

export type EventoDeVida =
  | { tipo: "aumento"; ano: number; porcentaje: number }
  | { tipo: "gasto"; ano: number; monto: number };

/**
 * Proyección anual con capitalización mensual. Devuelve anos + 1 valores:
 * el índice 0 es hoy y el índice n es el final del año n.
 */
export function proyectar(e: {
  inicial: number;
  aporteMensual: number;
  tasaAnual: number;
  anos: number;
  eventos?: EventoDeVida[];
}): number[] {
  const tasaMensual = e.tasaAnual / 100 / 12;
  const eventos = e.eventos ?? [];
  const serie = [e.inicial];
  let valor = e.inicial;
  let aporte = e.aporteMensual;

  for (let ano = 1; ano <= e.anos; ano++) {
    for (const ev of eventos) {
      if (ev.tipo === "aumento" && ev.ano === ano) aporte = aporte * (1 + ev.porcentaje / 100);
    }
    for (let mes = 0; mes < 12; mes++) valor = valor * (1 + tasaMensual) + aporte;
    for (const ev of eventos) {
      if (ev.tipo === "gasto" && ev.ano === ano) valor -= ev.monto;
    }
    serie.push(valor);
  }
  return serie;
}

/** Primer año calendario en que la serie llega a la meta, o null si no llega. */
export function primerAnoQueAlcanza(serie: number[], meta: number, anoInicial: number): number | null {
  const indice = serie.findIndex((v) => v >= meta);
  return indice === -1 ? null : anoInicial + indice;
}

/** Aporte de cada uno a una meta común según su ingreso (porcentajes enteros). */
export function repartoProporcional(
  ingresos: { a: number; b: number },
  total: number,
): { porcentajeA: number; porcentajeB: number; montoA: number; montoB: number } {
  const porcentajeA = Math.round((ingresos.a / (ingresos.a + ingresos.b)) * 100);
  const porcentajeB = 100 - porcentajeA;
  const montoA = Math.round((total * porcentajeA) / 100);
  return { porcentajeA, porcentajeB, montoA, montoB: total - montoA };
}

export type Movimiento = { dia: number; monto: number };

/** Saldo al final de cada día (día 1 = hoy, ya sumado). */
export function saldoProyectado(saldo: number, movs: Movimiento[], dias: number): number[] {
  const serie: number[] = [];
  let actual = saldo;
  for (let dia = 1; dia <= dias; dia++) {
    for (const m of movs) if (m.dia === dia) actual += m.monto;
    serie.push(actual);
  }
  return serie;
}

export type Clima = "despejado" | "nublado" | "tormenta";

/** Clima financiero de un día según lo que sale ese día. */
export function climaDelDia(movs: Movimiento[], dia: number): Clima {
  const salidas = movs
    .filter((m) => m.dia === dia && m.monto < 0)
    .reduce((total, m) => total - m.monto, 0);
  if (salidas >= 10_000) return "tormenta";
  if (salidas > 0) return "nublado";
  return "despejado";
}
