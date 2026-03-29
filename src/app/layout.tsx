import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Impact Trade Engine",
  description: "Translate macro event views into executable trade recommendations",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="h-full overflow-hidden">{children}</body>
    </html>
  );
}
