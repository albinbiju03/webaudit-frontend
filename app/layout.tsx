import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "WebAuditAI — Website Intelligence",
  description: "Deep website auditing for SEO, performance, accessibility, security and technical health.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
