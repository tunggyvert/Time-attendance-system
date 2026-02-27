import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ระบบลงเวลา | Face Scan + GPS",
  description:
    "ระบบลงเวลาทำงานด้วยการถ่ายรูปยืนยันตัวตนและตรวจสอบพิกัด GPS ภายในระยะ 200 เมตรจากออฟฟิศ",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body className={`${inter.variable} antialiased`}>{children}</body>
    </html>
  );
}
