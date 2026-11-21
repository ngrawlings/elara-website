import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Elara",
  description:
    "A secure, massively parallel computing architecture designed from the silicon upward.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
