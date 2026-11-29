import type { Metadata, Viewport } from "next";
import { Inter, Noto_Sans_SC, Noto_Serif_SC } from "next/font/google";
import { AppShell } from "@/components/AppShell";
import { DataProvider } from "@/components/DataProvider";
import { PreferencesProvider } from "@/components/PreferencesProvider";
import { ServiceWorker } from "@/components/ServiceWorker";
import "./globals.css";

// Fonts are downloaded at build time and self-hosted (no runtime requests to Google).
// CJK fonts ship as unicode-range slices; browsers fetch only the slices a page uses.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const notoSans = Noto_Sans_SC({ subsets: ["latin"], variable: "--font-noto-sans-sc", display: "swap", preload: false });
const notoSerif = Noto_Serif_SC({ subsets: ["latin"], variable: "--font-noto-serif-sc", display: "swap", preload: false });

export const metadata: Metadata = {
  title: { default: "Daily Qimen · 每日奇门", template: "%s · Daily Qimen" },
  description: "BaZi, Tong Shu and Qimen Dunjia in one private, offline daily guide.",
  manifest: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/manifest.webmanifest`,
  icons: { icon: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/icon.svg` },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f5f0" },
    { media: "(prefers-color-scheme: dark)", color: "#141311" },
  ],
};

// Runs before paint so the theme never flashes. Storage may be unavailable: fall back to the OS setting.
const themeScript = `(function(){try{var t=localStorage.getItem('theme');}catch(e){}var d=t==='dark'||(t!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(d)document.documentElement.classList.add('dark');})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${notoSans.variable} ${notoSerif.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh bg-paper text-ink">
        <PreferencesProvider>
          <DataProvider>
            <AppShell>{children}</AppShell>
          </DataProvider>
        </PreferencesProvider>
        <ServiceWorker />
      </body>
    </html>
  );
}
