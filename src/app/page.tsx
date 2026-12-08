import type { Metadata } from "next";
import { Bienvenida } from "@/components/Bienvenida";

export const metadata: Metadata = { title: { absolute: "nosotros." } };

export default function Inicio() {
  return <Bienvenida />;
}
