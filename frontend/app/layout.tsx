import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import BackendStatusModal from "@/components/BackendStatusModal";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FreechargeBiz",
  description: "Your AI Conversational Wealth Coach.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} font-sans antialiased text-fc-black bg-white text-lg leading-relaxed`}
      >
        {children}
        <BackendStatusModal />
      </body>
    </html>
  );
}
