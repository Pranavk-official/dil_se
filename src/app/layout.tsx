import type { Metadata } from "next";
import "./globals.css";
import RootProvider from "@/components/providers/root-provider";

export const metadata: Metadata = {
  title: "Dil Se Bakery",
  description: "Fresh baked goods ordered with love",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <RootProvider>
           {children}
        </RootProvider>
      </body>
    </html>
  );
}
