import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LayerPulse Arena",
  description: "A GenLayer-powered verifiable crowd consensus game."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
