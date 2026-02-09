import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sazzón - Clothing Brand",
  description: "Welcome to Sazzón - Exclusive clothing collection",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased" suppressHydrationWarning>{children}</body>
    </html>
  );
}
