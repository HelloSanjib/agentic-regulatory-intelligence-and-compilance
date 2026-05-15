import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RegIntel AI",
  description: "Agentic regulatory intelligence and compliance platform"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
