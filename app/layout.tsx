import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Aan Doot | Food Rescue Network",
  description: "Turn surplus food into meaningful meals.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
