import type { Metadata, Viewport } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "nosotros. — Finanzas para la vida",
    template: "%s · nosotros.",
  },
  description:
    "Tu dinero y el de tu pareja en un solo lugar. Crece por ti. Construyan juntos.",
};

export const viewport: Viewport = {
  themeColor: "#0A5A3C",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
