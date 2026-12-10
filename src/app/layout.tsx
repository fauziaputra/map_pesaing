import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { headers } from "next/headers";
import { PopoverPolyfillLoader } from "@/components/ui/popover-polyfill-loader";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Peta Kompetitor UBSI Surakarta",
    template: "%s | Peta Kompetitor UBSI Surakarta",
  },
  description:
    "Competitor Intelligence Map internal Divisi Markom Analytic UBSI Surakarta untuk pemantauan kampus pesaing wilayah Solo Raya.",
  robots: {
    index: false,
    follow: false,
  },
};

const ANTI_FOUC_THEME_SCRIPT = `try{var s=localStorage.getItem("color-scheme");if(s==="light"||s==="dark"){var m=document.querySelector('meta[name="color-scheme"]');if(m)m.setAttribute("content",s);}}catch(e){}`;

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <meta
          name="color-scheme"
          content="light dark"
          suppressHydrationWarning
        />
        <script
          nonce={nonce}
          dangerouslySetInnerHTML={{
            __html: ANTI_FOUC_THEME_SCRIPT,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <PopoverPolyfillLoader />
        {children}
      </body>
    </html>
  );
}
