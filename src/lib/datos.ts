// Datos de demostración (ficticios). Se reemplazarán por los de la base de datos.
import {
  dineroDisponible,
  horaReal,
  repartoProporcional,
  type Movimiento,
} from "./finanzas";

export const usuario = { nombre: "Anthony", iniciales: "AH" };
export const pareja = { nombre: "Camila", iniciales: "CR" };

export const fechaHoy = { texto: "Martes, 8 de diciembre", dia: 8, mes: "diciembre" };
export const proximoIngreso = { dia: 15, diasRestantes: 7, monto: 60_000 };

export const facturasPendientes = [
  { nombre: "Tarjeta de crédito", dia: 9, monto: 12_500 },
  { nombre: "Seguro médico", dia: 11, monto: 4_850 },
  { nombre: "Préstamo personal", dia: 14, monto: 4_400 },
];

export const saldoEnCuentas = 52_300;
export const aportesPlanificados = 13_000;

export const disponible = dineroDisponible({
  saldo: saldoEnCuentas,
  facturas: facturasPendientes.map((f) => f.monto),
  aportes: aportesPlanificados,
});

export const ingresoMensual = 120_000;
export const valorHora = horaReal({
  ingresoMensual,
  horasTrabajo: 176,
  horasTraslado: 44,
  costosTrabajo: 12_000,
});
export const valorHoraNominal = Math.round(ingresoMensual / 176);

export const resumen = {
  riquezaNeta: 1_680_000,
  variacionRiqueza: 12.4,
  activos: 2_150_000,
  pasivos: 470_000,
  pulso: 82,
  ahorroMes: 24_000,
  gastosMes: 41_280,
};

/** Movimientos esperados en los próximos 14 días (día 1 = hoy, 8 dic). */
export const flujoProximo: Movimiento[] = [
  { dia: 2, monto: -12_500 },
  { dia: 2, monto: -500 },
  { dia: 3, monto: -900 },
  { dia: 4, monto: -4_850 },
  { dia: 4, monto: -800 },
  { dia: 5, monto: -1_700 },
  { dia: 6, monto: -900 },
  { dia: 7, monto: -4_400 },
  { dia: 7, monto: -800 },
  { dia: 8, monto: 60_000 },
  { dia: 9, monto: -1_500 },
  { dia: 10, monto: -1_100 },
  { dia: 11, monto: -35_000 },
  { dia: 11, monto: -1_000 },
  { dia: 12, monto: -1_800 },
  { dia: 13, monto: -1_100 },
  { dia: 14, monto: -5_100 },
];

export const diasSemana = ["MA", "MI", "JU", "VI", "SÁ", "DO", "LU"];

export const metas = [
  { nombre: "Fondo de emergencia", ahorrado: 168_000, meta: 240_000, llegada: "oct 2027", color: "bosque" },
  { nombre: "Mi vehículo", ahorrado: 189_000, meta: 420_000, llegada: "nov 2028", color: "bosque" },
  { nombre: "Laptop de trabajo", ahorrado: 54_000, meta: 65_000, llegada: "mar 2027", color: "dorado" },
] as const;

export type Origen =
  | "SMS del banco"
  | "Correo del banco"
  | "WhatsApp"
  | "Nota de voz"
  | "Foto de factura"
  | "Escáner"
  | "Cuenta del hogar";

export const movimientos: {
  fecha: string;
  nombre: string;
  categoria: string;
  origen: Origen;
  monto: number;
  compartido?: boolean;
  porConfirmar?: boolean;
}[] = [
  { fecha: "8 dic", nombre: "Supermercado", categoria: "Alimentación", origen: "SMS del banco", monto: -4_850, porConfirmar: true },
  { fecha: "8 dic", nombre: "Colmado", categoria: "Alimentación", origen: "WhatsApp", monto: -500 },
  { fecha: "7 dic", nombre: "Transporte por app", categoria: "Transporte", origen: "SMS del banco", monto: -420 },
  { fecha: "6 dic", nombre: "Tenis deportivos", categoria: "Ocio y personal", origen: "Escáner", monto: -8_900 },
  { fecha: "5 dic", nombre: "Electricidad", categoria: "Servicios", origen: "Nota de voz", monto: -3_200 },
  { fecha: "5 dic", nombre: "Supermercado", categoria: "Hogar", origen: "Foto de factura", monto: -6_420, compartido: true },
  { fecha: "4 dic", nombre: "Nómina quincenal", categoria: "Ingreso", origen: "Correo del banco", monto: 60_000 },
  { fecha: "4 dic", nombre: "Streaming", categoria: "Suscripciones", origen: "SMS del banco", monto: -590, porConfirmar: true },
  { fecha: "1 dic", nombre: "Alquiler", categoria: "Hogar", origen: "Cuenta del hogar", monto: -35_000, compartido: true },
];

export const gastosHormiga = [
  { nombre: "Café de la mañana", anual: 36_000 },
  { nombre: "Delivery", anual: 28_800 },
  { nombre: "Snacks en la oficina", anual: 9_600 },
];

export const hallazgosDetective = [
  { tipo: "Duplicado", titulo: "Streaming cobrado dos veces", mensual: 590 },
  { tipo: "Cargo nuevo", titulo: "Comisión por manejo de cuenta", mensual: 350 },
  { tipo: "Subida de tarifa", titulo: "Internet y cable +12%", mensual: 310 },
  { tipo: "No solicitado", titulo: "Seguro de protección de tarjeta", mensual: 260 },
];

export const inflacionPersonal = { tuya: 6.8, referencia: 4.1, categoriaPrincipal: "Alimentación", subida: 11.2 };

// Hogar en pareja
export const ingresosPareja = { a: 120_000, b: 86_900 };
export const metaHogar = 120_000;
export const reparto = repartoProporcional(ingresosPareja, metaHogar);
export const aportadoMes = { a: reparto.montoA, b: 38_000 };

export const hogar = {
  patrimonio: 2_480_000,
  variacion: 47.6,
  gastadoHogar: 58_320,
  contingenciaMeses: 4.6,
  bolsillo: { a: { usado: 3_100, total: 8_000 }, b: { usado: 5_400, total: 8_000 } },
};

export const pendientesDeAmbos = [
  {
    etiqueta: "Cofre · vence en 47 h",
    titulo: "Retiro de RD$ 40,000",
    detalle: "Reparación del carro. Retrasa la casa 3 semanas.",
    estado: "Anthony: girada · Camila: pendiente",
    accion: "Abrir cofre",
    destacado: true,
  },
  {
    etiqueta: "Sala de decisiones · 1 de 2 votos",
    titulo: "Cambiar el vehículo",
    detalle: "Opción B: usado 2022, cuota RD$ 24,900, casa +1 mes.",
    estado: "Anthony eligió B · Camila: pendiente",
    accion: "Ver alternativas",
    destacado: false,
  },
  {
    etiqueta: "Mediador · propuesta lista",
    titulo: "Gasto de Navidad",
    detalle: "RD$ 25,000 desde la regalía, sin tocar la casa.",
    estado: "Ustedes: 15,000 y 35,000",
    accion: "Ver propuesta",
    destacado: false,
  },
];

export const acuerdos = [
  { si: "alguien gasta más de RD$ 15,000", entonces: "el otro aprueba antes", ultima: "22 nov · nevera" },
  { si: "sobra dinero a fin de mes", entonces: "50% a Japón y 50% a contingencia", ultima: "30 nov · +6,400" },
  { si: "entra la regalía", entonces: "40% deudas, 40% casa, 20% libre para cada uno", ultima: "próximo: 20 dic" },
];

export const agendaCita = [
  "Cómo nos fue en noviembre",
  "Presupuesto de enero",
  "Decisión del vehículo",
  "Navidad: propuesta del mediador",
  "Retiro del cofre",
];
