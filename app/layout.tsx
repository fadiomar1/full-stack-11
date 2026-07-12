import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";

const font = IBM_Plex_Sans_Arabic({ subsets: ["arabic", "latin"], weight: ["400", "500", "600", "700"] });

export const metadata: Metadata = {
  title: "CareerPilot AI | مساعدك الذكي للتوظيف",
  description: "منصة ذكية لإدارة طلبات التوظيف وتحليل الفرص الوظيفية.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ar" dir="rtl"><body className={font.className}>{children}</body></html>;
}
