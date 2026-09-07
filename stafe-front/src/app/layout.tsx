import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";
import AppChrome from "@/components/admin/AppChrome";
import UserSync from "@/components/ui/UserSync";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "Market Santa Fe",
  description: "Plataforma web de Santa Fe de Antioquia",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <ClerkProvider>
      <html lang="es" className={cn("font-sans", geist.variable)}>
        <body>
          <UserSync />
          <AppChrome />
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
