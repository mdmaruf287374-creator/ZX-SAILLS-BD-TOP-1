import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Hind_Siliguri, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/components/AppProvider";
import { AppShell } from "@/components/AppShell";

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ZX SKILLS BD — ২০টি আধুনিক স্কিল ও রিয়েল ট্রেডিং চার্ট একাডেমি (১০০% ফ্রি)",
  description:
    "সম্পূর্ণ ফ্রিতে শিখুন ২০টি আধুনিক স্কিল, ৩৪০+ মাল্টি-ভিডিও ক্লাস, ১৫০টি রিয়েল মার্কেট ট্রেডিং চার্ট, ৩২টি ক্যান্ডেলস্টিক গাইড ও ৯৯+ প্রয়োজনীয় অ্যাপ ও ওয়েবসাইট।",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "ZX SKILLS BD",
  },
};

export const viewport: Viewport = {
  themeColor: "#059669",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="bn"
      className={`${hindSiliguri.variable} ${plusJakarta.variable}`}
    >
      <body className="antialiased bg-[#f4f7fb] text-slate-900">
        <AppProvider>
          <AppShell>{children}</AppShell>
        </AppProvider>
      </body>
    </html>
  );
}
