import { describe, expect, it } from "vitest";
import {
  climaDelDia,
  dineroDisponible,
  formatRD,
  formatRDCompacto,
  horaReal,
  horasDeTrabajo,
  porDia,
  primerAnoQueAlcanza,
  proyectar,
  repartoProporcional,
  saldoProyectado,
} from "./finanzas";

describe("formatRD", () => {
  it("formatea pesos dominicanos con separador de miles", () => {
    expect(formatRD(17550)).toBe("RD$ 17,550");
  });
  it("muestra los negativos con signo menos tipográfico", () => {
    expect(formatRD(-4850)).toBe("− RD$ 4,850");
  });
  it("redondea los centavos", () => {
    expect(formatRD(2507.14)).toBe("RD$ 2,507");
  });
});

describe("formatRDCompacto", () => {
  it("usa millones con dos decimales debajo de 10 M", () => {
    expect(formatRDCompacto(1_680_000)).toBe("RD$ 1.68 M");
  });
  it("quita ceros sobrantes", () => {
    expect(formatRDCompacto(6_100_000)).toBe("RD$ 6.1 M");
  });
  it("usa un decimal desde 10 M", () => {
    expect(formatRDCompacto(22_640_000)).toBe("RD$ 22.6 M");
  });
  it("deja los montos menores a un millón completos", () => {
    expect(formatRDCompacto(845_000)).toBe("RD$ 845,000");
  });
});

describe("dineroDisponible", () => {
  it("descuenta facturas pendientes y aportes planificados del saldo", () => {
    expect(
      dineroDisponible({ saldo: 52_300, facturas: [12_500, 4_850, 4_400], aportes: 13_000 }),
    ).toBe(17_550);
  });
  it("puede quedar en negativo para avisar del faltante", () => {
    expect(dineroDisponible({ saldo: 1_000, facturas: [3_000], aportes: 0 })).toBe(-2_000);
  });
});

describe("porDia", () => {
  it("reparte el disponible entre los días restantes, redondeado a decenas", () => {
    expect(porDia(17_550, 7)).toBe(2_510);
  });
  it("devuelve todo el monto si queda un día o menos", () => {
    expect(porDia(17_550, 0)).toBe(17_550);
  });
});

describe("horaReal", () => {
  it("descuenta costos de trabajar y suma el tiempo de traslado", () => {
    expect(
      horaReal({ ingresoMensual: 120_000, horasTrabajo: 176, horasTraslado: 44, costosTrabajo: 12_000 }),
    ).toBe(491);
  });
});

describe("horasDeTrabajo", () => {
  it("convierte un monto en horas con un decimal", () => {
    expect(horasDeTrabajo(4_850, 491)).toBe(9.9);
  });
  it("usa el valor absoluto para los gastos negativos", () => {
    expect(horasDeTrabajo(-8_900, 491)).toBe(18.1);
  });
});

describe("proyectar", () => {
  it("sin rendimiento solo suma los aportes", () => {
    const serie = proyectar({ inicial: 100_000, aporteMensual: 1_000, tasaAnual: 0, anos: 2 });
    expect(serie).toEqual([100_000, 112_000, 124_000]);
  });
  it("capitaliza mensualmente", () => {
    const serie = proyectar({ inicial: 1_000, aporteMensual: 0, tasaAnual: 12, anos: 1 });
    expect(serie[1]).toBeCloseTo(1_126.83, 2);
  });
  it("aplica un aumento del aporte desde el año indicado", () => {
    const sin = proyectar({ inicial: 0, aporteMensual: 1_000, tasaAnual: 0, anos: 2 });
    const con = proyectar({
      inicial: 0,
      aporteMensual: 1_000,
      tasaAnual: 0,
      anos: 2,
      eventos: [{ tipo: "aumento", ano: 2, porcentaje: 50 }],
    });
    expect(con[2] - sin[2]).toBe(6_000);
  });
  it("resta un gasto único al final del año indicado", () => {
    const serie = proyectar({
      inicial: 50_000,
      aporteMensual: 0,
      tasaAnual: 0,
      anos: 1,
      eventos: [{ tipo: "gasto", ano: 1, monto: 20_000 }],
    });
    expect(serie[1]).toBe(30_000);
  });
});

describe("primerAnoQueAlcanza", () => {
  it("devuelve el primer año calendario que llega a la meta", () => {
    expect(primerAnoQueAlcanza([1, 4, 6, 9], 5, 2026)).toBe(2028);
  });
  it("devuelve null si nunca llega", () => {
    expect(primerAnoQueAlcanza([1, 2], 5, 2026)).toBeNull();
  });
});

describe("repartoProporcional", () => {
  it("divide la meta del hogar según el ingreso de cada uno", () => {
    expect(repartoProporcional({ a: 120_000, b: 86_900 }, 120_000)).toEqual({
      porcentajeA: 58,
      porcentajeB: 42,
      montoA: 69_600,
      montoB: 50_400,
    });
  });
});

describe("saldoProyectado y climaDelDia", () => {
  const movimientos = [
    { dia: 2, monto: -12_500 },
    { dia: 3, monto: -900 },
    { dia: 4, monto: 60_000 },
  ];
  it("acumula los movimientos día a día", () => {
    expect(saldoProyectado(50_000, movimientos, 5)).toEqual([50_000, 37_500, 36_600, 96_600, 96_600]);
  });
  it("marca tormenta cuando sale 10,000 o más", () => {
    expect(climaDelDia(movimientos, 2)).toBe("tormenta");
  });
  it("marca nublado cuando sale algo de dinero", () => {
    expect(climaDelDia(movimientos, 3)).toBe("nublado");
  });
  it("marca despejado cuando no sale dinero", () => {
    expect(climaDelDia(movimientos, 4)).toBe("despejado");
    expect(climaDelDia(movimientos, 5)).toBe("despejado");
  });
});
