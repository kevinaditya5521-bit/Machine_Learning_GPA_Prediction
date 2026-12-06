import type { Metadata } from "next";

import { SiteHeader } from "@/components/SiteHeader";
import { AppProvider } from "@/lib/AppState";

import "./globals.css";

export const metadata: Metadata = {
  title: "GradeOwl · Tebak nilai akhirmu bareng Kopi",
  description:
    "Prediksi nilai akhir dari kebiasaan belajarmu dengan model XGBoost yang jalan langsung di browser, plus saran belajar yang paling ngefek.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Kalam:wght@400;700&family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <AppProvider>
          <div className="gw">
            <SiteHeader />
            <main className="page">{children}</main>
            <footer className="site-footer mono">
              <span>GradeOwl · data publik Kaggle · prediksi adalah perkiraan, bukan jaminan nilai</span>
              <span>Model XGBoost jalan di browsermu, jawabanmu tidak dikirim ke mana-mana</span>
            </footer>
          </div>
        </AppProvider>
      </body>
    </html>
  );
}
