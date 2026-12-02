import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Vale Patrocinar", template: "%s · Vale Patrocinar" },
  description: "O valor justo do patrocínio esportivo, calculado pelo que a propriedade entrega.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <header className="border-b border-neutral-200 dark:border-neutral-800">
          <nav className="mx-auto flex max-w-5xl items-center gap-6 px-4 py-3 text-sm">
            <Link href="/" className="text-base font-semibold">
              Vale <span className="text-emerald-600">Patrocinar</span>
            </Link>
            <Link href="/detentor" className="hover:text-emerald-600">
              <span className="sm:hidden">Detentor</span>
              <span className="hidden sm:inline">Sou detentor de direitos</span>
            </Link>
            <Link href="/empresa" className="hover:text-emerald-600">
              <span className="sm:hidden">Empresa</span>
              <span className="hidden sm:inline">Sou empresa</span>
            </Link>
            <Link href="/metodologia" className="ml-auto hover:text-emerald-600">
              Metodologia
            </Link>
          </nav>
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">{children}</main>
        <footer className="border-t border-neutral-200 py-6 text-center text-xs text-neutral-500 dark:border-neutral-800">
          Protótipo · metodologia Vale Patrocinar v2.1
        </footer>
      </body>
    </html>
  );
}
