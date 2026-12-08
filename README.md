# nosotros. — Finanzas para la vida

**Crece por ti. Construyan juntos.**

App de finanzas personales que funciona sola y, al vincular a la pareja, desbloquea un ecosistema colaborativo: presupuesto del hogar, aportes justos, decisiones y acuerdos en pareja.

> Las cuentas son reales (Supabase). Las pantallas internas aún muestran datos de demostración en RD$.

## Pantallas

| Ruta | Qué muestra |
| --- | --- |
| `/` | Animación de entrada, inicio de sesión y creación de cuenta (usuario y contraseña) |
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

## Cuentas

- Se entra con **nombre de usuario y contraseña**. Supabase exige un correo, así que cada usuario se guarda como `usuario@usuarios.nosotros-app.com` (nunca recibe mensajes). En Supabase debe estar desactivado *Confirm email*.
- `src/proxy.ts` renueva la sesión y protege `/panorama`, `/movimientos`, `/futuro` y `/hogar`.
- Tabla `public.perfiles` con RLS: cada usuario solo ve su perfil; se crea sola al registrarse.
- Variables: `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (en `.env.local` y en Vercel).

## Próximos pasos

1. Guardar los datos reales de cada usuario (cuentas, movimientos, metas).
2. Vincular pareja con permisos de qué se comparte.
3. Registro automático desde alertas del banco.
