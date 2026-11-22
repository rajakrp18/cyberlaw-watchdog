import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Cyber Law Watch Agent (LexSentry) | Indian Cyber Regulatory & Precedent Counsel",
  description: "Autonomous Regulatory & Judicial Intelligence Counsel for Indian Cyber Law, Bank Account Freezes & Restitution",
  icons: {
    icon: [
      { url: "/favicon.ico?v=20261123b", sizes: "any" },
      { url: "/icon-32x32.png?v=20261123b", sizes: "32x32", type: "image/png" },
      { url: "/icon-16x16.png?v=20261123b", sizes: "16x16", type: "image/png" },
      { url: "/icon.png?v=20261123b", type: "image/png" }
    ],
    shortcut: "/favicon.ico?v=20261123b",
    apple: "/icon.png?v=20261123b"
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <head>
        <link rel="icon" type="image/x-icon" href="/favicon.ico?v=20261123b" />
        <link rel="shortcut icon" href="/favicon.ico?v=20261123b" />
        <link rel="icon" type="image/png" sizes="32x32" href="/icon-32x32.png?v=20261123b" />
        <link rel="icon" type="image/png" sizes="16x16" href="/icon-16x16.png?v=20261123b" />
        <link rel="apple-touch-icon" sizes="180x180" href="/icon.png?v=20261123b" />
      </head>
      <body className={`${inter.className} bg-[#080c14] text-slate-100 min-h-screen selection:bg-blue-600/30 selection:text-blue-200 antialiased`}>
        {children}
      </body>
    </html>
  );
}
