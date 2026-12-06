import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "WEBAUDIT_AI // SYSTEM_TERMINAL",
  description: "Advanced retro-futuristic website intelligence scanner.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="crt antialiased selection:bg-[#00FF41] selection:text-black">
        <div className="retro-grid" />
        <div className="scanline-bar" />
        {children}
      </body>
    </html>
  );
}