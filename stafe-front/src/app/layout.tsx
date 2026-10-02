import type { Metadata } from "next";
import "./globals.css";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";
import UserSync from "@/components/ui/UserSync";
import { ClerkProvider } from "@clerk/nextjs";
import AppChrome from "@/components/admin/AppChrome";
import { VisitorProvider } from "@/components/visitors/VisitorProvider";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "Stafe Market",
  description: "Marketplace local",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <ClerkProvider>
      <html lang="es" className={cn("font-sans", geist.variable)}>
        <body>
          <UserSync />
          <VisitorProvider>
            <AppChrome>
              {children}
            </AppChrome>
          </VisitorProvider>
          
        </body>
      </html>
    </ClerkProvider>
  );
}
