import type { Metadata, Viewport } from "next";
import { Manrope, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: "MarketMind — Learn investing with Neko",
  description:
    "A playful investing learning game. Study companies, make predictions, and build market intuition with Neko. Not financial advice.",
  icons: { icon: "/favicon.svg" },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "MarketMind",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#F4F5F7",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${jetbrainsMono.variable} h-full`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var raw=localStorage.getItem('marketmind-v2');if(!raw)return;var p=JSON.parse(raw)?.state?.profile;if(!p)return;var mode=p.themeMode||'system';var accent=p.colorTheme||'ocean';var resolved=mode;if(mode==='system'){resolved=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}var r=document.documentElement;r.dataset.mode=resolved;r.dataset.accent=accent;r.style.colorScheme=resolved;}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-full antialiased">
        <Providers>
          <div className="app-shell">
            <div className="app-content">{children}</div>
          </div>
        </Providers>
      </body>
    </html>
  );
}
