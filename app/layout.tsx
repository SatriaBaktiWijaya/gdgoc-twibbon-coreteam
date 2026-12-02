import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Twibbon Core Team — GDG On Campus Telkom University Purwokerto",
  description:
    "Buat dan unduh Twibbon resmi Core Team Google Developer Groups On Campus Telkom University Purwokerto.",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full flex flex-col bg-surface text-dark relative overflow-x-hidden" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
