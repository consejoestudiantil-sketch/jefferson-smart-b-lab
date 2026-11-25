import type { Metadata } from "next";
import Link from "next/link";
import localFont from "next/font/local";
import { copy, sections } from "@/lib/copy";
import { Icon } from "./visuals";
import "./globals.css";

const montserrat = localFont({
  src: "../../public/fonts/montserrat.ttf",
  variable: "--font-montserrat",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: copy.name, template: `%s | ${copy.name}` },
  description: copy.concept,
  openGraph: { title: copy.name, description: copy.concept, locale: "es_CO", images: ["/compartir.png"] },
  metadataBase: process.env.APP_URL ? new URL(process.env.APP_URL) : undefined,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-CO" className={montserrat.variable}>
      <body>
        <a className="skip" href="#contenido">{copy.skip}</a>
        <header className="site-header">
          <div className="shell top">
            <Link className="wordmark" href="/">{copy.name}</Link>
            <div className="nav-actions"><Link className="account-link" href="/mi-cuenta"><Icon name="user"/>{copy.account}</Link>
              <Link className="nav-cta" href="/bootcamps">Inscripción <Icon name="arrow"/></Link></div>
          </div>
          <details className="mobile-nav shell"><summary>Secciones</summary><nav aria-label={copy.menu}>{sections.map(([label,path]) => <Link key={path} href={path}>{label}</Link>)}</nav></details>
          <nav className="shell nav" aria-label={copy.menu}>
            {sections.map(([label, path]) => <Link key={path} href={path}>{label}</Link>)}
          </nav>
        </header>
        <main id="contenido" tabIndex={-1}>{children}</main>
        <footer className="site-footer">
          <div className="shell footer-links">
            <span>{copy.school} · {copy.city}</span>
            <a href={copy.instagramUrl}>{copy.instagram}</a>
            <a href={`mailto:${copy.email}`}>{copy.email}</a>
            <Link href="/privacidad">{copy.privacy}</Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
