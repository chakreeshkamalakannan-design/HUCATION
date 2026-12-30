import Link from "next/link";
import "./globals.css";

export const metadata = { title: "HUCATION", description: "Somewhere, someone dreams like you." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400&family=Instrument+Sans:wght@400;600&display=swap" />
      </head>
      <body>
        <div className="shell">
          <nav className="side">
            <Link href="/" className="serif text-2xl brand">Hucation</Link>
            <Link href="/people">Discover</Link>
            <Link href="/messages">Messages</Link>
            <Link href="/vision">My Vision</Link>
          </nav>
          <main className="wrap w-full">{children}</main>
        </div>
      </body>
    </html>
  );
}
