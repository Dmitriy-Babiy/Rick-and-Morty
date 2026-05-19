import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
  title: 'Rendering Modes Demo · Rick & Morty',
  description: 'CSR / SSR / SSG / ISR / RSC на одном API',
};

const links = [
  { href: '/', label: 'Home' },
  { href: '/csr', label: 'CSR' },
  { href: '/ssr', label: 'SSR' },
  { href: '/ssg', label: 'SSG' },
  { href: '/isr', label: 'ISR' },
  { href: '/rsc', label: 'RSC' },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="topbar">
          <div className="topbar-brand">
            <span className="topbar-dot" />
            rendering<span className="topbar-accent">.lab</span>
          </div>
          <nav className="topbar-nav">
            {links.map((l) => (
              <Link key={l.href} href={l.href} prefetch={false} className="topbar-link">
                {l.label}
              </Link>
            ))}
          </nav>
        </header>
        <main className="main">{children}</main>
        <footer className="footer">
          data · rickandmortyapi.com · built with next.js app router
        </footer>
      </body>
    </html>
  );
}
