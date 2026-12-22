import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Cyber Law Watch Agent (LexSentry) | Indian Cyber Regulatory & Precedent Counsel",
  description: "Autonomous Regulatory & Judicial Intelligence Counsel for Indian Cyber Law, Bank Account Freezes & Restitution",
  icons: {
    icon: [
      { url: "/favicon.ico?v=20261222g", sizes: "any" },
      { url: "/icon-32x32.png?v=20261222g", sizes: "32x32", type: "image/png" },
      { url: "/icon-16x16.png?v=20261222g", sizes: "16x16", type: "image/png" },
      { url: "/icon.png?v=20261222g", sizes: "512x512", type: "image/png" },
      { url: "/logo.png?v=20261222g", sizes: "512x512", type: "image/png" }
    ],
    shortcut: "/favicon.ico?v=20261222g",
    apple: "/icon.png?v=20261222g"
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try { if (localStorage.getItem("lexsentry_theme") === "dark") { document.documentElement.classList.add("dark"); } else { document.documentElement.classList.remove("dark"); } } catch (e) {}`
          }}
        />
        <link rel="icon" type="image/x-icon" href="/favicon.ico?v=20261222g" />
        <link rel="shortcut icon" href="/favicon.ico?v=20261222g" />
        <link rel="icon" type="image/png" sizes="32x32" href="/icon-32x32.png?v=20261222g" />
        <link rel="icon" type="image/png" sizes="16x16" href="/icon-16x16.png?v=20261222g" />
        <link rel="apple-touch-icon" sizes="180x180" href="/icon.png?v=20261222g" />
      </head>
      <body className={`${inter.className} min-h-screen antialiased transition-colors duration-200 selection:bg-blue-600/30 selection:text-blue-800 dark:selection:text-blue-200`}>
        {children}
      </body>
    </html>
  );
}
