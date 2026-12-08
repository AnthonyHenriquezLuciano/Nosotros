import type { Metadata } from "next";
import { AppShell } from "@/components/AppShell";
import { GestorCuentas } from "@/components/GestorCuentas";
import { AvisoEjemplo } from "@/components/ModoEjemplo";

export const metadata: Metadata = { title: "Cuentas" };

export default function CuentasPage() {
  return (
    <AppShell activo="cuentas">
      <div className="flex flex-col gap-4">
        <AvisoEjemplo />
        <GestorCuentas />
      </div>
    </AppShell>
  );
}
