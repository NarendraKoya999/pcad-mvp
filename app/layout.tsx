import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource/dm-sans/latin-400.css";
import "@fontsource/dm-sans/latin-600.css";
import "@fontsource/instrument-serif/latin-400.css";
import "./globals.css";

export const metadata: Metadata = { title: { default: "PCAD", template: "%s · PCAD" }, description: "Personal Career Activity Dashboard" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>
    <a className="skip" href="#main">Skip to content</a>
    <header className="masthead"><Link href="/" aria-label="PCAD home"><span className="brand-mark" aria-hidden="true">p</span>PCAD</Link></header>
    <main id="main">{children}</main>
  </body></html>;
}
