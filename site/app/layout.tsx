import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Brasa Burger — Feito pra dar fome",
  description: "Conheça o Frango Crocante e o Bovino com Cheddar da Brasa Burger. Uma experiência de sabor, textura e vontade de dar a primeira mordida.",
  applicationName: "Brasa Burger",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
