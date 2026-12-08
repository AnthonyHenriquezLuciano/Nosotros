import { describe, expect, it } from "vitest";
import { esDeuda, leerMonto, resumirCuentas, validarCuenta, validarDetalles, creditoDisponible, usoCredito, liquidez, type Cuenta } from "./cuentas";

const base = { id: "1", institucion: null, limite: null } as const;

describe("leerMonto", () => {
  it("acepta montos con comas de miles y decimales", () => {
    expect(leerMonto("52,300.50")).toBe(52300.5);
  });
  it("ignora el símbolo RD$ y los espacios", () => {
    expect(leerMonto(" RD$ 1,250 ")).toBe(1250);
  });
  it("vacío cuenta como cero", () => {
    expect(leerMonto("")).toBe(0);
  });
  it("devuelve null si no es un número", () => {
    expect(leerMonto("abc")).toBeNull();
    expect(leerMonto("1.2.3")).toBeNull();
  });
  it("redondea a centavos", () => {
    expect(leerMonto("10.555")).toBe(10.56);
  });
});

describe("esDeuda", () => {
  it("las tarjetas y los préstamos son deudas", () => {
    expect(esDeuda("tarjeta")).toBe(true);
    expect(esDeuda("prestamo")).toBe(true);
    expect(esDeuda("ahorro")).toBe(false);
  });
});

describe("validarCuenta", () => {
  const ok = { nombre: "Ahorro casa", tipo: "ahorro", institucion: "", moneda: "DOP", saldo: "1000", limite: "" };
  it("acepta una cuenta válida y la normaliza", () => {
    expect(validarCuenta(ok)).toEqual({
      ok: true,
      datos: { nombre: "Ahorro casa", tipo: "ahorro", institucion: null, moneda: "DOP", saldo: 1000, limite: null },
    });
  });
  it("pide un nombre", () => {
    expect(validarCuenta({ ...ok, nombre: "  " })).toEqual({ ok: false, error: "Ponle un nombre a la cuenta." });
  });
  it("limita el nombre a 40 caracteres", () => {
    expect(validarCuenta({ ...ok, nombre: "a".repeat(41) })).toEqual({
      ok: false,
      error: "El nombre puede tener hasta 40 caracteres.",
    });
  });
  it("rechaza tipos y monedas desconocidos", () => {
    expect(validarCuenta({ ...ok, tipo: "cripto" })).toEqual({ ok: false, error: "Elige el tipo de cuenta." });
    expect(validarCuenta({ ...ok, moneda: "EUR" })).toEqual({ ok: false, error: "Elige la moneda." });
  });
  it("rechaza saldos inválidos o negativos", () => {
    expect(validarCuenta({ ...ok, saldo: "xx" })).toEqual({ ok: false, error: "Escribe el saldo solo con números." });
    expect(validarCuenta({ ...ok, saldo: "-5" })).toEqual({ ok: false, error: "Escribe el saldo solo con números." });
  });
  it("guarda el límite solo en las tarjetas", () => {
    const r = validarCuenta({ ...ok, tipo: "tarjeta", saldo: "12,500", limite: "150,000" });
    expect(r).toEqual({
      ok: true,
      datos: { nombre: "Ahorro casa", tipo: "tarjeta", institucion: null, moneda: "DOP", saldo: 12500, limite: 150000 },
    });
    const otra = validarCuenta({ ...ok, limite: "5000" });
    expect(otra.ok && otra.datos.limite).toBeNull();
  });
});

describe("resumirCuentas", () => {
  const cuentas: Cuenta[] = [
    { ...base, nombre: "Principal", tipo: "corriente", moneda: "DOP", saldo: 25_000 },
    { ...base, id: "2", nombre: "Ahorro", tipo: "ahorro", moneda: "DOP", saldo: 320_000 },
    { ...base, id: "3", nombre: "Visa", tipo: "tarjeta", moneda: "DOP", saldo: 47_000 },
    { ...base, id: "4", nombre: "Dólares", tipo: "ahorro", moneda: "USD", saldo: 1_200 },
  ];
  it("separa lo que tienes de lo que debes, por moneda", () => {
    expect(resumirCuentas(cuentas)).toEqual({
      DOP: { tienes: 345_000, debes: 47_000, neto: 298_000 },
      USD: { tienes: 1_200, debes: 0, neto: 1_200 },
    });
  });
  it("sin cuentas todo es cero", () => {
    expect(resumirCuentas([])).toEqual({
      DOP: { tienes: 0, debes: 0, neto: 0 },
      USD: { tienes: 0, debes: 0, neto: 0 },
    });
  });
});

describe("cuentas ampliadas",()=>{
  const tarjeta: Cuenta = {...base,nombre:"Visa",tipo:"tarjeta",moneda:"DOP",saldo:12500,limite:10000};
  it("no oculta el exceso del límite ni presenta crédito negativo",()=>{
    expect(usoCredito(tarjeta)).toBe(125);
    expect(creditoDisponible(tarjeta)).toBe(0);
  });
  it("separa inversión de liquidez y excluye archivo",()=>{
    const ahorro: Cuenta={...base,nombre:"Ahorro",tipo:"ahorro",moneda:"DOP",saldo:200};
    expect(liquidez([ahorro, {...ahorro,tipo:"inversion",saldo:500},tarjeta,{...ahorro,archivada:true,saldo:0}],"DOP")).toBe(200);
  });
  it("valida datos de deuda y evita datos residuales",()=>{
    expect(validarDetalles({dia_pago:"32"},"tarjeta").ok).toBe(false);
    expect(validarDetalles({ultimos4:"123456"},"ahorro").ok).toBe(false);
    expect(validarDetalles({dia_pago:"15",pago_mensual:"2,000",tasa_anual:"36.5"},"prestamo")).toEqual({ok:true,datos:{ultimos4:null,dia_corte:null,dia_pago:15,pago_mensual:2000,tasa_anual:36.5}});
    expect(validarDetalles({dia_pago:"15"},"ahorro")).toEqual({ok:true,datos:{ultimos4:null,dia_corte:null,dia_pago:null,pago_mensual:null,tasa_anual:null}});
  });
  it("rechaza agrupaciones monetarias ambiguas",()=>{
    expect(leerMonto("1,50")).toBeNull();
    expect(leerMonto("1000000000000")).toBeNull();
  });
});
