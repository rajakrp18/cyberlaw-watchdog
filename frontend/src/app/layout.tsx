import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Cyber Law Watch Agent (LexSentry) | Indian Cyber Regulatory & Precedent Counsel",
  description: "Autonomous Regulatory & Judicial Intelligence Counsel for Indian Cyber Law, Bank Account Freezes & Restitution",
  icons: {
    icon: [
      { url: "/favicon.ico?v=20261123", sizes: "any" },
      { url: "/icon.png?v=20261123", type: "image/png" }
    ],
    shortcut: "/icon.png?v=20261123",
    apple: "/icon.png?v=20261123"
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
        <link rel="icon" href="/favicon.ico?v=20261123" sizes="any" />
        <link rel="icon" href="/icon.png?v=20261123" type="image/png" />
        <link rel="apple-touch-icon" href="/icon.png?v=20261123" />
      </head>
      <body className={`${inter.className} bg-[#080c14] text-slate-100 min-h-screen selection:bg-blue-600/30 selection:text-blue-200 antialiased`}>
        {children}
      </body>
    </html>
  );
}
