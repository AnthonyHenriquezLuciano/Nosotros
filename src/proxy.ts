import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase/config";

const RUTAS_PRIVADAS = ["/panorama", "/cuentas", "/movimientos", "/futuro", "/hogar"];

// Renueva la sesión en cada visita y protege las pantallas de la app.
export async function proxy(request: NextRequest) {
  let respuesta = NextResponse.next({ request });

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (lista) => {
        for (const { name, value } of lista) request.cookies.set(name, value);
        respuesta = NextResponse.next({ request });
        for (const { name, value, options } of lista) respuesta.cookies.set(name, value, options);
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const conSesion = Boolean(data?.claims?.sub);
  const ruta = request.nextUrl.pathname;

  const redirigir = (destino: string) => {
    const url = request.nextUrl.clone();
    url.pathname = destino;
    url.search = "";
    const r = NextResponse.redirect(url);
    for (const c of respuesta.cookies.getAll()) r.cookies.set(c);
    return r;
  };

  if (!conSesion && RUTAS_PRIVADAS.some((p) => ruta === p || ruta.startsWith(`${p}/`))) {
    return redirigir("/");
  }
  if (conSesion && ruta === "/") {
    return redirigir("/panorama");
  }
  return respuesta;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|icon.svg|manifest.webmanifest|.*\\.(?:png|svg|ico|webp|woff2?)$).*)"],
};
