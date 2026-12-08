# nosotros. — Finanzas para la vida

**Crece por ti. Construyan juntos.**

App de finanzas personales que funciona sola y, al vincular a la pareja, desbloquea un ecosistema colaborativo: presupuesto del hogar, aportes justos, decisiones y acuerdos en pareja.

> Prototipo con datos ficticios en RD$. Todavía no hay cuentas de usuario ni base de datos.

## Pantallas

| Ruta | Qué muestra |
| --- | --- |
| `/` | Página de presentación |
| `/panorama` | Dinero realmente disponible, clima financiero de 14 días, flujo del mes, hora real y metas |
| `/movimientos` | Movimientos con su origen (SMS, WhatsApp, voz, foto) y su costo en horas, detective de cobros, gastos hormiga e inflación personal |
| `/futuro` | Gemelo financiero interactivo: ahorro, rendimiento, años y eventos de vida |
| `/hogar` | Universo en pareja: pendientes que necesitan a los dos, acuerdos programables, aportes proporcionales y "Mi bolsillo" |

## Tecnología

- Next.js 16 (App Router) · React 19 · TypeScript
- Tailwind CSS 4 con la paleta de la marca en `src/app/globals.css`
- Fuente Plus Jakarta Sans servida desde el propio sitio
- Vitest para la lógica financiera (`src/lib/finanzas.ts`)

## Desarrollo

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # pruebas de la lógica financiera
npm run lint
npm run build
```

## Estructura

```
src/
  app/            rutas (una carpeta por pantalla)
  components/     AppShell (menú lateral y barra móvil), Simulador, UI
  lib/finanzas.ts cálculos puros y probados
  lib/datos.ts    datos de demostración
```

## Próximos pasos

1. Cuentas de usuario y base de datos (Supabase) con seguridad por filas.
2. Vincular pareja con permisos de qué se comparte.
3. Registro automático desde alertas del banco.
